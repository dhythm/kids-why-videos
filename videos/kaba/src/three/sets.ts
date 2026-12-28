// セット（かわべ・へや・みずの なか）と こもの
import * as THREE from "three";

/** ひかりの しかけ。なんども かく たびに ばしょを すこし かえる */
export type Rig = { jitter: (sun: [number, number], sky: [number, number]) => void };
import { ball, ell, felt, geoOnce, glow, grp, join, lathe, merge, place, rng, sculpt, shiny, tube, type V3 } from "./kit";
import { poopGeo } from "./puppets";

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

/** くさの たば（ひとつの メッシュに まとめる） */
function tufts(parent: THREE.Object3D, spots: { p: V3; s: number }[], seed: number, colors = ["#7fae4e", "#96c05a", "#6c9c48", "#b5c765"]) {
  const r = rng(seed);
  const blade = geoOnce("blade", () => tube([[0, 0, 0], [0.02, 0.16, 0], [0.09, 0.32, 0]], [0.03, 0.024, 0.006], 5, 5));
  const items = spots.flatMap(({ p, s }) =>
    Array.from({ length: 7 }, () => ({ geo: blade, m: place([p[0] + r(-0.1, 0.1) * s, p[1], p[2] + r(-0.1, 0.1) * s], [r(-0.25, 0.25), r(0, 6.28), 0], s * r(0.7, 1.25)), color: C(colors[Math.floor(r(0, colors.length))]) })));
  felt(parent, merge(items), "#ffffff", { vc: true, fuzz: 0 });
}

function flower(parent: THREE.Object3D, p: V3, color: string, s: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("stem", () => tube([[0, 0, 0], [0.02, 0.24, 0]], 0.014, 5, 6)), "#6c9c48", { fuzz: 0 });
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; felt(g, geoOnce("pet", () => ball(0.062, 0.03, 0.062, 12)), color, { fuzz: 0.008 }, [Math.sin(a) * 0.072 + 0.02, 0.26, Math.cos(a) * 0.072]); }
  felt(g, geoOnce("pis", () => ball(0.04, 0.034, 0.04, 12)), "#ffd24a", { fuzz: 0.006 }, [0.02, 0.28, 0]);
}

function acacia(parent: THREE.Object3D, p: V3, s: number, seed: number) {
  const g = grp(parent, p, [0, seed, 0]); g.scale.setScalar(s);
  const bark = "#8a6043";
  felt(g, geoOnce("trunk", () => tube([[0, -0.1, 0], [0.06, 0.9, 0], [-0.08, 1.7, 0]], [0.17, 0.12, 0.1], 14, 10)), bark, { fuzz: 0.02 });
  for (const [x, z] of [[-0.9, 0.2], [0.8, -0.15], [0.15, 0.6]]) felt(g, tube([[-0.04, 1.35, 0], [x * 0.5, 1.95, z * 0.5], [x, 2.3, z]], [0.09, 0.06, 0.04], 10, 8), bark, { fuzz: 0.015 });
  felt(g, geoOnce("canopy", () => sculpt(join(0.25, ell([0, 2.5, 0], [1.35, 0.3, 1.1]), ell([-0.95, 2.36, 0.2], [0.8, 0.26, 0.7]), ell([0.95, 2.38, -0.1], [0.8, 0.25, 0.7]), ell([0.2, 2.72, 0], [0.75, 0.25, 0.7])), [-2, 1.9, -1.4], [2, 3.2, 1.4], 48)), "#6f9f4d", { fuzz: 0.07, dens: 0.42, mottle: 0.35 });
}

/** わたの くも */
export function cloud(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("cloud", () => sculpt(join(0.3, ell([0, 0, 0], [1.1, 0.42, 0.45]), ell([-0.75, -0.05, 0], [0.6, 0.3, 0.35]), ell([0.8, -0.04, 0], [0.65, 0.32, 0.35]), ell([0.25, 0.3, 0], [0.55, 0.4, 0.38]), ell([-0.35, 0.22, 0], [0.45, 0.34, 0.35])), [-1.6, -0.6, -0.7], [1.6, 0.9, 0.7], 48)), "#fffdf6", { fuzz: 0.09, dens: 0.35, mottle: 0.05 });
  return g;
}

