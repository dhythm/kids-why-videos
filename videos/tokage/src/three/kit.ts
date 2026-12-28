import * as THREE from "three";
import { type P3, rng } from "../lib/motion.ts";

/** フェルト = こまかい むらの ある めん + ほそい せんいを 1ぽんずつ うえた もの */
const NOISE = /* glsl */ `
float hash3(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vnoise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z); }
float knitTone(vec2 k){ float cx=abs(fract(k.x)-.5)*2., row=fract(k.y+cx*.55);
  return .66+.42*smoothstep(0.,.3,row)*smoothstep(1.,.7,row)*smoothstep(.02,.2,cx)*smoothstep(1.,.86,cx); }
`;

export type FeltOpts = {
  /** せんいの ながさ（0 で うえない） */
  fuzz?: number;
  /** せんいの ふとさ */
  width?: number;
  /** めんを なんじゅうに おおうか */
  cover?: number;
  /** たちぐあい（0=ねる 1=たつ） */
  stand?: number;
  /** くだの むきに そろえる（かみのけ） */
  comb?: boolean;
  curl?: number;
  /** ひろい めんを この おおきさの ますに わけて、うつらない ますは えがかない */
  tile?: number;
  freq?: number;
  bump?: number;
  sheen?: number;
  mottle?: number;
  /** せんいの いろの ばらつき */
  vary?: number;
  /** あみもの もよう [よこの め, たての だん] */
  knit?: [number, number];
  vertexColors?: boolean;
  side?: THREE.Side;
};
type FibreSpec = Required<Pick<FeltOpts, "fuzz" | "width" | "cover" | "stand" | "comb" | "curl" | "vary" | "sheen">> & { color: THREE.Color; tinted: boolean; knit?: [number, number]; tile?: number };

export function felt(color: string, o: FeltOpts = {}): THREE.MeshStandardMaterial {
  const { fuzz = 0.03, freq = 120, bump = 0.22, sheen = 0.25, mottle = 0.14, knit } = o;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 1, vertexColors: !!o.vertexColors, side: o.side ?? THREE.FrontSide });
  const spec: FibreSpec = {
    fuzz, sheen, knit, tile: o.tile,
    width: o.width ?? 0.0028,
    cover: o.cover ?? 1.5,
    stand: o.stand ?? 0.3,
    comb: o.comb ?? false,
    curl: o.curl ?? 0.35,
    vary: o.vary ?? 0.13,
    color: new THREE.Color(color),
    tinted: !!o.vertexColors,
  };
  if (fuzz > 0) m.userData.fibre = spec;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uFreq: { value: freq }, uBump: { value: bump }, uSheen: { value: sheen }, uMottle: { value: mottle }, uKnit: { value: new THREE.Vector2(...(knit ?? [0, 0])) } });
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 rest; varying vec3 vRest; varying vec2 vKuv;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = rest; vKuv = uv;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vRest; varying vec2 vKuv; uniform float uFreq, uBump, uSheen, uMottle; uniform vec2 uKnit;\n${NOISE}`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float tone = 1.0 - uMottle*0.6 + uMottle*(vnoise(vRest*8.0)*0.5 + vnoise(vRest*uFreq)*0.7);
        if (uKnit.x > 0.0) tone *= knitTone(vKuv*uKnit);
        diffuseColor.rgb *= tone;`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        vec3 q = vRest*uFreq*0.6;
        normal = normalize(normal + uBump*(vec3(vnoise(q), vnoise(q+17.0), vnoise(q+43.0)) - 0.5));`,
      )
      .replace("#include <opaque_fragment>", RIM);
  };
  m.customProgramCacheKey = () => "felt2";
  return m;
}
const RIM = `float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
        outgoingLight += diffuseColor.rgb * rim * uSheen;
        #include <opaque_fragment>`;

/** ひょうめんに うえた せんい。カメラを むく ほそい リボンで えがく */

