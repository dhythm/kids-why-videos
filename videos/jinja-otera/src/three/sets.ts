// セット（とりい・おやしろ・さんもん・ほんどう・かねつきどう・やまと うみと ごしんぼく）
import * as THREE from "three";

/** ひかりの しかけ。なんども かく たびに ばしょを すこし かえる */
export type Rig = { jitter: (sun: [number, number], sky: [number, number]) => void };
import { strandPoints, type RopeSpec } from "../lib/rope";
import { roofPoint, type RoofSpec } from "../lib/roof";
import { ball, clamp01, ell, felt, geoOnce, glow, grp, join, lathe, merge, mix, place, rng, sculpt, shiny, tube, type V3 } from "./kit";

const C = (h: string) => new THREE.Color(h);

/** うえと したの いろの そら */
export function sky(scene: THREE.Scene, top: string, bottom: string, fog?: [number, number]) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { a: { value: C(top) }, b: { value: C(bottom) } },
    vertexShader: "varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "uniform vec3 a,b; varying vec3 p; void main(){ gl_FragColor=vec4(mix(b,a,smoothstep(-.02,.42,normalize(p).y)),1.); }",
  });
  const s = new THREE.Mesh(new THREE.SphereGeometry(70, 32, 20), m);
  s.name = "sky";
  scene.add(s);
  if (fog) scene.fog = new THREE.Fog(bottom, ...fog);
}

export function lights(scene: THREE.Scene, o: { sun?: V3; color?: string; power?: number; sky?: string; ground?: string; amb?: number; span?: number; at?: V3 } = {}) {
  const { sun = [5, 8, 6], color = "#ffe7c2", power = 3.1, sky: s = "#cfe6ff", ground = "#c9a27a", amb = 1.55, span = 7, at = [0, 0, 0] } = o;
  scene.add(new THREE.HemisphereLight(s, ground, amb * 0.42));
  const d = new THREE.DirectionalLight(color, power);
  d.position.set(at[0] + sun[0], at[1] + sun[1], at[2] + sun[2]);
  d.target.position.set(...at);
  d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048);
  d.shadow.radius = 2;
  d.shadow.normalBias = 0.03;
  d.shadow.bias = -0.0004;
  Object.assign(d.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 40 });
  scene.add(d, d.target);
  // そらの ひかり：いろいろな むきから かげを つくって へいきんする（すきまが しぜんに くらく なる）
  const k = new THREE.DirectionalLight(s, amb * 0.58 * 1.5);
  k.target = d.target;
  k.castShadow = true;
  k.shadow.mapSize.set(1024, 1024);
  k.shadow.radius = 3;
  k.shadow.normalBias = 0.05;
  k.shadow.bias = -0.0006;
  Object.assign(k.shadow.camera, { left: -span, right: span, top: span, bottom: -span, near: 0.5, far: 40 });
  scene.add(k);
  const home = d.position.clone(), dir = new THREE.Vector3(...sun).normalize();
  const a = new THREE.Vector3(0, 1, 0).cross(dir).normalize(), b = dir.clone().cross(a);
  const rig: Rig = { jitter: ([u, v], [p, q]) => {
    const r = 0.55 * Math.sqrt(u);
    d.position.copy(home).addScaledVector(a, r * Math.cos(v * 6.28318)).addScaledVector(b, r * Math.sin(v * 6.28318));
    const w = Math.sqrt(p) * 0.97, y = Math.sqrt(1 - w * w);
    k.position.set(at[0] + 14 * w * Math.cos(q * 6.28318), at[1] + 14 * y, at[2] + 14 * w * Math.sin(q * 6.28318));
  } };
  scene.userData.rig = rig;
}

/** わたの くも */
export function cloud(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("cloud", () => sculpt(join(0.3, ell([0, 0, 0], [1.1, 0.42, 0.45]), ell([-0.75, -0.05, 0], [0.6, 0.3, 0.35]), ell([0.8, -0.04, 0], [0.65, 0.32, 0.35]), ell([0.25, 0.3, 0], [0.55, 0.4, 0.38]), ell([-0.35, 0.22, 0], [0.45, 0.34, 0.35])), [-1.6, -0.6, -0.7], [1.6, 0.9, 0.7], 48)), "#fffdf6", { fuzz: 0.09, dens: 0.35, mottle: 0.05 });
  return g;
}


type Item = { geo: THREE.BufferGeometry; m: THREE.Matrix4; color?: THREE.Color };
const S = [-1, 1];
const STRAW = "#e2bd6c";
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/** まつの はの かたまり（はんけい 1 の はんまる。うえを むく） */
const needles = (seed: number) => geoOnce(`needles${seed}`, () => {
  const r = rng(seed), items: Item[] = [], cols = ["#2f7d46", "#3f9552", "#56a85a", "#2a6b43"];
  const leaf = tube([[0, 0, 0], [0.012, 0.22, 0], [0, 0.44, 0]], [0.013, 0.012, 0.003], 4, 4);
  for (let i = 0; i < 170; i++) {
    const y = r(0.02, 1), a = i * 2.39996, w = Math.sqrt(1 - y * y), k = r(0.35, 0.62);
    const d = new THREE.Vector3(Math.cos(a) * w, y, Math.sin(a) * w);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().add(new THREE.Vector3(r(-0.35, 0.35), 0.25, r(-0.35, 0.35))).normalize());
    items.push({ geo: leaf, m: new THREE.Matrix4().compose(d.multiplyScalar(k), q, new THREE.Vector3(1, r(0.8, 1.15), 1)), color: C(cols[i % 4]) });
  }
  return merge(items);
});
export function pineTuft(parent: THREE.Object3D, p: V3, rot: V3, s: number, seed = 1) {
  const m = felt(parent, needles(seed % 3), "#ffffff", { vc: true, fuzz: 0 }, p, rot);
  felt(m, geoOnce("pcore", () => ball(0.36, 0.3, 0.36, 18)), "#2f7446", { fuzz: 0.03 }, [0, 0.08, 0]);
  m.scale.setScalar(s);
  return m;
}

