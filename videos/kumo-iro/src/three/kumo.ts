// くもくん・みずの つぶ・おひさま・ひかりの つぶ
import * as THREE from "three";
import { ball, clamp01, ell, felt, geoOnce, glow, grp, join, pop, sculpt, shiny, tube, type V3 } from "./kit";
import { Eyes, type Mood } from "./puppets";

const S = [-1, 1];

/** まるい かお（め・ほっぺ・くち）。r は かおの はんけい */
export function makeFace(parent: THREE.Object3D, r: number, seed = 1) {
  const g = grp(parent);
  g.scale.setScalar(r);
  const eyes = new Eyes(g, S.map((s) => ({ p: [s * 0.4, 0.12, 0.88] as V3, yaw: s * 0.3 })), 0.17, seed);
  for (const s of S) felt(g, geoOnce("fcheek", () => ball(0.17, 0.12, 0.06, 16)), "#f58f8a", { fuzz: 0.012, dens: 0.6 }, [s * 0.68, -0.18, 0.8], [0, s * 0.5, 0]);
  const smile = felt(g, geoOnce("fsmile", () => tube([[-0.15, 0.05, -0.02], [0, -0.05, 0.02], [0.15, 0.05, -0.02]], 0.026, 12, 8)), "#8a2f2a", { fuzz: 0 }, [0, -0.2, 0.95]);
  const mouth = grp(g, [0, -0.23, 0.92]);
  felt(mouth, geoOnce("fmouth", () => ball(0.16, 0.15, 0.06, 20)), "#7a1f22", { fuzz: 0 });
  felt(mouth, geoOnce("ftongue", () => ball(0.1, 0.06, 0.05, 14)), "#ef7f7f", { fuzz: 0 }, [0, -0.07, 0.025]);
  return { root: g, set: (t: number, mood: Mood = "open", amp = 0) => {
    eyes.set(t, mood);
    const on = amp > 0.12 || mood === "wow", a = Math.max(amp, mood === "wow" ? 0.6 : 0);
    smile.visible = !on; mouth.visible = on;
    mouth.scale.set(0.75 + 0.3 * a, 0.35 + 0.85 * a, 1);
  } };
}

// ---------- くも ----------
type Tint = { uTop: { value: THREE.Color }; uLow: { value: THREE.Color }; uSpan: { value: THREE.Vector2 }; uGlow: { value: number } };
/** フェルトに「うえの いろ・したの いろ」を かさねる。たかさは せかいの y で みる */
function tintable(m: THREE.Material, u: Tint) {
  if (m.userData.tint) return;
  m.userData.tint = true;
  (m as THREE.MeshStandardMaterial).color.set("#fffefc"); // みわけ用の いろの ちがいを けす（どの くもも おなじ しろ）
  const before = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = (s, r) => {
    before.call(m, s, r);
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vWy;")
      .replace("#include <project_vertex>", "#include <project_vertex>\n vWy = (modelMatrix * vec4(transformed, 1.)).y;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vWy; uniform vec3 uTop, uLow; uniform vec2 uSpan; uniform float uGlow;")
      .replace("#include <opaque_fragment>", "outgoingLight += diffuseColor.rgb * uGlow;\n#include <opaque_fragment>")
      .replace("#include <roughnessmap_fragment>", "diffuseColor.rgb *= mix(uLow, uTop, smoothstep(uSpan.x, uSpan.y, vWy));\n#include <roughnessmap_fragment>");
  };
  m.customProgramCacheKey = () => `${key.call(m)}|tint`;
}

