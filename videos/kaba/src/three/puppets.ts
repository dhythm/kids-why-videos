// とうじょうする 人形たち。かおは +Z を むく
import * as THREE from "three";
import { aim, ball, carve, ell, felt, geoOnce, glow, grp, join, lathe, mix, rng, rod, sculpt, shiny, tube, type V3 } from "./kit";

export type Mood = "open" | "happy" | "sleep" | "wow";
const S = [-1, 1];

/** め（ビーズ）。まばたき・にっこり */
class Eyes {
  private open: THREE.Group; private happy: THREE.Group; private sleep: THREE.Group;
  private beads: THREE.Group[] = [];
  constructor(head: THREE.Object3D, places: { p: V3; yaw: number }[], r: number, private seed: number, lashes = false) {
    this.open = grp(head); this.happy = grp(head); this.sleep = grp(head);
    places.forEach(({ p, yaw }, i) => {
      const e = grp(this.open, p, [0, yaw, 0]);
      shiny(e, ball(r, r * 1.15, r * 0.6), "#17100f", 0.08);
      glow(e, ball(r * 0.32, r * 0.32, r * 0.15, 12), "#ffffff", [-r * 0.28, r * 0.45, r * 0.5]);
      glow(e, ball(r * 0.15, r * 0.15, r * 0.1, 10), "#ffffff", [r * 0.32, -r * 0.3, r * 0.52]);
      if (lashes) for (const k of [0, 1]) {
        const a = 0.66 + 0.42 * k, s = i ? 1 : -1;
        const q: V3 = [s * Math.cos(a) * r, Math.sin(a) * r * 1.1, r * 0.2];
        shiny(e, tube([q, [q[0] * 1.35, q[1] * 1.3 + r * 0.1, r * 0.2]], r * 0.09, 4, 6), "#17100f");
      }
      this.beads.push(e);
      const w = r * 1.25;
      const h = grp(this.happy, p, [0, yaw, 0]), s = grp(this.sleep, p, [0, yaw, 0]);
      shiny(h, tube([[-w, -w * 0.35, r * 0.15], [0, w * 0.55, r * 0.4], [w, -w * 0.35, r * 0.15]], r * 0.2, 12, 8), "#17100f");
      shiny(s, tube([[-w, w * 0.2, r * 0.15], [0, -w * 0.45, r * 0.4], [w, w * 0.2, r * 0.15]], r * 0.17, 12, 8), "#17100f");
    });
  }
  set(t: number, mood: Mood) {
    const m = mood === "open" && (t + this.seed * 0.77) % 3.3 < 0.13 ? "sleep" : mood;
    this.open.visible = m === "open" || m === "wow";
    this.happy.visible = m === "happy";
    this.sleep.visible = m === "sleep";
    this.beads.forEach((b) => b.scale.setScalar(m === "wow" ? 1.28 : 1));
  }
}

const HIDES = { mauve: ["#9d8b9f", "#e6a9a2"], blue: ["#7f93a8", "#d9b2a4"] } as const;

const HEAD = carve(0.05,
        join(0.16,
          ell([0, 0.12, 0.1], [0.47, 0.42, 0.5]), rod([0, 0.0, -0.3], [0, 0.05, 0.1], 0.45, 0.42),
          ell([0, 0.02, 0.62], [0.54, 0.31, 0.38]), ell([0.27, -0.02, 0.72], [0.29, 0.29, 0.3]), ell([-0.27, -0.02, 0.72], [0.29, 0.29, 0.3]),
          ell([0.25, 0.43, 0.2], [0.13, 0.14, 0.14]), ell([-0.25, 0.43, 0.2], [0.13, 0.14, 0.14]),
          ell([0.2, 0.27, 0.8], [0.115, 0.09, 0.115]), ell([-0.2, 0.27, 0.8], [0.115, 0.09, 0.115])),
        join(0.02, ell([0.2, 0.31, 0.875], [0.05, 0.05, 0.05]), ell([-0.2, 0.31, 0.875], [0.05, 0.05, 0.05])));
/** かおの まえから みた ひょうめんの z */
const front = (x: number, y: number) => { let z = 1.3; while (z > 0 && HEAD(x, y, z) > 0) z -= 0.004; return z; };