class Fibres {
  readonly mesh: THREE.Mesh;
  private geo = new THREE.InstancedBufferGeometry();
  private pick?: { a: Uint32Array; b: Uint32Array; c: Uint32Array; w: Float32Array; ang: Float32Array };
  private n = 0;
  constructor(private src: THREE.BufferGeometry, private spec: FibreSpec, seed: number, private scale: number, private index = src.getIndex()!) {
    this.rand = rng(seed);
    const p: number[] = [], idx: number[] = [];
    // ふとい せんい（しばふ・き・くも）は まがりを おおまかに
    const ROWS = spec.width > 0.0045 || spec.fuzz < 0.024 ? 3 : 6;
    for (let i = 0; i <= ROWS; i++) p.push(-1, i / ROWS, 0, 1, i / ROWS, 0);
    for (let i = 0; i < ROWS; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    this.geo.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    // normal が ないと three は 平らな 面として あつかう
    this.geo.setAttribute("normal", new THREE.Float32BufferAttribute(new Float32Array(p.length), 3));
    this.geo.setIndex(idx);
    const m = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide });
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uLen: { value: spec.fuzz }, uWid: { value: spec.width }, uStand: { value: spec.stand }, uCurl: { value: spec.curl }, uRoot: { value: 0.2 * Math.min(1, (spec.fuzz / 0.04) ** 1.5) }, uSheen: { value: spec.sheen } });
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec3 iRoot, iNorm, iDir, iCol; attribute vec4 iRnd; varying vec3 vCol; uniform float uLen, uWid, uStand, uCurl, uRoot; vec3 fTan;")
        .replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(iNorm + iDir*0.22*(position.y-0.3));")
        .replace(
          "#include <begin_vertex>",
          `float v = position.y, L = uLen*(0.55+0.9*iRnd.x), st = uStand*(0.35+1.3*iRnd.y);
          vec3 bi = cross(iNorm, iDir);
          float cu = uCurl*(iRnd.z-0.5)*2.0;
          vec3 dir = normalize(iDir*(1.0-0.6*uStand) + iNorm*st);
          vec3 transformed = iRoot + L*(dir*v + bi*cu*(v*v + 0.16*sin(v*7.0+iRnd.w*6.0)) + iNorm*(-0.35*(1.0-uStand)*st*v*v));
          fTan = dir + bi*cu*(2.0*v + 1.12*cos(v*7.0+iRnd.w*6.0)) + iNorm*(-0.7*(1.0-uStand)*st*v);
          vCol = iCol*mix(1.0-uRoot, 1.0+uRoot*0.5, v)*(1.0+uRoot*(iRnd.w-0.5));`,
        )
        .replace(
          "#include <project_vertex>",
          `vec4 mvPosition = modelViewMatrix*vec4(transformed, 1.0);
          vec3 tv = mat3(modelViewMatrix)*fTan;
          vec3 sd = cross(tv, mvPosition.xyz); sd /= max(1e-6, length(sd));
          mvPosition.xyz += sd*position.x*uWid*(1.0-0.75*v)*length(mat3(modelViewMatrix)*iNorm);
          gl_Position = projectionMatrix*mvPosition;`,
        );
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vCol; uniform float uSheen;")
        .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = vCol;")
        // うらおもてで ひかりが ひっくりかえらない ように
        .replace("#include <normal_fragment_begin>", "vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;")
        .replace("#include <opaque_fragment>", RIM);
    };
    m.customProgramCacheKey = () => "fibre";
    this.mesh = new THREE.Mesh(this.geo, m);
    this.mesh.receiveShadow = true;
  }
  private rand: () => number;
  /** めんせきに あわせて うえる ばしょを きめる */
  private sample() {
    const P = this.src.getAttribute("position"), ix = this.index;
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    const T = ix.count / 3, sum = new Float64Array(T);
    let area = 0;
    for (let i = 0; i < T; i++) {
      A.fromBufferAttribute(P, ix.getX(i * 3));
      B.fromBufferAttribute(P, ix.getX(i * 3 + 1)).sub(A);
      C.fromBufferAttribute(P, ix.getX(i * 3 + 2)).sub(A);
      sum[i] = area += B.cross(C).length() / 2;
    }
    if (!(area > 1e-7)) return false;
    const s = this.spec;
    const n = (this.n = Math.min(620000, Math.ceil((area * s.cover * this.scale) / (s.fuzz * s.width))));
    const k = { a: new Uint32Array(n), b: new Uint32Array(n), c: new Uint32Array(n), w: new Float32Array(n * 2), ang: new Float32Array(n) };
    const rnd = new Float32Array(n * 4), r = this.rand;
    for (let i = 0; i < n; i++) {
      const x = r() * area;
      let lo = 0, hi = T - 1;
      while (lo < hi) { const m = (lo + hi) >> 1; if (sum[m] < x) lo = m + 1; else hi = m; }
      k.a[i] = ix.getX(lo * 3); k.b[i] = ix.getX(lo * 3 + 1); k.c[i] = ix.getX(lo * 3 + 2);
      let u = r(), v = r();
      if (u + v > 1) { u = 1 - u; v = 1 - v; }
      k.w[i * 2] = u; k.w[i * 2 + 1] = v;
      k.ang[i] = this.spec.comb ? (r() - 0.5) * 0.7 : r() * Math.PI * 2;
      for (let j = 0; j < 4; j++) rnd[i * 4 + j] = r();
    }
    this.pick = k;
    this.geo.instanceCount = n;
    this.geo.setAttribute("iRnd", new THREE.InstancedBufferAttribute(rnd, 4));
    for (const q of ["iRoot", "iNorm", "iDir", "iCol"]) this.geo.setAttribute(q, new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3));
    return true;
  }
  /** うつらない ときに とばせる ように、おおきさを はかる */
  private bound() {
    const P = this.src.getAttribute("position"), box = new THREE.Box3(), v = new THREE.Vector3();
    for (let i = 0; i < this.index.count; i++) box.expandByPoint(v.fromBufferAttribute(P, this.index.getX(i)));
    this.geo.boundingSphere = box.getBoundingSphere(this.geo.boundingSphere ?? new THREE.Sphere());
    this.geo.boundingSphere.radius += this.spec.fuzz * 2;
  }
  /** もとの めんが まがったら、ねもとも うごかす */
  refresh() {
    if (!this.pick && !this.sample()) return;
    this.bound();
    const k = this.pick!, S = this.src.attributes, s = this.spec;
    const P = S.position.array, N = S.normal.array, U = S.uv.array, K = S.color?.array;
    const g = this.geo.attributes as Record<string, THREE.InstancedBufferAttribute>;
    const R = g.iRoot.array, M = g.iNorm.array, D = g.iDir.array, C = g.iCol.array, rnd = g.iRnd.array;
    for (let i = 0; i < this.n; i++) {
      const a = k.a[i], b = k.b[i], c = k.c[i], u = k.w[i * 2], v = k.w[i * 2 + 1], w = 1 - u - v, o = i * 3;
      for (let j = 0; j < 3; j++) R[o + j] = P[a * 3 + j] * w + P[b * 3 + j] * u + P[c * 3 + j] * v;
      let x = N[a * 3] * w + N[b * 3] * u + N[c * 3] * v, y = N[a * 3 + 1] * w + N[b * 3 + 1] * u + N[c * 3 + 1] * v, z = N[a * 3 + 2] * w + N[b * 3 + 2] * u + N[c * 3 + 2] * v;
      let l = Math.hypot(x, y, z) || 1;
      x /= l; y /= l; z /= l;
      M[o] = x; M[o + 1] = y; M[o + 2] = z;
      // めんに そった むき（comb なら uv の たて、ふつうは ばらばら）
      let tx = 0, ty = 0, tz = 0;
      if (s.comb) {
        const du1 = U[b * 2] - U[a * 2], dv1 = U[b * 2 + 1] - U[a * 2 + 1], du2 = U[c * 2] - U[a * 2], dv2 = U[c * 2 + 1] - U[a * 2 + 1];
        const f = Math.sign(du1 * dv2 - du2 * dv1) || 1;
        tx = f * (du1 * (P[c * 3] - P[a * 3]) - du2 * (P[b * 3] - P[a * 3]));
        ty = f * (du1 * (P[c * 3 + 1] - P[a * 3 + 1]) - du2 * (P[b * 3 + 1] - P[a * 3 + 1]));
        tz = f * (du1 * (P[c * 3 + 2] - P[a * 3 + 2]) - du2 * (P[b * 3 + 2] - P[a * 3 + 2]));
      }
      if (tx * tx + ty * ty + tz * tz < 1e-16) { if (Math.abs(y) < 0.9) { tx = z; tz = -x; ty = 0; } else { tx = 0; ty = -z; tz = y; } }
      const d = tx * x + ty * y + tz * z;
      tx -= d * x; ty -= d * y; tz -= d * z;
      l = Math.hypot(tx, ty, tz) || 1;
      tx /= l; ty /= l; tz /= l;
      const ca = Math.cos(k.ang[i]), sa = Math.sin(k.ang[i]);
      D[o] = tx * ca + (y * tz - z * ty) * sa;
      D[o + 1] = ty * ca + (z * tx - x * tz) * sa;
      D[o + 2] = tz * ca + (x * ty - y * tx) * sa;
      let q = 1 + (rnd[i * 4 + 3] - 0.5) * 2 * s.vary;
      if (s.knit) q *= knitTone((U[a * 2] * w + U[b * 2] * u + U[c * 2] * v) * s.knit[0], (U[a * 2 + 1] * w + U[b * 2 + 1] * u + U[c * 2 + 1] * v) * s.knit[1]);
      C[o] = s.color.r * q; C[o + 1] = s.color.g * q; C[o + 2] = s.color.b * q;
      if (s.tinted && K) for (let j = 0; j < 3; j++) C[o + j] = (K[a * 3 + j] * w + K[b * 3 + j] * u + K[c * 3 + j] * v) * q;
    }
    for (const q of ["iRoot", "iNorm", "iDir", "iCol"]) g[q].needsUpdate = true;
  }
}
const step = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const fr = (x: number) => x - Math.floor(x);
/** あみめ（V の じ）の あかるさ。シェーダーの knitTone と おなじ しき */
function knitTone(x: number, y: number) {
  const cx = Math.abs(fr(x) - 0.5) * 2, row = fr(y + cx * 0.55);
  return 0.66 + 0.42 * step(0, 0.3, row) * step(1, 0.7, row) * step(0.02, 0.2, cx) * step(1, 0.86, cx);
}
let seeds = 1;

