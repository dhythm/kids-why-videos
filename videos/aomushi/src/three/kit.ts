// フェルト人形の 部品ばこ。かたちも ざいりょうも ぜんぶ コードで つくる（外部の 3D素材は つかわない）
import * as THREE from "three";

export type V3 = [number, number, number];
type Sdf = (x: number, y: number, z: number) => number;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** t が a〜b の あいだに 0→1（なめらか） */
export const ease = (t: number, a: number, b: number) => {
  const k = clamp01((t - a) / (b - a));
  return k * k * (3 - 2 * k);
};
/** ぽんっと はずんで 1 に なる */
export const pop = (t: number, at: number, d = 0.45) => {
  const u = clamp01((t - at) / d) - 1;
  return t <= at ? 0 : 1 + 2.9 * u * u * u + 1.9 * u * u;
};
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const mix3 = (a: V3, b: V3, k: number): V3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];

/** きまった らんすう（いつ かきだしても おなじ） */
export function rng(seed: number): (a?: number, b?: number) => number {
  let s = seed >>> 0;
  return (a = 0, b = 1) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}

// ---------- かたち（ねんどの ように なめらかに つなぐ） ----------
/** だえんの たま */
export const ell = (c: V3, r: V3): Sdf => (x, y, z) => {
  const px = (x - c[0]) / r[0], py = (y - c[1]) / r[1], pz = (z - c[2]) / r[2];
  const k0 = Math.hypot(px, py, pz);
  const k1 = Math.hypot(px / r[0], py / r[1], pz / r[2]);
  return k1 < 1e-9 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
/** ふとさの かわる ぼう */
export const rod = (a: V3, b: V3, ra: number, rb: number): Sdf => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2;
  return (x, y, z) => {
    const k = clamp01(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l2);
    return Math.hypot(x - a[0] - d[0] * k, y - a[1] - d[1] * k, z - a[2] - d[2] * k) - mix(ra, rb, k);
  };
};
export const join = (k: number, ...fs: Sdf[]): Sdf => (x, y, z) => {
  let d = fs[0](x, y, z);
  for (let i = 1; i < fs.length; i++) {
    const e = fs[i](x, y, z);
    const h = Math.max(k - Math.abs(d - e), 0) / k;
    d = Math.min(d, e) - h * h * k * 0.25;
  }
  return d;
};
export const carve = (k: number, a: Sdf, b: Sdf): Sdf => (x, y, z) => {
  const d = a(x, y, z), e = -b(x, y, z);
  const h = Math.max(k - Math.abs(d - e), 0) / k;
  return Math.max(d, e) + h * h * k * 0.25;
};

