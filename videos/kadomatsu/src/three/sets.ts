// セット（おうち・まち・まつと たけ・じんじゃ）と おしょうがつの かざり
import * as THREE from "three";

/** ひかりの しかけ。なんども かく たびに ばしょを すこし かえる */
export type Rig = { jitter: (sun: [number, number], sky: [number, number]) => void };
import { strandPoints, type RopeSpec } from "../lib/rope";
import { ball, clamp01, ell, felt, geoOnce, glow, grp, join, lathe, merge, mix, place, rng, sculpt, tube, type V3 } from "./kit";
import { Eyes, type Mood } from "./puppets";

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

/** ななめに きった たけ。きりくちは まえを むく */
export function bamboo(parent: THREE.Object3D, h: number, r: number, p: V3 = [0, 0, 0], cut = 1.7) {
  const G = C("#6fb04a"), N = C("#a9cf7a"), I = C("#f7efc8"), D = C("#cdbb82");
  const geo = geoOnce(`bamboo${h}|${r}|${cut}`, () => {
    const step = 0.42;
    const f = (x: number, y: number, z: number) => {
      const n = Math.abs(((y + 0.12) % step) - step / 2) < 0.02 ? 0.012 : 0;
      const top = (y - h + cut * (z + r)) / Math.hypot(1, cut);
      return Math.max(Math.hypot(x, z) - r - n, top, -y - 0.05);
    };
    return sculpt(f, [-r - 0.03, -0.1, -r - 0.03], [r + 0.03, h + 0.04, r + 0.03], 150, (x, y, z) => {
      const top = (y - h + cut * (z + r)) / Math.hypot(1, cut), d = Math.hypot(x, z);
      if (top > -0.013) return d < r * 0.62 ? D : I;
      return Math.abs(((y + 0.12) % step) - step / 2) < 0.03 ? N : G;
    });
  });
  return felt(parent, geo, "#ffffff", { vc: true, fuzz: 0.006, dens: 1.1, mottle: 0.12 }, p);
}

function ume(parent: THREE.Object3D, p: V3, rot: V3, color: string, s: number) {
  const g = grp(parent, p, rot);
  g.scale.setScalar(s);
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; felt(g, geoOnce("upet", () => ball(0.058, 0.055, 0.025, 14)), color, { fuzz: 0.008 }, [Math.sin(a) * 0.062, Math.cos(a) * 0.062, 0]); }
  felt(g, geoOnce("upis", () => ball(0.032, 0.032, 0.03, 12)), "#ffd24a", { fuzz: 0.005 }, [0, 0, 0.018]);
}

/** わに した なわ */
const ropeRing = (r: number, w: number) => geoOnce(`ring${r}|${w}`, () => merge([0, 1].map((i) => {
  const n = 90, pts = Array.from({ length: n + 1 }, (_, k) => { const a = (k / n) * Math.PI * 2, b = a * 13 + i * Math.PI; return new THREE.Vector3(Math.cos(a) * (r + w * 0.5 * Math.cos(b)), w * 0.5 * Math.sin(b), Math.sin(a) * (r + w * 0.5 * Math.cos(b))); });
  return { geo: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 180, w * 0.6, 7), m: place([0, 0, 0]) };
})));

