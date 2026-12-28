// とうじょうする 人形たち。かおは +Z を むく
import * as THREE from "three";
import { aim, ball, carve, ell, felt, geoOnce, glow, grp, join, lathe, merge, place, rng, rod, sculpt, shiny, tube, type V3 } from "./kit";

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

/** おんなのこ（サンタの どうがと おなじ こ。ふゆなので マフラーを まく） */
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
    felt(this.body, geoOnce("gscarf", () => new THREE.TorusGeometry(0.17, 0.062, 12, 36).rotateX(Math.PI / 2).scale(1, 0.95, 0.95)), "#e8483f", { fuzz: 0.018, dens: 0.8 }, [0, 0.545, 0.01]);
    felt(this.body, geoOnce("gscarf2", () => tube([[0, 0, 0], [0.02, -0.12, 0.06], [0.03, -0.25, 0.07]], [0.05, 0.055, 0.06], 10, 10).scale(1, 1, 0.6)), "#e8483f", { fuzz: 0.018, dens: 0.8 }, [0.1, 0.5, 0.17]);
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


// ---------- ここから この 動画の なかま（function で つくる） ----------
const SKIN = { fuzz: 0.004, dens: 1.2, mottle: 0.05 };

/** いねの ほ（こがねいろの つぶが たれる）。ねもとが げんてん */
export function riceEar(parent: THREE.Object3D, p: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], s = 1) {
  const g = grp(parent, p, rot);
  g.scale.setScalar(s);
  const gold = new THREE.Color("#efb93a"), stem = new THREE.Color("#c9a24a");
  felt(g, geoOnce("riceear", () => {
    const path = new THREE.CatmullRomCurve3([[0, 0, 0], [0.02, 0.4, 0], [0.12, 0.66, 0], [0.34, 0.66, 0]].map((q) => new THREE.Vector3(...(q as V3))));
    const items = [{ geo: new THREE.TubeGeometry(path, 24, 0.011, 6), m: place([0, 0, 0]), color: stem }];
    const grain = ball(0.026, 0.044, 0.026, 10), r = rng(4);
    for (let i = 0; i < 26; i++) {
      const c = path.getPointAt(0.5 + (i / 26) * 0.5), a = i * 2.4;
      items.push({ geo: grain, m: place([c.x + Math.cos(a) * 0.03, c.y - 0.02 + Math.sin(a) * 0.028, c.z + Math.sin(a * 1.3) * 0.035], [r(-0.4, 0.4), 0, r(-0.5, 0.5) - 0.5]), color: gold } as never);
    }
    return merge(items as never);
  }), "#ffffff", { vc: true, fuzz: 0 });
  return g;
}