export const plain = (color: string, rough = 0.5, extra: THREE.MeshPhysicalMaterialParameters = {}) =>
  new THREE.MeshPhysicalMaterial({ color, roughness: rough, ...extra });
export const glow = (color: string, strength = 1) =>
  new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength) });

/** さんかくを ますごとに わける */
function tiles(geo: THREE.BufferGeometry, size: number): THREE.BufferAttribute[] {
  const P = geo.getAttribute("position"), ix = geo.getIndex()!, by = new Map<string, number[]>();
  for (let i = 0; i < ix.count; i += 3) {
    const a = ix.getX(i);
    const key = [P.getX(a), P.getY(a), P.getZ(a)].map((v) => Math.floor(v / size)).join();
    if (!by.has(key)) by.set(key, []);
    by.get(key)!.push(a, ix.getX(i + 1), ix.getX(i + 2));
  }
  return [...by.values()].map((v) => new THREE.BufferAttribute(new Uint32Array(v), 1));
}
/** めんを おいて かえす。フェルトなら せんいも うえる */
export function put(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos: P3 = [0, 0, 0], rot: P3 = [0, 0, 0]): THREE.Mesh {
  if (!geo.getAttribute("rest")) geo.setAttribute("rest", geo.getAttribute("position").clone());
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(...pos);
  mesh.rotation.set(...rot);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  const spec = mat.userData.fibre as FibreSpec | undefined;
  if (spec) {
    for (const ix of spec.tile ? tiles(geo, spec.tile) : [geo.getIndex()!]) {
      const f = new Fibres(geo, spec, seeds++, 1, ix);
      f.refresh();
      // もとの めんが じぶんで ひかる ぶんを、せんいにも つたえる
      const fm = f.mesh.material as THREE.MeshStandardMaterial, base = mat as THREE.MeshStandardMaterial;
      fm.emissive = base.emissive;
      f.mesh.onBeforeRender = () => void (fm.emissiveIntensity = base.emissiveIntensity);
      f.mesh.renderOrder = 1;
      mesh.add(f.mesh);
      ((geo.userData.fibres ??= []) as Fibres[]).push(f);
    }
  }
  parent.add(mesh);
  return mesh;
}
export function group(parent: THREE.Object3D, pos: P3 = [0, 0, 0], rot: P3 = [0, 0, 0]): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...pos);
  g.rotation.set(...rot);
  parent.add(g);
  return g;
}

