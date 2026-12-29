// セット（キャベツばたけ・はっぱ・くい・なのはな）
import * as THREE from "three";

/** ひかりの しかけ。なんども かく たびに ばしょを すこし かえる */
export type Rig = { jitter: (sun: [number, number], sky: [number, number]) => void };
import { ball, bend, clamp01, ell, felt, geoOnce, glow, grp, join, merge, outline, place, rng, sculpt, sheet, tube, type V3 } from "./kit";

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
  return m;
}

export function lights(scene: THREE.Scene, o: { sun?: V3; color?: string; power?: number; sky?: string; ground?: string; amb?: number; span?: number; at?: V3 } = {}) {
  const { sun = [5, 8, 6], color = "#ffe7c2", power = 3.1, sky: s = "#cfe6ff", ground = "#c9a27a", amb = 1.55, span = 7, at = [0, 0, 0] } = o;
  const hemi = new THREE.HemisphereLight(s, ground, amb * 0.42);
  scene.add(hemi);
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
  return { sun: d, sky: k, hemi };
}

/** わたの くも */
export function cloud(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("cloud", () => sculpt(join(0.3, ell([0, 0, 0], [1.1, 0.42, 0.45]), ell([-0.75, -0.05, 0], [0.6, 0.3, 0.35]), ell([0.8, -0.04, 0], [0.65, 0.32, 0.35]), ell([0.25, 0.3, 0], [0.55, 0.4, 0.38]), ell([-0.35, 0.22, 0], [0.45, 0.34, 0.35])), [-1.6, -0.6, -0.7], [1.6, 0.9, 0.7], 48)), "#fffdf6", { fuzz: 0.09, dens: 0.35, mottle: 0.05 });
  return g;
}


type Item = { geo: THREE.BufferGeometry; m: THREE.Matrix4; color?: THREE.Color };
const VC = { vc: true, fuzz: 0.014, dens: 1.1, mottle: 0.16 };

/** はっぱの すじ。0（ふつう）〜1（すじの まんなか） */
const vein = (x: number, y: number, w: number) => {
  const mid = Math.abs(y) < w * (1.4 - 0.5 * x) ? 1 : 0;
  const q = (x - Math.abs(y) * 0.75) * 3.2, d = Math.abs(q - Math.round(q)) / 3.2;
  return Math.max(mid, d < w * 0.55 && Math.abs(y) < 0.95 ? 0.7 : 0);
};
/** キャベツの はっぱ 1まい（ねもと x=-1、さき x=1 くらい）。りんかくは なみうつ */
const LEAF = outline(Array.from({ length: 34 }, (_, i) => { const a = (i / 34) * Math.PI * 2, r = 1 + 0.05 * Math.sin(a * 9) + 0.03 * Math.sin(a * 14 + 1); return [Math.cos(a) * 1.12 * r, Math.sin(a) * 0.95 * r * (1 - 0.18 * Math.cos(a) * -1)] as [number, number]; }), 170);
const leafColor = (x: number, y: number) => C("#7fbf58").lerp(C("#b4dc88"), 0.25 + 0.35 * clamp01(-x)).lerp(C("#e2f0bd"), 0.8 * vein(x, y, 0.028));

/** おおきな はっぱ（ねかせて おく）。bites の まるを かじった かたち */
export function bigLeaf(parent: THREE.Object3D, size: number, bites: [number, number, number][] = []) {
  const geo = geoOnce(`bleaf${size}|${bites.length}`, () => {
    const f = (x: number, y: number) => { let d = LEAF(x, y); for (const [a, b, r] of bites) d = Math.max(d, r - Math.hypot(x - a, y - b)); return d; };
    const g = sheet(f, [-1.28, -1.28], [1.28, 1.28], 0.026, 120, leafColor);
    g.rotateX(-Math.PI / 2);
    g.scale(size, size, size);
    return bend(g, (x, y, z) => { const r = clamp01((Math.hypot(x, z) / size - 0.72) / 0.4), a = Math.atan2(z, x); return [x, y + size * r * r * (0.05 * Math.sin(a * 9) + 0.05), z]; });
  });
  return felt(parent, geo, "#ffffff", { vc: true, fuzz: 0.02, dens: 0.7, mottle: 0.16 });
}