/** かどまつ。face を だすと おはなし する */
export function makeKadomatsu(parent: THREE.Object3D, p: V3, side: number, s = 1) {
  const root = grp(parent, p), g = grp(root);
  root.scale.setScalar(s);
  // わらの こも
  felt(g, geoOnce("komo", () => lathe([[0.02, 0], [0.37, 0], [0.36, 0.1], [0.32, 0.3], [0.33, 0.5], [0.3, 0.55], [0.02, 0.56]])), "#d3aa58", { fuzz: 0.012 });
  felt(g, geoOnce("komo2", () => { const r = rng(2), t = tube([[0.365, 0, 0], [0.335, 0.29, 0], [0.35, 0.57, 0]], [0.014, 0.013, 0.01], 6, 5); return merge(Array.from({ length: 104 }, (_, i) => ({ geo: t, m: place([0, r(0, 0.02), 0], [0, (i / 104) * 6.2832, 0]), color: C(["#e8c678", "#d9b05c", "#f0d490", "#cda04c"][Math.floor(r(0, 4))]) }))); }), "#ffffff", { vc: true, fuzz: 0 });
  for (const y of [0.1, 0.47]) felt(g, ropeRing(0.355, 0.045), "#b98a3e", { fuzz: 0.006 }, [0, y, 0]);
  bamboo(g, 1.72, 0.105, [0, 0.3, -0.08]); bamboo(g, 1.44, 0.105, [side * 0.17, 0.3, 0.06]); bamboo(g, 1.18, 0.105, [-side * 0.14, 0.3, 0.1]);
  const tufts: [V3, V3, number][] = [
    [[-0.22, 0.62, 0.14], [0.35, 0, 0.7], 0.36], [[0.22, 0.62, 0.16], [0.35, 0.8, -0.7], 0.36], [[0.0, 0.58, 0.24], [0.8, 0, 0], 0.32],
    [[-0.2, 0.74, -0.14], [-0.3, 0, 0.6], 0.42], [[0.24, 0.76, -0.12], [-0.3, 0.4, -0.55], 0.42], [[side * 0.05, 0.86, -0.24], [-0.5, 0, 0], 0.4],
  ];
  tufts.forEach(([q, r, k], i) => pineTuft(g, q, r, k, i));
  ume(g, [-0.13, 0.67, 0.42], [-0.3, -0.25, 0], "#ff6f91", 1.05); ume(g, [0.05, 0.74, 0.41], [-0.35, 0.05, 0.4], "#fff6f2", 0.95); ume(g, [0.24, 0.68, 0.36], [-0.3, 0.5, 0], "#ff8fa8", 0.9);
  const berries = grp(g, [-0.3, 0.72, 0.3]);
  for (let i = 0; i < 9; i++) felt(berries, geoOnce("nanten", () => ball(0.032, 0.032, 0.032, 12)), "#e23b32", { fuzz: 0.003 }, [Math.cos(i * 2.4) * 0.018 * Math.sqrt(i) * 1.4, Math.sin(i * 2.4) * 0.018 * Math.sqrt(i) * 1.4, 0.01 * (i % 3)]);
  // かお（わらの ところ）
  const face = grp(g, [0, 0.28, 0.335]);
  felt(face, geoOnce("kface", () => ball(0.235, 0.13, 0.035, 28)), "#f8e3ad", { fuzz: 0.008 }, [0, 0, 0]);
  const eyes = new Eyes(face, S.map((k) => ({ p: [k * 0.09, 0.025, 0.035] as V3, yaw: 0 })), 0.036, side + 3);
  for (const k of S) felt(face, geoOnce("kcheek", () => ball(0.034, 0.022, 0.012, 12)), "#f08a84", { fuzz: 0.003 }, [k * 0.155, -0.025, 0.026]);
  const mouth = felt(face, geoOnce("kmouth", () => ball(0.034, 0.034, 0.015, 16)), "#8a2f2a", { fuzz: 0 }, [0, -0.045, 0.035]);
  const smile = felt(face, geoOnce("ksmile", () => tube([[-0.035, 0.012, 0], [0, -0.01, 0.004], [0.035, 0.012, 0]], 0.007, 10, 6)), "#8a2f2a", { fuzz: 0 }, [0, -0.045, 0.038]);
  const pose = (t: number, o: { face?: number; mood?: Mood; amp?: number; hop?: number } = {}) => {
    const k = o.face ?? 0, a = o.amp ?? 0, h = o.hop ?? 0;
    face.visible = k > 0.02; face.scale.set(Math.max(0.01, k), Math.max(0.01, k), 1);
    eyes.set(t, o.mood ?? "open");
    mouth.visible = a > 0.1; smile.visible = a <= 0.1; mouth.scale.set(0.9 + a * 0.5, 0.5 + a, 1);
    const b = Math.abs(Math.sin(t * 7));
    g.position.y = 0.16 * h * b; g.scale.set(1 + 0.05 * h * (1 - b), 1 - 0.06 * h * (1 - b), 1 + 0.05 * h * (1 - b));
    g.rotation.z = 0.06 * h * Math.sin(t * 3.5) + 0.02 * k * Math.sin(t * 2 + side);
  };
  pose(0);
  return { root, pose };
}

