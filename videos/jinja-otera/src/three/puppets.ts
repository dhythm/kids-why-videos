// とうじょうする 人形たち。かおは +Z を むく
import * as THREE from "three";
import { aim, ball, carve, ell, felt, geoOnce, glow, grp, join, lathe, merge, place, rod, sculpt, shiny, tube, type V3 } from "./kit";

export type Mood = "open" | "happy" | "sleep" | "wow";
const S = [-1, 1];

/** め（ビーズ）。まばたき・にっこり */
export class Eyes {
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

/** おんなのこ（シリーズの こ）。さむい よるは マフラーを まく */
export class Girl {
  root: THREE.Group; body: THREE.Group; head: THREE.Group; arms: THREE.Group[] = []; legs: THREE.Group[] = [];
  private eyes: Eyes; private smile: THREE.Mesh; private mouth: THREE.Group; private locks: THREE.Group[] = [];
  constructor(parent: THREE.Object3D, scarf = false) {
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
    if (scarf) felt(this.body, geoOnce("gscarf", () => new THREE.TorusGeometry(0.17, 0.062, 12, 36).rotateX(Math.PI / 2).scale(1, 0.95, 0.95)), "#e8483f", { fuzz: 0.018, dens: 0.8 }, [0, 0.545, 0.01]);
    if (scarf) felt(this.body, geoOnce("gscarf2", () => tube([[0, 0, 0], [0.02, -0.12, 0.06], [0.03, -0.25, 0.07]], [0.05, 0.055, 0.06], 10, 10).scale(1, 1, 0.6)), "#e8483f", { fuzz: 0.018, dens: 0.8 }, [0.1, 0.5, 0.17]);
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


// ---------- ここから この 動画の なかま ----------
const SKIN = { fuzz: 0.004, dens: 1.2, mottle: 0.05 };
export type PoseOpts = { mood?: Mood; amp?: number; l?: V3; r?: V3; yaw?: number; pitch?: number; roll?: number; bow?: number; walk?: number };
/** てを まえで あわせる むき（k = 1 で ぴったり、0 で ひらく） */
export const palms = (k: number, up = 0.12): { l: V3; r: V3 } => ({ l: [-0.25 + 0.72 * k, up, 0.88], r: [0.25 - 0.72 * k, up, 0.88] });

function makeMouth(head: THREE.Object3D, key: string, p: V3, w: number) {
  const g = grp(head, p);
  felt(g, geoOnce(`${key}m`, () => ball(w, w * 0.9, w * 0.35, 20)), "#7a1f22", { fuzz: 0 });
  felt(g, geoOnce(`${key}t`, () => ball(w * 0.62, w * 0.4, w * 0.3, 16)), "#ef7f7f", { fuzz: 0 }, [0, -w * 0.4, w * 0.14]);
  const smile = felt(head, geoOnce(`${key}s`, () => tube([[-w, w * 0.35, -0.01], [0, -w * 0.2, 0.004], [w, w * 0.35, -0.01]], w * 0.14, 12, 8)), "#a03a35", { fuzz: 0 }, [p[0], p[1] + 0.005, p[2] + 0.008]);
  return (amp: number, wow: boolean) => {
    const a = Math.max(amp, wow ? 0.6 : 0);
    g.visible = a > 0.12; smile.visible = !g.visible;
    g.scale.set(0.8 + 0.25 * a, 0.35 + 0.85 * a, 1);
  };
}

/** こまいぬの こまちゃん（おすわり。あたまと せなかに くるくるの たてがみ） */
export function makeKoma(parent: THREE.Object3D, still = false) {
  const root = grp(parent), body = grp(root), fur = still ? "#b9bdc6" : "#dfe6ee", mane = still ? "#a4a9b5" : "#5fb0a8", dark = still ? "#8f95a3" : "#3d8f8a", F = { fuzz: still ? 0.012 : 0.022, dens: 0.7, mottle: 0.12 };
  const k = still ? "q" : "k";
  felt(body, geoOnce("kbody", () => sculpt(join(0.12, ell([0, 0.36, 0], [0.29, 0.34, 0.26]), ell([-0.22, 0.16, 0.05], [0.17, 0.17, 0.22]), ell([0.22, 0.16, 0.05], [0.17, 0.17, 0.22])), [-0.5, -0.08, -0.4], [0.5, 0.8, 0.4], 46)), fur, F);
  for (const s of S) felt(body, geoOnce("kfoot", () => ball(0.12, 0.075, 0.15, 18)), fur, F, [s * 0.2, 0.06, 0.24]);
  // しっぽ（ほのおの かたち）
  const tail = grp(body, [0, 0.22, -0.24]);
  felt(tail, geoOnce("ktail", () => sculpt(join(0.07, rod([0, 0, 0], [0, 0.42, -0.14], 0.12, 0.07), rod([0, 0.38, -0.13], [0, 0.66, -0.04], 0.08, 0.02), rod([0, 0.1, -0.05], [0.24, 0.36, -0.12], 0.09, 0.02), rod([0, 0.1, -0.05], [-0.24, 0.36, -0.12], 0.09, 0.02)), [-0.35, -0.16, -0.3], [0.35, 0.75, 0.16], 40)), mane, F);
  const head = grp(body, [0, 0.66, 0.03]);
  // たてがみの くるくる
  const curls = merge(Array.from({ length: 34 }, (_, i) => {
    const y = 1 - (i + 0.5) / 34 * 1.55, a = i * 2.39996, w = Math.sqrt(Math.max(0, 1 - y * y));
    return { geo: ball(0.115, 0.115, 0.115, 14), m: place([Math.cos(a) * w * 0.36, 0.27 + y * 0.33, -0.09 + Math.sin(a) * w * 0.27]) };
  }));
  felt(head, geoOnce("kmane", () => curls), mane, F);
  felt(head, geoOnce("khead", () => sculpt(join(0.08, ell([0, 0.25, 0.06], [0.35, 0.31, 0.3]), ell([0, 0.14, 0.29], [0.19, 0.125, 0.13])), [-0.45, -0.15, -0.35], [0.45, 0.65, 0.5], 46)), fur, { ...F, fuzz: 0.012 });
  for (const s of S) {
    felt(head, geoOnce(`kear${s}`, () => sculpt(join(0.04, rod([0, 0, 0], [s * 0.17, -0.09, 0.02], 0.085, 0.035)), [-0.32, -0.2, -0.12], [0.32, 0.14, 0.12], 28)), dark, F, [s * 0.3, 0.44, 0.05]);
    felt(head, geoOnce("kcheek", () => ball(0.06, 0.042, 0.025, 14)), still ? fur : "#f2a09a", { fuzz: 0.005 }, [s * 0.235, 0.17, 0.27], [0, s * 0.6, 0]);
    felt(head, geoOnce(`kbrow${s}`, () => ball(0.07, 0.034, 0.03, 14)), dark, { fuzz: 0.012 }, [s * 0.145, 0.415, 0.31], [0, 0, -s * 0.22]);
  }
  felt(head, geoOnce("knose", () => ball(0.06, 0.042, 0.04, 16)), "#4a3f4c", { fuzz: 0.003 }, [0, 0.215, 0.415]);
  const eyes = new Eyes(head, S.map((s) => ({ p: [s * 0.14, 0.31, 0.335] as V3, yaw: s * 0.35 })), 0.05, still ? 9 : 5);
  const mouth = makeMouth(head, k, [0, 0.105, 0.41], 0.06);
  if (!still) {
    felt(body, geoOnce("kcol", () => new THREE.TorusGeometry(0.235, 0.04, 10, 36).rotateX(Math.PI / 2)), "#e8483f", { fuzz: 0.012 }, [0, 0.61, 0.02]);
    felt(body, geoOnce("kbell", () => ball(0.06, 0.06, 0.055, 16)), "#f3c44d", { fuzz: 0.003 }, [0, 0.555, 0.27]);
  }
  const arms = S.map((s) => {
    const a = grp(body, [s * 0.2, 0.47, 0.12]);
    felt(a, geoOnce("karm", () => tube([[0, 0, 0], [0, -0.16, 0], [0, -0.32, 0]], [0.08, 0.08, 0.095], 12, 12)), fur, F);
    return a;
  });
  const pose = (t: number, o: PoseOpts = {}) => {
    eyes.set(t, o.mood ?? "open"); mouth(o.amp ?? 0, o.mood === "wow");
    head.rotation.set((o.pitch ?? 0) + 0.45 * (o.bow ?? 0), o.yaw ?? 0, (o.roll ?? 0) + (still ? 0 : 0.03 * Math.sin(t * 2.1)));
    body.rotation.x = 0.42 * (o.bow ?? 0);
    tail.rotation.z = still ? 0 : 0.28 * Math.sin(t * 9);
    aim(arms[0], o.l ?? [-0.12, -1, 0.3]); aim(arms[1], o.r ?? [0.12, -1, 0.3]);
  };
  pose(0);
  return { root, pose };
}

/** おてらの こぞうさん */
export function makeKozo(parent: THREE.Object3D) {
  const root = grp(parent), body = grp(root, [0, 0.12, 0]), robe = "#4d64a8", white = "#fffaf0", kesa = "#f0a93c", skin = "#fbd2b4";
  const feet = S.map((s) => { const f = grp(root, [s * 0.13, 0.07, 0.05]); felt(f, geoOnce("zfoot", () => ball(0.1, 0.07, 0.15, 18)), white, { fuzz: 0.01 }); return f; });
  felt(body, geoOnce("zrobe", () => lathe([[0.02, 0], [0.31, 0], [0.35, 0.06], [0.32, 0.3], [0.24, 0.58], [0.13, 0.72], [0.02, 0.74]], 1, 0.86)), robe, { fuzz: 0.018, dens: 0.8 });
  for (const s of S) felt(body, geoOnce(`zcol${s}`, () => tube([[s * 0.11, 0.73, 0.08], [s * 0.045, 0.62, 0.19], [-s * 0.05, 0.49, 0.245]], 0.026, 12, 8)), white, { fuzz: 0.008 });
  // けさ（かたから ななめに かける）
  felt(body, geoOnce("zkesa", () => tube([[-0.17, 0.69, 0.06], [-0.1, 0.55, 0.225], [0.06, 0.36, 0.29], [0.25, 0.2, 0.2], [0.3, 0.17, 0]], [0.05, 0.062, 0.07, 0.07, 0.05], 24, 10)), kesa, { fuzz: 0.012 });
  const head = grp(body, [0, 0.69, 0]);
  felt(head, geoOnce("zhead", () => ball(0.385, 0.375, 0.365, 40)), skin, SKIN, [0, 0.32, 0]);
  // そった あたま
  felt(head, geoOnce("zcap", () => sculpt(carve(0.02, ell([0, 0.325, -0.015], [0.392, 0.382, 0.372]), join(0.05, ell([0, 0.16, 0.5], [0.75, 0.42, 0.52]), ell([0, -0.2, 0], [0.7, 0.42, 0.7]))), [-0.45, -0.1, -0.45], [0.45, 0.78, 0.45], 48)), "#9fb0c0", { fuzz: 0.006, dens: 1.2, mottle: 0.06 });
  for (const s of S) {
    felt(head, geoOnce("zear", () => ball(0.055, 0.085, 0.06, 16)), skin, SKIN, [s * 0.38, 0.28, 0.02]);
    felt(head, geoOnce("zcheek", () => ball(0.068, 0.05, 0.03, 16)), "#f08a84", { fuzz: 0.005, dens: 1.2 }, [s * 0.225, 0.215, 0.3], [0, s * 0.6, 0]);
    felt(head, geoOnce(`zbrow${s}`, () => tube([[s * 0.08, 0, 0.01], [s * 0.145, 0.022, 0], [s * 0.21, 0, -0.03]], 0.014, 8, 8)), "#5b4a44", { fuzz: 0.004 }, [0, 0.44, 0.335]);
  }
  felt(head, geoOnce("znose", () => ball(0.03, 0.024, 0.026, 14)), "#f3ab8e", { fuzz: 0 }, [0, 0.265, 0.37]);
  const eyes = new Eyes(head, S.map((s) => ({ p: [s * 0.145, 0.32, 0.333] as V3, yaw: s * 0.35 })), 0.052, 1);
  const mouth = makeMouth(head, "z", [0, 0.155, 0.338], 0.06);
  const arms = S.map((s) => {
    const a = grp(body, [s * 0.21, 0.58, 0.03]);
    felt(a, geoOnce("zarm", () => tube([[0, 0, 0], [0, -0.14, 0], [0, -0.27, 0]], [0.08, 0.1, 0.12])), robe, { fuzz: 0.016, dens: 0.8 });
    felt(a, geoOnce("zcuff", () => new THREE.TorusGeometry(0.104, 0.022, 8, 28).rotateX(Math.PI / 2)), white, { fuzz: 0.008 }, [0, -0.315, 0]);
    felt(a, geoOnce("zhand", () => ball(0.068, 0.078, 0.062, 20)), skin, SKIN, [0, -0.39, 0]);
    return a;
  });
  const pose = (t: number, o: PoseOpts = {}) => {
    eyes.set(t, o.mood ?? "open"); mouth(o.amp ?? 0, o.mood === "wow");
    head.rotation.set((o.pitch ?? 0) + 0.2 * (o.bow ?? 0), o.yaw ?? 0, (o.roll ?? 0) + 0.025 * Math.sin(t * 1.8));
    body.rotation.x = 0.6 * (o.bow ?? 0);
    feet.forEach((f, i) => { const q = o.walk === undefined ? 0 : Math.sin(o.walk * 6.2832 + i * Math.PI); f.position.z = 0.05 + 0.1 * q; f.position.y = 0.07 + 0.05 * Math.max(0, q); });
    aim(arms[0], o.l ?? [-0.45, -1, 0.2]); aim(arms[1], o.r ?? [0.45, -1, 0.2]);
  };
  pose(0);
  return { root, pose };
}

/** ほとけさま（きんいろの すわった すがた。れんげの だいざと まるい ひかり） */
export function makeHotoke(parent: THREE.Object3D, p: V3, s = 1) {
  const g = grp(parent, p); g.scale.setScalar(s);
  const gold = "#e9b949", F = { fuzz: 0.01, dens: 1, mottle: 0.1 };
  // れんげ
  for (const [n, r, y, c] of [[14, 0.78, 0.1, "#f6a9bf"], [12, 0.66, 0.2, "#fbc9d6"]] as const)
    felt(g, geoOnce(`lotus${n}`, () => merge(Array.from({ length: n }, (_, i) => ({ geo: ball(0.19, 0.2, 0.07, 16), m: place([Math.sin((i / n) * 6.2832) * r, y, Math.cos((i / n) * 6.2832) * r * 0.82], [0, (i / n) * 6.2832, 0]).multiply(place([0, 0, 0], [0.5, 0, 0])) })))), c, F);
  felt(g, geoOnce("lotusd", () => lathe([[0.02, 0], [0.7, 0], [0.74, 0.12], [0.66, 0.27], [0.02, 0.28]], 1, 0.82)), "#8fc27a", F);
  // からだ
  felt(g, geoOnce("hbody", () => sculpt(join(0.1, ell([0, 0.44, 0.08], [0.66, 0.17, 0.4]), ell([-0.42, 0.42, 0.12], [0.27, 0.15, 0.27]), ell([0.42, 0.42, 0.12], [0.27, 0.15, 0.27]), ell([0, 0.78, -0.03], [0.33, 0.4, 0.23]), rod([-0.3, 1.0, -0.02], [-0.4, 0.66, 0.1], 0.12, 0.11), rod([0.3, 1.0, -0.02], [0.4, 0.66, 0.1], 0.12, 0.11), rod([-0.4, 0.66, 0.1], [-0.08, 0.6, 0.36], 0.1, 0.07), rod([0.4, 0.66, 0.1], [0.08, 0.6, 0.36], 0.1, 0.07), rod([0, 1.1, 0], [0, 1.25, 0], 0.12, 0.12)), [-0.8, 0.2, -0.45], [0.8, 1.4, 0.6], 72)), gold, F);
  // ころもの ひだ
  for (let i = 0; i < 4; i++) felt(g, geoOnce(`hfold${i}`, () => tube([[-0.25 + i * 0.09, 1.1 - i * 0.015, 0.09 + i * 0.03], [-0.12 + i * 0.1, 0.95 - i * 0.02, 0.185], [0.04 + i * 0.085, 0.82, 0.2 - i * 0.012], [0.16 + i * 0.05, 0.72 + i * 0.02, 0.2 - i * 0.03]], 0.014, 18, 8)), "#c8922e", { fuzz: 0.005 });
  // ひざの うえで かさねた て
  for (const k of S) felt(g, geoOnce("hhand", () => ball(0.13, 0.05, 0.085, 18)), "#f0c65c", { fuzz: 0.006 }, [k * 0.06, 0.61 + k * 0.022, 0.45], [0.2, 0, -k * 0.12]);
  const head = grp(g, [0, 1.2, 0.02]);
  felt(head, geoOnce("hhead", () => ball(0.3, 0.32, 0.28, 36)), gold, F, [0, 0.27, 0]);
  const hair = "#3f5a92";
  felt(head, geoOnce("hhair", () => merge(Array.from({ length: 120 }, (_, i) => { const y = 1 - ((i + 0.5) / 120) * 1.0, a = i * 2.39996, w = Math.sqrt(1 - y * y); return { y, a, w }; }).filter(({ y, a, w }) => !(Math.sin(a) * w > 0.12 && y < 0.62)).map(({ y, a, w }) => ({ geo: ball(0.044, 0.044, 0.044, 9), m: place([Math.cos(a) * w * 0.305, 0.3 + y * 0.31, Math.sin(a) * w * 0.285]) })))), hair, { fuzz: 0.008 });
  felt(head, geoOnce("hcap", () => sculpt(carve(0.02, ell([0, 0.29, -0.012], [0.312, 0.325, 0.292]), ell([0, 0.12, 0.36], [0.6, 0.36, 0.34])), [-0.38, -0.05, -0.36], [0.38, 0.68, 0.36], 44)), hair, { fuzz: 0.008 });
  felt(head, geoOnce("hnik", () => ball(0.135, 0.1, 0.13, 20)), hair, { fuzz: 0.012 }, [0, 0.62, -0.02]);
  felt(head, geoOnce("hbyaku", () => ball(0.024, 0.024, 0.014, 12)), "#fffaf0", { fuzz: 0 }, [0, 0.39, 0.268]);
  for (const k of S) {
    felt(head, geoOnce("hear", () => ball(0.045, 0.14, 0.05, 16)), gold, F, [k * 0.3, 0.2, 0]);
    felt(head, geoOnce(`hbrow${k}`, () => tube([[k * 0.035, -0.015, 0.02], [k * 0.11, 0.025, 0], [k * 0.19, 0, -0.045]], 0.01, 10, 7)), "#a5701f", { fuzz: 0 }, [0, 0.335, 0.265]);
  }
  const eyes = new Eyes(head, S.map((k) => ({ p: [k * 0.115, 0.27, 0.262] as V3, yaw: k * 0.4 })), 0.046, 0);
  eyes.set(0, "sleep");
  felt(head, geoOnce("hnose", () => ball(0.026, 0.04, 0.03, 14)), "#dba63a", { fuzz: 0 }, [0, 0.215, 0.285]);
  felt(head, geoOnce("hsmile", () => tube([[-0.055, 0.015, -0.012], [0, -0.008, 0.003], [0.055, 0.015, -0.012]], 0.011, 12, 8)), "#a8432f", { fuzz: 0 }, [0, 0.135, 0.258]);
  // うしろの ひかり
  const halo = grp(g, [0, 1.45, -0.34]);
  felt(halo, geoOnce("halo", () => new THREE.CylinderGeometry(0.62, 0.62, 0.03, 56).rotateX(Math.PI / 2)), "#ffe9a6", { fuzz: 0.01 });
  felt(halo, geoOnce("haloR", () => new THREE.TorusGeometry(0.63, 0.045, 12, 64)), gold, F);
  const rays = grp(halo);
  felt(rays, geoOnce("hray", () => merge(Array.from({ length: 24 }, (_, i) => ({ geo: ball(0.03, 0.15, 0.015, 10), m: place([Math.sin((i * 6.2832) / 24) * 0.83, Math.cos((i * 6.2832) / 24) * 0.83, 0], [0, 0, (-i * 6.2832) / 24], [1, i % 2 ? 0.7 : 1.1, 1]) })))), gold, { fuzz: 0.008 });
  return { root: g, rays };
}