/** キャベツ。まるい たまと そとの はっぱ。far は とおくの もの（さんかくを へらす） */
export function cabbage(parent: THREE.Object3D, p: V3, s: number, rot = 0, kind = 0, far = false) {
  const leaves = geoOnce(`cab${kind}${far}`, () => {
    const r = rng(40 + kind), items: Item[] = [];
    const cup = bend(sheet(LEAF, [-1.28, -1.28], [1.28, 1.28], 0.032, far ? 28 : 46, leafColor), (x, y, z) => { const q = (x + 1.1) / 2.2, a = Math.atan2(y, x), e = clamp01((Math.hypot(x, y) - 0.72) / 0.4); return [-y * 0.62, 0.05 + q * 0.62 + 0.05 * e * Math.sin(a * 9), 0.2 + 0.72 * Math.sin(q * 1.35) - 0.26 * y * y + z + 0.1 * e]; });
    for (let i = 0; i < 9; i++) { const inner = i > 4; items.push({ geo: cup, m: place([0, inner ? 0.04 : -0.02, 0], [inner ? -0.2 : 0.12, (i * 2 * Math.PI) / (inner ? 4 : 5) + r(-0.15, 0.15) + (inner ? 0.5 : 0), 0], (inner ? 0.86 : 1.02) * r(0.94, 1.06)) }); }
    return mergeVc(items);
  });
  const g = grp(parent, p, [0, rot, 0]);
  g.scale.setScalar(s);
  felt(g, leaves, "#ffffff", VC);
  felt(g, geoOnce(`cabball${far}`, () => sculpt(join(0.05, ell([0, 0.46, 0], [0.53, 0.47, 0.53])), [-0.62, -0.1, -0.62], [0.62, 1.05, 0.62], far ? 26 : 48, (x, y, z) => { const a = Math.atan2(z, x), k = Math.sin(a * 2.5 + y * 5); return C("#b5dc88").lerp(C("#d6edb0"), 0.35 + 0.18 * Math.sin(a * 4 + y * 2)).lerp(C("#eef8cf"), Math.abs(Math.sin(a * 3 + y * y * 2.4)) < 0.05 + 0.05 * (1 - y) ? 0.75 : 0).lerp(C("#86bd5c"), k > 0.965 ? 0.75 : 0); })), "#ffffff", VC);
  return g;
}
/** もとの てんの いろを のこして まとめる */
function mergeVc(items: Item[]) {
  const g = merge(items), src = items.flatMap(({ geo }) => Array.from(geo.attributes.color.array));
  g.setAttribute("color", new THREE.Float32BufferAttribute(src, 3));
  return g;
}