const ropeGeo = (o: RopeSpec, seg = 90) => merge(Array.from({ length: o.strands }, (_, i) => {
  const pts = strandPoints(i, o, 64), n = 8;
  return { geo: tube(pts, Array.from({ length: n + 1 }, (_, k) => mix(o.r0, o.r1, k / n) * 0.56), seg, 9), m: place([0, 0, 0]) };
}));
/** ねじって いく なわ。turns を かえるたびに つくりなおす */
export function makeTwist(parent: THREE.Object3D, o: Omit<RopeSpec, "turns">) {
  const m = felt(parent, ropeGeo({ ...o, turns: 0 }), STRAW, { fuzz: 0.02, dens: 0.7, mottle: 0.3 });
  const shell = m.children[0] as THREE.InstancedMesh;
  let now = 0;
  return { mesh: m, twist: (turns: number) => {
    if (turns === now) return;
    now = turns;
    m.geometry.dispose();
    m.geometry = shell.geometry = ropeGeo({ ...o, turns });
  } };
}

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

/** ゆきの つもった じめん */
export function snowGround(scene: THREE.Object3D, flat = 3) {
  const g = new THREE.PlaneGeometry(50, 40, 120, 96); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) - 8; P.setZ(i, z); P.setY(i, 0.13 * Math.sin(x * 0.8 + 1) * Math.cos(z * 0.6) * clamp01((Math.hypot(x, z) - flat) / 2)); }
  g.computeVertexNormals();
  felt(scene, g, "#f4f8ff", { fuzz: 0.045, dens: 0.3, mottle: 0.06 });
}

/** ゆきを かぶった まるい き */
function snowTree(parent: THREE.Object3D, p: V3, s: number, color = "#5f9a68") {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("strunk", () => tube([[0, -0.1, 0], [0, 0.7, 0]], [0.12, 0.09], 6, 10)), "#8a6043", { fuzz: 0.015 });
  felt(g, geoOnce("sleaf", () => sculpt(join(0.15, ell([0, 1.0, 0], [0.62, 0.5, 0.55]), ell([0, 1.5, 0], [0.45, 0.42, 0.42])), [-0.8, 0.3, -0.75], [0.8, 2.1, 0.75], 34)), color, { fuzz: 0.05, dens: 0.45, mottle: 0.3 });
  felt(g, geoOnce("ssnow", () => sculpt(join(0.1, ell([0, 1.79, 0], [0.33, 0.16, 0.3]), ell([0.33, 1.32, 0.12], [0.24, 0.09, 0.24]), ell([-0.36, 1.27, 0.1], [0.22, 0.09, 0.22])), [-0.7, 1.05, -0.5], [0.7, 2.05, 0.5], 34)), "#fbfdff", { fuzz: 0.035, dens: 0.5, mottle: 0.04 });
}