/** なみの ある みずの めん */
export class Water {
  mesh: THREE.Mesh; private base: Float32Array;
  constructor(parent: THREE.Object3D, w: number, d: number, p: V3, color = "#55b9c9") {
    const geo = new THREE.PlaneGeometry(w, d, 110, Math.round((110 * d) / w) + 8);
    geo.rotateX(-Math.PI / 2);
    this.base = (geo.attributes.position.array as Float32Array).slice();
    this.mesh = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25, transparent: true, opacity: 0.94 }));
    this.mesh.receiveShadow = true;
    this.mesh.position.set(...p);
    parent.add(this.mesh);
  }
  update(t: number, ripple = 0) {
    const a = this.mesh.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const x = this.base[i * 3], z = this.base[i * 3 + 2], r = Math.hypot(x, z);
      a.setY(i, 0.035 * Math.sin(x * 1.7 + t * 1.6) + 0.03 * Math.sin(z * 2.3 - t * 1.3 + x * 0.6) + ripple * 0.1 * Math.sin(r * 5 - t * 9) * Math.exp(-r * 0.45));
    }
    a.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}

/** サバンナの かわべ。river = みずの ある z の はんい */
export function savanna(scene: THREE.Scene, o: { river: [number, number]; seed?: number; clear?: number; at?: [number, number]; keep?: [number, number][] }): { water: Water; clouds: THREE.Group[] } {
  const { river: [z0, z1], seed = 1, clear = 2.6, at = [0, 0] } = o;
  const r = rng(seed);
  sky(scene, "#4fb0f0", "#d6f0f8", [17, 52]);
  const g = new THREE.PlaneGeometry(56, 44, 130, 110); g.rotateX(-Math.PI / 2);
  const P = g.attributes.position; const col = new Float32Array(P.count * 3);
  const G = C("#a8bf62"), D = C("#d9b684"), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), z = P.getZ(i) - 8;
    P.setZ(i, z);
    const wz = z + 0.35 * Math.sin(x * 0.7);
    const e = Math.min(wz - z0, z1 - wz); // かわの なかは プラス
    const dip = Math.max(0, Math.min(1, e / 0.9 + 0.35));
    P.setY(i, 0.05 * Math.sin(x * 0.9) * Math.cos(z * 0.8) * (Math.hypot(x - at[0], z - at[1]) > 2 ? 1 : 0.2) - 1.7 * dip * dip * (3 - 2 * dip));
    c.copy(G).lerp(D, Math.max(0, Math.min(1, 1.15 + e * 0.8)) * 0.95); c.toArray(col, i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  felt(scene, g, "#ffffff", { vc: true, fuzz: 0.045, dens: 0.24, mottle: 0.2 });
  const water = new Water(scene, 56, z1 - z0 + 1.6, [0, -0.2, (z0 + z1) / 2]);
  // くさ・はな・いし
  const spots: { p: V3; s: number }[] = [];
  for (let i = 0; i < 520; i++) {
    const x = r(-13, 13), z = r(-20, 7);
    const wz = z + 0.35 * Math.sin(x * 0.7);
    if (wz > z0 - 0.35 && wz < z1 + 0.35) continue;
    if (Math.hypot(x - at[0], z - at[1]) < clear || o.keep?.some(([a, b]) => Math.hypot(x - a, z - b) < 1.3)) continue;
    spots.push({ p: [x, -0.02, z], s: r(0.55, 1.15) });
    if (i % 11 === 0) flower(scene, [x + 0.2, 0, z], ["#ff8fa8", "#ffffff", "#ffb84d", "#c79be8"][i % 4], r(0.8, 1.3));
  }
  tufts(scene, spots, seed + 3);
  // かわらの あし（はっぱ）
  const reeds: { p: V3; s: number }[] = [];
  for (let i = 0; i < 46; i++) { const x = r(-13, 13), far = i % 4 !== 0; if (!far && Math.abs(x) < 4) continue; reeds.push({ p: [x, -0.12, (far ? z0 + 0.1 : z1 - 0.1) - 0.35 * Math.sin(x * 0.7)], s: r(1.4, 2.4) }); }
  tufts(scene, reeds, seed + 4, ["#5f9a55", "#78b060", "#4f8a50"]);
  for (let i = 0; i < 12; i++) { const x = r(-9, 9), s = r(0.15, 0.4); felt(scene, geoOnce("rock", () => sculpt(join(0.2, ell([0, 0, 0], [1, 0.6, 0.8]), ell([0.5, 0.1, 0.1], [0.5, 0.5, 0.6])), [-1.3, -0.9, -1.1], [1.3, 0.9, 1.1], 24)), "#b7aa9d", { fuzz: 0.05, dens: 0.4 }, [x, -0.05, z0 - 0.15 - 0.35 * Math.sin(x * 0.7)], [0, r(0, 6), 0]).scale.setScalar(s); }
  // とおくの おかと き
  for (const [x, z, s, h] of [[-15, -27, 11, "#a9c27c"], [3, -31, 13, "#b9cb8b"], [18, -27, 10, "#9fbb74"]] as const)
    felt(scene, geoOnce("hill", () => ball(1, 0.3, 0.6, 36)), h, { fuzz: 0.012, dens: 0.12 }, [x, -0.6, z]).scale.setScalar(s);
  acacia(scene, [-6.2, 0, z0 - 4.2], 1.55, 0.4); acacia(scene, [6.6, 0, z0 - 6], 1.75, 2.1); acacia(scene, [-1.5, 0, z0 - 11], 1.4, 3.6); acacia(scene, [12, 0, z0 - 9], 1.6, 5);
  const clouds = [cloud(scene, [-9, 8.6, -26], 2.3), cloud(scene, [5, 10.2, -29], 2.8), cloud(scene, [16, 7.6, -27], 2)];
  return { water, clouds };
}

