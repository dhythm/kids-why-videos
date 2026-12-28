// セット（おへや・うつわ・せいろ・あったかい へや・れいぞうこ・まめの うえ）と こどうぐ
import * as THREE from "three";
import { colony } from "../lib/colony";
import { pile } from "../lib/pile";
import { threadPoints, threadWidth, type P3 } from "../lib/strings";
import { ball, clamp01, ell, felt, geoOnce, glow, grp, join, lathe, merge, mix, place, rng, sculpt, tube, type V3 } from "./kit";
import { beanColor, gooMat, makeKinLite } from "./puppets";

/** ひかりの しかけ。なんども かく たびに ばしょを すこし かえる */
export type Rig = { jitter: (sun: [number, number], sky: [number, number]) => void };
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
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const PI = Math.PI;

/** すける もの（みず・ガラス） */
const clear = (color: string, opacity: number, rough = 0.08) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity, depthWrite: false });
const see = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, p: V3 = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); parent.add(m); return m; };

/** おへや。つくえは y=0。w は つくえの はば */
export function makeRoom(scene: THREE.Scene, o: { wall?: string; w?: number; span?: number; amb?: number } = {}) {
  const { wall = "#ffe6bd", w = 5.2, span = 4, amb = 1.7 } = o;
  sky(scene, "#ffdca8", "#fff0d0");
  lights(scene, { sun: [-4, 6, 5], span, amb });
  felt(scene, new THREE.PlaneGeometry(18, 10), wall, { fuzz: 0.02, dens: 0.4 }, [0, 2, -3]);
  const dots: Item[] = [];
  for (let i = 0; i < 40; i++) dots.push({ geo: ball(0.12, 0.12, 0.03, 16), m: place([-6.6 + (i % 10) * 1.45 + (Math.floor(i / 10) % 2) * 0.72, 0.5 + Math.floor(i / 10) * 1.05, -2.96]), color: C(["#ffc58a", "#ffb0b8", "#bfe0b0"][i % 3]) });
  felt(scene, merge(dots), "#ffffff", { vc: true, fuzz: 0.012 });
  felt(scene, box(w, 0.14, 2.4), "#d9a56c", { fuzz: 0.008, mottle: 0.3 }, [0, -0.07, 0]);
  felt(scene, box(w - 0.2, 3, 0.1), "#c48d57", { fuzz: 0.008, mottle: 0.3 }, [0, -1.64, 1.05]);
}

/** おわん。ふちの はんけい 0.62、たかさ 0.42 */
export function makeBowl(parent: THREE.Object3D, p: V3, color: string, s = 1) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("bowl", () => lathe([[0.02, 0], [0.26, 0], [0.28, 0.05], [0.46, 0.16], [0.6, 0.36], [0.62, 0.43], [0.58, 0.43], [0.5, 0.26], [0.3, 0.12], [0.02, 0.1]])), color, { fuzz: 0.008, mottle: 0.1 });
  felt(g, geoOnce("bowlrim", () => new THREE.TorusGeometry(0.6, 0.022, 10, 56).rotateX(PI / 2)), "#fffaf0", { fuzz: 0.005 }, [0, 0.43, 0]);
  return g;
}

/** まめの やま（ひとまとめ）。stage は beanColor と おなじ */
export function makeBeans(parent: THREE.Object3D, n: number, r: number, stage: number, seed = 1, b = 0.11, p: V3 = [0, 0, 0], squash = 1) {
  const q = rng(seed), g = grp(parent, p), k = clamp01(stage), geo = ball(b * mix(0.92, 1.18, k), b * 0.93, b * 0.9, 16), at = pile(n, r, b, seed);
  const put = (s: number): Item[] => at.map((e) => ({ geo, m: place([e.x, e.y * squash, e.z], e.rot, s), color: beanColor(Math.min(3, stage)).multiplyScalar(q(0.88, 1.1)) }));
  felt(g, merge(put(1)), "#ffffff", { vc: true, fuzz: 0.005, dens: 1.2, mottle: 0.12 });
  if (stage > 2.5) see(g, merge(put(1.05)), gooMat(0.15));
  return { root: g, at };
}

