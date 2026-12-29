// セット（おとなりの おにわ・つちの なか）と、みず・ひかり
import * as THREE from "three";
import { ball, clamp01, ell, felt, geoOnce, glow, grp, join, merge, mix, place, rng, sculpt, shiny, tube, type V3 } from "./kit";
import { makeBloom, makeSunflower } from "./flower";

/** ひかりの しかけ。なんども かく たびに ばしょを すこし かえる */
export type Rig = { jitter: (sun: [number, number], sky: [number, number]) => void };
type Item = { geo: THREE.BufferGeometry; m: THREE.Matrix4; color?: THREE.Color };
const C = (h: string) => new THREE.Color(h);
const S = [-1, 1];
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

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
  const full = [hemi.intensity, d.intensity, k.intensity];
  /** 1 が ひる。よる ちかくは くらく */
  return (day: number) => { [hemi, d, k].forEach((l, i) => (l.intensity = full[i] * day)); };
}

/** わたの くも */
export function cloud(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p, [0.75, 0, 0]); g.scale.setScalar(s);
  felt(g, geoOnce("cloud", () => sculpt(join(0.3, ell([0, 0, 0], [1.1, 0.42, 0.45]), ell([-0.75, -0.05, 0], [0.6, 0.3, 0.35]), ell([0.8, -0.04, 0], [0.65, 0.32, 0.35]), ell([0.25, 0.3, 0], [0.55, 0.4, 0.38]), ell([-0.35, 0.22, 0], [0.45, 0.34, 0.35])), [-1.6, -0.6, -0.7], [1.6, 0.9, 0.7], 48)), "#fffdf6", { fuzz: 0.09, dens: 0.35, mottle: 0.05 });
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


/** まるい き */
function tree(parent: THREE.Object3D, p: V3, s: number, color: string) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("trunk", () => tube([[0, -0.1, 0], [0, 0.8, 0]], [0.13, 0.09], 6, 10)), "#9a6a48", { fuzz: 0.015 });
  felt(g, geoOnce("crown", () => sculpt(join(0.15, ell([0, 1.15, 0], [0.62, 0.52, 0.55]), ell([0.1, 1.65, 0], [0.45, 0.42, 0.42]), ell([-0.35, 1.35, 0.1], [0.4, 0.36, 0.38])), [-0.95, 0.4, -0.75], [0.8, 2.25, 0.75], 40)), color, { fuzz: 0.06, dens: 0.45, mottle: 0.3 });
}
/** ちょうちょ */
export function makeButterfly(parent: THREE.Object3D, color: string, seed: number) {
  const g = grp(parent), w = S.map((k) => { const q = grp(g); felt(q, geoOnce(`wing${k}`, () => merge([{ geo: ball(0.1, 0.085, 0.012, 14), m: place([k * 0.095, 0.05, 0]) }, { geo: ball(0.07, 0.06, 0.012, 14), m: place([k * 0.075, -0.06, 0]) }])), color, { fuzz: 0.008 }); return q; });
  felt(g, geoOnce("bfb", () => tube([[0, 0.08, 0], [0, -0.09, 0]], 0.018, 6, 8)), "#5b4638", { fuzz: 0.004 });
  return (t: number, p: V3) => { g.position.set(p[0] + 0.3 * Math.sin(t * 0.9 + seed), p[1] + 0.12 * Math.sin(t * 2.7 + seed), p[2]); g.rotation.set(-0.5, 0.4 * Math.sin(t * 0.7 + seed), 0.2 * Math.cos(t * 0.9 + seed)); w.forEach((q, i) => (q.rotation.y = S[i] * (0.25 + 0.85 * Math.abs(Math.sin(t * 9 + seed))))); };
}