// ---------- うんちの シャワー ----------
type Drop = { t0: number; p: V3; v: V3; spin: V3; s: number; land: number };
const GRAV = 6.5;
/** しっぽで とばした うんち。じかんから ばしょが きまる */
export class Shower {
  private drops: Drop[] = []; private mesh?: THREE.Mesh; private inst?: THREE.InstancedMesh;
  constructor(private parent: THREE.Object3D, private seed: number) {}
  /** yaw むきの カバの おしり（at）から、t0〜t1 に n こ とばす */
  emit(o: { t0: number; t1: number; n: number; at: V3; yaw: number; power?: number; up?: number; side?: (t: number) => number; back?: number; ground?: number; slow?: number }) {
    const r = rng(this.seed + this.drops.length * 7 + 1);
    const { power = 1, up = 3, back = 2, ground = 0.05 } = o;
    for (let i = 0; i < o.n; i++) {
      const t0 = o.t0 + ((i + r(0, 0.8)) / o.n) * (o.t1 - o.t0);
      const lx = (o.side ? o.side(t0) : r(-1, 1)) * r(1.2, 3.4) * power, lz = -r(0.3, 1) * back * power, vy = up * r(0.55, 1.15) * Math.sqrt(power);
      const cy = Math.cos(o.yaw), sy = Math.sin(o.yaw);
      this.drops.push({ t0, p: [o.at[0] + r(-0.05, 0.05), o.at[1], o.at[2]], v: [lx * cy + lz * sy, vy, -lx * sy + lz * cy], spin: [r(-9, 9), r(-9, 9), r(-9, 9)], s: r(0.5, 1.0), land: ground });
    }
    return this;
  }
  update(t: number, slow = 1) {
    if (!this.inst) {
      this.mesh = felt(new THREE.Group(), poopGeo(), "#8a5a35", { fuzz: 0, mottle: 0.4 });
      this.inst = new THREE.InstancedMesh(this.mesh.geometry, this.mesh.material as THREE.Material, this.drops.length);
      this.inst.castShadow = this.inst.receiveShadow = true; this.inst.frustumCulled = false;
      this.parent.add(this.inst);
    }
    this.drops.forEach((d, i) => {
      let k = (t - d.t0) * slow;
      if (k <= 0) { this.inst!.setMatrixAt(i, place([0, -50, 0])); return; }
      const hit = (d.v[1] + Math.sqrt(d.v[1] ** 2 + 2 * GRAV * Math.max(0, d.p[1] - d.land))) / GRAV;
      const flat = k > hit ? 1 - 0.35 * Math.exp(-(k - hit) * 6) - 0.12 : 1;
      k = Math.min(k, hit);
      this.inst!.setMatrixAt(i, place([d.p[0] + d.v[0] * k, d.p[1] + d.v[1] * k - (GRAV / 2) * k * k, d.p[2] + d.v[2] * k], [d.spin[0] * k, d.spin[1] * k, d.spin[2] * k], [d.s * (2 - flat), d.s * flat, d.s * (2 - flat)]));
    });
    this.inst.instanceMatrix.needsUpdate = true;
  }
}

