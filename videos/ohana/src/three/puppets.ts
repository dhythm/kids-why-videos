// とうじょうする 人形たち。かおは +Z を むく
import * as THREE from "three";
import { aim, ball, carve, ell, felt, geoOnce, glow, grp, join, lathe, mix, sculpt, shiny, tube, type V3 } from "./kit";

export type Mood = "open" | "happy" | "sleep" | "wow" | "sad";
const S = [-1, 1];

/** め（ビーズ）。まばたき・にっこり */
export class Eyes {
  private open: THREE.Group; private happy: THREE.Group; private sleep: THREE.Group;
  private beads: THREE.Group[] = []; private brows: THREE.Group;
  constructor(head: THREE.Object3D, places: { p: V3; yaw: number }[], r: number, private seed: number, lashes = false) {
    this.open = grp(head); this.happy = grp(head); this.sleep = grp(head); this.brows = grp(head);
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
      // こまった まゆ（うちがわが あがる）
      const d = i ? 1 : -1, bw = grp(this.brows, p, [0, yaw, 0]);
      shiny(bw, tube([[-d * r * 0.7, r * 2.35, r * 0.1], [d * r * 0.2, r * 2.15, r * 0.1], [d * r * 1.0, r * 1.7, 0]], r * 0.17, 8, 6), "#5b3423");
      const w = r * 1.25;
      const h = grp(this.happy, p, [0, yaw, 0]), s = grp(this.sleep, p, [0, yaw, 0]);
      shiny(h, tube([[-w, -w * 0.35, r * 0.15], [0, w * 0.55, r * 0.4], [w, -w * 0.35, r * 0.15]], r * 0.2, 12, 8), "#17100f");
      shiny(s, tube([[-w, w * 0.2, r * 0.15], [0, -w * 0.45, r * 0.4], [w, w * 0.2, r * 0.15]], r * 0.17, 12, 8), "#17100f");
    });
  }
  set(t: number, mood: Mood) {
    const m = mood === "open" && (t + this.seed * 0.77) % 3.3 < 0.13 ? "sleep" : mood;
    this.open.visible = m === "open" || m === "wow" || m === "sad";
    this.brows.visible = m === "sad";
    this.happy.visible = m === "happy";
    this.sleep.visible = m === "sleep";
    this.beads.forEach((b) => b.scale.setScalar(m === "wow" ? 1.28 : 1));
  }
}

/** おんなのこ（まえの 動画と おなじ こ） */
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
    this.smile.rotation.z = o.mood === "sad" ? Math.PI : 0;
    const a = Math.max(amp, o.mood === "wow" ? 0.75 : 0);
    this.mouth.scale.set(0.75 + 0.3 * a, 0.35 + 0.85 * a, 1);
    this.head.rotation.set(o.pitch ?? 0, o.yaw ?? 0, (o.roll ?? 0) + 0.03 * Math.sin(t * 1.9));
    aim(this.arms[0], o.l ?? [-0.55, -1, 0.12]);
    aim(this.arms[1], o.r ?? [0.55, -1, 0.12]);
    this.legs.forEach((l, i) => (l.rotation.x = o.walk === undefined ? 0 : 0.6 * Math.sin(o.walk * 6.2832 + i * Math.PI)));
    this.locks.forEach((q, i) => (q.rotation.x = 0.035 * Math.sin(t * 2.4 + i * 0.5)));
  }
}

const SKIN = { fuzz: 0.004, dens: 1.2, mottle: 0.05 };