/** としがみさま（すがたは この 動画の そうぞう）。わかくさいろの きもの・くろい えぼし・いなほ */
export function makeToshigami(parent: THREE.Object3D) {
  const root = grp(parent), body = grp(root);
  const robe = "#7dbb5e", gold = "#f3c44d", white = "#fffaf0", skin = "#fbd2b4";
  // くも
  const cloud = grp(root, [0, 0, 0]);
  felt(cloud, geoOnce("tcloud", () => sculpt(join(0.14, ell([0, 0, 0], [0.62, 0.2, 0.42]), ell([-0.5, -0.02, 0.05], [0.32, 0.17, 0.28]), ell([0.52, -0.01, 0.04], [0.34, 0.18, 0.28]), ell([0.2, 0.02, 0.28], [0.3, 0.16, 0.22]), ell([-0.25, 0.0, 0.3], [0.28, 0.15, 0.2])), [-1, -0.35, -0.6], [1, 0.4, 0.7], 56)), "#fffdf8", { fuzz: 0.04, dens: 0.5, mottle: 0.05 });
  // きもの
  felt(body, geoOnce("trobe", () => lathe([[0.02, 0.1], [0.4, 0.1], [0.45, 0.17], [0.4, 0.38], [0.29, 0.6], [0.17, 0.74], [0.02, 0.76]], 1, 0.88)), robe, { fuzz: 0.018, dens: 0.8 });
  felt(body, geoOnce("them", () => new THREE.TorusGeometry(0.435, 0.035, 10, 48).rotateX(Math.PI / 2).scale(1, 1, 0.88)), gold, { fuzz: 0.01 }, [0, 0.17, 0]);
  felt(body, geoOnce("tobi", () => new THREE.TorusGeometry(0.335, 0.045, 10, 44).rotateX(Math.PI / 2).scale(1, 1.4, 0.9)), gold, { fuzz: 0.01 }, [0, 0.45, 0]);
  for (const s of S) felt(body, geoOnce(`tcol${s}`, () => tube([[s * 0.13, 0.74, 0.1], [s * 0.05, 0.63, 0.225], [-s * 0.05, 0.51, 0.285]], 0.028, 12, 8)), white, { fuzz: 0.008 });
  const head = grp(body, [0, 0.72, 0]);
  felt(head, geoOnce("thead", () => ball(0.39, 0.36, 0.36, 40)), skin, SKIN, [0, 0.31, 0]);
  for (const s of S) {
    felt(head, geoOnce("tear", () => ball(0.055, 0.09, 0.06, 16)), skin, SKIN, [s * 0.385, 0.27, 0.02]);
    felt(head, geoOnce("tcheek", () => ball(0.075, 0.055, 0.03, 16)), "#f08a84", { fuzz: 0.005, dens: 1.2 }, [s * 0.225, 0.215, 0.3], [0, s * 0.6, 0]);
    // しろい まゆと、ちいさな ひげ
    felt(head, geoOnce(`tbrow${s}`, () => tube([[s * 0.07, 0, 0.02], [s * 0.15, 0.035, 0], [s * 0.23, 0.0, -0.05]], [0.02, 0.032, 0.014], 10, 8)), white, { fuzz: 0.018 }, [0, 0.455, 0.325]);
    felt(head, geoOnce(`tmous${s}`, () => tube([[s * 0.01, 0, 0.02], [s * 0.08, 0.005, 0.01], [s * 0.15, 0.035, -0.03]], [0.026, 0.03, 0.01], 10, 8)), white, { fuzz: 0.014 }, [0, 0.215, 0.35]);
    // びんの しろい かみ
    felt(head, geoOnce("tside", () => ball(0.07, 0.13, 0.12, 16)), white, { fuzz: 0.018 }, [s * 0.355, 0.4, -0.02]);
  }
  felt(head, geoOnce("tback", () => ball(0.38, 0.3, 0.25, 28)), white, { fuzz: 0.018 }, [0, 0.36, -0.15]);
  felt(head, geoOnce("tnose", () => ball(0.034, 0.028, 0.03, 14)), "#f3ab8e", { fuzz: 0 }, [0, 0.265, 0.365]);
  const eyes = new Eyes(head, S.map((s) => ({ p: [s * 0.145, 0.32, 0.328] as V3, yaw: s * 0.35 })), 0.05, 4);
  const mouth = grp(head, [0, 0.15, 0.335]);
  felt(mouth, geoOnce("tmouth", () => ball(0.062, 0.055, 0.025, 20)), "#7a1f22", { fuzz: 0 });
  felt(mouth, geoOnce("ttongue", () => ball(0.04, 0.024, 0.02, 16)), "#ef7f7f", { fuzz: 0 }, [0, -0.026, 0.01]);
  const smile = felt(head, geoOnce("tsmile", () => tube([[-0.06, 0.02, -0.01], [0, -0.012, 0.004], [0.06, 0.02, -0.01]], 0.009, 12, 8)), "#a03a35", { fuzz: 0 }, [0, 0.155, 0.347]);
  felt(head, geoOnce("tgoatee", () => sculpt(join(0.03, ell([0, 0, 0], [0.07, 0.05, 0.045]), rod([0, 0, 0], [0, -0.13, 0.03], 0.045, 0.012)), [-0.1, -0.18, -0.07], [0.1, 0.08, 0.09], 24)), white, { fuzz: 0.016 }, [0, 0.01, 0.31]);
  // えぼし（たかい くろい ぼうし）と きんの ふち
  felt(head, geoOnce("teboshi", () => sculpt(join(0.08, ell([0, 0.62, -0.03], [0.3, 0.1, 0.28]), rod([0, 0.66, -0.03], [0, 0.98, -0.12], 0.21, 0.13)), [-0.4, 0.45, -0.4], [0.4, 1.2, 0.35], 44)), "#3a3550", { fuzz: 0.012 });
  felt(head, geoOnce("tband", () => new THREE.TorusGeometry(0.292, 0.026, 10, 44).rotateX(Math.PI / 2).scale(1, 1, 0.94)), gold, { fuzz: 0.008 }, [0, 0.615, -0.02]);
  const arms = S.map((s) => {
    const a = grp(body, [s * 0.26, 0.62, 0.03]);
    felt(a, geoOnce("tarm", () => tube([[0, 0, 0], [0, -0.15, 0], [0, -0.3, 0]], [0.085, 0.11, 0.135])), robe, { fuzz: 0.016, dens: 0.8 });
    felt(a, geoOnce("tcuff", () => new THREE.TorusGeometry(0.118, 0.026, 8, 28).rotateX(Math.PI / 2)), white, { fuzz: 0.008 }, [0, -0.35, 0]);
    felt(a, geoOnce("thand", () => ball(0.068, 0.075, 0.062, 20)), skin, SKIN, [0, -0.45, 0]);
    return a;
  });
  // いなほは みぎてに 3ぼん
  const ears = grp(arms[1], [0, -0.47, 0.03], [Math.PI, 0, 0]);
  [-0.25, 0.05, 0.35].forEach((z, i) => riceEar(ears, [0, -0.12, 0], [0, i * 0.5 + 2.6, z], 0.8));
  const pose = (t: number, o: { mood?: Mood; amp?: number; l?: V3; r?: V3; yaw?: number; pitch?: number; roll?: number } = {}) => {
    const amp = o.amp ?? 0, on = amp > 0.12 || o.mood === "wow", a = Math.max(amp, o.mood === "wow" ? 0.6 : 0);
    eyes.set(t, o.mood ?? "open");
    mouth.visible = on; smile.visible = !on;
    mouth.scale.set(0.8 + 0.25 * a, 0.35 + 0.85 * a, 1);
    head.rotation.set(o.pitch ?? 0, o.yaw ?? 0, (o.roll ?? 0) + 0.025 * Math.sin(t * 1.7));
    body.rotation.z = 0.025 * Math.sin(t * 2.1);
    cloud.scale.set(1 + 0.02 * Math.sin(t * 2.6), 1 + 0.05 * Math.sin(t * 2.6 + 1), 1);
    aim(arms[0], o.l ?? [-0.5, -1, 0.25]);
    aim(arms[1], o.r ?? [0.75, -0.25, 0.45]);
  };
  pose(0);
  return { root, pose };
}

