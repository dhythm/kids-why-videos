// セット（おかの うえ・そら・くもの なか）
import * as THREE from "three";
import { ball, clamp01, ell, felt, geoOnce, glow, grp, join, merge, mix, place, rng, sculpt, tube, type V3 } from "./kit";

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

/** わたの くも（とおくの もの） */
export function cloud(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  const m = felt(g, geoOnce("cloud", () => sculpt(join(0.12, ell([0, 0, 0], [1.0, 0.4, 0.45]), ell([-0.85, -0.06, 0], [0.5, 0.3, 0.35]), ell([0.9, -0.05, 0], [0.55, 0.32, 0.35]), ell([0.38, 0.3, 0], [0.48, 0.42, 0.38]), ell([-0.34, 0.26, 0], [0.46, 0.4, 0.35])), [-1.6, -0.6, -0.7], [1.6, 0.9, 0.7], 52)), "#fffefc", { fuzz: 0.07, dens: 0.4, mottle: 0.04 });
  for (const x of [m, ...m.children] as THREE.Mesh[]) (x.material as THREE.MeshStandardMaterial).emissive.set("#454b52");
  return g;
}

type Item = { geo: THREE.BufferGeometry; m: THREE.Matrix4; color?: THREE.Color };
/** もとの てんの いろを のこして まとめる */
function mergeVc(items: Item[]) {
  const g = merge(items), src = items.flatMap(({ geo }) => Array.from(geo.attributes.color.array));
  g.setAttribute("color", new THREE.Float32BufferAttribute(src, 3));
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

/** きらきら ほし */
export function makeSparkles(parent: THREE.Object3D, n: number, seed: number, size: V3, at: V3) {
  const r = rng(seed);
  const star = geoOnce("star4", () => { const s = new THREE.Shape(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, k = i % 2 ? 0.32 : 1; if (i) s.lineTo(Math.sin(a) * k, Math.cos(a) * k); else s.moveTo(0, 1); } return new THREE.ExtrudeGeometry(s, { depth: 0.15, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); });
  const d = Array.from({ length: n }, () => ({ m: glow(parent, star, "#ffe48a", [at[0] + r(-0.5, 0.5) * size[0], at[1] + r(-0.5, 0.5) * size[1], at[2] + r(-0.5, 0.5) * size[2]]), a: r(0, 6.28), s: r(0.05, 0.1) }));
  return (t: number, k: number) => d.forEach(({ m, a, s }) => { const q = k * Math.max(0, Math.sin(t * 3 + a)); m.visible = q > 0.03; m.scale.setScalar(s * q + 0.001); m.rotation.z = 0.3 * Math.sin(t + a); });
}


/** ちいさな はな */
const flower = () => geoOnce("flower", () => {
  const items: Item[] = [{ geo: tube([[0, 0, 0], [0.01, 0.16, 0], [0, 0.3, 0]], [0.014, 0.012, 0.01], 6, 6), m: place([0, 0, 0]), color: C("#6fae4a") }];
  for (let i = 0; i < 6; i++) items.push({ geo: ball(0.05, 0.016, 0.03, 12), m: place([Math.cos(i * 1.047) * 0.055, 0.31, Math.sin(i * 1.047) * 0.055], [0, -i * 1.047, 0.2]), color: C("#ffffff") });
  items.push({ geo: ball(0.032, 0.026, 0.032, 12), m: place([0, 0.322, 0]), color: C("#ffc93a") });
  return merge(items);
});

/** おかの うえの はらっぱ */
export function hill(scene: THREE.Scene, seed = 1) {
  const g = grp(scene), r = rng(seed);
  const land = geoOnce("land", () => {
    const p = new THREE.PlaneGeometry(60, 46, 120, 100); p.rotateX(-Math.PI / 2);
    const P = p.attributes.position, col = new Float32Array(P.count * 3), a = C("#8cc152"), b = C("#a5d36a");
    for (let i = 0; i < P.count; i++) {
      const x = P.getX(i), z = P.getZ(i) - 9; P.setZ(i, z);
      P.setY(i, 0.05 * Math.sin(x * 1.1) * Math.cos(z * 0.9) + (z < -3 ? 0.05 * (z + 3) : 0));
      a.clone().lerp(b, 0.5 + 0.5 * Math.sin(x * 0.7 + z * 0.9)).toArray(col, i * 3);
    }
    p.setAttribute("color", new THREE.BufferAttribute(col, 3)); p.computeVertexNormals();
    return p;
  });
  felt(g, land, "#ffffff", { vc: true, fuzz: 0.06, dens: 0.3, mottle: 0.22 });
  felt(g, geoOnce(`tufts${seed}`, () => mergeVc(Array.from({ length: 170 }, () => ({ geo: tuft(), m: place([r(-7, 7), 0, r(-3, 3.2)], [0, r(0, 6), 0], r(0.5, 1.05)) })))), "#ffffff", { vc: true, fuzz: 0 });
  const cols = ["#ff8fb8", "#ffe066", "#ffffff", "#b79cf0"];
  cols.forEach((c, k) => felt(g, geoOnce(`fl${seed}|${k}`, () => {
    const tint = flower().clone(), A = tint.attributes.color as THREE.BufferAttribute, q = C(c);
    for (let i = 0; i < A.count; i++) if (A.getX(i) > 0.99 && A.getZ(i) > 0.99) A.setXYZ(i, q.r, q.g, q.b);
    return mergeVc(Array.from({ length: 11 }, () => ({ geo: tint, m: place([r(-6.5, 6.5), 0, r(-2.8, 2.6)], [r(-0.15, 0.3), r(0, 6), 0], r(0.75, 1.15)) })));
  }), "#ffffff", { vc: true, fuzz: 0.006, dens: 1.1 }));
  for (const [x, z, s, h] of [[-15, -24, 11, "#9fc979"], [3, -29, 14, "#b0d48a"], [18, -25, 11, "#93c070"]] as const) felt(g, geoOnce("hill", () => ball(1, 0.3, 0.6, 36)), h, { fuzz: 0.012, dens: 0.12 }, [x, -1.4, z]).scale.setScalar(s);
  for (const [x, z, s, c] of [[-7.5, -8.5, 1.5, "#6aa954"], [7.6, -9, 1.7, "#79b45c"], [-11, -11, 1.9, "#7db860"], [11.6, -12, 2.0, "#67a556"], [-4.4, -13, 1.6, "#80ba62"], [4.6, -13.5, 1.7, "#6fae58"]] as const) tree(g, [x, -0.3, z], s, c);
  return g;
}

type Air = { top: string; low: string; sun: string; sunK: number; sky: string; skyK: number };
const AIR: Record<"day" | "rain" | "eve", Air> = {
  day: { top: "#3f9fec", low: "#d3effa", sun: "#ffe7c2", sunK: 1, sky: "#cfe6ff", skyK: 1 },
  rain: { top: "#5f7084", low: "#a9b6c2", sun: "#c4d2e4", sunK: 0.34, sky: "#b4c4d6", skyK: 0.8 },
  eve: { top: "#7a6fc4", low: "#ffb67c", sun: "#ff9a52", sunK: 0.95, sky: "#f3b7c4", skyK: 0.8 },
};
/** そらと ひかり。mix で はれ・あめ・ゆうがたを まぜる */
export function world(scene: THREE.Scene, o: { sun?: V3; at?: V3; span?: number; clouds?: boolean } = {}) {
  const dome = sky(scene, AIR.day.top, AIR.day.low, [24, 90]);
  const lamp = lights(scene, { sun: o.sun ?? [-4.5, 8, 7], span: o.span ?? 6, at: o.at ?? [0, 1.4, 0] });
  const base = [lamp.sun.intensity, lamp.sky.intensity, lamp.hemi.intensity], fog = scene.fog as THREE.Fog;
  const far = o.clouds === false ? [] : ([[-9, 8.2, -30, 1.9], [6, 10.4, -33, 2.3], [16, 7.2, -31, 1.8]] as const).map(([x, y, z, s]) => cloud(scene, [x, y, z], s));
  const blend = (k: keyof Air, rain: number, eve: number) => C(AIR.day[k] as string).lerp(C(AIR.rain[k] as string), rain).lerp(C(AIR.eve[k] as string), eve);
  const set = (t: number, rain = 0, eve = 0) => {
    dome.uniforms.a.value.copy(blend("top", rain, eve)); dome.uniforms.b.value.copy(blend("low", rain, eve)); fog.color.copy(blend("low", rain, eve));
    lamp.sun.color.copy(blend("sun", rain, eve)); lamp.sky.color.copy(blend("sky", rain, eve)); lamp.hemi.color.copy(blend("sky", rain, eve));
    const num = (k: "sunK" | "skyK") => mix(mix(AIR.day[k], AIR.rain[k], rain), AIR.eve[k], eve);
    lamp.sun.intensity = base[0] * num("sunK"); lamp.sky.intensity = base[1] * num("skyK"); lamp.hemi.intensity = base[2] * num("skyK");
    far.forEach((c, i) => (c.position.x = [-9, 6, 16][i] - t * 0.12));
  };
  set(0);
  return { set, lamp, dome };
}

/** くもの なかみ。わたの かべに かこまれた ところ */
export function inner(scene: THREE.Scene) {
  scene.background = C("#cfe4f4");
  lights(scene, { sun: [-3, 5, 8], span: 3.4, amb: 2.0, color: "#fff6e6", ground: "#d5e4f2" });
  felt(scene, geoOnce("iwall", () => new THREE.PlaneGeometry(16, 10)), "#d9ebf8", { fuzz: 0.09, dens: 0.3, mottle: 0.16 }, [0, 0, -2.6]);
  const r = rng(21);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, s = r(0.6, 1.05);
    const m = felt(scene, geoOnce("ipuff", () => ball(1, 0.9, 0.7, 32)), "#fbfdff", { fuzz: 0.1, dens: 0.33, mottle: 0.05 }, [Math.cos(a) * r(3.5, 4.0), Math.sin(a) * r(2.0, 2.35), r(-2.2, -1.2)]);
    m.scale.setScalar(s); m.castShadow = false;
  }
}

/** かさ */
export function umbrella(parent: THREE.Object3D) {
  const g = grp(parent);
  const cols = ["#ff7f9f", "#ffe07a"], items: Item[] = [];
  for (let i = 0; i < 8; i++) {
    const w = new THREE.SphereGeometry(1, 10, 16, (i * Math.PI) / 4, Math.PI / 4, 0, Math.PI * 0.4);
    items.push({ geo: w, m: place([0, 0, 0], [0, 0, 0], [0.95, 0.62, 0.95]), color: C(cols[i % 2]) });
  }
  const top = felt(g, geoOnce("umb", () => merge(items)), "#ffffff", { vc: true, fuzz: 0.02, dens: 0.8 }, [0, 0.55, 0]);
  for (const m of [top, ...top.children] as THREE.Mesh[]) (m.material as THREE.Material).side = THREE.DoubleSide;
  felt(g, geoOnce("umbs", () => tube([[0, 1.2, 0], [0, 0.3, 0], [0, -0.42, 0]], 0.028, 10, 10)), "#a8754a", { fuzz: 0.004 });
  return g;
}
export { glow, join, ell, sculpt, clamp01 };