const ropeGeo = (o: RopeSpec, seg = 90) => merge(Array.from({ length: o.strands }, (_, i) => {
  const pts = strandPoints(i, o, 64), n = 8;
  return { geo: tube(pts, Array.from({ length: n + 1 }, (_, k) => mix(o.r0, o.r1, k / n) * 0.56), seg, 9), m: place([0, 0, 0]) };
}));
/** しで（かみの ジグザグ） */
export function shide(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p);
  g.scale.setScalar(s);
  felt(g, geoOnce("shide", () => merge([0, 1, 2, 3].map((i) => ({ geo: box(0.15, 0.17, 0.012), m: new THREE.Matrix4().makeShear(0, 0, -0.35, 0, 0, 0).premultiply(place([(i % 2 ? 0.075 : -0.005) + 0.02 * i, -0.09 - i * 0.135, 0.012 * i])) })))), "#fffefa", { fuzz: 0.004, dens: 1.2, mottle: 0.03 });
  return g;
}

/** しめなわ（みぎが ふとい）。deco で だいだい・うらじろを つけると しめかざり */
export function makeShimenawa(parent: THREE.Object3D, o: { len: number; r0: number; r1: number; sag?: number; deco?: boolean; shides?: number; p: V3; size?: number }) {
  const g = grp(parent, o.p), { len, r0, r1, sag = 0, size = 1 } = o;
  const spec: RopeSpec = { len, turns: Math.round(len / ((r0 + r1) * 1.9)), r0, r1, sag, strands: 3 };
  felt(g, ropeGeo(spec, 130), STRAW, { fuzz: 0.02, dens: 0.7, mottle: 0.3 });
  const yAt = (u: number) => -sag * 4 * u * (1 - u), rad = (u: number) => mix(r0, r1, u);
  // わらの けば・さがり
  const r = rng(9), hair = tube([[0, 0, 0], [0.01, 0.07, 0.01], [0.03, 0.14, 0.02]], [0.006, 0.005, 0.002], 4, 4), items: Item[] = [], cols = ["#f0d490", "#d9b05c", "#e8c678"].map(C);
  for (let i = 0; i < 90; i++) { const u = r(0.02, 0.98), a = r(0, 6.28), q = rad(u) * 0.95; items.push({ geo: hair, m: place([(u - 0.5) * len, yAt(u) + Math.cos(a) * q, Math.sin(a) * q], [a, 0, r(-1.5, -0.9)], size), color: cols[i % 3] }); }
  const straw = tube([[0, 0, 0], [0, -0.25, 0], [0, -0.5, 0]], [0.012, 0.011, 0.006], 4, 5);
  const at = (o.shides ?? 4), hang = Array.from({ length: at - 1 }, (_, i) => (i + 1) / at);
  for (const u of hang) for (let i = 0; i < 34; i++) items.push({ geo: straw, m: place([(u - 0.5) * len + r(-0.045, 0.045) * size, yAt(u) - rad(u) * 0.8, r(-0.04, 0.05) * size], [r(-0.1, 0.1), 0, r(-0.16, 0.16)], size * r(0.8, 1.05)), color: cols[i % 3] });
  // みぎの はしの わらの ふさ
  for (let i = 0; i < 46; i++) { const a = r(0, 6.28), q = Math.sqrt(r(0, 1)) * r1 * 0.75; items.push({ geo: straw, m: place([len / 2 - 0.03, yAt(1) + Math.cos(a) * q, Math.sin(a) * q], [0, 0, Math.PI / 2 + r(-0.2, 0.2)], size * r(0.45, 0.62)), color: cols[i % 3] }); }
  felt(g, merge(items), "#ffffff", { vc: true, fuzz: 0 });
  const papers = Array.from({ length: at }, (_, i) => { const u = (i + 0.5) / at; return shide(g, [(u - 0.5) * len, yAt(u) - rad(u) * 0.7, rad(u) * 0.75 + 0.02], size); });
  if (o.deco) {
    const d = grp(g, [0, 0.0, r1 + 0.05]);
    for (const s of S) {
      const l = grp(d, [s * 0.05, -0.02, 0], [0, 0, s * 0.95]);
      felt(l, geoOnce("ura", () => { const it: Item[] = [{ geo: tube([[0, 0, 0], [0, -0.52, 0.01]], [0.014, 0.006], 5, 6), m: place([0, 0, 0]) }]; for (let i = 0; i < 9; i++) for (const k of S) it.push({ geo: ball(0.024, (0.125 * (1.05 - i / 11)), 0.01, 10), m: place([k * 0.07 * (1.05 - i / 11), -0.08 - i * 0.05, 0.005], [0, 0, k * 0.95]) }); return merge(it); }), "#4c9a52", { fuzz: 0.005 });
    }
    felt(d, geoOnce("dai", () => sculpt(join(0.03, ell([0, 0, 0], [0.135, 0.125, 0.13])), [-0.16, -0.16, -0.16], [0.16, 0.16, 0.16], 32)), "#f58a1f", { fuzz: 0.01, mottle: 0.12 }, [0, -0.02, 0.09]);
    felt(d, geoOnce("daih", () => ball(0.026, 0.02, 0.026, 10)), "#5b8a3a", { fuzz: 0.004 }, [0, 0.105, 0.1]);
    for (const s of S) felt(d, geoOnce("dail", () => ball(0.09, 0.038, 0.012, 16)), "#3f8f4a", { fuzz: 0.006 }, [s * 0.085, 0.125, 0.1], [0, 0, s * 0.35]);
  }
  return { root: g, sway: (t: number, k = 1) => papers.forEach((m, i) => { m.rotation.z = 0.07 * k * Math.sin(t * 2.2 + i * 0.8); m.rotation.y = 0.2 * k * Math.sin(t * 1.6 + i); }) };
}