/** カバ。からだは ねんどの ように つないだ かたち */
export class Hippo {
  root: THREE.Group; body: THREE.Group; head: THREE.Group; jaw: THREE.Group; tail: THREE.Group;
  ears: THREE.Group[] = []; legs: THREE.Group[] = [];
  private eyes: Eyes; private ghosts: THREE.Group[] = []; private smile: THREE.Mesh;
  constructor(parent: THREE.Object3D, skin: keyof typeof HIDES = "mauve") {
    const [hide, pink] = HIDES[skin];
    const H = new THREE.Color(hide), P = new THREE.Color(pink), c = new THREE.Color();
    this.root = grp(parent);
    this.body = grp(this.root);
    const F = { fuzz: 0.016, dens: 0.85, vc: true, mottle: 0.12 };
    // からだ：むね＋おなか＋おしり
    const body = geoOnce(`body${skin}`, () =>
      sculpt(
        join(0.4, ell([0, 1.02, 0.05], [0.78, 0.68, 1.0]), ell([0, 1.04, -0.68], [0.75, 0.71, 0.62]), ell([0, 1.08, 0.72], [0.62, 0.6, 0.55]), ell([0.3, 0.98, -1.0], [0.42, 0.5, 0.36]), ell([-0.3, 0.98, -1.0], [0.42, 0.5, 0.36])),
        [-1, 0.15, -1.6], [1, 2, 1.5], 72,
        (_x, y) => c.copy(H).lerp(P, 0.85 * Math.max(0, Math.min(1, (0.68 - y) / 0.35))).clone(),
      ));
    felt(this.body, body, "#ffffff", F);
    // あし
    const leg = geoOnce(`leg${skin}`, () => sculpt(join(0.12, rod([0, 0, 0], [0, -0.52, 0], 0.25, 0.21), ell([0, -0.62, 0.05], [0.25, 0.13, 0.27])), [-0.35, -0.8, -0.35], [0.35, 0.3, 0.4], 30, () => H.clone()));
    for (const z of [0.62, -0.78]) for (const s of S) {
      const l = grp(this.root, [s * 0.42, 0.74, z]);
      felt(l, leg, "#ffffff", F);
      for (const k of [-1, 0, 1]) felt(l, geoOnce("nail", () => ball(0.062, 0.055, 0.045, 14)), "#f3dfd0", { fuzz: 0 }, [k * 0.125, -0.655, 0.285 - Math.abs(k) * 0.035]);
      this.legs.push(l);
    }
    // しっぽ：みじかくて ぺったんこ。さきに けが すこし
    const tailGeo = geoOnce(`tail${skin}`, () => sculpt(
      join(0.1, rod([0, 0.05, 0.02], [0, -0.22, -0.05], 0.1, 0.07), ell([0, -0.38, -0.07], [0.155, 0.23, 0.05])), [-0.25, -0.7, -0.2], [0.25, 0.2, 0.2], 34,
      (_x, y) => c.copy(H).lerp(P, Math.max(0, Math.min(0.75, (-0.18 - y) * 3))).clone()));
    const mkTail = (g: THREE.Object3D, o: typeof F) => {
      felt(g, tailGeo, "#ffffff", o);
      for (let i = 0; i < 9; i++) {
        const a = -1.15 + (i / 8) * 2.3;
        const p: V3 = [Math.sin(a) * 0.145, -0.42 - Math.cos(a) * 0.17, -0.075];
        felt(g, geoOnce(`hair${i}`, () => tube([p, [p[0] * 1.35, p[1] - 0.09, -0.09]], [0.018, 0.006], 5, 6)), "#5a4650", { fuzz: 0 });
      }
    };
    this.tail = grp(this.body, [0, 1.4, -1.27], [0.3, 0, 0]);
    this.tail.scale.setScalar(1.25);
    mkTail(this.tail, F);
    // はやく ふる ときの ざんぞう
    for (let i = 0; i < 4; i++) {
      const g = grp(this.body, [0, 1.4, -1.275], [0.3, 0, 0]);
      g.scale.setScalar(1.25);
      const m = new THREE.Mesh(tailGeo, new THREE.MeshStandardMaterial({ color: "#d9a7a8", transparent: true, opacity: 0.32, roughness: 1, depthWrite: false }));
      g.add(m); g.visible = false; this.ghosts.push(g);
    }
    // あたま
    this.head = grp(this.body, [0, 1.3, 1.0]);
    const h = this.head;
    const face = geoOnce(`head${skin}`, () => sculpt(
      HEAD,
      [-0.72, -0.62, -0.85], [0.72, 0.72, 1.15], 84,
      (_x, y, z) => c.copy(H).lerp(P, Math.max(0, Math.min(1, (z - 0.42 - y * 0.35) / 0.3)) * 0.92).clone()));
    felt(h, face, "#ffffff", { ...F, fuzz: 0.013 });
    for (const s of S) {
      felt(h, geoOnce("nos", () => ball(0.044, 0.04, 0.03, 14)), "#6d4550", { fuzz: 0 }, [s * 0.2, 0.31, 0.875]);
      felt(h, geoOnce("cheek", () => ball(0.115, 0.085, 0.035, 18)), "#ee8f8f", { fuzz: 0.012 }, [s * 0.43, 0.1, 0.5], [0, s * 1.02, 0]);
      // みみ
      const e = grp(h, [s * 0.35, 0.42, -0.1], [0, 0, -s * 0.5]);
      felt(e, geoOnce("ear", () => ball(0.115, 0.15, 0.065, 20)), hide, { fuzz: 0.014, dens: 0.85 }, [0, 0.12, 0]);
      felt(e, geoOnce("ear2", () => ball(0.066, 0.095, 0.03, 16)), pink, { fuzz: 0.01 }, [0, 0.12, 0.05]);
      this.ears.push(e);
    }
    this.eyes = new Eyes(h, S.map((s) => ({ p: [s * 0.262, 0.47, 0.345] as V3, yaw: s * 0.2 })), 0.08, skin === "mauve" ? 1 : 3);
    // したあご（ひらく）。くちの なか・は・した
    this.jaw = grp(h, [0, -0.13, 0.12]);
    const jaw = geoOnce(`jaw${skin}`, () => sculpt(join(0.15, ell([0, -0.13, 0.5], [0.46, 0.15, 0.36]), ell([0, -0.13, 0.15], [0.4, 0.16, 0.35])), [-0.6, -0.4, -0.3], [0.6, 0.2, 1.0], 40, () => P.clone()));
    felt(this.jaw, jaw, "#ffffff", F);
    felt(this.jaw, geoOnce("inmouth", () => ball(0.4, 0.05, 0.3)), "#8d2f3c", { fuzz: 0 }, [0, 0.0, 0.48]);
    felt(this.jaw, geoOnce("tongue", () => ball(0.22, 0.05, 0.25)), "#f08a90", { fuzz: 0.01 }, [0, 0.04, 0.45]);
    for (const s of S) {
      felt(this.jaw, geoOnce("tooth", () => rodGeo(0.052, 0.15)), "#fffaf0", { fuzz: 0.004 }, [s * 0.24, 0.08, 0.72]);
      felt(this.jaw, geoOnce("tooth2", () => rodGeo(0.035, 0.08)), "#fffaf0", { fuzz: 0.004 }, [s * 0.09, 0.05, 0.76]);
    }
    felt(h, geoOnce("roof", () => ball(0.36, 0.06, 0.3)), "#8d2f3c", { fuzz: 0 }, [0, -0.19, 0.5]);
    // にっこり した くちの せん
    this.smile = felt(h, geoOnce("hsmile", () => tube(Array.from({ length: 13 }, (_, i) => { const x = -0.36 + i * 0.06, y = -0.14 + 0.17 * (x / 0.36) ** 2; return [x, y, front(x, y) + 0.018] as V3; }), [0.012, 0.022, 0.024, 0.022, 0.012], 40, 8)), "#8a4450", { fuzz: 0 });
    this.pose(0);
  }
  /** amp = こえの おおきさ、jaw = くちの ひらき（0〜1） */
  pose(t: number, o: { mood?: Mood; amp?: number; mouth?: number; yaw?: number; pitch?: number; roll?: number; walk?: number; ear?: number } = {}) {
    const m = Math.max(o.mouth ?? 0, (o.amp ?? 0) * 0.55);
    this.jaw.rotation.x = m * 0.62;
    this.jaw.position.set(0, m > 0.06 ? -0.13 : -0.08, m > 0.06 ? 0.12 : 0.02);
    this.smile.visible = m <= 0.06;
    this.head.rotation.set((o.pitch ?? 0) - m * 0.22, o.yaw ?? 0, (o.roll ?? 0) + 0.015 * Math.sin(t * 1.7));
    this.eyes.set(t, o.mood ?? "open");
    this.ears.forEach((e, i) => {
      const f = o.ear ?? 0;
      e.rotation.z = -S[i] * (0.5 + f * 0.35 * Math.sin(t * 26 + i) + 0.05 * Math.sin(t * 2.1 + i));
    });
    const w = o.walk;
    this.legs.forEach((l, i) => {
      const ph = w === undefined ? 0 : w * 6.2832 + [0, Math.PI, Math.PI, 0][i];
      l.rotation.x = w === undefined ? 0 : 0.42 * Math.sin(ph);
      l.position.y = 0.74 + (w === undefined ? 0 : 0.05 * Math.max(0, Math.cos(ph)));
    });
    this.body.position.y = w === undefined ? 0.008 * Math.sin(t * 2.4) : 0.025 * Math.abs(Math.sin(w * 6.2832));
    this.body.rotation.z = w === undefined ? 0 : 0.03 * Math.sin(w * 6.2832);
  }
  /** a = よこの かくど（rad）、lift = もちあげ、blur = はやく ふって いる */
  wag(a: number, lift = 0, blur = 0) {
    this.tail.rotation.set(0.3 + lift * 0.55, 0, a);
    this.ghosts.forEach((g, i) => {
      g.visible = blur > 0.02;
      g.rotation.set(0.3 + lift * 0.55, 0, a * (0.72 - i * 0.55));
      ((g.children[0] as THREE.Mesh).material as THREE.MeshStandardMaterial).opacity = 0.34 * blur;
    });
  }
}
const rodGeo = (r: number, h: number) => { const g = tube([[0, -h / 2, 0], [0, h / 2, 0]], [r, r * 0.8], 6, 14); return g; };