/** ネバネバの いと。まいかい つくりなおす */
export function makeNeba(parent: THREE.Object3D, n: number, opacity = 0.8) {
  const mat = gooMat(opacity), ms = Array.from({ length: n }, () => { const m = see(parent, new THREE.BufferGeometry(), mat); m.frustumCulled = false; m.castShadow = false; return m; });
  return (list: { a: P3; b: P3; len: number; w: number }[]) => ms.forEach((m, i) => {
    const l = list[i];
    m.visible = !!l && l.w > 0.0005;
    if (!m.visible) return;
    const d = Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1], l.a[2] - l.b[2]);
    if (d < 0.01) { m.visible = false; return; }
    const w = threadWidth(d, l.len * 0.5, l.w);
    m.geometry.dispose();
    m.geometry = tube(threadPoints(l.a, l.b, l.len, 8), [w * 1.9, w, w * 0.8, w, w * 1.9], 18, 7);
  });
}

/** おはし。tip（さき）と hand（もつ ところ）で おく */
export function makeHashi(parent: THREE.Object3D) {
  const g = grp(parent), up = new THREE.Vector3(0, 1, 0);
  for (const s of S) felt(g, geoOnce(`hashi${s}`, () => tube([[s * 0.022, 0, 0], [s * 0.032, 0.6, 0], [s * 0.05, 1.25, 0]], [0.012, 0.019, 0.024], 12, 10)), "#d9533c", { fuzz: 0.002, mottle: 0.05 });
  return { root: g, set: (tip: THREE.Vector3, hand: THREE.Vector3) => { g.position.copy(tip); g.quaternion.setFromUnitVectors(up, hand.clone().sub(tip).normalize()); } };
}

/** なっとうの いれもの。ふたに ちいさな あな（なっとうきんも くうきを すう） */
export function makePack(parent: THREE.Object3D, p: V3, s = 1) {
  const g = grp(parent, p); g.scale.setScalar(s);
  const F = { fuzz: 0.007, mottle: 0.04 }, W = 1.7, D = 1.2, h = 0.42, c = "#fffaf0";
  felt(g, geoOnce("pack", () => merge([
    { geo: box(W, 0.07, D), m: place([0, 0.035, 0]) },
    ...S.map((k) => ({ geo: box(0.08, h, D + 0.08), m: place([k * W / 2, h / 2, 0], [0, 0, -k * 0.09]) })),
    ...S.map((k) => ({ geo: box(W + 0.08, h, 0.08), m: place([0, h / 2, k * D / 2], [k * 0.09, 0, 0]) })),
  ])), c, F);
  felt(g, geoOnce("packrim", () => merge([
    ...S.map((k) => ({ geo: tube([[k * (W / 2 + 0.03), h, -D / 2], [k * (W / 2 + 0.03), h, D / 2]], 0.045, 4, 10), m: place([0, 0, 0]) })),
    ...S.map((k) => ({ geo: tube([[-W / 2, h, k * (D / 2 + 0.03)], [W / 2, h, k * (D / 2 + 0.03)]], 0.045, 4, 10), m: place([0, 0, 0]) })),
  ])), c, F);
  const lid = grp(g, [0, h + 0.03, -D / 2 - 0.03]);
  felt(lid, geoOnce("packlid", () => box(W + 0.12, 0.07, D + 0.12)), c, F, [0, 0.035, D / 2 + 0.03]);
  felt(lid, geoOnce("packlid2", () => box(W - 0.25, 0.05, D - 0.25)), "#ffd9a0", F, [0, 0.09, D / 2 + 0.03]);
  for (let i = 0; i < 6; i++) felt(lid, geoOnce("packhole", () => ball(0.03, 0.012, 0.03, 12)), "#9a7a5a", { fuzz: 0 }, [-0.4 + (i % 3) * 0.4, 0.115, D / 2 - 0.15 + Math.floor(i / 3) * 0.36]);
  return { root: g, open: (k: number) => (lid.rotation.x = -k * 1.95) };
}