/** わるい もやもや。こわすぎない、いたずらっこ */
export function makeMoya(parent: THREE.Object3D) {
  const root = grp(parent), b = "#7a6a98";
  felt(root, geoOnce("moya", () => {
    const q = rng(6);
    return sculpt(join(0.1, ell([0, 0, 0], [0.42, 0.37, 0.32]), ...Array.from({ length: 11 }, (_, i) => { const a = i * 0.571; return rod([Math.cos(a) * 0.25, Math.sin(a) * 0.22, 0], [Math.cos(a + 0.3) * q(0.5, 0.62), Math.sin(a + 0.3) * q(0.46, 0.58), 0], 0.13, 0.045); })), [-0.75, -0.72, -0.45], [0.75, 0.72, 0.45], 60);
  }), b, { fuzz: 0.055, dens: 0.42, mottle: 0.3 });
  const eyes = new Eyes(root, S.map((s) => ({ p: [s * 0.14, 0.07, 0.315] as V3, yaw: s * 0.25 })), 0.06, 7);
  const brows = S.map((s) => felt(root, geoOnce(`mbrow${s}`, () => tube([[s * 0.05, -0.035, 0.02], [s * 0.23, 0.05, -0.02]], 0.02, 6, 8)), "#3d3154", { fuzz: 0.006 }, [0, 0.2, 0.335]));
  const mouth = grp(root, [0, -0.13, 0.33]);
  felt(mouth, geoOnce("mmouth", () => ball(0.11, 0.07, 0.03, 20)), "#5c1f3a", { fuzz: 0 });
  for (const s of S) felt(mouth, geoOnce("mtooth", () => new THREE.ConeGeometry(0.024, 0.055, 10).rotateX(Math.PI)), "#fffaf0", { fuzz: 0 }, [s * 0.045, 0.035, 0.026]);
  const pose = (t: number, o: { mood?: Mood; amp?: number; squash?: number } = {}) => {
    const k = o.squash ?? 0, w = 0.04 * Math.sin(t * 6);
    root.scale.set(1 - 0.35 * k + w, 1 + 0.3 * k - w, 1);
    eyes.set(t, o.mood ?? "open");
    brows.forEach((m) => (m.visible = (o.mood ?? "open") === "open"));
    mouth.scale.set(1, 0.5 + 0.8 * (o.amp ?? 0) + (o.mood === "wow" ? 0.7 : 0), 1);
  };
  pose(0);
  return { root, pose };
}