const BODY = () => sculpt(join(0.13, ell([0, -0.02, 0.04], [0.98, 0.5, 0.6]), ell([-0.92, -0.13, 0], [0.5, 0.37, 0.44]), ell([0.96, -0.12, 0], [0.54, 0.39, 0.45]), ell([0.42, 0.36, -0.06], [0.54, 0.52, 0.48]), ell([-0.36, 0.4, -0.04], [0.56, 0.54, 0.48]), ell([-0.86, 0.12, -0.08], [0.42, 0.36, 0.38]), ell([0.92, 0.14, -0.08], [0.42, 0.38, 0.38])), [-1.6, -0.75, -0.8], [1.65, 1.15, 0.85], 76);
/** もくもく ふえる ところ [x, y, z, r] */
const PUFFS: [number, number, number, number][] = [[-0.98, 0.42, -0.12, 0.6], [1.02, 0.44, -0.14, 0.62], [-0.38, 0.86, -0.1, 0.68], [0.5, 0.92, -0.12, 0.68], [-1.04, 0.92, -0.3, 0.5], [1.12, 0.98, -0.34, 0.5], [0.06, 1.36, -0.16, 0.66], [-0.66, 1.4, -0.36, 0.54], [0.8, 1.48, -0.38, 0.54], [0.16, 1.82, -0.36, 0.5]];
const FUZZ = { fuzz: 0.066, dens: 0.42, mottle: 0.04 };
export const SKYCOLOR = { white: "#fffefb", gray: "#626975", grayTop: "#ffffff", orange: "#ffa458", pink: "#ff8fb4", dusk: "#c98bc4" };
let made = 0;

export type KumoPose = { grow?: number; top?: string | THREE.Color; low?: string | THREE.Color; glow?: number; mood?: Mood; amp?: number; yaw?: number; bob?: number; puff?: number };
export function makeKumo(parent: THREE.Object3D, o: { face?: boolean; seed?: number } = {}) {
  const root = grp(parent), body = grp(root), id = made++ % 200;
  const u: Tint = { uTop: { value: new THREE.Color("#ffffff") }, uLow: { value: new THREE.Color("#ffffff") }, uSpan: { value: new THREE.Vector2(0, 1) }, uGlow: { value: 0 } };
  // ざいりょうを くもごとに わける ための、みわけの つかない いろの ちがい
  const color = `#fffe${(255 - id).toString(16).padStart(2, "0")}`;
  const cotton = (p: THREE.Object3D, geo: THREE.BufferGeometry, at?: V3) => {
    const m = felt(p, geo, color, FUZZ, at);
    for (const x of [m, ...m.children] as THREE.Mesh[]) { x.material = own(x.material as THREE.MeshStandardMaterial); }
    return m;
  };
  const mine = new Map<THREE.Material, THREE.Material>();
  const own = (m: THREE.MeshStandardMaterial) => { if (!mine.has(m)) { tintable(m, u); mine.set(m, m); } return m; };
  cotton(body, geoOnce("kbody", BODY));
  const puffs = PUFFS.map(([x, y, z, r]) => cotton(body, geoOnce(`kpuff${r}`, () => ball(r, r * 0.94, r * 0.95, 32)), [x, y, z]));
  const face = o.face === false ? null : makeFace(body, 0.44, o.seed ?? 1);
  face?.root.position.set(0, -0.02, 0.3);
  const pose = (t: number, q: KumoPose = {}) => {
    const k = q.grow ?? 0, sd = o.seed ?? 1, b = q.bob ?? 1;
    const br = 1 + 0.012 * Math.sin(t * 2.2 + sd) + (q.puff ?? 0);
    body.position.y = 0.05 * b * Math.sin(t * 1.6 + sd * 1.3);
    body.rotation.set(0, q.yaw ?? 0, 0.02 * Math.sin(t * 1.2 + sd));
    body.scale.set(br * (1 + 0.16 * k), (2 - br) * (1 + 0.12 * k), 1 + 0.1 * k);
    puffs.forEach((m, i) => { const s = pop(k, (i / PUFFS.length) * 0.75, 0.25); m.visible = s > 0.02; m.scale.setScalar(Math.max(0.01, s)); });
    u.uTop.value.set(q.top ?? "#ffffff"); u.uLow.value.set(q.low ?? q.top ?? "#ffffff"); u.uGlow.value = q.glow ?? 0.24;
    root.updateWorldMatrix(true, false);
    const y = root.getWorldPosition(new THREE.Vector3()).y, s = root.getWorldScale(new THREE.Vector3()).y;
    u.uSpan.value.set(y - 0.35 * s, y + (0.6 + 1.2 * clamp01(k)) * s);
    face?.set(t, q.mood ?? "open", q.amp ?? 0);
  };
  pose(0);
  return { root, pose };
}
export type Kumo = ReturnType<typeof makeKumo>;