/** SDF から メッシュ（surface nets） */
export function sculpt(f: Sdf, lo: V3, hi: V3, n = 56, color?: (x: number, y: number, z: number) => THREE.Color): THREE.BufferGeometry {
  const step = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / n;
  const N = [0, 1, 2].map((i) => Math.ceil((hi[i] - lo[i]) / step) + 1);
  const at = (i: number, j: number, k: number) => i + N[0] * (j + N[1] * k);
  const v = new Float32Array(N[0] * N[1] * N[2]);
  for (let k = 0; k < N[2]; k++)
    for (let j = 0; j < N[1]; j++)
      for (let i = 0; i < N[0]; i++) v[at(i, j, k)] = f(lo[0] + i * step, lo[1] + j * step, lo[2] + k * step);
  const id = new Int32Array(v.length).fill(-1);
  const pos: number[] = [];
  for (let k = 0; k < N[2] - 1; k++)
    for (let j = 0; j < N[1] - 1; j++)
      for (let i = 0; i < N[0] - 1; i++) {
        let sx = 0, sy = 0, sz = 0, c = 0;
        const edge = (a: V3, b: V3) => {
          const p = v[at(i + a[0], j + a[1], k + a[2])], q = v[at(i + b[0], j + b[1], k + b[2])];
          if (p < 0 === q < 0) return;
          const t = p / (p - q);
          sx += mix(a[0], b[0], t); sy += mix(a[1], b[1], t); sz += mix(a[2], b[2], t); c++;
        };
        for (const [p, q] of [[0, 0], [0, 1], [1, 0], [1, 1]]) {
          edge([0, p, q], [1, p, q]); edge([p, 0, q], [p, 1, q]); edge([p, q, 0], [p, q, 1]);
        }
        if (!c) continue;
        id[at(i, j, k)] = pos.length / 3;
        pos.push(lo[0] + (i + sx / c) * step, lo[1] + (j + sy / c) * step, lo[2] + (k + sz / c) * step);
      }
  const idx: number[] = [];
  const quad = (a: number, b: number, c: number, d: number, flip: boolean) => {
    if (Math.min(a, b, c, d) < 0) return;
    if (flip) idx.push(a, c, b, a, d, c);
    else idx.push(a, b, c, a, c, d);
  };
  for (let k = 1; k < N[2] - 1; k++)
    for (let j = 1; j < N[1] - 1; j++)
      for (let i = 1; i < N[0] - 1; i++) {
        const s = v[at(i, j, k)] < 0;
        if (s !== v[at(i + 1, j, k)] < 0) quad(id[at(i, j - 1, k - 1)], id[at(i, j, k - 1)], id[at(i, j, k)], id[at(i, j - 1, k)], !s);
        if (s !== v[at(i, j + 1, k)] < 0) quad(id[at(i - 1, j, k - 1)], id[at(i - 1, j, k)], id[at(i, j, k)], id[at(i, j, k - 1)], !s);
        if (s !== v[at(i, j, k + 1)] < 0) quad(id[at(i - 1, j - 1, k)], id[at(i, j - 1, k)], id[at(i, j, k)], id[at(i - 1, j, k)], !s);
      }
  const nor = new Float32Array(pos.length);
  const col = color ? new Float32Array(pos.length) : null;
  const e = step * 0.5;
  for (let i = 0; i < pos.length; i += 3) {
    const [x, y, z] = [pos[i], pos[i + 1], pos[i + 2]];
    const g = [f(x + e, y, z) - f(x - e, y, z), f(x, y + e, z) - f(x, y - e, z), f(x, y, z + e) - f(x, y, z - e)];
    const l = Math.hypot(g[0], g[1], g[2]) || 1;
    nor.set([g[0] / l, g[1] / l, g[2] / l], i);
    if (col && color) color(x, y, z).toArray(col, i);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  if (col) geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  return geo;
}

export const ball = (rx: number, ry = rx, rz = rx, seg = 28) => {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  g.scale(rx, ry, rz);
  return g;
};

/** なめらかな ひも。ふとさは てんごと。はしは まるく とじる */
export function tube(points: V3[], radius: number | number[], seg = 24, around = 12): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, "centripetal");
  const rad = (u: number) => {
    if (typeof radius === "number") return radius;
    const x = u * (radius.length - 1), i = Math.min(radius.length - 2, Math.floor(x));
    return mix(radius[i], radius[i + 1], x - i);
  };
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], idx: number[] = [];
  const ring = (c: THREE.Vector3, i: number, r: number) => {
    for (let j = 0; j <= around; j++) {
      const a = (j / around) * Math.PI * 2;
      const n = frames.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(frames.binormals[i], Math.sin(a));
      pos.push(c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
    }
  };
  const caps = 5;
  for (let q = 0; q < caps; q++) {
    const a = (q / caps) * (Math.PI / 2);
    ring(curve.getPointAt(0).addScaledVector(frames.tangents[0], -Math.cos(a) * rad(0)), 0, Math.max(1e-4, Math.sin(a) * rad(0)));
  }
  for (let i = 0; i <= seg; i++) ring(curve.getPointAt(i / seg), i, rad(i / seg));
  for (let q = caps - 1; q >= 0; q--) {
    const a = (q / caps) * (Math.PI / 2);
    ring(curve.getPointAt(1).addScaledVector(frames.tangents[seg], Math.cos(a) * rad(1)), seg, Math.max(1e-4, Math.sin(a) * rad(1)));
  }
  const rows = pos.length / 3 / (around + 1);
  for (let i = 0; i < rows - 1; i++)
    for (let j = 0; j < around; j++) {
      const a = i * (around + 1) + j, b = a + around + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** たて じくの まわりに まわした かたち [はんけい, たかさ] */
export function lathe(profile: [number, number][], sx = 1, sz = 1): THREE.BufferGeometry {
  const c = new THREE.SplineCurve(profile.map((p) => new THREE.Vector2(...p)));
  const g = new THREE.LatheGeometry(c.getPoints(40).map((p) => new THREE.Vector2(Math.max(0.0005, p.x), p.y)), 40);
  g.scale(sx, 1, sz);
  g.computeVertexNormals();
  return g;
}

/** いろいろな かたちを ひとつに まとめる（position / normal / color） */
export function merge(items: { geo: THREE.BufferGeometry; m: THREE.Matrix4; color?: THREE.Color }[]): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3();
  for (const { geo, m, color } of items) {
    const base = pos.length / 3;
    const nm = new THREE.Matrix3().getNormalMatrix(m);
    const P = geo.attributes.position, N = geo.attributes.normal;
    for (let i = 0; i < P.count; i++) {
      p.fromBufferAttribute(P, i).applyMatrix4(m); pos.push(p.x, p.y, p.z);
      p.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); nor.push(p.x, p.y, p.z);
      const c = color ?? new THREE.Color(1, 1, 1); col.push(c.r, c.g, c.b);
    }
    if (geo.index) for (let i = 0; i < geo.index.count; i++) idx.push(base + geo.index.getX(i));
    else for (let i = 0; i < P.count; i++) idx.push(base + i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  return g;
}
export const place = (p: V3, r: V3 = [0, 0, 0], s: V3 | number = 1) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),
    typeof s === "number" ? new THREE.Vector3(s, s, s) : new THREE.Vector3(...s),
  );