/** おうち。げんかんの まえに かどまつ、うえに しめかざり */
export function makeHome(scene: THREE.Scene, o: { seed?: number; fall?: number } = {}) {
  sky(scene, "#6db8ee", "#e6f3fb", [16, 48]);
  lights(scene, { sun: [-4, 4.6, 10], color: "#ffe9cb", ground: "#c9cfe0", span: 6, at: [0, 0.5, 0] });
  snowGround(scene);
  const wood = "#a8744a", dark = "#84573a", wall = "#f6e7c8";
  const h = grp(scene);
  const W = 7.6, dw = 2.1, dh = 2.45, z = -1;
  for (const s of S) {
    const w = (W - dw) / 2;
    felt(h, box(w, 3.3, 0.2), wall, { fuzz: 0.014, mottle: 0.12 }, [s * (dw / 2 + w / 2), 1.65, z - 0.1]);
    felt(h, box(w, 0.75, 0.12), dark, { fuzz: 0.01, mottle: 0.35 }, [s * (dw / 2 + w / 2), 0.4, z + 0.03]);
    felt(h, box(0.17, 3.2, 0.24), wood, { fuzz: 0.01, mottle: 0.3 }, [s * (dw / 2 + 0.085), 1.6, z + 0.04]);
    felt(h, box(0.2, 3.3, 0.26), wood, { fuzz: 0.01, mottle: 0.3 }, [s * (W / 2 - 0.1), 1.65, z + 0.02]);
    // まるい まど
    const x = s * 2.75;
    felt(h, geoOnce("win", () => new THREE.CircleGeometry(0.5, 40)), "#ffe9a8", { fuzz: 0.004 }, [x, 1.75, z + 0.02]);
    felt(h, geoOnce("winr", () => new THREE.TorusGeometry(0.52, 0.055, 10, 48)), wood, { fuzz: 0.008 }, [x, 1.75, z + 0.03]);
    felt(h, box(1, 0.04, 0.04), wood, { fuzz: 0.004 }, [x, 1.75, z + 0.04]); felt(h, box(0.04, 1, 0.04), wood, { fuzz: 0.004 }, [x, 1.75, z + 0.04]);
  }
  felt(h, box(dw, 0.85, 0.2), wall, { fuzz: 0.014, mottle: 0.12 }, [0, dh + 0.425, z - 0.1]);
  felt(h, box(dw + 0.34, 0.16, 0.28), wood, { fuzz: 0.01, mottle: 0.3 }, [0, dh + 0.08, z + 0.05]);
  // なかは あたたかい いろ
  glow(h, box(dw + 0.6, 3, 0.1), "#f6bf74", [0, 1.5, z - 1.7]);
  felt(h, box(dw + 0.6, 0.1, 1.7), "#c98f5c", { fuzz: 0.008, mottle: 0.3 }, [0, 0.06, z - 0.95]);
  // ひきど
  const doors = S.map((s) => {
    const d = grp(h, [s * dw * 0.25, 0, z - (s < 0 ? 0.26 : 0.31)]), w = dw / 2;
    felt(d, box(w, dh, 0.03), "#fff6dc", { fuzz: 0.006, mottle: 0.05 }, [0, dh / 2, 0]);
    const bars: Item[] = [];
    for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) bars.push({ geo: box(0.1, dh, 0.06), m: place([x, dh / 2, 0.02]) });
    for (const y of [0.05, 0.62, dh - 0.05]) bars.push({ geo: box(w, 0.1, 0.06), m: place([0, y, 0.02]) });
    for (let i = 1; i < 5; i++) bars.push({ geo: box(0.032, dh, 0.045), m: place([-w / 2 + (i * w) / 5, dh / 2, 0.02]) });
    for (const y of [1.2, 1.8]) bars.push({ geo: box(w, 0.032, 0.045), m: place([0, y, 0.02]) });
    felt(d, merge(bars), wood, { fuzz: 0.006, mottle: 0.25 });
    felt(d, box(w - 0.1, 0.5, 0.05), dark, { fuzz: 0.006, mottle: 0.3 }, [0, 0.33, 0.01]);
    return d;
  });
  // やねと ゆき
  const roof = grp(h, [0, 3.3, z + 0.2], [0.42, 0, 0]);
  felt(roof, box(W + 0.9, 0.12, 2.6), "#5f7391", { fuzz: 0.014, mottle: 0.2 }, [0, 0.1, -0.35]);
  felt(roof, geoOnce("kawara", () => merge(Array.from({ length: 27 }, (_, i) => ({ geo: ball(0.15, 0.09, 0.09, 14), m: place([-4.05 + i * 0.312, 0.08, 0.95]) })))), "#6f84a4", { fuzz: 0.012 });
  felt(roof, geoOnce("rsnow", () => { const r = rng(7), b: ReturnType<typeof ell>[] = []; for (let i = 0; i < 12; i++) b.push(ell([-3.9 + i * 0.71, 0.24, r(-0.1, 0.1)], [0.62, r(0.14, 0.22), r(0.72, 0.92)])); return sculpt(join(0.14, ...b), [-4.7, 0, -1.2], [4.7, 0.6, 1.2], 150); }), "#fbfdff", { fuzz: 0.04, dens: 0.5, mottle: 0.04 }, [0, 0, -0.05]);
  // のきの かげで しめかざりが くらく ならないように、やねの かげは おとさない
  roof.traverse((m) => { m.castShadow = false; });
  // ふみいし
  for (const [x, q, s] of [[0, 0.15, 0.62], [0.1, 1.35, 0.44], [-0.12, 2.35, 0.4]] as const) felt(scene, geoOnce("fumi", () => ball(1, 0.09, 0.6, 30)), "#b9bcc6", { fuzz: 0.02, dens: 0.6 }, [x, 0.02, q - 0.6]).scale.setScalar(s * 1.6);
  for (const [x, q, s] of [[-5.2, -1.6, 1.5], [5.3, -1.8, 1.6], [-6.8, -3.5, 1.9], [6.9, -3.6, 1.8]] as const) snowTree(scene, [x, 0, q], s);
  const kado = S.map((s) => makeKadomatsu(scene, [s * 1.62, 0, 0.05], s));
  const shime = makeShimenawa(scene, { len: 2.0, r0: 0.065, r1: 0.15, deco: true, p: [0, 2.74, -0.66], size: 0.88 });
  const fall = makeSnowfall(scene, o.fall ?? 90, o.seed ?? 1, [11, 6, 7], [0, 0, 1.2]);
  return { kado, shime, update: (t: number) => { fall(t); shime.sway(t); }, open: (k: number) => doors.forEach((d, i) => (d.position.x = S[i] * dw * (0.25 + 0.46 * k))) };
}