/** わたの ゆげ。もくもく のぼって きえる */
export function makeSteam(parent: THREE.Object3D, n: number, size: V3, at: V3, seed = 1, s = 0.2) {
  const r = rng(seed), d = Array.from({ length: n }, () => { const m = grp(parent); felt(m, geoOnce("puff", () => sculpt(join(0.25, ell([0, 0, 0], [0.62, 0.52, 0.45]), ell([-0.5, -0.12, 0], [0.42, 0.36, 0.35]), ell([0.52, -0.08, 0], [0.45, 0.4, 0.36]), ell([0.15, 0.42, 0], [0.42, 0.4, 0.36])), [-1.1, -0.7, -0.6], [1.15, 1, 0.6], 44)), "#fffdf8", { fuzz: 0.09, dens: 0.35, mottle: 0.05 }); m.traverse((x) => { x.castShadow = false; }); return { m, x: r(-0.5, 0.5), z: r(-0.5, 0.5), o: r(0, 1), v: r(0.75, 1.15), s: r(0.7, 1.2) }; });
  return (t: number, k = 1) => d.forEach(({ m, x, z, o, v, s: q }) => {
    const u = (o + t * 0.32 * v) % 1, w = k * s * q * Math.sin(PI * Math.min(1, u * 1.05)) ** 0.8;
    m.visible = w > 0.01; m.scale.setScalar(Math.max(0.001, w));
    m.position.set(at[0] + x * size[0] + 0.1 * Math.sin(t * 2 + o * 9), at[1] + u * size[1], at[2] + z * size[2]);
  });
}

/** ガラスの ボウルと おみず */
export function makeWater(parent: THREE.Object3D, p: V3) {
  const g = grp(parent, p);
  const wet = see(g, geoOnce("wbody", () => lathe([[0.02, 0.05], [0.75, 0.05], [1.12, 0.4], [1.27, 1.0], [1.28, 1.12]])), clear("#7fc8f2", 0.24));
  const top = see(g, geoOnce("wtop", () => new THREE.CircleGeometry(1.28, 60).rotateX(-PI / 2)), clear("#bfe9ff", 0.42), [0, 1.12, 0]);
  see(g, geoOnce("wglass", () => lathe([[0.02, 0], [0.8, 0], [1.18, 0.36], [1.34, 1.0], [1.38, 1.36]])), clear("#f2fbff", 0.16));
  see(g, geoOnce("wrim", () => new THREE.TorusGeometry(1.38, 0.035, 12, 70).rotateX(PI / 2)), clear("#ffffff", 0.75), [0, 1.36, 0]);
  wet.renderOrder = 1; top.renderOrder = 2;
  const r = rng(5), bub = Array.from({ length: 16 }, () => ({ m: see(g, geoOnce("bub", () => ball(0.04, 0.04, 0.04, 14)), clear("#ffffff", 0.7)), x: r(-0.75, 0.75), z: r(0.1, 0.7), o: r(0, 1), s: r(0.6, 1.4) }));
  const drops = Array.from({ length: 16 }, (_, i) => ({ m: see(g, geoOnce("drop", () => ball(0.05, 0.065, 0.05, 14)), clear("#8fd2f7", 0.8)), a: i * 2.4, v: r(1.6, 2.6), w: r(0.5, 1.1) }));
  return { update: (t: number, splash: number, k: number) => {
    top.scale.setScalar(1 + 0.004 * Math.sin(t * 4)); top.position.y = 1.12 + 0.012 * Math.sin(t * 3);
    bub.forEach(({ m, x, z, o, s }) => { const u = (o + t * 0.55) % 1; m.visible = k > 0.02; m.scale.setScalar(Math.max(0.001, s * k)); m.position.set(x + 0.03 * Math.sin(t * 6 + o * 9), 0.15 + u * 0.95, z); });
    drops.forEach(({ m, a, v, w }) => { const u = t - splash; const y = 1.15 + v * u - 3.4 * u * u; m.visible = u > 0 && y > 1.1; m.position.set(Math.cos(a) * w * (0.3 + u), y, Math.sin(a) * w * (0.3 + u)); });
  } };
}

/** せいろと おなべ。まめを のせる だいは y=1.0 */
export function makeSeiro(parent: THREE.Object3D) {
  const g = grp(parent), wood = "#d8a662", dark = "#b67f45";
  felt(g, geoOnce("nabe", () => lathe([[0.02, 0], [0.95, 0], [1.12, 0.1], [1.2, 0.45], [1.24, 0.5], [0.02, 0.5]])), "#6f8fb5", { fuzz: 0.01, mottle: 0.1 });
  for (const s of S) felt(g, geoOnce("nabeh", () => new THREE.TorusGeometry(0.17, 0.05, 10, 28, PI).rotateX(-PI / 2)), "#4d678a", { fuzz: 0.008 }, [s * 1.18, 0.36, 0], [0, -s * PI / 2, 0]);
  felt(g, geoOnce("seiro", () => lathe([[1.08, 0.5], [1.2, 0.5], [1.2, 1.18], [1.1, 1.18], [1.09, 1.0]])), wood, { fuzz: 0.008, mottle: 0.3 });
  for (const y of [0.6, 1.1]) felt(g, geoOnce("seiroband", () => new THREE.TorusGeometry(1.2, 0.05, 10, 70).rotateX(PI / 2)), dark, { fuzz: 0.008, mottle: 0.3 }, [0, y, 0]);
  felt(g, geoOnce("sunoko", () => merge(Array.from({ length: 13 }, (_, i) => { const x = -0.96 + i * 0.16; return { geo: tube([[x, 0, -Math.sqrt(1.15 - x * x)], [x, 0, Math.sqrt(1.15 - x * x)]], 0.062, 3, 8), m: place([0, 0.93, 0]) }; }))), "#e8c48a", { fuzz: 0.006, mottle: 0.2 });
  return g;
}