// ---------- ざいりょう ----------
const NOISE = /* glsl */ `
varying vec3 vObj;
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;
const SHELLS = 8;
/** けばだちの そうの ずれ（0〜1）。なんども かく たびに かえて、そうの すきまを うめる */
export const SHELL_SHIFT = { value: 0.5 };
/** rest: もようの ばしょを "rest" から とる（かたちが かわっても けばが およがない） */
type FeltOpts = { fuzz?: number; dens?: number; vc?: boolean; mottle?: number; rest?: boolean };
const cache = new Map<string, THREE.Material>();
const memo = <T extends THREE.Material>(key: string, make: () => T): T => {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key) as T;
};

/** ようもうフェルト。shell > 0 は けばだちの そう */
export function feltMat(color: string, o: FeltOpts, shell: boolean): THREE.MeshStandardMaterial {
  const { fuzz = 0.016, dens = 1, vc = false, mottle = 0.16, rest = false } = o;
  return memo(`felt|${color}|${fuzz}|${dens}|${vc}|${mottle}|${rest}|${shell}`, () => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 1, vertexColors: vc });
    m.onBeforeCompile = (s) => {
      s.uniforms.uShift = SHELL_SHIFT;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", `#include <common>\nuniform float uShift; ${rest ? "attribute vec3 rest;" : ""} varying vec3 vObj; varying float vH;`)
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>\n vObj = ${rest ? "rest" : "position"}; vH = 0.;\n` +
            (shell ? `vH = (${SHELLS - 1}.-float(gl_InstanceID)+uShift)/${SHELLS}.; transformed += normal*vH*${fuzz.toFixed(4)}; transformed.y -= vH*vH*${(fuzz * 0.25).toFixed(4)};` : ""),
        );
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>\n${NOISE}\nvarying float vH;`)
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float mo = vn(vObj*6.)*.6 + vn(vObj*19.)*.4;
          diffuseColor.rgb *= 1. + (mo-.5)*${(mottle * 2).toFixed(3)};
          vec3 fp = vObj*${(210 * dens).toFixed(1)}; vec3 wp = fp*.16; fp += 5.*vec3(vn(wp),vn(wp+7.),vn(wp+13.));
          float fz = vn(fp)*.7 + vn(fp*2.1)*.3;
          ${shell ? `if (fz < mix(.30,.80,vH)) discard; diffuseColor.rgb *= mix(.84,1.10,vH);` : `diffuseColor.rgb *= .80 + .16*fz;`}`,
        )
        .replace(
          "#include <opaque_fragment>",
          `float rim = pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6);
          outgoingLight += diffuseColor.rgb*rim*.28;
          #include <opaque_fragment>`,
        );
    };
    m.customProgramCacheKey = () => `felt${fuzz}|${dens}|${mottle}|${rest}|${shell}`;
    return m;
  });
}