/** はなだんの つち（たかさ）。まんなかは ひらたい */
export const BED = 0.13;
/** おとなりの おにわ。z=0 に はなだん、てまえに さく（まんなかは あいて いる）と さんぽの みち */
export function makeGarden(scene: THREE.Scene, o: { others?: boolean; colorful?: boolean; others_h?: number; seed?: number } = {}) {
  const skyM = sky(scene, "#58b2f0", "#def3fb", [18, 50]);
  const day = lights(scene, { sun: [-4.5, 7.5, 7], color: "#fff0cf", power: 3.5, sky: "#e2f0ff", ground: "#c6d6a0", amb: 2.05, span: 6.5, at: [0, 0.6, 0] });
  const r = rng(o.seed ?? 21);
  const gg = new THREE.PlaneGeometry(60, 46, 110, 90); gg.rotateX(-Math.PI / 2);
  const P = gg.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i) - 12; P.setZ(i, z); P.setY(i, 0.35 * (Math.sin(x * 0.5 + 1) * Math.cos(z * 0.4) + 0.6) * clamp01((Math.hypot(x * 0.8, z) - 6) / 6)); }
  gg.computeVertexNormals();
  felt(scene, gg, "#93cc60", { fuzz: 0.055, dens: 0.4, mottle: 0.24 });
  // くさ
  const blade = tube([[0, 0, 0], [0.012, 0.07, 0], [0.04, 0.14, 0]], [0.011, 0.009, 0.002], 4, 4), items: Item[] = [], cols = ["#7dbb4c", "#a4d86a", "#6bab43"].map(C);
  for (let i = 0; i < 520; i++) { const x = r(-6.5, 6.5), z = r(-4.5, 0.85); if ((x / 2.95) ** 2 + (z / 0.85) ** 2 < 1.1) continue; for (let k = 0; k < 4; k++) items.push({ geo: blade, m: place([x + r(-0.05, 0.05), 0, z + r(-0.05, 0.05)], [0, r(0, 6.28), r(-0.3, 0.2)], r(0.8, 1.5)), color: cols[i % 3] }); }
  felt(scene, merge(items), "#ffffff", { vc: true, fuzz: 0 });
  // しろつめくさ みたいな ちいさい はな
  felt(scene, merge(Array.from({ length: 46 }, (_, i) => ({ geo: geoOnce("dotf", () => ball(0.045, 0.035, 0.045, 10)), m: place([(i % 2 ? 1 : -1) * r(1.5, 6.5), 0.08, r(-4, -1)]), color: C(["#fffdf5", "#ffd9e6", "#fff0a8"][i % 3]) }))), "#ffffff", { vc: true, fuzz: 0.008 });
  // みち
  felt(scene, new THREE.PlaneGeometry(40, 2.6).rotateX(-Math.PI / 2), "#ecdcb4", { fuzz: 0.018, dens: 0.6, mottle: 0.12 }, [0, 0.05, 2.55]);
  // はなだん と いし
  felt(scene, geoOnce("bed", () => { const g = ball(2.75, BED, 0.68, 64); return g; }), "#80553a", { fuzz: 0.035, dens: 0.5, mottle: 0.5 }).scale.y = 1;
  felt(scene, geoOnce("clods", () => { const q = rng(3), it: Item[] = []; for (let i = 0; i < 90; i++) { const a = q(0, 6.28), w = Math.sqrt(q(0, 1)) * 0.93; it.push({ geo: ball(1, 0.7, 1, 8), m: place([Math.cos(a) * w * 2.75, BED * Math.sqrt(1 - w * w), Math.sin(a) * w * 0.68], [0, 0, 0], q(0.015, 0.04)), color: C(["#6e4730", "#946544", "#5e3c28"][i % 3]) }); } return merge(it); }), "#ffffff", { vc: true, fuzz: 0.012 });
  felt(scene, geoOnce("edge", () => { const q = rng(8), it: Item[] = []; for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.2832; it.push({ geo: ball(0.17, 0.1, 0.12, 14), m: place([Math.cos(a) * 2.85, 0.05, Math.sin(a) * 0.78], [0, -a + 1.57, 0], q(0.8, 1.1)), color: C(["#e6d3c0", "#d8b8a0", "#cfc6c0", "#efe2d2"][i % 4]) }); } return merge(it); }), "#ffffff", { vc: true, fuzz: 0.014 });
  // しろい さく（まんなかは いりぐち）
  const f: Item[] = [], pick = geoOnce("picket", () => { const s = new THREE.Shape(); s.moveTo(-0.075, 0); s.lineTo(0.075, 0); s.lineTo(0.075, 0.52); s.lineTo(0, 0.63); s.lineTo(-0.075, 0.52); return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); });
  for (const k of S) {
    for (let i = 0; i < 16; i++) f.push({ geo: pick, m: place([k * (2.35 + i * 0.235), 0, 1.0]) });
    for (const y of [0.17, 0.42]) f.push({ geo: box(3.8, 0.06, 0.04), m: place([k * 4.2, y, 0.98]) });
    f.push({ geo: box(0.13, 0.78, 0.13), m: place([k * 2.15, 0.39, 1.0]) }, { geo: ball(0.1, 0.1, 0.1, 14), m: place([k * 2.15, 0.84, 1.0]) });
  }
  felt(scene, merge(f), "#fffaf0", { fuzz: 0.01, mottle: 0.05 });
  // おばあちゃんの おうち
  const h = grp(scene, [-3.7, 0, -7.2], [0, 0.32, 0]);
  felt(h, box(4.2, 2.3, 2.6), "#fbe9c6", { fuzz: 0.02, mottle: 0.1 }, [0, 1.15, 0]);
  const roof = new THREE.CylinderGeometry(1, 1, 4.9, 3).rotateZ(Math.PI / 2).rotateX(Math.PI * 1.5).scale(1, 1.0, 1.95).toNonIndexed(); roof.computeVertexNormals();
  felt(h, roof, "#e8735c", { fuzz: 0.03, dens: 0.6, mottle: 0.2 }, [0, 2.75, 0]);
  felt(h, box(0.75, 1.4, 0.1), "#b07a4e", { fuzz: 0.012, mottle: 0.3 }, [0.9, 0.7, 1.32]);
  felt(h, ball(0.05), "#ffd24a", { fuzz: 0.004 }, [1.15, 0.7, 1.4]);
  for (const x of [-1.25, -0.2]) { felt(h, box(0.7, 0.75, 0.06), "#a9dcf2", { fuzz: 0.006 }, [x, 1.35, 1.32]); felt(h, merge([{ geo: box(0.86, 0.09, 0.1), m: place([0, 0.4, 0]) }, { geo: box(0.86, 0.09, 0.1), m: place([0, -0.4, 0]) }, { geo: box(0.09, 0.86, 0.1), m: place([0.4, 0, 0]) }, { geo: box(0.09, 0.86, 0.1), m: place([-0.4, 0, 0]) }, { geo: box(0.05, 0.8, 0.08), m: place([0, 0, 0]) }]), "#fffaf0", { fuzz: 0.008 }, [x, 1.35, 1.35]); }
  for (const [x, z, s, c] of [[3.4, -4.6, 1.35, "#6fb552"], [5.6, -6.2, 1.8, "#83c25c"], [-7.2, -5.6, 1.7, "#79bb55"], [1.3, -9.5, 1.9, "#8ecb68"], [8.6, -9, 2.2, "#6fb552"], [-0.6, -12, 2.0, "#79bb55"]] as const) tree(scene, [x, 0, z], s, c);
  for (const [x, z, s] of [[-14, -30, 12], [6, -34, 15], [20, -29, 11]] as const) felt(scene, geoOnce("yama", () => ball(1, 0.42, 0.6, 36)), "#a5d58c", { fuzz: 0.012, dens: 0.12 }, [x, -0.6, z]).scale.setScalar(s);
  const cs = ([[-5, 6.4, -17, 1.5], [3.4, 7.4, -19, 1.8], [9.5, 5.6, -18, 1.4], [-11, 8, -20, 1.9]] as const).map(([x, y, z, s]) => ({ m: cloud(scene, [x, y, z], s), x }));
  const side = o.others === false ? [] : ([[-1.15, -0.12, 0.84, 1.55, 2], [1.2, -0.1, 0.8, 1.42, 4], [-2.05, 0.02, 0.72, 1.25, 6], [2.1, 0.0, 0.74, 1.3, 8]] as const).map(([x, z, s, hh, sd]) => ({ f: makeSunflower(scene, [x, BED * 0.85, z], s, sd), hh }));
  const small = !o.colorful ? [] : ([[-1.65, 0.3, "tulip", "#e8486a", "#ff8fa4", 0.5], [-1.15, 0.42, "cosmos", "#e86aa8", "#ffb4d4", 0.62], [-0.72, 0.38, "tulip", "#f08a24", "#ffc04a", 0.44], [0.72, 0.4, "cosmos", "#fff6f8", "#ffffff", 0.52], [1.12, 0.36, "tulip", "#8a62c8", "#c0a0ec", 0.5], [1.62, 0.32, "cosmos", "#e2528a", "#ff9cc4", 0.6], [2.1, 0.25, "tulip", "#e8483f", "#ff8a70", 0.42], [-2.12, 0.26, "cosmos", "#fff0a0", "#fff8d0", 0.5]] as const).map(([x, z, kind, a, b, hh], i) => makeBloom(scene, [x, BED * 0.7, z], kind, a, b, hh, i + 11));
  return { day, sky: skyM, update: (t: number, open = 1, grow = 1) => { cs.forEach(({ m, x }) => (m.position.x = x + t * 0.12)); side.forEach(({ f: q, hh }) => q.set(t, { h: hh * grow, bud: 1, open })); small.forEach((q) => q(t)); } };
}