/** なのはな */
export function nanohana(parent: THREE.Object3D, p: V3, s: number, seed = 0, far = false) {
  const g = grp(parent, p);
  g.scale.setScalar(s);
  felt(g, geoOnce(`nano${seed % 3}${far}`, () => {
    const r = rng(70 + (seed % 3)), items: Item[] = [], green = C("#6fae4a"), Y = [C("#ffd93b"), C("#ffe566"), C("#fbc926")];
    items.push({ geo: tube([[0, 0, 0], [0.03, 0.6, 0], [0, 1.3, 0]], [0.035, 0.028, 0.02], 12, 8), m: place([0, 0, 0]), color: green });
    for (let i = 0; i < 6; i++) items.push({ geo: ball(0.2, 0.018, 0.07, 14), m: place([Math.cos(i * 2.4) * 0.17, 0.22 + i * 0.13, Math.sin(i * 2.4) * 0.17], [0, -i * 2.4, 0.5], 1 - i * 0.07), color: green });
    const petal = ball(0.052, 0.014, 0.042, far ? 6 : 12), core = ball(0.022, 0.022, 0.022, far ? 5 : 10);
    for (let i = 0; i < 24; i++) {
      const v = i / 24, a = i * 2.4, q = 0.05 + 0.2 * Math.sqrt(v), y = 1.46 - 0.3 * v;
      const m = place([Math.cos(a) * q, y, Math.sin(a) * q], [Math.sin(a) * q * 3.2, r(0, 3), -Math.cos(a) * q * 3.2]);
      items.push({ geo: tube([[0, 0, 0], [0, 0.1, 0]], 0.009, 3, 5), m: m.clone().multiply(place([0, -0.1, 0])), color: green });
      for (let k = 0; k < 4; k++) items.push({ geo: petal, m: m.clone().multiply(place([Math.cos(k * 1.571) * 0.05, 0, Math.sin(k * 1.571) * 0.05], [0, -k * 1.571, 0.25])), color: Y[i % 3] });
      items.push({ geo: core, m: m.clone().multiply(place([0, 0.014, 0])), color: C("#e9a51f") });
    }
    return merge(items);
  }), "#ffffff", { vc: true, fuzz: 0.01, dens: 1 });
  return g;
}

/** まるい き */
function tree(parent: THREE.Object3D, p: V3, s: number, color: string) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("strunk", () => tube([[0, -0.1, 0], [0, 0.7, 0]], [0.12, 0.09], 6, 10)), "#9a6c48", { fuzz: 0.015 });
  felt(g, geoOnce("sleaf", () => sculpt(join(0.15, ell([0, 1.0, 0], [0.62, 0.5, 0.55]), ell([0, 1.5, 0], [0.45, 0.42, 0.42])), [-0.8, 0.3, -0.75], [0.8, 2.1, 0.75], 34)), color, { fuzz: 0.05, dens: 0.45, mottle: 0.3 });
}

/** くさの ふさ */
const tuft = () => geoOnce("tuft", () => { const r = rng(3), b = tube([[0, 0, 0], [0.01, 0.12, 0], [0.05, 0.25, 0]], [0.016, 0.012, 0.003], 6, 5); return merge(Array.from({ length: 9 }, (_, i) => ({ geo: b, m: place([r(-0.06, 0.06), 0, r(-0.06, 0.06)], [0, i * 0.7, r(-0.35, 0.2)], r(0.7, 1.25)), color: C(["#6fae4a", "#86bf58", "#5a9a44"][i % 3]) }))); });