// ---------- みずの つぶ ----------
/** みずの つぶ。ice は こおりの つぶ */
export function makeTsubu(parent: THREE.Object3D, p: V3, r: number, o: { face?: boolean; ice?: boolean; seed?: number } = {}) {
  const root = grp(parent, p);
  if (o.ice) shiny(root, geoOnce("ice", () => { const g = new THREE.CylinderGeometry(1, 1, 0.5, 6); g.rotateX(Math.PI / 2.4); return g; }), "#e4f5ff", 0.12).scale.setScalar(r);
  else {
    shiny(root, geoOnce("drop", () => ball(1, 0.97, 0.97, 32)), "#7cc6f2", 0.06).scale.setScalar(r);
    glow(root, geoOnce("gleam", () => ball(0.2, 0.13, 0.06, 12)), "#ffffff", [-0.42 * r, 0.55 * r, 0.72 * r]).scale.setScalar(r);
  }
  const face = o.face ? makeFace(root, r * 0.99, o.seed ?? 1) : null;
  return { root, set: (t: number, mood: Mood = "open", amp = 0) => face?.set(t, mood, amp) };
}

// ---------- おひさま ----------
export function makeSun(parent: THREE.Object3D, p: V3, r: number, color = "#ffcf3f", ray = "#ff9f2e") {
  const root = grp(parent, p), spin = grp(root);
  root.scale.setScalar(r);
  felt(root, geoOnce("sunb", () => ball(1, 1, 0.5, 44)), color, { fuzz: 0.045, dens: 0.4 });
  for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; felt(spin, geoOnce("sunr", () => tube([[0, 1.12, 0], [0, 1.48, 0]], [0.13, 0.05], 8, 12)), ray, { fuzz: 0.03, dens: 0.5 }, [0, 0, -0.08], [0, 0, a]); }
  const face = makeFace(root, 0.72, 4);
  face.root.position.z = -0.16;
  root.traverse((o) => { o.castShadow = false; });
  return { root, set: (t: number, mood: Mood = "happy") => { spin.rotation.z = t * 0.35; face.set(t, mood); } };
}

// ---------- ひかりの つぶ ----------
export const LIGHT = ["#ff4a3d", "#ff8c2b", "#ffd23c", "#5cc86a", "#3d8bff", "#6a5cff"];
const halos = new Map<string, THREE.ShaderMaterial>();
/** ふちに むかって すーっと きえる ひかり */
const halo = (color: string) => {
  if (!halos.has(color)) halos.set(color, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { c: { value: new THREE.Color(color) } },
    vertexShader: "varying vec3 n, v; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-p.xyz); gl_Position = projectionMatrix*p; }",
    fragmentShader: "uniform vec3 c; varying vec3 n, v; void main(){ float k = max(0., dot(normalize(n), normalize(v))); gl_FragColor = vec4(c, .62*k*k*k*k); }",
  }));
  return halos.get(color)!;
};
/** ひかる たまと まわりの ほのかな ひかり */
export function makeBead(parent: THREE.Object3D, color: string, r = 0.08) {
  const root = grp(parent);
  glow(root, geoOnce("bead", () => ball(1, 1, 1, 16)), color).scale.setScalar(r);
  const h = glow(root, geoOnce("halo", () => ball(1, 1, 1, 24)), color, [0, 0, 0], 0.5);
  h.material = halo(color); h.scale.setScalar(r * 3);
  return root;
}