/** みずの つぶ（じょうろから おちる）。from から to へ */
export function makeDrops(parent: THREE.Object3D, n: number, seed: number) {
  const r = rng(seed), d = Array.from({ length: n }, () => ({ k: r(0, 1), x: r(-1, 1), z: r(-1, 1), m: shiny(parent, geoOnce("drop", () => ball(0.02, 0.034, 0.02, 12)), "#7cc8f5", 0.08) }));
  return (t: number, on: number, from: V3, to: V3, wide = 0.12) => d.forEach(({ k, x, z, m }) => {
    const u = (t * 1.7 + k) % 1; m.visible = on > 0.5;
    m.position.set(mix(from[0], to[0], u) + x * wide * u, mix(from[1], to[1], u * u) + 0.12 * Math.sin(u * 3.14), mix(from[2], to[2], u) + z * wide * u);
  });
}

/** つちの なか（たてに きった ところ）。じめんは y=0、きりくちは z=0 */
export function makeUnder(scene: THREE.Scene) {
  sky(scene, "#58b2f0", "#def3fb", [18, 50]);
  lights(scene, { sun: [-3, 5, 8], color: "#fff0cf", power: 2.9, ground: "#a97a58", amb: 1.7, span: 4, at: [0, -0.6, 0] });
  felt(scene, box(12, 6, 3), "#8f6040", { fuzz: 0.04, dens: 0.4, mottle: 0.5 }, [0, -3.03, -1.5]);
  felt(scene, box(12, 0.34, 3.02), "#6f4830", { fuzz: 0.04, dens: 0.45, mottle: 0.45 }, [0, -0.16, -1.48]);
  felt(scene, box(12, 0.1, 3.1), "#8ac858", { fuzz: 0.07, dens: 0.35, mottle: 0.25 }, [0, 0.03, -1.47]);
  const r = rng(17), blade = tube([[0, 0, 0], [0.012, 0.09, 0], [0.05, 0.18, 0]], [0.014, 0.011, 0.002], 4, 4), it: Item[] = [], cols = ["#7dbb4c", "#a4d86a", "#6bab43"].map(C);
  for (let i = 0; i < 420; i++) { const x = r(-4.5, 4.5); if (Math.abs(x) < 0.3) continue; it.push({ geo: blade, m: place([x, 0.06, r(-1.2, 0.05)], [0, r(0, 6.28), r(-0.3, 0.2)], r(0.8, 1.5)), color: cols[i % 3] }); }
  felt(scene, merge(it), "#ffffff", { vc: true, fuzz: 0 });
  // いし・つちの つぶ
  const st: Item[] = [];
  for (let i = 0; i < 150; i++) { const x = r(-4.2, 4.2), y = r(-3, -0.35), big = i % 9 === 0; if (Math.abs(x) < 0.55) continue; st.push({ geo: ball(1, 0.72, 0.6, 12), m: place([x, y, 0.0], [0, 0, r(0, 3)], big ? r(0.09, 0.17) : r(0.02, 0.05)), color: C((big ? ["#cbbfb2", "#b7a99c", "#d9cdbd"] : ["#6e4730", "#a5754f", "#5e3c28"])[i % 3]) }); }
  felt(scene, merge(st), "#ffffff", { vc: true, fuzz: 0.01 });
}