/** あったかい へや。たなと とけい と まど */
export function makeMuro(scene: THREE.Scene) {
  sky(scene, "#ffb56b", "#ffd9a0");
  lights(scene, { sun: [-3.5, 5, 6], color: "#ffd39a", span: 5, amb: 1.6, ground: "#ff9a5a" });
  felt(scene, new THREE.PlaneGeometry(18, 10), "#ffbf80", { fuzz: 0.02, dens: 0.4 }, [0, 2, -2.4]);
  felt(scene, box(7, 0.16, 2.6), "#c98a52", { fuzz: 0.008, mottle: 0.3 }, [0, -0.08, 0]);
  felt(scene, box(7, 0.14, 1.2), "#c98a52", { fuzz: 0.008, mottle: 0.3 }, [0, 3.35, -1.7]).castShadow = false;
  // とけい
  const k = grp(scene, [2.0, 1.75, -2.3]);
  felt(k, geoOnce("clk", () => ball(0.78, 0.78, 0.09, 48)), "#e8564a", { fuzz: 0.014 });
  felt(k, geoOnce("clk2", () => ball(0.66, 0.66, 0.07, 48)), "#fffaf0", { fuzz: 0.008 }, [0, 0, 0.05]);
  felt(k, geoOnce("clk3", () => merge(Array.from({ length: 12 }, (_, i) => ({ geo: ball(i % 3 ? 0.026 : 0.045, i % 3 ? 0.026 : 0.045, 0.02, 10), m: place([Math.sin(i * PI / 6) * 0.53, Math.cos(i * PI / 6) * 0.53, 0.095]) })))), "#5b3423", { fuzz: 0 });
  const hand = (l: number, w: number, c: string, z: number) => { const h = grp(k, [0, 0, z]); felt(h, tube([[0, -0.05, 0], [0, l, 0]], [w, w * 0.7], 4, 8), c, { fuzz: 0.003 }); return h; };
  const long = hand(0.47, 0.03, "#5b3423", 0.15), short = hand(0.31, 0.042, "#e8564a", 0.12);
  // まど：おひさまと おつきさまが まわる
  const w = grp(scene, [-2.0, 1.75, -2.34]);
  const pane = felt(w, geoOnce("mado", () => new THREE.CircleGeometry(0.74, 48)), "#8fd0f5", { fuzz: 0.004, own: "mado" });
  felt(w, geoOnce("madow", () => new THREE.TorusGeometry(0.76, 0.075, 12, 56)), "#a8744a", { fuzz: 0.01, mottle: 0.3 });
  const sun = felt(w, geoOnce("msun", () => ball(0.19, 0.19, 0.05, 24)), "#ff9a3a", { fuzz: 0.014 }), moon = felt(w, geoOnce("mmoon", () => ball(0.17, 0.17, 0.05, 24)), "#fff0a8", { fuzz: 0.012 });
  // ぽかぽかの ランプ
  const lamp = grp(scene, [0, 3.2, -0.9]);
  felt(lamp, geoOnce("lampc", () => tube([[0, 0.9, 0], [0, 0, 0]], 0.02, 4, 8)), "#5b3423", { fuzz: 0 });
  felt(lamp, geoOnce("lamp", () => lathe([[0.06, 0.05], [0.2, 0], [0.42, -0.26], [0.38, -0.26], [0.02, -0.04]])), "#e8564a", { fuzz: 0.01 });
  glow(lamp, ball(0.15), "#fff0b0", [0, -0.24, 0]);
  const day = C("#8fd0f5"), night = C("#34407a");
  return { update: (u: number) => {
    // u: 0→1 で 20じかん すすむ（ゆうがた → つぎの ひる）
    const h = 16 + 20 * u, a = ((h - 12) / 24) * 2 * PI;
    // ながい はりは ゆっくり（ほんとうの はやさだと 12コマでは ちらついて 見える）
    long.rotation.z = -u * 3 * 2 * PI; short.rotation.z = -(h / 12) * 2 * PI;
    const sy = Math.cos(a), at = (m: THREE.Mesh, q: number) => { m.position.set(Math.sin(q) * 0.45, Math.cos(q) * 0.75 - 0.33, 0.05); m.visible = Math.cos(q) > 0.12; };
    at(sun, a); at(moon, a + PI);
    (pane.material as THREE.MeshStandardMaterial).color.copy(night).lerp(day, clamp01(sy * 2 + 0.5));
    ((pane.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).color.copy((pane.material as THREE.MeshStandardMaterial).color);
  } };
}

/** まめの うえ（おおきく した ところ）。てっぺんが y=0 */
export function makeHill(scene: THREE.Scene, stage = 2) {
  sky(scene, "#ffc98f", "#ffe9c4", [14, 40]);
  lights(scene, { sun: [-4.5, 7, 6], color: "#ffe7c2", span: 7, amb: 1.7 });
  const c = beanColor(stage), geo = new THREE.SphereGeometry(16, 120, 60, 0, PI * 2, 0, PI * 0.4);
  const ground = felt(scene, geo, `#${c.getHexString()}`, { fuzz: 0.05, dens: 0.4, mottle: 0.22, own: "hill" }, [0, -16, 0]);
  const r = rng(12);
  for (let i = 0; i < 7; i++) felt(scene, geoOnce("far", () => ball(3.2, 2.4, 2, 40)), `#${beanColor(stage).multiplyScalar(r(0.9, 1.06)).getHexString()}`, { fuzz: 0.05, dens: 0.4, mottle: 0.15 }, [-13 + i * 4.4, r(-2.2, -0.9), -11 - r(0, 3)]);
  return { ground, y: (x: number, z: number) => Math.sqrt(256 - x * x - z * z) - 16 };
}

/** ふえて いく なっとうきん（32ひきまで） */
export function makeColony(parent: THREE.Object3D, times: number[], y: (x: number, z: number) => number, at: V3) {
  const ks = Array.from({ length: 2 ** times.length }, (_, i) => makeKinLite(parent, i));
  return (t: number | null) => {
    if (t === null) { ks.forEach((k) => (k.visible = false)); return; }
    const all = colony(t, times);
    ks.forEach((k, i) => {
      const c = all[i]; k.visible = !!c;
      if (!c) return;
      // ながい からだが みぎと ひだりの はんぶんに わかれる
      const half = i % 2 ? 1 : -1, x = at[0] + c.x + half * 0.33 * (1 - Math.min(1, c.age / 0.55)) * (all.length > 1 ? 1 : 0), z = at[2] + c.z, b = Math.abs(Math.sin(t * 6 + i * 1.7)), q = Math.min(1, c.age / 0.5);
      k.position.set(x, y(x, z) + 0.24 + 0.1 * b, z);
      k.rotation.z = 0.08 * Math.sin(t * 3 + i);
      // わかれる まえは ながく のび、わかれると みじかい
      const next = times.find((v) => v > t), grow = all.length === 1 ? 1 : next ? clamp01((t - next + 0.7) / 0.7) : 0;
      k.scale.set(0.6 + 0.4 * q + 0.28 * grow, 1 - 0.04 * b, 1);
    });
  };
}

/** フェルトの はさみ */
export function makeHasami(parent: THREE.Object3D) {
  const g = grp(parent), hs = S.map((s) => {
    const h = grp(g, [0, 0, s * 0.012]);
    felt(h, geoOnce(`blade${s}`, () => sculpt(ell([0.27, 0, 0], [0.3, 0.05, 0.018]), [-0.06, -0.08, -0.04], [0.62, 0.08, 0.04], 44)), "#dfe6ee", { fuzz: 0.003, mottle: 0.04 });
    felt(h, geoOnce(`ring${s}`, () => new THREE.TorusGeometry(0.1, 0.035, 10, 28)), "#e8564a", { fuzz: 0.006 }, [-0.23, s * 0.07, 0]);
    felt(h, geoOnce(`shank${s}`, () => tube([[0, 0, 0], [-0.15, s * 0.04, 0]], 0.028, 4, 8)), "#e8564a", { fuzz: 0.004 });
    return h;
  });
  return { root: g, snip: (k: number) => hs.forEach((h, i) => (h.rotation.z = S[i] * -0.5 * k)) };
}

/** れいぞうこの なか。たなは y=0 */
export function makeFridge(scene: THREE.Scene) {
  sky(scene, "#ffdca8", "#fff0d0");
  lights(scene, { sun: [-2.2, 4.5, 8], color: "#eef6ff", span: 5, amb: 1.9, sky: "#d9efff", ground: "#cfe4f2" });
  felt(scene, new THREE.PlaneGeometry(20, 12), "#ffe2b0", { fuzz: 0.02, dens: 0.4 }, [0, 2, -3.2]);
  const c = "#d9eefa", F = { fuzz: 0.008, mottle: 0.05 }, W = 4.4;
  felt(scene, box(W, 5.2, 0.2), "#c9e4f5", F, [0, 0.9, -1.4]);
  for (const s of S) felt(scene, box(0.3, 5.4, 2.4), "#8fc4e6", F, [s * (W / 2 + 0.15), 0.9, -0.3]);
  for (const y of [-0.08, 2.35]) felt(scene, box(W, 0.12, 2), c, F, [0, y, -0.4]);
  // うえの たな：ぎゅうにゅう・ヨーグルト・りんご
  const up = grp(scene, [0, 2.41, -0.4]);
  felt(up, box(0.42, 0.75, 0.42), "#fffdf6", F, [-1.4, 0.37, 0]); felt(up, box(0.44, 0.24, 0.44), "#5a9be0", F, [-1.4, 0.32, 0]);
  felt(up, geoOnce("ringo", () => ball(0.27, 0.25, 0.27)), "#e8483f", F, [1.3, 0.25, 0.1]); felt(up, geoOnce("ringo", () => ball(0.27)), "#e8483f", F, [0.75, 0.25, -0.05]);
  const door = grp(scene, [W / 2 + 0.3, 0.9, 0.95]);
  felt(door, box(W + 0.6, 5.4, 0.24), "#9bcdec", { fuzz: 0.012, mottle: 0.06 }, [-(W + 0.6) / 2, 0, 0]);
  felt(door, tube([[-W - 0.2, 0.7, 0.24], [-W - 0.2, -0.5, 0.24]], 0.07, 4, 10), "#fffaf0", F);
  felt(door, geoOnce("mag", () => ball(0.2, 0.2, 0.05, 24)), "#ffd24a", { fuzz: 0.012 }, [-1.2, 0.4, 0.16]);
  felt(door, geoOnce("mag2", () => ball(0.17, 0.17, 0.05, 24)), "#ff8fb0", { fuzz: 0.012 }, [-1.9, 0.0, 0.16]);
  return { door: (k: number) => { door.rotation.y = k * 1.75; door.visible = k < 0.985; } };
}

/** こなゆきの ような つめたい つぶ／ぱらぱらの つぶ */
export function makeDust(parent: THREE.Object3D, n: number, seed: number, size: V3, at: V3, color = "#ffffff", s = 0.03) {
  const r = rng(seed), d = Array.from({ length: n }, () => ({ x: r(-0.5, 0.5), y: r(0, 1), z: r(-0.5, 0.5), s: s * r(0.6, 1.3), v: r(0.5, 0.9), a: r(0, 6.28) }));
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color, roughness: 1, emissive: color, emissiveIntensity: 0.25 }), n);
  m.frustumCulled = false; parent.add(m);
  return (t: number, k = 1) => {
    m.visible = k > 0.01;
    d.forEach((q, i) => { const y = (((q.y - (t * q.v) / size[1]) % 1) + 1) % 1; m.setMatrixAt(i, place([at[0] + q.x * size[0] + 0.12 * Math.sin(t * 1.3 + q.a), at[1] + y * size[1], at[2] + q.z * size[2]], [0, 0, 0], Math.max(0.0001, q.s * k))); });
    m.instanceMatrix.needsUpdate = true;
  };
}

/** やじるし（おさらい） */
export function makeArrow(parent: THREE.Object3D, p: V3, color: string) {
  const g = grp(parent, p);
  felt(g, geoOnce("arrow", () => { const s = new THREE.Shape(); ([[-0.3, 0.07], [0.04, 0.07], [0.04, 0.2], [0.32, 0], [0.04, -0.2], [0.04, -0.07], [-0.3, -0.07]] as const).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }); }), color, { fuzz: 0.01 });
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