/** ふわふわ おちる ゆき */
export function makeSnowfall(parent: THREE.Object3D, n: number, seed: number, size: V3, at: V3 = [0, 0, 0]) {
  const r = rng(seed), d = Array.from({ length: n }, () => ({ x: r(-0.5, 0.5), y: r(0, 1), z: r(-0.5, 0.5), s: r(0.018, 0.042), v: r(0.4, 0.75), a: r(0, 6.28) }));
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#ffffff", emissiveIntensity: 0.25 }), n);
  m.frustumCulled = false;
  parent.add(m);
  return (t: number) => {
    d.forEach((q, i) => { const y = (((q.y - (t * q.v) / size[1]) % 1) + 1) % 1; m.setMatrixAt(i, place([at[0] + q.x * size[0] + 0.15 * Math.sin(t * 1.3 + q.a), at[1] + y * size[1], at[2] + q.z * size[2]], [0, 0, 0], q.s)); });
    m.instanceMatrix.needsUpdate = true;
  };
}

/** ぱっと ひろがる ひかりの わ */
export function makeRings(parent: THREE.Object3D, n: number, color: string, r = 1) {
  const g = grp(parent);
  const arcs = Array.from({ length: n }, () => glow(g, geoOnce("gring", () => new THREE.TorusGeometry(1, 0.03, 10, 64)), color, [0, 0, 0], 0.9));
  return { root: g, set: (t: number, from: number, gap: number, life: number) => arcs.forEach((m, i) => { const k = (t - from - i * gap) / life; m.visible = k > 0 && k < 1; m.scale.setScalar(Math.max(0.01, r * (0.2 + 0.8 * k))); (m.material as THREE.MeshBasicMaterial).opacity = 0.9 * Math.sin(clamp01(k) * Math.PI); }) };
}
/** きらきら ほし */
export function makeSparkles(parent: THREE.Object3D, n: number, seed: number, size: V3, at: V3) {
  const r = rng(seed);
  const star = geoOnce("star4", () => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, k = i % 2 ? 0.32 : 1; if (i) s.lineTo(Math.sin(a) * k, Math.cos(a) * k); else s.moveTo(0, 1); } return new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); });
  const d = Array.from({ length: n }, () => ({ m: glow(parent, star, "#ffe48a", [at[0] + r(-0.5, 0.5) * size[0], at[1] + r(-0.5, 0.5) * size[1], at[2] + r(-0.5, 0.5) * size[2]]), a: r(0, 6.28), s: r(0.05, 0.1) }));
  return (t: number, k: number) => d.forEach(({ m, a, s }) => { const q = k * Math.max(0, Math.sin(t * 3 + a)); m.visible = q > 0.03; m.scale.setScalar(s * q + 0.001); m.rotation.z = 0.3 * Math.sin(t + a); });
}


// ---------- この 動画の たてもの ----------
const RED = "#e2503a", BLACK = "#4a3f4c", WOOD = "#a8744a", DARK = "#7d5238", STONE = "#b9bcc6", F = { fuzz: 0.012, mottle: 0.16 };
const post = (r: number, h: number) => geoOnce(`post${r}|${h}`, () => new THREE.CylinderGeometry(r * 0.94, r, h, 26));

/** くさの じめんと いしの みち */
export function ground(scene: THREE.Object3D, o: { grass?: string; paths?: [number, number][]; z0?: number } = {}) {
  const g = new THREE.PlaneGeometry(60, 46, 110, 84); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) - 10; P.setZ(i, z); P.setY(i, 0.35 * Math.sin(x * 0.5 + 1) * Math.cos(z * 0.45) * clamp01((-z - 6) / 6)); }
  g.computeVertexNormals();
  felt(scene, g, o.grass ?? "#9bcf74", { fuzz: 0.05, dens: 0.3, mottle: 0.22 });
  for (const [x, w] of o.paths ?? [[0, 1]]) {
    const r = rng(Math.round(x * 10) + 40), it: Item[] = [], cols = ["#d9d4c8", "#cfcabd", "#e3dfd4"].map(C);
    for (let j = 0; j < 13; j++) for (const k of S) it.push({ geo: ball(0.47, 0.055, 0.34, 18), m: place([x + k * 0.47 * w + r(-0.04, 0.04), 0.03, (o.z0 ?? 3.4) - j * 0.75 + (k > 0 ? 0.2 : 0)], [0, r(-0.12, 0.12), 0], [w, 1, r(0.92, 1.05)]), color: cols[Math.floor(r(0, 3))] });
    felt(scene, merge(it), "#ffffff", { vc: true, fuzz: 0.014 });
  }
}
/** まるい き */
export function tree(parent: THREE.Object3D, p: V3, s: number, color = "#6cae5c") {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("trunk", () => tube([[0, -0.1, 0], [0, 0.8, 0]], [0.13, 0.09], 6, 10)), "#9a6a48", { fuzz: 0.015 });
  felt(g, geoOnce("crown", () => sculpt(join(0.15, ell([0, 1.15, 0], [0.62, 0.52, 0.55]), ell([0.1, 1.65, 0], [0.45, 0.42, 0.42]), ell([-0.35, 1.35, 0.1], [0.4, 0.36, 0.38])), [-0.95, 0.4, -0.75], [0.8, 2.25, 0.75], 40)), color, { fuzz: 0.06, dens: 0.45, mottle: 0.3 });
}
/** すぎの き（とがった かたち） */
export function sugi(parent: THREE.Object3D, p: V3, s: number, color = "#4f9462") {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("strunk", () => tube([[0, -0.1, 0], [0, 0.6, 0]], 0.1, 6, 10)), "#8a5a3e", { fuzz: 0.015 });
  felt(g, geoOnce("sugi", () => sculpt(join(0.12, ell([0, 0.75, 0], [0.58, 0.34, 0.55]), ell([0, 1.2, 0], [0.46, 0.34, 0.44]), ell([0, 1.65, 0], [0.34, 0.33, 0.33]), ell([0, 2.08, 0], [0.19, 0.32, 0.19])), [-0.75, 0.3, -0.7], [0.75, 2.5, 0.7], 44)), color, { fuzz: 0.055, dens: 0.45, mottle: 0.3 });
}
/** うしろの やまと もり */
export function backdrop(scene: THREE.Object3D, seed = 3, z = -8) {
  for (const [x, dz, s, c] of [[-13, -14, 11, "#a9d3b4"], [2, -17, 14, "#b9dcc6"], [15, -13, 10, "#9fccab"]] as const) felt(scene, geoOnce("yama", () => ball(1, 0.48, 0.5, 40)), c, { fuzz: 0.012, dens: 0.12, mottle: 0.1 }, [x, -0.8, z + dz]).scale.setScalar(s);
  const r = rng(seed);
  for (let i = 0; i < 15; i++) { const x = -10.5 + i * 1.5 + r(-0.3, 0.3), q: V3 = [x, 0, z + r(-1.6, 0.3)]; if (i % 3) sugi(scene, q, r(1.3, 1.8), ["#4f9462", "#5ba36a", "#458a5c"][i % 3]); else tree(scene, q, r(1.3, 1.7), ["#7fbb63", "#6cae5c"][i % 2]); }
}