/** みずしぶき */
export class Splash {
  private inst: THREE.InstancedMesh; private d: { p: V3; v: V3; s: number; dl: number }[];
  constructor(parent: THREE.Object3D, n: number, seed: number, private y: number) {
    const r = rng(seed);
    this.d = Array.from({ length: n }, () => { const a = r(0, 6.283), q = r(0.6, 1.1); return { p: [Math.cos(a) * q, y, Math.sin(a) * q], v: [Math.cos(a) * r(0.6, 2.8), r(2, 5.4), Math.sin(a) * r(0.6, 2.8)], s: r(0.035, 0.12), dl: r(0, 0.3) }; });
    this.inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshPhysicalMaterial({ color: "#c4eef5", roughness: 0.15, clearcoat: 1 }), n);
    this.inst.castShadow = true; this.inst.frustumCulled = false;
    parent.add(this.inst);
  }
  update(t: number) {
    this.d.forEach((d, i) => {
      const k = t - d.dl, y = d.p[1] + d.v[1] * k - 4.5 * k * k;
      this.inst.setMatrixAt(i, k <= 0 || y < this.y - 0.1 ? place([0, -50, 0]) : place([d.p[0] + d.v[0] * k, y, d.p[2] + d.v[2] * k], [0, 0, 0], d.s));
    });
    this.inst.instanceMatrix.needsUpdate = true;
  }
}
/** わたの あわの わ */
export function foam(parent: THREE.Object3D, r: number, p: V3) {
  const n = 26, q = rng(8);
  return felt(parent, merge(Array.from({ length: n }, (_, i) => ({ geo: geoOnce("foam", () => ball(1, 0.5, 1, 12)), m: place([Math.cos((i / n) * 6.283) * r * q(0.93, 1.07), 0, Math.sin((i / n) * 6.283) * r * 1.25 * q(0.93, 1.07)], [0, 0, 0], q(0.07, 0.15)) }))), "#f6fdff", { fuzz: 0.03, dens: 0.5, mottle: 0.05 }, p);
}

/** ちいさな きいろい とり */
export class Bird {
  root: THREE.Group; private wings: THREE.Group[] = [];
  constructor(parent: THREE.Object3D) {
    this.root = grp(parent);
    felt(this.root, geoOnce("bbody", () => sculpt(join(0.06, ell([0, 0.13, 0], [0.12, 0.115, 0.15]), ell([0, 0.27, 0.07], [0.1, 0.1, 0.1]), ell([0, 0.14, -0.18], [0.04, 0.025, 0.12])), [-0.2, -0.02, -0.36], [0.2, 0.42, 0.25], 34)), "#ffcf4a", { fuzz: 0.018 });
    felt(this.root, geoOnce("beak", () => new THREE.ConeGeometry(0.035, 0.1, 12)), "#f0803a", { fuzz: 0 }, [0, 0.26, 0.2], [1.57, 0, 0]);
    for (const s of [-1, 1]) {
      shiny(this.root, ball(0.022), "#17100f", 0.1, [s * 0.052, 0.3, 0.162]);
      const w = grp(this.root, [s * 0.1, 0.18, 0]);
      felt(w, geoOnce("wing", () => ball(0.1, 0.03, 0.085, 16)), "#f2ab33", { fuzz: 0.012 }, [s * 0.05, 0, -0.02]);
      this.wings.push(w);
    }
  }
  pose(t: number, fly: number) {
    this.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (fly > 0 ? Math.sin(t * 42) * 0.9 : -1.2)));
    this.root.rotation.z = fly > 0 ? 0 : 0.12 * Math.sin(t * 5);
  }
}