/** おとなりの おばあちゃん。むぎわらぼうし・まるい めがね・エプロン。can で じょうろを もつ */
export function makeBaba(parent: THREE.Object3D) {
  const root = grp(parent), body = grp(root);
  const dress = "#9a86d0", apron = "#fff3dc", skin = "#f8cfae", hair = "#e9e4ea", straw = "#e9c777";
  for (const s of S) felt(root, geoOnce("bshoe", () => ball(0.12, 0.08, 0.17)), "#8a5a44", { fuzz: 0.012 }, [s * 0.15, 0.07, 0.06]);
  felt(body, geoOnce("bdress", () => lathe([[0.02, 0.1], [0.38, 0.1], [0.43, 0.16], [0.38, 0.4], [0.28, 0.62], [0.17, 0.78], [0.02, 0.8]], 1, 0.88)), dress, { fuzz: 0.018, dens: 0.8 });
  // エプロン（まえだけ）
  felt(body, geoOnce("bapron", () => sculpt((x, y, z) => { const R = y < 0.4 ? mix(0.445, 0.39, (y - 0.12) / 0.28) : mix(0.39, 0.215, (y - 0.4) / 0.32); const d = Math.hypot(x, z / 0.88) - R - 0.034; const w = y < 0.46 ? 0.3 : 0.15; return Math.max(d, -d - 0.03, Math.abs(x) - w, 0.17 - y, y - 0.68, 0.02 - z); }, [-0.36, 0.12, 0], [0.36, 0.74, 0.46], 60)), apron, { fuzz: 0.008, mottle: 0.05 });
  felt(body, geoOnce("bpocket", () => ball(0.1, 0.075, 0.02, 18)), "#f7a7b8", { fuzz: 0.008 }, [0, 0.35, 0.39], [-0.22, 0, 0]);
  felt(body, geoOnce("bcol", () => new THREE.TorusGeometry(0.155, 0.04, 10, 36).rotateX(Math.PI / 2)), "#fff8f0", { fuzz: 0.01 }, [0, 0.77, 0.01]);
  const head = grp(body, [0, 0.76, 0]);
  felt(head, geoOnce("bhead", () => ball(0.39, 0.36, 0.36, 40)), skin, SKIN, [0, 0.31, 0]);
  felt(head, geoOnce("bhair", () => sculpt(carve(0.04, ell([0, 0.35, -0.03], [0.43, 0.4, 0.41]), join(0.05, ell([0, 0.12, 0.6], [0.56, 0.46, 0.62]), ell([0, -0.22, 0.1], [0.6, 0.3, 0.6]))), [-0.5, -0.1, -0.5], [0.5, 0.8, 0.45], 50)), hair, { fuzz: 0.016, dens: 0.8 });
  felt(head, geoOnce("bbun", () => ball(0.17, 0.15, 0.15, 22)), hair, { fuzz: 0.018, dens: 0.8 }, [0, 0.2, -0.46]);
  for (const s of S) {
    felt(head, geoOnce("bear", () => ball(0.05, 0.08, 0.06, 16)), skin, SKIN, [s * 0.385, 0.27, 0.02]);
    felt(head, geoOnce("bside", () => ball(0.075, 0.13, 0.12, 16)), hair, { fuzz: 0.018 }, [s * 0.35, 0.4, 0.06]);
    felt(head, geoOnce("bcheek", () => ball(0.075, 0.055, 0.03, 16)), "#f08a84", { fuzz: 0.005, dens: 1.2 }, [s * 0.235, 0.185, 0.29], [0, s * 0.6, 0]);
    // まるい めがね
    shiny(head, geoOnce("bglass", () => new THREE.TorusGeometry(0.105, 0.011, 10, 40)), "#8a5a34", 0.3, [s * 0.145, 0.315, 0.385], [0, s * 0.22, 0]);
  }
  shiny(head, geoOnce("bbridge", () => tube([[-0.045, 0, 0], [0, 0.015, 0.012], [0.045, 0, 0]], 0.01, 8, 6)), "#8a5a34", 0.3, [0, 0.325, 0.4]);
  felt(head, geoOnce("bnose", () => ball(0.034, 0.028, 0.03, 14)), "#f0a888", { fuzz: 0 }, [0, 0.25, 0.365]);
  const eyes = new Eyes(head, S.map((s) => ({ p: [s * 0.145, 0.315, 0.325] as V3, yaw: s * 0.35 })), 0.045, 4);
  const mouth = grp(head, [0, 0.135, 0.33]);
  felt(mouth, geoOnce("bmouth", () => ball(0.062, 0.055, 0.025, 20)), "#7a1f22", { fuzz: 0 });
  felt(mouth, geoOnce("btongue", () => ball(0.04, 0.024, 0.02, 16)), "#ef7f7f", { fuzz: 0 }, [0, -0.026, 0.01]);
  const smile = felt(head, geoOnce("bsmile", () => tube([[-0.06, 0.018, -0.01], [0, -0.014, 0.004], [0.06, 0.018, -0.01]], 0.009, 12, 8)), "#a03a35", { fuzz: 0 }, [0, 0.14, 0.345]);
  // むぎわらぼうし
  const hat = grp(head, [0, 0.57, -0.08], [-0.34, 0, 0]);
  felt(hat, geoOnce("bhat", () => lathe([[0.02, -0.02], [0.33, -0.02], [0.44, -0.035], [0.55, -0.04], [0.56, -0.015], [0.44, 0.0], [0.345, 0.03], [0.31, 0.18], [0.2, 0.26], [0.02, 0.27]])), straw, { fuzz: 0.012, mottle: 0.25 });
  felt(hat, geoOnce("bband", () => new THREE.TorusGeometry(0.345, 0.034, 10, 44).rotateX(Math.PI / 2).scale(1, 1.3, 1)), "#e8627a", { fuzz: 0.008 }, [0, 0.06, 0]);
  // つばの かげで かおが くらく ならないように、ぼうしの かげは おとさない
  hat.traverse((m) => { m.castShadow = false; });
  const arms = S.map((s) => {
    const a = grp(body, [s * 0.25, 0.64, 0.04]);
    felt(a, geoOnce("barm", () => tube([[0, 0, 0], [0, -0.15, 0], [0, -0.31, 0]], [0.08, 0.09, 0.095])), dress, { fuzz: 0.016, dens: 0.8 });
    felt(a, geoOnce("bhand", () => ball(0.07, 0.078, 0.064, 20)), skin, SKIN, [0, -0.4, 0]);
    return a;
  });
  // じょうろ（みずは まえに でる）
  const can = grp(body, [0, 0.52, 0.52]);
  felt(can, geoOnce("can", () => lathe([[0.02, -0.15], [0.16, -0.15], [0.175, -0.12], [0.16, 0.12], [0.15, 0.15], [0.02, 0.15]])), "#4fa6dc", { fuzz: 0.008 });
  felt(can, geoOnce("canspout", () => tube([[0, -0.08, 0.13], [0, 0.0, 0.28], [0, 0.17, 0.42]], [0.045, 0.034, 0.028], 14, 10)), "#4fa6dc", { fuzz: 0.008 });
  felt(can, geoOnce("canrose", () => new THREE.CylinderGeometry(0.085, 0.035, 0.07, 24).rotateX(0.9)), "#ffd24a", { fuzz: 0.006 }, [0, 0.195, 0.45]);
  felt(can, geoOnce("canh", () => new THREE.TorusGeometry(0.13, 0.024, 10, 32, Math.PI).rotateY(Math.PI / 2)), "#ffd24a", { fuzz: 0.006 }, [0, 0.13, 0]);
  const tip = grp(can, [0, 0.22, 0.49]), world = new THREE.Vector3();
  const tear = shiny(head, geoOnce("btear", () => ball(0.028, 0.042, 0.02, 14)), "#8fd0f5", 0.1, [0, 0, 0]);
  const pose = (t: number, o: { mood?: Mood; amp?: number; l?: V3; r?: V3; yaw?: number; pitch?: number; roll?: number; bow?: number; can?: number; pour?: number; tear?: number } = {}) => {
    const amp = o.amp ?? 0, on = amp > 0.12 || o.mood === "wow", a = Math.max(amp, o.mood === "wow" ? 0.6 : 0);
    eyes.set(t, o.mood ?? "open");
    mouth.visible = on; smile.visible = !on; smile.rotation.z = o.mood === "sad" ? Math.PI : 0;
    mouth.scale.set(0.8 + 0.25 * a, 0.35 + 0.85 * a, 1);
    head.rotation.set(o.pitch ?? 0, o.yaw ?? 0, (o.roll ?? 0) + 0.025 * Math.sin(t * 1.7));
    body.rotation.set(o.bow ?? 0, 0, 0.02 * Math.sin(t * 2.1));
    can.visible = (o.can ?? 0) > 0.02; can.scale.setScalar(Math.max(0.01, o.can ?? 0)); can.rotation.x = 0.75 * (o.pour ?? 0);
    const k = can.visible;
    aim(arms[0], o.l ?? (k ? [0.28, -0.22, 0.95] : [-0.5, -1, 0.2]));
    aim(arms[1], o.r ?? (k ? [-0.28, -0.22, 0.95] : [0.5, -1, 0.2]));
    const q = o.tear ?? 0; tear.visible = q > 0 && q < 1; tear.position.set(0.19, 0.24 - 0.2 * q, 0.355 - 0.02 * q);
  };
  pose(0);
  /** じょうろの さき（せかいの ばしょ） */
  const rose = (): V3 => { root.updateWorldMatrix(true, true); return tip.getWorldPosition(world).toArray() as V3; };
  return { root, pose, rose };
}