/** そった かわらやね */
export function roof(parent: THREE.Object3D, o: RoofSpec & { color: string; rib: string; ribs?: number; edge?: string }, p: V3) {
  const g = grp(parent, p), per = 96, rows = 14, pos: number[] = [], idx: number[] = [];
  const edge = (i: number): [number, number] => { const u = ((i % per) / per) * 4, k = Math.floor(u), f = (u - k) * 2 - 1; return ([[f, 1], [1, -f], [-f, -1], [-1, f]] as [number, number][])[k]; };
  const ring = (fn: (sx: number, sz: number) => V3) => { for (let i = 0; i <= per; i++) pos.push(...fn(...edge(i))); };
  ring((sx, sz) => [sx * 0.02, -0.02, sz * 0.02]);
  ring((sx, sz) => { const q = roofPoint(o, sx, sz, 0); return [q[0] * 0.94, q[1] - 0.16, q[2] * 0.94]; });
  ring((sx, sz) => { const q = roofPoint(o, sx, sz, 0); return [q[0], q[1] - 0.1, q[2]]; });
  for (let j = 0; j <= rows; j++) ring((sx, sz) => roofPoint(o, sx, sz, j / rows));
  for (let j = 0; j < rows + 3; j++) for (let i = 0; i < per; i++) { const a = j * (per + 1) + i, b = a + per + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  felt(g, geo, o.color, { fuzz: 0.018, mottle: 0.2 });
  // かわらの すじ
  const n = o.ribs ?? 15, it: Item[] = [];
  const rib = (sx: number, sz: number, r = 0.034) => it.push({ geo: tube(Array.from({ length: 8 }, (_, j) => { const q = roofPoint(o, sx, sz, j / 7.3); return [q[0], q[1] + 0.012, q[2]] as V3; }), r, 14, 7), m: place([0, 0, 0]) });
  for (let i = 1; i < n; i++) for (const s of S) rib(-1 + (2 * i) / n, s);
  const m = Math.max(4, Math.round((n * o.b) / o.a));
  for (let i = 1; i < m; i++) for (const s of S) rib(s, -1 + (2 * i) / m);
  for (const a of S) for (const b of S) rib(a, b, 0.065);
  felt(g, merge(it), o.rib, { fuzz: 0.009, mottle: 0.15 });
  // むね
  felt(g, tube([[-o.c - 0.08, o.h + 0.07, 0], [0, o.h + 0.03, 0], [o.c + 0.08, o.h + 0.07, 0]], 0.12, 20, 12), o.edge ?? o.rib, { fuzz: 0.014 });
  return g;
}

/** とりい。rope で しめなわ */
export function makeTorii(parent: THREE.Object3D, p: V3, s = 1, rope = true) {
  const t = grp(parent, p); t.scale.setScalar(s);
  for (const k of S) {
    felt(t, geoOnce("hashira", () => new THREE.CylinderGeometry(0.17, 0.2, 3.5, 28)), RED, F, [k * 1.55, 1.75, 0]);
    felt(t, geoOnce("nemaki", () => new THREE.CylinderGeometry(0.23, 0.25, 0.4, 28)), BLACK, F, [k * 1.55, 0.2, 0]);
  }
  felt(t, box(3.8, 0.24, 0.2), RED, F, [0, 2.85, 0]);
  felt(t, box(0.3, 0.45, 0.16), RED, F, [0, 3.2, 0]);
  const curve = (y: number, w: number): V3[] => [[-w, y + 0.2, 0], [-w * 0.5, y + 0.04, 0], [0, y, 0], [w * 0.5, y + 0.04, 0], [w, y + 0.2, 0]];
  felt(t, tube(curve(3.55, 2.25), 0.17, 40, 14), RED, F);
  felt(t, tube(curve(3.76, 2.4), 0.12, 40, 14), BLACK, F);
  const shime = rope ? makeShimenawa(t, { len: 3.05, r0: 0.09, r1: 0.18, sag: 0.13, shides: 4, p: [0, 2.6, 0.22], size: 1.25 }) : null;
  return { root: t, sway: (q: number) => shime?.sway(q) };
}

/** おやしろ（ちぎ・かつおぎの ある やね、すず、おさいせんばこ） */
export function makeHaiden(parent: THREE.Object3D, p: V3, s = 1) {
  const y = grp(parent, p); y.scale.setScalar(s);
  felt(y, box(4.3, 0.36, 2.9), STONE, F, [0, 0.18, 0.1]);
  for (const k of [0, 1]) felt(y, box(1.9, 0.18, 0.34), "#c9ccd4", F, [0, 0.27 - k * 0.17, 1.7 + k * 0.32]);
  felt(y, box(3.3, 1.75, 1.5), "#fff1d8", F, [0, 1.25, -0.35]);
  for (const k of [-1.65, -0.72, 0.72, 1.65]) { felt(y, post(0.09, 1.9), RED, F, [k, 1.3, 0.45]); }
  for (const k of S) felt(y, post(0.1, 1.95), RED, F, [k * 1.05, 1.3, 1.25]);
  felt(y, box(3.6, 0.16, 0.18), RED, F, [0, 2.15, 0.47]); felt(y, box(2.5, 0.16, 0.18), RED, F, [0, 2.12, 1.25]);
  felt(y, box(1.3, 1.45, 0.06), DARK, F, [0, 1.1, 0.42]);
  const lat: Item[] = []; for (let i = 0; i < 7; i++) lat.push({ geo: box(0.05, 1.3, 0.04), m: place([-0.54 + i * 0.18, 1.1, 0.47]) }); for (let i = 0; i < 6; i++) lat.push({ geo: box(1.2, 0.05, 0.04), m: place([0, 0.55 + i * 0.22, 0.47]) });
  felt(y, merge(lat), "#c98f5c", { fuzz: 0.005 });
  roof(y, { a: 2.55, b: 1.95, c: 1.75, h: 1.25, lift: 0.28, color: "#6aa08e", rib: "#7fb5a2", ribs: 19 }, [0, 2.3, 0.1]);
  // ちぎと かつおぎ
  for (const k of S) for (const q of S) felt(y, box(0.09, 0.95, 0.07), "#d9a968", F, [k * 1.72, 3.86, 0.1 + q * 0.17], [q * 0.62, 0, 0]);
  for (let i = 0; i < 4; i++) felt(y, geoOnce("katsuo", () => tube([[0, 0, -0.24], [0, 0, 0.24]], 0.075, 6, 12)), "#d9a968", F, [-0.9 + i * 0.6, 3.76, 0.1]);
  const shime = makeShimenawa(y, { len: 2.0, r0: 0.05, r1: 0.105, sag: 0.08, shides: 4, p: [0, 1.99, 1.38], size: 0.72 });
  // すずと つな
  const bell = grp(y, [0, 1.95, 1.15]);
  felt(bell, geoOnce("suzu", () => ball(0.13, 0.13, 0.13, 22)), "#f3c44d", { fuzz: 0.004 }, [0, -0.1, 0]);
  felt(bell, geoOnce("tsuna", () => tube([[0, -0.2, 0], [0.02, -0.7, 0.02], [0, -1.15, 0]], [0.045, 0.05, 0.06], 14, 10)), "#f0f0f0", { fuzz: 0.012 });
  felt(bell, geoOnce("tsunar", () => tube([[0.04, -0.2, 0.03], [-0.03, -0.45, 0.05], [0.06, -0.7, 0.05], [-0.03, -0.95, 0.05], [0.04, -1.15, 0.04]], 0.024, 24, 8)), RED, { fuzz: 0.008 });
  saisen(y, [0, 0.36, 1.35], 0.8);
  return { root: y, sway: (t: number, ring = 0) => { shime.sway(t, 0.7); bell.rotation.z = 0.02 * Math.sin(t * 1.7) + 0.16 * ring * Math.sin(t * 13); } };
}
export function saisen(parent: THREE.Object3D, p: V3, s = 1) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, box(1.1, 0.42, 0.5), "#b57c4e", { fuzz: 0.01, mottle: 0.3 }, [0, 0.21, 0]);
  const it: Item[] = []; for (let i = 0; i < 9; i++) it.push({ geo: box(0.05, 0.05, 0.5), m: place([-0.48 + i * 0.12, 0.45, 0]) }); for (const k of S) it.push({ geo: box(1.16, 0.08, 0.06), m: place([0, 0.44, k * 0.25]) });
  felt(g, merge(it), "#94603a", { fuzz: 0.006, mottle: 0.3 });
}
/** こまいぬの いしの だい */
export function pedestal(parent: THREE.Object3D, p: V3) {
  const g = grp(parent, p);
  felt(g, box(1.0, 0.2, 0.9), "#a9adb8", F, [0, 0.1, 0]); felt(g, box(0.8, 0.5, 0.72), STONE, F, [0, 0.42, 0]); felt(g, box(0.94, 0.14, 0.84), "#c6c9d2", F, [0, 0.72, 0]);
}
export const PED = 0.79;