/** おんなのこ（サンタの どうがと おなじ こ。なつの ふく） */
export class Girl {
  root: THREE.Group; body: THREE.Group; head: THREE.Group; arms: THREE.Group[] = []; legs: THREE.Group[] = [];
  private eyes: Eyes; private smile: THREE.Mesh; private mouth: THREE.Group; private locks: THREE.Group[] = [];
  constructor(parent: THREE.Object3D) {
    const pink = "#f58db4", skin = "#fbd2b4", hair = "#5b3423";
    this.root = grp(parent);
    for (const s of S) {
      const l = grp(this.root, [s * 0.13, 0.42, 0]);
      felt(l, geoOnce("gleg", () => tube([[0, 0, 0], [0, -0.26, 0]], 0.1)), "#7a68c8", { fuzz: 0.01 });
      felt(l, geoOnce("gshoe", () => ball(0.115, 0.085, 0.165)), "#ffd24a", { fuzz: 0.014 }, [0, -0.335, 0.045]);
      this.legs.push(l);
    }
    this.body = grp(this.root, [0, 0.36, 0]);
    felt(this.body, geoOnce("gdress", () => lathe([[0.02, 0], [0.3, 0], [0.345, 0.06], [0.3, 0.25], [0.21, 0.44], [0.12, 0.54], [0.02, 0.56]], 1, 0.85)), pink, { fuzz: 0.018, dens: 0.8 });
    felt(this.body, geoOnce("gcollar", () => lathe([[0.1, 0.49], [0.17, 0.48], [0.185, 0.53], [0.15, 0.57], [0.08, 0.57]])), "#fff3f6");
    for (const k of [0, 1]) felt(this.body, geoOnce("gbtn", () => ball(0.028, 0.028, 0.015, 12)), "#fff3f6", { fuzz: 0 }, [0, 0.32 - 0.12 * k, 0.25 + 0.045 * k]);
    this.head = grp(this.body, [0, 0.55, 0]);
    const h = this.head;
    felt(h, geoOnce("ghead", () => ball(0.4, 0.37, 0.37, 40)), skin, { fuzz: 0.004, dens: 1.2, mottle: 0.05 }, [0, 0.32, 0]);
    for (const s of S) {
      felt(h, geoOnce("gear", () => ball(0.05, 0.075, 0.065, 16)), skin, { fuzz: 0.004, dens: 1.2, mottle: 0.05 }, [s * 0.395, 0.28, 0.02]);
      felt(h, geoOnce("gcheek", () => ball(0.07, 0.052, 0.03, 16)), "#f08a84", { fuzz: 0.005, dens: 1.2 }, [s * 0.225, 0.215, 0.308], [0, s * 0.6, 0]);
    }
    felt(h, geoOnce("gnose", () => ball(0.028, 0.022, 0.025, 14)), "#f3ab8e", { fuzz: 0 }, [0, 0.265, 0.375]);
    this.eyes = new Eyes(h, S.map((s) => ({ p: [s * 0.145, 0.315, 0.34] as V3, yaw: s * 0.35 })), 0.056, 2, true);
    const w = 0.068;
    this.smile = felt(h, geoOnce("gsmile", () => tube([-4, -2, 0, 2, 4].map((k) => [(w * k) / 4, w * (0.5 * (k / 4) ** 2 - 0.18), 0.004 - w * 0.2 * (k / 4) ** 2] as V3), w * 0.13, 12, 8)), "#a03a35", { fuzz: 0 }, [0, 0.165, 0.352]);
    this.mouth = grp(h, [0, 0.155, 0.342]);
    felt(this.mouth, geoOnce("gmouth", () => ball(w * 0.95, w * 0.85, w * 0.35, 20)), "#7a1f22", { fuzz: 0 });
    felt(this.mouth, geoOnce("gtongue", () => ball(w * 0.6, w * 0.36, w * 0.3, 16)), "#ef7f7f", { fuzz: 0 }, [0, -w * 0.4, w * 0.12]);
    // かみのけ
    const HF = { fuzz: 0.013, dens: 0.8, mottle: 0.2 };
    felt(h, geoOnce("gcap", () => sculpt(carve(0.04, ell([0, 0.36, -0.03], [0.445, 0.42, 0.425]), join(0.05, ell([0, 0.14, 0.62], [0.62, 0.45, 0.64]), ell([0, -0.25, 0.1], [0.6, 0.3, 0.6]))), [-0.55, -0.15, -0.55], [0.55, 0.85, 0.5], 50)), hair, HF);
    for (let i = 0; i < 7; i++) {
      const a = -1.05 + i * 0.35, sn = Math.sin(a), cs = Math.cos(a);
      felt(h, geoOnce(`gbang${i}`, () => tube([[sn * 0.2, 0.735, cs * 0.2], [sn * 0.385, 0.625, cs * 0.36], [sn * 0.4, 0.455 - (0.05 * Math.abs(i - 3)) / 3 - (i % 2 ? 0.02 : 0), cs * 0.385]], [0.06, 0.075, 0.032], 14, 12)), hair, HF);
    }
    for (let i = 0; i < 11; i++) {
      const a = ((-112 + i * 22.4) * Math.PI) / 180;
      const q = grp(h, [Math.sin(a) * 0.36, 0.36, -0.06 - Math.cos(a) * 0.32]);
      const L = i > 1 && i < 9 ? 0.62 : 0.54, ox = Math.sin(a) * 0.05, oz = -Math.cos(a) * 0.05;
      felt(q, geoOnce(`glock${i}`, () => tube([[0, 0.1, 0], [ox, -0.12, oz], [ox * 1.5, -0.36, oz * 1.5], [ox * 0.4, -L, oz * 0.6]], [0.085, 0.1, 0.09, 0.035], 16, 12)), hair, HF);
      this.locks.push(q);
    }
    const f = grp(h, [0.33, 0.58, 0.3], [-0.35, 0.75, 0.3]);
    for (let i = 0; i < 5; i++) { const a = (i * 2 * Math.PI) / 5; felt(f, geoOnce("gpetal", () => ball(0.058, 0.058, 0.03, 14)), "#ff6fa5", { fuzz: 0.008 }, [Math.sin(a) * 0.062, Math.cos(a) * 0.062, 0]); }
    felt(f, geoOnce("gpist", () => ball(0.04, 0.04, 0.035, 14)), "#ffd24a", { fuzz: 0.006 }, [0, 0, 0.018]);
    for (const s of S) {
      const a = grp(this.body, [s * 0.2, 0.44, 0.02]);
      felt(a, geoOnce("garm", () => tube([[0, 0, 0], [0, -0.15, 0], [0, -0.29, 0]], [0.075, 0.08, 0.085])), pink, { fuzz: 0.014 });
      felt(a, geoOnce("ghand", () => ball(0.068, 0.075, 0.062, 20)), skin, { fuzz: 0.004, dens: 1.2, mottle: 0.05 }, [0, -0.37, 0]);
      this.arms.push(a);
    }
    this.pose(0);
  }
  pose(t: number, o: { mood?: Mood; amp?: number; l?: V3; r?: V3; yaw?: number; pitch?: number; roll?: number; walk?: number } = {}) {
    const amp = o.amp ?? 0;
    this.eyes.set(t, o.mood ?? "open");
    const on = amp > 0.12 || o.mood === "wow";
    this.smile.visible = !on;
    this.mouth.visible = on;
    const a = Math.max(amp, o.mood === "wow" ? 0.75 : 0);
    this.mouth.scale.set(0.75 + 0.3 * a, 0.35 + 0.85 * a, 1);
    this.head.rotation.set(o.pitch ?? 0, o.yaw ?? 0, (o.roll ?? 0) + 0.03 * Math.sin(t * 1.9));
    aim(this.arms[0], o.l ?? [-0.55, -1, 0.12]);
    aim(this.arms[1], o.r ?? [0.55, -1, 0.12]);
    this.legs.forEach((l, i) => (l.rotation.x = o.walk === undefined ? 0 : 0.6 * Math.sin(o.walk * 6.2832 + i * Math.PI)));
    this.locks.forEach((q, i) => (q.rotation.x = 0.035 * Math.sin(t * 2.4 + i * 0.5)));
  }
}