/** そらから みた まち。target に めじるしの おうち */
export function makeTown(scene: THREE.Scene) {
  sky(scene, "#6db8ee", "#eaf4fb", [22, 60]);
  lights(scene, { sun: [-6, 9, 6], color: "#ffe9cb", ground: "#c9cfe0", span: 13, at: [0, 0, -4] });
  felt(scene, new THREE.PlaneGeometry(90, 70).rotateX(-Math.PI / 2), "#f0f5fd", { fuzz: 0.05, dens: 0.25, mottle: 0.08 }, [0, 0, -14]);
  const r = rng(31), roofs = ["#e07a6a", "#6f8fc0", "#e0a04c", "#7fae78", "#a98bc4"].map(C), wall = C("#fbeed2"), door = C("#a8744a"), win = C("#ffd970"), snow = C("#ffffff");
  const prism = new THREE.CylinderGeometry(0.62, 0.62, 1.25, 3).rotateZ(Math.PI / 2).rotateX(Math.PI / 2 + Math.PI).scale(1, 0.62, 1).toNonIndexed(); prism.computeVertexNormals();
  const items: Item[] = [];
  for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) {
    const s = r(0.85, 1.12), y = r(-0.2, 0.2);
    const m = place([(i - 4) * 2.3 + (j % 2) * 1.1 + r(-0.2, 0.2), 0, 2.5 - j * 2.5 + r(-0.25, 0.25)], [0, y, 0], s);
    const put = (geo: THREE.BufferGeometry, q: V3, color: THREE.Color, k: V3 | number = 1) => items.push({ geo, m: m.clone().multiply(place(q, [0, 0, 0], k)), color });
    put(box(1, 0.75, 0.8), [0, 0.37, 0], wall); put(prism, [0, 0.93, 0], roofs[Math.floor(r(0, 5))]); put(ball(0.5, 0.07, 0.18, 14), [0, 1.27, 0], snow);
    put(box(0.24, 0.42, 0.04), [-0.2, 0.21, 0.41], door); put(box(0.22, 0.2, 0.04), [0.24, 0.42, 0.41], win);
  }
  felt(scene, merge(items), "#ffffff", { vc: true, fuzz: 0.012, dens: 0.7, mottle: 0.12 });
  for (let i = 0; i < 16; i++) snowTree(scene, [(i % 2 ? 1 : -1) * r(1, 11), 0, 1.2 - r(0, 6) * 2.5], r(0.4, 0.6));
  for (const [x, z, s] of [[-14, -30, 12], [6, -34, 15], [20, -29, 11]] as const) felt(scene, geoOnce("yama", () => ball(1, 0.42, 0.6, 36)), "#dfe9f6", { fuzz: 0.012, dens: 0.12 }, [x, -0.6, z]).scale.setScalar(s);
}