/** おてらの さんもん（おおきな かわらやねの もん） */
export function makeSanmon(parent: THREE.Object3D, p: V3, s = 1) {
  const g = grp(parent, p); g.scale.setScalar(s);
  for (const x of [-1.75, -0.95, 0.95, 1.75]) for (const z of S) { felt(g, geoOnce("mstone", () => new THREE.CylinderGeometry(0.24, 0.28, 0.16, 24)), STONE, F, [x, 0.08, z * 0.55]); felt(g, post(0.14, 2.6), WOOD, { ...F, mottle: 0.3 }, [x, 1.4, z * 0.55]); }
  for (const z of S) { felt(g, box(4.0, 0.2, 0.18), DARK, F, [0, 2.3, z * 0.55]); felt(g, box(4.2, 0.18, 0.24), WOOD, F, [0, 2.62, z * 0.55]); }
  for (const k of S) { felt(g, box(0.62, 2.1, 0.1), "#fbf0da", F, [k * 1.35, 1.25, 0]); felt(g, box(0.7, 0.34, 0.14), DARK, F, [k * 1.35, 0.3, 0]);
    // ひらいた とびら
    const d = grp(g, [k * 0.85, 0, 0], [0, k * 1.15, 0]); felt(d, box(0.8, 2.05, 0.08), "#8d5b3c", { ...F, mottle: 0.35 }, [-k * 0.4, 1.1, 0]);
    felt(d, merge([0.45, 1.1, 1.75].flatMap((y) => [0.18, 0.4, 0.62].map((x) => ({ geo: ball(0.045, 0.045, 0.03, 10), m: place([-k * x, y, 0.05]) })))), "#e9b949", { fuzz: 0.003 }); }
  // くみもの
  const it: Item[] = []; for (let i = 0; i < 9; i++) for (const z of S) { it.push({ geo: box(0.2, 0.14, 0.34), m: place([-1.9 + i * 0.475, 2.8, z * 0.62]) }, { geo: box(0.3, 0.1, 0.5), m: place([-1.9 + i * 0.475, 2.92, z * 0.72]) }); }
  felt(g, merge(it), "#c08a58", { fuzz: 0.008, mottle: 0.25 });
  roof(g, { a: 3.0, b: 1.75, c: 1.9, h: 1.35, lift: 0.42, color: "#5c6b86", rib: "#7484a2", ribs: 23 }, [0, 3.08, 0]);
  for (const k of S) felt(g, geoOnce(`shibi${k}`, () => sculpt(join(0.05, rod3([0, 0, 0], [k * 0.1, 0.24, 0], 0.13, 0.1), rod3([k * 0.1, 0.24, 0], [-k * 0.06, 0.42, 0], 0.09, 0.03)), [-0.32, -0.2, -0.2], [0.32, 0.52, 0.2], 30)), "#7484a2", F, [k * 1.95, 4.5, 0]);
  return g;
}
const rod3 = (a: V3, b: V3, ra: number, rb: number) => (x: number, y: number, z: number) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], k = clamp01(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2)); return Math.hypot(x - a[0] - d[0] * k, y - a[1] - d[1] * k, z - a[2] - d[2] * k) - mix(ra, rb, k); };