/** さかな（よこむき +X） */
export class Fish {
  root: THREE.Group; private tail: THREE.Group; private fins: THREE.Group[] = [];
  constructor(parent: THREE.Object3D, color: string, belly: string, private seed: number) {
    this.root = grp(parent);
    const A = new THREE.Color(color), B = new THREE.Color(belly);
    felt(this.root, geoOnce(`fish${color}`, () => sculpt(join(0.1, ell([0, 0, 0], [0.42, 0.25, 0.15]), ell([-0.32, 0, 0], [0.2, 0.1, 0.08])), [-0.6, -0.35, -0.25], [0.5, 0.35, 0.25], 40, (x, y) => A.clone().lerp(B, Math.max(0, Math.min(1, (-y - 0.02) * 7 + (Math.sin(x * 26) > 0.55 ? 0.35 : 0)))))), "#ffffff", { vc: true, fuzz: 0.014 });
    this.tail = grp(this.root, [-0.46, 0, 0]);
    for (const s of S) felt(this.tail, geoOnce("ftail", () => ball(0.17, 0.075, 0.025, 16)), color, {}, [-0.1, s * 0.08, 0], [0, 0, -s * 0.7]);
    felt(this.root, geoOnce("fdors", () => ball(0.16, 0.09, 0.025, 16)), color, {}, [-0.05, 0.25, 0], [0, 0, -0.2]);
    for (const s of S) {
      const f = grp(this.root, [0.08, -0.05, s * 0.14]);
      felt(f, geoOnce("ffin", () => ball(0.1, 0.05, 0.02, 14)), belly, {}, [-0.07, -0.02, 0]);
      this.fins.push(f);
      shiny(this.root, ball(0.042), "#17100f", 0.08, [0.25, 0.06, s * 0.115]);
      glow(this.root, ball(0.013, 0.013, 0.013, 8), "#ffffff", [0.262, 0.08, s * 0.15]);
    }
    felt(this.root, geoOnce("flip", () => tube([[0.36, -0.04, 0.07], [0.42, -0.055, 0], [0.36, -0.04, -0.07]], 0.02, 10, 8)), "#a03a35", { fuzz: 0 });
  }
  pose(t: number, eat = 0) {
    this.tail.rotation.y = 0.5 * Math.sin(t * 9 + this.seed);
    this.fins.forEach((f, i) => (f.rotation.y = S[i] * (0.5 + 0.35 * Math.sin(t * 8 + this.seed))));
    this.root.scale.set(1 + 0.06 * eat * Math.sin(t * 20), 1 - 0.06 * eat * Math.sin(t * 20), 1);
  }
}