export type FieldOpts = { scale?: number; at?: V3; rows?: number[]; clear?: [number, number][]; seed?: number };
/** はるの キャベツばたけ。scale を おおきくすると、むしの めで みた はたけに なる */
export function field(scene: THREE.Scene, o: FieldOpts = {}) {
  const { scale = 1, at = [0, 0, 0], rows = [-1.5, -3.5, -5.6, -7.8], clear = [], seed = 1 } = o;
  const g = grp(scene, at), r = rng(seed);
  g.scale.setScalar(scale);
  const land = geoOnce(`land${rows.join()}`, () => {
    const p = new THREE.PlaneGeometry(56, 44, 150, 200); p.rotateX(-Math.PI / 2);
    const P = p.attributes.position, col = new Float32Array(P.count * 3), soil = C("#a9774f"), soil2 = C("#8f6140"), grass = C("#8cc152");
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i) - 8; P.setZ(i, z);
      const last = rows[rows.length - 1], inside = clamp01((rows[0] + 1.25 - z) * 2.5) * clamp01((z - last + 1.2) * 2.5) * clamp01((11 - Math.abs(x)) * 1.5);
      const d = Math.min(...rows.map((q) => Math.abs(z - q))), ridge = clamp01(1 - (d / 0.85) ** 2);
      P.setY(i, inside * (0.16 * ridge - 0.08) + 0.03 * Math.sin(x * 1.3) * Math.cos(z * 1.1));
      grass.clone().lerp(soil2.clone().lerp(soil, ridge), inside).toArray(col, i * 3);
    }
    p.setAttribute("color", new THREE.BufferAttribute(col, 3)); p.computeVertexNormals();
    return p;
  });
  felt(g, land, "#ffffff", { vc: true, fuzz: 0.05, dens: 0.3, mottle: 0.24 });
  rows.forEach((z, j) => { for (let i = -5; i <= 5; i++) { const x = i * 1.75 + (j % 2) * 0.85 + r(-0.1, 0.1), y = r(0, 6), s = r(0.72, 0.86); if (!clear.some(([a, b]) => Math.hypot(x - a, z - b) < 0.8)) cabbage(g, [x, 0.06, z], s, y, 0, j > 0); } });
  const last = rows[rows.length - 1];
  for (let i = 0; i < 80; i++) nanohana(g, [r(-13, 13), 0, last - 2 - (i % 4) * 0.8 + r(-0.3, 0.3)], r(0.8, 1.15), i, true);
  const near: Item[] = [];
  for (let i = 0; i < 150; i++) { const x = r(-9, 9), z = rows[0] + 1.6 + r(0, 5); near.push({ geo: tuft(), m: place([x, 0, z], [0, r(0, 6), 0], r(0.5, 1)) }); }
  felt(g, geoOnce(`near${seed}|${rows[0]}`, () => mergeVc(near)), "#ffffff", { vc: true, fuzz: 0 });
  for (const [x, z, s, h] of [[-15, -27, 11, "#9fc979"], [3, -31, 13, "#b0d48a"], [18, -27, 10, "#93c070"]] as const) felt(g, geoOnce("hill", () => ball(1, 0.3, 0.6, 36)), h, { fuzz: 0.012, dens: 0.12 }, [x, -0.6, z]).scale.setScalar(s);
  for (const [x, z, s, c] of [[-8.5, -13.5, 1.9, "#6aa954"], [8.8, -13.8, 2.1, "#79b45c"], [-13, -15, 2.2, "#7db860"], [13.5, -16, 2.3, "#67a556"], [-3.5, -17, 1.8, "#80ba62"], [4, -18, 1.9, "#6fae58"]] as const) tree(g, [x, 0, z], s, c);
  return g;
}
export const spring = (scene: THREE.Scene) => {
  const dome = sky(scene, "#3f9fec", "#d3effa", [24, 90]);
  const clouds = ([[-8, 8.4, -30, 2.0], [6, 10, -33, 2.5], [17, 7.4, -31, 1.9]] as const).map(([x, y, z, s]) => cloud(scene, [x, y, z], s));
  return { dome, drift: (t: number) => clouds.forEach((c, i) => (c.position.x = [-8, 6, 17][i] - t * 0.12)) };
};

/** きの くい（むしの めの おおきさ）。x は ひだりの めん */
export function stake(parent: THREE.Object3D, x: number, r = 0.34) {
  const g = grp(parent, [x + r, 0, 0]);
  felt(g, geoOnce(`stake${r}`, () => sculpt((a, y, b) => { const q = Math.atan2(b, a); return Math.max(Math.hypot(a, b) - r - 0.012 * Math.sin(q * 9 + Math.sin(y * 2.2)) + 0.0, y - 3.4 + 0.1 * a, -y - 1.6) * 0.9; }, [-r - 0.08, -1.7, -r - 0.08], [r + 0.08, 3.55, r + 0.08], 150, (a, y, b) => { const q = Math.atan2(b, a), k = 0.5 + 0.5 * Math.sin(q * 9 + Math.sin(y * 2.2)); return y > 3.33 ? C("#e9c892") : C("#a8754a").lerp(C("#c99a66"), k); })), "#ffffff", { vc: true, fuzz: 0.012, dens: 0.8, mottle: 0.25 });
  return g;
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

export { glow };