/** ほんどう（そと） */
export function makeHondo(parent: THREE.Object3D, p: V3, s = 1) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, box(5.4, 0.5, 3), STONE, F, [0, 0.25, 0]);
  felt(g, box(4.4, 1.7, 2), "#fbf0da", F, [0, 1.35, 0]);
  for (let i = 0; i < 6; i++) felt(g, post(0.1, 1.8), WOOD, F, [-2.2 + i * 0.88, 1.4, 1.12]);
  for (let i = 0; i < 5; i++) felt(g, box(0.66, 1.25, 0.06), i === 2 ? "#6b4630" : "#c79a68", F, [-1.76 + i * 0.88, 1.15, 1.03]);
  roof(g, { a: 3.5, b: 2.3, c: 1.7, h: 1.7, lift: 0.4, color: "#5c6b86", rib: "#7484a2", ribs: 21 }, [0, 2.4, 0]);
}

/** ほんどうの なか */
export function makeInside(scene: THREE.Scene) {
  sky(scene, "#8a5f42", "#a87850");
  lights(scene, { sun: [-3, 5.5, 7], color: "#ffdca6", power: 2.9, sky: "#ffe6c4", ground: "#b98a62", amb: 1.7, span: 5.5, at: [0, 0.8, 0] });
  felt(scene, box(14, 0.1, 10), "#c9cf8a", { fuzz: 0.012, dens: 0.8, mottle: 0.12 }, [0, -0.05, 0]);
  for (let i = 0; i < 5; i++) felt(scene, box(0.08, 0.02, 10), "#5f7a4c", { fuzz: 0.006 }, [-4.4 + i * 2.2, 0.01, 0]);
  felt(scene, box(14, 6, 0.2), "#b98052", { fuzz: 0.012, mottle: 0.35 }, [0, 3, -2.6]);
  for (const x of [-4.4, -2.1, 2.1, 4.4]) felt(scene, post(0.17, 6), "#8d5b3c", { ...F, mottle: 0.3 }, [x, 3, -2.1]);
  felt(scene, box(4, 3.7, 0.08), "#f4d58a", { fuzz: 0.012, mottle: 0.12 }, [0, 2.1, -2.42]);
  felt(scene, box(14, 0.26, 0.3), "#8d5b3c", F, [0, 4.0, -2.05]);
  // むらさきの まく
  for (const k of S) felt(scene, geoOnce(`maku${k}`, () => tube([[0, 3.95, 0], [k * 0.75, 3.62, 0.08], [k * 1.55, 3.2, 0.05], [k * 1.95, 2.4, 0]], [0.12, 0.2, 0.22, 0.14], 26, 12).scale(1, 1, 0.45)), "#8f6bb5", { fuzz: 0.016 }, [0, 0, -1.95]);
  felt(scene, box(3.4, 0.6, 1.5), "#7d4636", F, [0, 0.3, -1.3]); felt(scene, box(3.6, 0.1, 1.65), "#e9b949", { fuzz: 0.006 }, [0, 0.63, -1.3]);
  const flames = S.map((k) => {
    const c = grp(scene, [k * 1.35, 0.68, -0.8]);
    felt(c, geoOnce("cstand", () => lathe([[0.02, 0], [0.14, 0], [0.05, 0.06], [0.04, 0.3], [0.1, 0.36], [0.02, 0.37]])), "#e9b949", { fuzz: 0.003 });
    felt(c, geoOnce("candle", () => new THREE.CylinderGeometry(0.05, 0.05, 0.34, 18)), "#fffaf0", { fuzz: 0.004 }, [0, 0.53, 0]);
    // はな
    const v = grp(scene, [k * 1.95, 0, -0.75]);
    felt(v, geoOnce("vase", () => lathe([[0.02, 0], [0.13, 0], [0.18, 0.25], [0.09, 0.48], [0.13, 0.56], [0.02, 0.56]])), "#6fa7c9", { fuzz: 0.006 });
    const r = rng(k + 5);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = 0.06 + 0.16 * Math.sqrt(i / 9), y = 1.05 - q * 0.8 + r(-0.05, 0.05), e: V3 = [Math.cos(a) * q * 1.3, y, Math.sin(a) * q]; felt(v, tube([[0, 0.5, 0], e], 0.012, 4, 6), "#5fa05a", { fuzz: 0.003 }); felt(v, geoOnce("kiku", () => sculpt(join(0.02, ell([0, 0, 0], [0.095, 0.07, 0.095])), [-0.12, -0.1, -0.12], [0.12, 0.1, 0.12], 18)), ["#ffd45a", "#fffaf0", "#f2a3c0"][i % 3], { fuzz: 0.03, dens: 0.6 }, e); }
    return glow(c, geoOnce("flame", () => lathe([[0.002, 0], [0.035, 0.03], [0.04, 0.07], [0.015, 0.14], [0.002, 0.18]])), "#ffd56a", [0, 0.71, 0]);
  });
  return (t: number) => flames.forEach((f, i) => { f.scale.set(1 + 0.08 * Math.sin(t * 11 + i), 1 + 0.16 * Math.sin(t * 8.3 + i * 2), 1); });
}