const IDENT = new THREE.Matrix4();
/** フェルトの もの。base ＋ けばだちの そう */
export function felt(parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string, o: FeltOpts = {}, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]): THREE.Mesh {
  const base = new THREE.Mesh(geo, feltMat(color, o, false));
  base.castShadow = base.receiveShadow = true;
  base.position.set(...pos);
  base.rotation.set(...rot);
  if ((o.fuzz ?? 0.016) > 0) {
    const sh = new THREE.InstancedMesh(geo, feltMat(color, o, true), SHELLS);
    for (let i = 0; i < SHELLS; i++) sh.setMatrixAt(i, IDENT);
    sh.receiveShadow = true;
    // そとの けば → うちの けば → じの じゅんに かく。かくれる ところを ぬらずに すむ（絵は おなじ）
    base.renderOrder = 1;
    // がめんの そとの けばは かかない（けばの ぶんだけ ひろげた たまで しらべる）。かたちが うごく ものは いつも かく
    if (o.rest) sh.frustumCulled = false;
    else {
      if (!geo.boundingSphere) geo.computeBoundingSphere();
      sh.boundingSphere = geo.boundingSphere!.clone();
      sh.boundingSphere.radius += (o.fuzz ?? 0.016) * 1.3;
    }
    base.add(sh);
  }
  parent.add(base);
  return base;
}

/** つるつるの もの（め・トイレなど） */
export function shiny(parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string, rough = 0.2, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]): THREE.Mesh {
  const m = memo(`shiny|${color}|${rough}`, () => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1 - rough, clearcoatRoughness: 0.15 }));
  const b = new THREE.Mesh(geo, m);
  b.castShadow = b.receiveShadow = true;
  b.position.set(...pos);
  b.rotation.set(...rot);
  parent.add(b);
  return b;
}
export function glow(parent: THREE.Object3D, geo: THREE.BufferGeometry, color: string, pos: V3 = [0, 0, 0], opacity = 1): THREE.Mesh {
  const b = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity >= 1 }));
  b.position.set(...pos);
  parent.add(b);
  return b;
}
export function grp(parent: THREE.Object3D, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0]): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
}
const DOWN = new THREE.Vector3(0, -1, 0);
/** した むきの ものを d の ほうへ むける（うで） */
export const aim = (o: THREE.Object3D, d: V3) => void o.quaternion.setFromUnitVectors(DOWN, new THREE.Vector3(...d).normalize());

const memoGeo = new Map<string, THREE.BufferGeometry>();
export const geoOnce = (key: string, make: () => THREE.BufferGeometry) => {
  if (!memoGeo.has(key)) memoGeo.set(key, make());
  return memoGeo.get(key)!;
};

// ---------- うすい もの（はっぱ・はね） ----------
export type Sdf2 = (x: number, y: number) => number;
/** なめらかに とじた りんかくの うちがわ（マイナス） */
export function outline(points: [number, number][], detail = 90): Sdf2 {
  const c = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)), true, "centripetal").getPoints(detail);
  return (x, y) => {
    let d = 1e9, inside = false;
    for (let i = 0, j = c.length - 2; i < c.length - 1; j = i++) {
      const a = c[i], b = c[j], ex = b.x - a.x, ey = b.y - a.y, wx = x - a.x, wy = y - a.y;
      const k = clamp01((wx * ex + wy * ey) / (ex * ex + ey * ey || 1));
      d = Math.min(d, (wx - ex * k) ** 2 + (wy - ey * k) ** 2);
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
    }
    return (inside ? -1 : 1) * Math.sqrt(d);
  };
}
/** りんかくを th の あつみに した フェルト（XY に ひろがる） */
export function sheet(f: Sdf2, lo: [number, number], hi: [number, number], th: number, n: number, color: (x: number, y: number) => THREE.Color): THREE.BufferGeometry {
  const step = Math.max(hi[0] - lo[0], hi[1] - lo[1]) / n, memo = new Map<string, number>(), r = th * 0.9;
  const g: Sdf2 = (x, y) => { const k = `${x.toFixed(4)},${y.toFixed(4)}`; let v = memo.get(k); if (v === undefined) memo.set(k, (v = f(x, y))); return v; };
  const body: Sdf = (x, y, z) => { const a = g(x, y) + r, b = Math.abs(z) - th + r; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)) - r; };
  const z = th + step * 2.5;
  return sculpt(body, [lo[0], lo[1], -z], [hi[0], hi[1], z], Math.round(n), (x, y) => color(x, y));
}
/** てんを うごかして、むきを なおす */
export function bend(g: THREE.BufferGeometry, f: (x: number, y: number, z: number) => V3): THREE.BufferGeometry {
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) P.setXYZ(i, ...f(P.getX(i), P.getY(i), P.getZ(i)));
  P.needsUpdate = true;
  g.computeVertexNormals();
  return g;
}