/** おおきな まつの き */
export function makePine(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  const bark = "#8c5a3f";
  felt(g, geoOnce("ptrunk", () => tube([[0, -0.1, 0], [0.12, 0.7, 0], [-0.15, 1.5, 0], [0.1, 2.4, 0]], [0.22, 0.17, 0.13, 0.07], 24, 12)), bark, { fuzz: 0.02, mottle: 0.4 });
  const pads: [V3, number][] = [[[-0.85, 1.35, 0.15], 0.75], [[0.8, 1.7, 0.1], 0.72], [[-0.55, 2.2, -0.05], 0.62], [[0.12, 2.7, 0], 0.72]];
  for (const [q, k] of pads) {
    felt(g, tube([[0, q[1] - 0.45, 0], [q[0] * 0.5, q[1] - 0.1, q[2] * 0.5], q], [0.08, 0.06, 0.04], 10, 8), bark, { fuzz: 0.012 });
    for (let i = 0; i < 7; i++) { const a = i * 1.047, w = i === 6 ? 0 : 0.5; pineTuft(g, [q[0] + Math.cos(a) * w * k, q[1] + (w ? 0 : 0.12) * k, q[2] + Math.sin(a) * w * 0.7 * k], [Math.sin(a) * w, 0, -Math.cos(a) * w], k * 0.72, i); }
    felt(g, geoOnce("psnow", () => sculpt(join(0.12, ell([0, 0, 0], [0.4, 0.1, 0.27]), ell([0.25, 0.02, 0.08], [0.22, 0.1, 0.18])), [-0.55, -0.2, -0.4], [0.6, 0.25, 0.4], 32)), "#fbfdff", { fuzz: 0.035, dens: 0.5, mottle: 0.04 }, [q[0], q[1] + 0.52 * k, q[2] + 0.05]).scale.setScalar(k);
  }
  return g;
}
/** はの おちた ふゆの き */
export function makeBare(parent: THREE.Object3D, p: V3, s: number, seed: number) {
  const g = grp(parent, p, [0, seed, 0]); g.scale.setScalar(s);
  const r = rng(seed), c = "#9a7a66";
  felt(g, tube([[0, -0.1, 0], [0.04, 0.9, 0], [-0.02, 1.9, 0]], [0.13, 0.09, 0.035], 14, 9), c, { fuzz: 0.014 });
  for (let i = 0; i < 8; i++) { const a = i * 2.4, y = 0.75 + i * 0.13, l = r(0.45, 0.8) * (1.15 - i * 0.07); felt(g, tube([[0, y, 0], [Math.cos(a) * l * 0.5, y + 0.22, Math.sin(a) * l * 0.4], [Math.cos(a) * l, y + 0.6, Math.sin(a) * l * 0.7]], [0.05, 0.035, 0.012], 8, 7), c, { fuzz: 0.01 }); }
}