/** かねつきどう。hit で つく */
export function makeBellTower(parent: THREE.Object3D, p: V3) {
  const g = grp(parent, p);
  felt(g, box(4.4, 0.5, 3.4), STONE, F, [0, 0.25, 0]);
  for (const x of S) for (const z of S) felt(g, tube([[x * 1.65, 0.45, z * 1.15], [x * 1.45, 3.3, z * 0.95]], 0.14, 8, 14), WOOD, { ...F, mottle: 0.3 });
  for (const z of S) felt(g, box(3.4, 0.2, 0.2), DARK, F, [0, 3.2, z * 0.95]);
  for (const x of S) felt(g, box(0.2, 0.2, 2.2), DARK, F, [x * 1.45, 3.2, 0]);
  felt(g, box(3.2, 0.22, 0.24), WOOD, F, [0, 3.3, 0]);
  roof(g, { a: 2.7, b: 2.1, c: 1.2, h: 1.35, lift: 0.4, color: "#5c6b86", rib: "#7484a2", ribs: 19 }, [0, 3.4, 0]);
  const bell = grp(g, [0.25, 3.15, 0]), br = "#6f9a86";
  felt(bell, geoOnce("bonsho", () => lathe([[0.02, -0.18], [0.3, -0.2], [0.46, -0.32], [0.53, -0.7], [0.56, -1.2], [0.62, -1.48], [0.62, -1.6], [0.52, -1.6], [0.48, -1.3], [0.02, -1.2]])), br, { fuzz: 0.008, mottle: 0.22 });
  for (const [y, r] of [[-0.62, 0.53], [-1.08, 0.565], [-1.4, 0.605]] as const) felt(bell, new THREE.TorusGeometry(r, 0.024, 8, 48).rotateX(Math.PI / 2), "#8db7a2", { fuzz: 0.004 }, [0, y, 0]);
  felt(bell, geoOnce("nyu", () => merge([0, 1, 2].flatMap((j) => Array.from({ length: 20 }, (_, i) => ({ geo: ball(0.028, 0.028, 0.028, 8), m: place([Math.cos((i / 20) * 6.2832) * (0.485 + j * 0.018), -0.42 - j * 0.07, Math.sin((i / 20) * 6.2832) * (0.485 + j * 0.018)]) }))))), "#8db7a2", { fuzz: 0.002 });
  felt(bell, geoOnce("ryuzu", () => new THREE.TorusGeometry(0.11, 0.04, 10, 28)), br, { fuzz: 0.004 }, [0, -0.1, 0]);
  shiny(bell, geoOnce("tsukiza", () => ball(0.04, 0.12, 0.12, 18)), "#a7cdb8", 0.6, [-0.585, -1.22, 0]);
  // しゅもく（よこに つるした き）
  const log = grp(g, [-1.05, 1.93, 0]);
  felt(log, geoOnce("shumoku", () => tube([[-0.75, 0, 0], [0.55, 0, 0]], 0.1, 12, 16)), "#c99a66", { fuzz: 0.01, mottle: 0.3 });
  const ropes = S.map((k) => felt(g, geoOnce("lrope", () => new THREE.CylinderGeometry(0.018, 0.018, 1, 8)), "#f0e2c0", { fuzz: 0.004 }, [-1.05 + k * 0.42, 2.6, 0]));
  /** back: うしろへ ひく（0〜1）、swing: かねの ゆれ */
  return { root: g, set: (back: number, swing: number) => {
    const x = -1.05 - 0.55 * back; log.position.set(x, 1.93 + 0.12 * back * back, 0);
    ropes.forEach((r, i) => { const a = -1.05 + S[i] * 0.42, b = x + S[i] * 0.42, y = log.position.y, l = Math.hypot(b - a, 3.25 - y); r.position.set((a + b) / 2, (3.25 + y) / 2, 0); r.scale.y = l; r.rotation.z = Math.atan2(a - b, 3.25 - y) * -1; });
    bell.rotation.z = swing;
  } };
}