export function ball(rx: number, ry = rx, rz = rx, w = 64, h = 44): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, w, h);
  g.scale(rx, ry, rz);
  return g;
}
/** ろくろ。[はんけい, たかさ] の せんを なめらかに まわす */
export function lathe(pts: [number, number][], sx = 1, sz = 1, seg = 48): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, "centripetal");
  const g = new THREE.LatheGeometry(c.getPoints(pts.length * 7).map((p) => new THREE.Vector2(Math.max(0.0001, p.x), p.y)), seg);
  g.scale(sx, 1, sz);
  g.computeVertexNormals();
  return g;
}

/** せんに そった くだ。update で まげられる。りょうはしは まるく とじる */
export class Tube {
  geo = new THREE.BufferGeometry();
  private rest = false;
  constructor(
    readonly rings: number,
    readonly seg = 18,
    readonly cap = 5,
    readonly arc: [number, number] = [0, Math.PI * 2],
  ) {
    const R = rings + 2 * cap;
    const n = R * (seg + 1);
    for (const [k, w] of [["position", 3], ["normal", 3], ["uv", 2], ["color", 3]] as const)
      this.geo.setAttribute(k, new THREE.BufferAttribute(new Float32Array(n * w), w));
    const idx: number[] = [];
    for (let i = 0; i < R - 1; i++)
      for (let j = 0; j < seg; j++) {
        const a = i * (seg + 1) + j;
        idx.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1);
      }
    this.geo.setIndex(idx);
  }
  /** at(u): ばしょ、rad(u): ふとさ、tint(u, ひだりまわりの かくど, はしの まるみの さき -1〜1): いろ */
  update(at: (u: number) => P3, rad: (u: number) => number, o: { tint?: (u: number, a: number, e: number) => THREE.Color; flat?: number } = {}): this {
    const pos = this.geo.getAttribute("position") as THREE.BufferAttribute;
    const nor = this.geo.getAttribute("normal") as THREE.BufferAttribute;
    const uv = this.geo.getAttribute("uv") as THREE.BufferAttribute;
    const col = this.geo.getAttribute("color") as THREE.BufferAttribute;
    const p = new THREE.Vector3(), q = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3(), U = new THREE.Vector3(), N = new THREE.Vector3();
    const flat = o.flat ?? 1;
    let k = 0;
    const R = this.rings + 2 * this.cap;
    for (let i = 0; i < R; i++) {
      const head = i < this.cap, tail = i >= this.cap + this.rings;
      const u = head ? 0 : tail ? 1 : (i - this.cap) / (this.rings - 1);
      p.set(...at(u));
      T.set(...at(Math.min(1, u + 0.01))).sub(q.set(...at(Math.max(0, u - 0.01)))).normalize();
      S.set(0, 1, 0);
      if (Math.abs(T.y) > 0.95) S.set(0, 0, 1);
      S.cross(T).normalize();
      U.crossVectors(T, S).normalize();
      const r = Math.max(1e-4, rad(u));
      // はしは はんきゅうで とじる
      const c = head ? (Math.PI / 2) * (i / this.cap) : tail ? (Math.PI / 2) * (1 - (i - this.cap - this.rings + 1) / this.cap) : Math.PI / 2;
      const rr = r * Math.sin(c), off = (head ? -1 : 1) * r * Math.cos(c);
      if (head || tail) p.addScaledVector(T, off);
      for (let j = 0; j <= this.seg; j++) {
        const a = this.arc[0] + ((this.arc[1] - this.arc[0]) * j) / this.seg;
        const cs = Math.cos(a), sn = Math.sin(a);
        N.set(0, 0, 0).addScaledVector(S, cs).addScaledVector(U, sn * flat);
        pos.setXYZ(k, p.x + N.x * rr, p.y + N.y * rr, p.z + N.z * rr);
        N.multiplyScalar(Math.sin(c)).addScaledVector(T, (head ? -1 : 1) * Math.cos(c)).normalize();
        nor.setXYZ(k, N.x, N.y, N.z);
        uv.setXY(k, j / this.seg, u);
        if (o.tint) {
          const h = o.tint(u, a, (head ? -1 : 1) * Math.cos(c));
          col.setXYZ(k, h.r, h.g, h.b);
        }
        k++;
      }
    }
    pos.needsUpdate = nor.needsUpdate = col.needsUpdate = uv.needsUpdate = true;
    if (!this.rest) {
      this.geo.setAttribute("rest", pos.clone());
      this.rest = true;
    }
    for (const f of (this.geo.userData.fibres ?? []) as Fibres[]) f.refresh();
    return this;
  }
}
/** うごかない くだ */
export function tube(pts: P3[], radius: number | number[], rings = 20, seg = 16): THREE.BufferGeometry {
  const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const rs = Array.isArray(radius) ? radius : [radius, radius];
  const rad = (u: number) => {
    const x = u * (rs.length - 1), i = Math.min(rs.length - 2, Math.floor(x));
    return rs[i] + (rs[i + 1] - rs[i]) * (x - i);
  };
  return new Tube(rings, seg).update((u) => c.getPoint(u).toArray() as P3, rad).geo;
}
/** うでなどを d の ほうこうへ むける（もとは した むき） */
const DOWN = new THREE.Vector3(0, -1, 0);
export const aim = (o: THREE.Object3D, d: P3) => o.quaternion.setFromUnitVectors(DOWN, new THREE.Vector3(...d).normalize());