export const poopGeo = () => geoOnce("poop", () => {
  const r = rng(5);
  return sculpt(join(0.07, ell([0, 0, 0], [0.1, 0.075, 0.08]), ...Array.from({ length: 4 }, () => ell([r(-0.06, 0.06), r(-0.03, 0.04), r(-0.05, 0.05)], [0.05, 0.045, 0.05]))), [-0.16, -0.14, -0.15], [0.16, 0.14, 0.15], 22);
});
/** かおの ついた うんちくん（においの メッセンジャー） */
export class PoopKun {
  root: THREE.Group; private wave: THREE.Mesh[] = [];
  constructor(parent: THREE.Object3D, seed = 0) {
    this.root = grp(parent);
    const b = "#8a5a35";
    felt(this.root, geoOnce("kun", () => sculpt(join(0.08, ell([0, 0.1, 0], [0.24, 0.12, 0.22]), ell([0.01, 0.235, 0], [0.17, 0.1, 0.16]), ell([-0.01, 0.35, 0], [0.095, 0.08, 0.09]), rod([0, 0.38, 0], [0.05, 0.46, 0], 0.05, 0.018)), [-0.32, -0.06, -0.3], [0.32, 0.55, 0.3], 40)), b, { fuzz: 0.02, dens: 0.8 });
    const e = new Eyes(this.root, S.map((s) => ({ p: [s * 0.072, 0.245, 0.178] as V3, yaw: s * 0.3 })), 0.034, seed);
    e.set(1, "open");
    for (const s of S) felt(this.root, geoOnce("kcheek", () => ball(0.03, 0.02, 0.012, 12)), "#ef8f7d", { fuzz: 0 }, [s * 0.14, 0.17, 0.182], [0, s * 0.5, 0]);
    felt(this.root, geoOnce("kmouth", () => tube([[-0.05, 0.02, -0.008], [0, -0.012, 0.004], [0.05, 0.02, -0.008]], 0.011, 12, 8)), "#4a1c18", { fuzz: 0 }, [0, 0.162, 0.222]);
    for (let i = 0; i < 3; i++) {
      const pts: V3[] = Array.from({ length: 7 }, (_, k) => [Math.sin(k * 1.15 + i) * 0.045, k * 0.085, 0]);
      this.wave.push(felt(this.root, geoOnce(`wave${i}`, () => tube(pts, [0.012, 0.024, 0.026, 0.024, 0.01], 24, 8)), "#ffd76a", { fuzz: 0.012 }, [(i - 1) * 0.19, 0.55, 0]));
    }
  }
  /** k: でてくる 0→1、smell: におい 0→1 */
  pose(t: number, k: number, smell: number) {
    this.root.visible = k > 0.01;
    const b = Math.sin(t * 7);
    k *= 1.3;
    this.root.scale.set(k * (1 - 0.04 * b), k * (1 + 0.06 * b), k);
    this.wave.forEach((w, i) => {
      const s = smell * (0.85 + 0.15 * Math.sin(t * 5 + i * 2));
      w.visible = s > 0.02;
      w.scale.set(1, Math.max(0.01, s), 1);
      w.position.y = 0.52 + 0.04 * Math.sin(t * 4 + i * 1.3) + (i === 1 ? 0.08 : 0);
      w.rotation.y = mix(-0.5, 0.5, 0.5 + 0.5 * Math.sin(t * 3 + i));
    });
  }
}