/** ふたつの いりぐちが ならんだ まち（ひだり: じんじゃ、みぎ: おてら） */
export const JX = -3.3, OX = 3.5;
export function makeFork(scene: THREE.Scene) {
  sky(scene, "#5fb6f0", "#e2f4fb", [20, 54]);
  lights(scene, { sun: [-4.5, 8, 8], color: "#fff0cf", power: 3.4, sky: "#e2f0ff", ground: "#c6d6a0", amb: 1.95, span: 8.5, at: [0, 0.8, -1] });
  ground(scene, { paths: [[JX, 0.9], [OX, 0.9]], z0: 1.0 });
  // てまえの みち
  felt(scene, box(40, 0.05, 2.7), "#e6cf9f", { fuzz: 0.02, dens: 0.6, mottle: 0.14 }, [0, 0.015, 2.6]);
  const t = makeTorii(scene, [JX, 0, -0.9], 0.92), h = makeHaiden(scene, [JX, 0, -6.4], 0.95);
  makeSanmon(scene, [OX, 0, -1.2], 0.88); makeHondo(scene, [OX + 0.2, 0, -7.4], 1);
  backdrop(scene, 3, -11);
  for (const [x, z, s] of [[-6.6, -1.8, 1.4], [-7.4, -4, 1.7], [-0.2, -3.6, 1.35], [-5.9, -5.2, 1.5]] as const) sugi(scene, [x, 0, z], s);
  for (const [x, z, s, c] of [[0.35, -1.8, 1.0, "#f3aec6"], [7.2, -1.6, 1.35, "#8cc46a"], [7.6, -4.2, 1.6, "#6cae5c"], [0.4, -6, 1.6, "#7fbb63"]] as const) tree(scene, [x, 0, z], s, c);
  const cs = ([[-7, 7, -16, 1.5], [1, 8.4, -20, 1.9], [8, 6.8, -17, 1.5]] as const).map(([x, y, z, s]) => cloud(scene, [x, y, z], s));
  return (q: number) => { t.sway(q); h.sway(q); cs.forEach((c, i) => (c.position.x = [-7, 1, 8][i] + q * 0.08)); };
}
/** じんじゃの けいだい。rear なら おやしろから とりいの ほうを みた ばしょ */
export function makeShrineYard(scene: THREE.Scene, rear = false) {
  sky(scene, "#5fb6f0", "#e2f4fb", [18, 50]);
  lights(scene, { sun: [-4.5, 8, 7], color: "#fff0cf", power: 3.4, sky: "#e2f0ff", ground: "#c6d6a0", amb: 1.95, span: 7, at: [0, 0.8, 0] });
  ground(scene, { paths: [[0, 1]], z0: 3.6 });
  const t = makeTorii(scene, [0, 0, rear ? -4.6 : -0.4], rear ? 0.95 : 1), h = rear ? null : makeHaiden(scene, [0, 0, -6.6], 1.05);
  backdrop(scene, 8, rear ? -9.5 : -10.5);
  for (const [x, z, s] of [[-3.7, -2.4, 1.6], [3.8, -2.2, 1.7], [-5, -4.6, 2.0], [5.1, -4.8, 2.1], [-3.9, -7, 2.0], [4.0, -7.2, 2.0]] as const) sugi(scene, [x, 0, z], s);
  return (q: number) => { t.sway(q); h?.sway(q); };
}
/** おてらの けいだい。rear なら ほんどうから もんの ほうを みた ばしょ */
export function makeTempleYard(scene: THREE.Scene, rear = false) {
  sky(scene, "#74bff0", "#f1f3e6", [18, 50]);
  lights(scene, { sun: [4.5, 8, 7], color: "#ffedc6", power: 3.4, sky: "#e6f0ff", ground: "#d2cfa6", amb: 1.95, span: 7, at: [0, 0.8, 0] });
  ground(scene, { paths: [[0, 1]], z0: 3.6, grass: "#a9cf7c" });
  makeSanmon(scene, [0, 0, rear ? -4.8 : -0.8], rear ? 0.95 : 1);
  if (!rear) makeHondo(scene, [0, 0, -7.4], 1.05);
  backdrop(scene, 12, rear ? -9.5 : -11);
  for (const [x, z, s, c] of [[-4.3, -1.6, 1.6, "#f0a45a"], [4.4, -1.8, 1.7, "#8cc46a"], [-5.4, -4.2, 2.0, "#7fbb63"], [5.5, -4.6, 2.0, "#e88f56"], [-3.4, -6.4, 1.7, "#6cae5c"], [3.8, -7, 1.8, "#6cae5c"]] as const) tree(scene, [x, 0, z], s, c);
}
/** やま・うみ・ごしんぼく（よこに ならべる） */
export function makeNature(scene: THREE.Scene) {
  sky(scene, "#5fb6f0", "#e8f6fb", [24, 60]);
  lights(scene, { sun: [-4.5, 8, 7], color: "#fff0cf", power: 3.4, sky: "#e2f0ff", ground: "#c6d6a0", amb: 1.95, span: 10, at: [0, 0.8, 0] });
  ground(scene, { paths: [] });
  // やま（うえに ゆき）
  const col = (x: number, y: number, z: number) => C(y > 2.75 + 0.22 * Math.sin(Math.atan2(z, x) * 7) ? "#fbfdff" : y > 1.4 ? "#7f9fc4" : "#79b27a");
  felt(scene, geoOnce("fuji", () => sculpt((x, y, z) => { const r = Math.hypot(x, z), q = Math.max(0, 1 - y / 3.9); return (r - (0.35 + 3.1 * q ** 1.7)) * 0.55 + Math.max(0, y - 3.7); }, [-3.8, -0.2, -3.8], [3.8, 4.1, 3.8], 80, col)), "#ffffff", { vc: true, fuzz: 0.03, dens: 0.5, mottle: 0.12 }, [-6.6, 0, -4.4]);
  for (const [x, z, s] of [[-9, -0.6, 0.9], [-7.6, -0.2, 0.7], [-5, -0.3, 0.8], [-3.9, -0.8, 0.95]] as const) sugi(scene, [x, 0, z], s);
  // うみ
  felt(scene, geoOnce("suna", () => ball(2.9, 0.12, 2.1, 40)), "#f3dfae", { fuzz: 0.02 }, [0, 0.02, -1.2]);
  const waves = Array.from({ length: 6 }, (_, j) => felt(scene, geoOnce(`nami${j}`, () => tube(Array.from({ length: 25 }, (_, i) => [-2.4 + i * 0.2, 0.1 * Math.abs(Math.sin(i * 0.65 + j)), 0] as V3), 0.2, 72, 10)), ["#3f8fd0", "#4fa0dc", "#64b2e6", "#7cc3ee", "#98d3f3", "#fdfefe"][j], { fuzz: 0.02 }, [0, 0.28 - j * 0.03, -2.6 + j * 0.34]));
  // ごしんぼく
  const T = grp(scene, [6.6, 0, -1.6]);
  felt(T, geoOnce("gtrunk", () => sculpt(join(0.25, rod3([0, -0.2, 0], [0, 3.6, 0], 0.78, 0.5), ...Array.from({ length: 6 }, (_, i) => rod3([0, 0.5, 0], [Math.cos(i * 1.05) * 1.3, -0.15, Math.sin(i * 1.05) * 1.1], 0.4, 0.14))), [-1.6, -0.3, -1.4], [1.6, 3.9, 1.4], 60)), "#9a6a48", { fuzz: 0.025, mottle: 0.42 });
  felt(T, geoOnce("gcrown", () => sculpt(join(0.3, ell([0, 4.1, 0], [2.1, 1.0, 1.5]), ell([-1.5, 3.7, 0.2], [1.0, 0.7, 0.9]), ell([1.5, 3.75, 0.2], [1.0, 0.7, 0.9]), ell([0.3, 4.9, 0], [1.3, 0.8, 1.1])), [-2.8, 2.7, -1.8], [2.8, 6, 1.8], 70)), "#5ba35c", { fuzz: 0.08, dens: 0.4, mottle: 0.32 });
  const shime = makeShimenawa(T, { len: 1.75, r0: 0.09, r1: 0.17, sag: 0.1, shides: 4, p: [0, 1.75, 0.72], size: 0.95 });
  backdrop(scene, 5, -9);
  return (t: number) => { shime.sway(t); waves.forEach((w, j) => { w.position.x = 0.14 * Math.sin(t * 1.5 + j * 0.9); w.position.y = 0.28 - j * 0.03 + 0.035 * Math.sin(t * 2 + j); }); };
}
export { glow };