/** じんじゃの とりい と おやしろ */
export function makeShrine(scene: THREE.Scene) {
  sky(scene, "#7cc0ee", "#eef6fb", [16, 46]);
  lights(scene, { sun: [-5, 8, 7], color: "#ffe9cb", ground: "#c9cfe0", span: 7, at: [0, 0.5, 0] });
  snowGround(scene);
  const red = "#e2503a", black = "#4a3f4c", F = { fuzz: 0.014, mottle: 0.14 };
  const t = grp(scene, [0, 0, -0.6]);
  for (const s of S) {
    felt(t, geoOnce("hashira", () => new THREE.CylinderGeometry(0.17, 0.2, 3.5, 28)), red, F, [s * 1.75, 1.75, 0]);
    felt(t, geoOnce("nemaki", () => new THREE.CylinderGeometry(0.23, 0.25, 0.4, 28)), black, F, [s * 1.75, 0.2, 0]);
  }
  felt(t, box(4.2, 0.24, 0.2), red, F, [0, 2.85, 0]);
  felt(t, box(0.3, 0.45, 0.16), red, F, [0, 3.2, 0]);
  const curve = (y: number, w: number): V3[] => [[-w, y + 0.2, 0], [-w * 0.5, y + 0.04, 0], [0, y, 0], [w * 0.5, y + 0.04, 0], [w, y + 0.2, 0]];
  felt(t, tube(curve(3.55, 2.5), 0.17, 40, 14), red, F);
  felt(t, tube(curve(3.76, 2.65), 0.12, 40, 14), black, F);
  felt(t, tube(curve(3.9, 2.3), 0.13, 40, 14), "#fbfdff", { fuzz: 0.04, dens: 0.5, mottle: 0.04 });
  const shime = makeShimenawa(t, { len: 3.5, r0: 0.11, r1: 0.23, sag: 0.16, shides: 4, p: [0, 2.6, 0.22], size: 1.45 });
  // おやしろ
  const y = grp(scene, [0, 0, -6.2]);
  felt(y, box(3.4, 1.9, 1.6), "#d99a63", { fuzz: 0.012, mottle: 0.3 }, [0, 1.3, 0]);
  felt(y, box(4, 0.4, 2.2), "#b9bcc6", { fuzz: 0.012 }, [0, 0.2, 0.1]);
  felt(y, box(1.2, 1.4, 0.1), "#fff3d6", { fuzz: 0.008 }, [0, 1.1, 0.82]);
  for (const s of [-1.6, -0.65, 0.65, 1.6]) felt(y, box(0.16, 1.9, 0.16), red, F, [s, 1.3, 0.85]);
  felt(y, geoOnce("yroof", () => sculpt(join(0.2, ell([0, 2.5, 0], [2.6, 0.34, 1.5]), ell([0, 2.95, -0.1], [1.7, 0.4, 0.8])), [-3, 2, -1.8], [3, 3.6, 1.8], 60)), "#6f84a4", { fuzz: 0.03 });
  felt(y, geoOnce("yroofs", () => sculpt(join(0.2, ell([0, 3.22, 0], [1.5, 0.22, 0.7]), ell([-0.6, 2.86, 0.6], [1.3, 0.15, 0.6]), ell([0.9, 2.84, 0.6], [1.0, 0.15, 0.6])), [-2.4, 2.5, -1], [2.4, 3.6, 1.5], 56)), "#fbfdff", { fuzz: 0.04, dens: 0.5, mottle: 0.04 });
  for (const [x, z, s] of [[-3.6, -2.2, 1.7], [3.7, -2.4, 1.8], [-4.9, -4.6, 2.2], [5, -4.8, 2.2], [-3.2, -7, 2.3], [3.3, -7, 2.3]] as const) snowTree(scene, [x, 0, z], s, "#4f8a5e");
  // さんどうの いし
  felt(scene, geoOnce("sando", () => merge(Array.from({ length: 14 }, (_, i) => ({ geo: ball(0.46, 0.06, 0.32, 18), m: place([(i % 2 ? 0.5 : -0.5) + (i % 3) * 0.03, 0.03, 2.6 - Math.floor(i / 2) * 0.85]) })))), "#c3c6d0", { fuzz: 0.015 });
  const fall = makeSnowfall(scene, 80, 5, [11, 6, 7], [0, 0, 1.2]);
  return { update: (q: number) => { fall(q); shime.sway(q); } };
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

export function table(parent: THREE.Object3D) {
  felt(parent, new THREE.BoxGeometry(7, 0.14, 2.2), "#d9a56c", { fuzz: 0.008, mottle: 0.3 }, [0, -0.07, 0]);
}
export { glow };