// ---------- こもの ----------
/** もじの かいて ある ふだ */
export function label(parent: THREE.Object3D, text: string, w: number, h: number, p: V3, rot: V3 = [0, 0, 0], ink = "#4a3a6a", bg = "#fffdf4") {
  const c = document.createElement("canvas"); c.width = 512; c.height = Math.round((512 * h) / w);
  const x = c.getContext("2d")!;
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = ink; x.textAlign = "center"; x.textBaseline = "middle";
  x.font = `900 ${Math.min(c.height * 0.72, (c.width * 0.86) / text.length)}px "Hiragino Maru Gothic ProN", sans-serif`;
  x.fillText(text, c.width / 2, c.height * 0.54);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
  m.position.set(...p); m.rotation.set(...rot); m.receiveShadow = true; parent.add(m);
  return m;
}
export function uchiwa(parent: THREE.Object3D) {
  const g = grp(parent);
  felt(g, geoOnce("uwa", () => ball(0.36, 0.33, 0.025, 36)), "#fff6e2", { fuzz: 0.008 }, [0, 0.55, 0]);
  felt(g, geoOnce("urim", () => new THREE.TorusGeometry(0.35, 0.02, 10, 48).scale(1, 0.92, 1)), "#e8564a", { fuzz: 0.006 }, [0, 0.55, 0]);
  felt(g, geoOnce("umaru", () => ball(0.17, 0.17, 0.03, 28)), "#ff8f7a", { fuzz: 0.008 }, [0, 0.55, 0.006]);
  felt(g, geoOnce("ustick", () => tube([[0, -0.16, 0], [0, 0.3, 0]], 0.034, 8, 10)), "#d9a860", { fuzz: 0.004 });
  return g;
}
export function umbrella(parent: THREE.Object3D) {
  const g = grp(parent);
  const cols = ["#ffd24a", "#ff9f5a"];
  for (let i = 0; i < 8; i++) {
    const s = new THREE.SphereGeometry(0.85, 10, 14, (i * Math.PI) / 4, Math.PI / 4, 0, 1.25); s.scale(1, 0.72, 1);
    const m = felt(g, s, cols[i % 2], { fuzz: 0.014 });
    (m.material as THREE.Material).side = THREE.DoubleSide;
  }
  shiny(g, geoOnce("upole", () => tube([[0, 0.66, 0], [0, -0.55, 0], [0.06, -0.66, 0], [0.12, -0.56, 0]], 0.02, 20, 8)), "#8a6043", 0.4);
  return g;
}
export function table(parent: THREE.Object3D) {
  felt(parent, new THREE.BoxGeometry(7, 0.14, 2.2), "#d9a56c", { fuzz: 0.008, mottle: 0.3 }, [0, -0.07, 0]);
}
export function cup(parent: THREE.Object3D, p: V3) {
  const g = grp(parent, p);
  shiny(g, geoOnce("cup", () => lathe([[0.02, 0.02], [0.2, 0.02], [0.24, 0.1], [0.25, 0.5], [0.23, 0.52], [0.21, 0.48], [0.2, 0.12], [0.02, 0.08]])), "#ffb3c8", 0.35);
  shiny(g, geoOnce("cuph", () => new THREE.TorusGeometry(0.13, 0.035, 12, 28)), "#ffb3c8", 0.35, [0.29, 0.28, 0]);
  return g;
}
export function bag(parent: THREE.Object3D, p: V3) {
  const g = grp(parent, p);
  felt(g, geoOnce("bag", () => sculpt(join(0.12, ell([0, 0.3, 0], [0.42, 0.36, 0.17]), ell([0, 0.12, 0], [0.42, 0.18, 0.18])), [-0.6, -0.15, -0.35], [0.6, 0.8, 0.35], 36)), "#6aaee0", { fuzz: 0.02 });
  felt(g, geoOnce("bagh", () => tube([[-0.22, 0.55, 0], [-0.17, 0.92, 0], [0.17, 0.92, 0], [0.22, 0.55, 0]], 0.035, 24, 10)), "#4b8cc4", {});
  return g;
}
export function toiletSeat(parent: THREE.Object3D, p: V3, yaw: number) {
  const g = grp(parent, p, [0, yaw, 0]);
  shiny(g, geoOnce("tbowl", () => sculpt(join(0.16, ell([0, 0.52, 0.12], [0.44, 0.24, 0.56]), ell([0, 0.18, 0], [0.27, 0.26, 0.36]), ell([0, 0.05, 0], [0.32, 0.08, 0.42])), [-0.6, -0.1, -0.6], [0.6, 0.9, 0.85], 44)), "#ffffff", 0.15);
  shiny(g, geoOnce("tseat", () => { const t = new THREE.TorusGeometry(0.36, 0.09, 14, 44); t.rotateX(Math.PI / 2); t.scale(1.06, 0.6, 1.35); return t; }), "#ffd9e4", 0.3, [0, 0.75, 0.12]);
  return g;
}
/** おふろばの タイルの かべ */
export function tiles(parent: THREE.Object3D, w: number, h: number, p: V3, rot: V3, a = "#cfeaf0", b = "#e9f7f8") {
  const s = 0.5, items: { geo: THREE.BufferGeometry; m: THREE.Matrix4; color: THREE.Color }[] = [];
  const t = geoOnce("tile", () => ball(0.25, 0.25, 0.04, 16)); // まるい フェルトの タイル
  for (let i = 0; i < w / s; i++) for (let j = 0; j < h / s; j++) items.push({ geo: t, m: place([-w / 2 + (i + 0.5) * s, (j + 0.5) * s, 0.0]), color: C((i + j) % 2 ? a : b) });
  const g = grp(parent, p, rot);
  felt(g, new THREE.PlaneGeometry(w, h), "#b9dde6", { fuzz: 0 }, [0, h / 2, 0]);
  felt(g, merge(items), "#ffffff", { vc: true, fuzz: 0.012 });
}
export { glow };
