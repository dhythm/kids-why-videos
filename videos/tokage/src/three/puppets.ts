import * as THREE from "three";
import { mix, type P3, wob } from "../lib/motion.ts";
import { BREAK_AT, bodyRadius, NEW_LENGTH, newTailRadius, spine, TAIL_AT, wriggle } from "../lib/tail.ts";
import { aim, ball, felt, glow, group, lathe, plain, put, Tube, tube } from "./kit.ts";

const SKIN = "#ffd6b8";
const BLUSH = "#f08a84";
export type Mood = "open" | "happy" | "sleep" | "wow";
type FaceSpec = { eyeY: number; eyeX: number; eyeZ: number; eyeR: number; mouthY: number; mouthZ: number; mouthW: number; seed: number; lashes?: boolean; white?: number; yaw?: number };

/** め・くち。amp（こえの おおきさ 0〜1）で くちが ひらく。かおは +Z むき */
class Face {
  private open: THREE.Group;
  private happy: THREE.Group;
  private sleep: THREE.Group;
  private smile: THREE.Group;
  private mouth: THREE.Group;
  private eyes: THREE.Group[] = [];
  constructor(head: THREE.Object3D, private s: FaceSpec) {
    const bead = plain("#17100f", 0.12, { clearcoat: 1 });
    const r = s.eyeR, w = r * 1.25;
    this.open = group(head);
    this.happy = group(head);
    this.sleep = group(head);
    for (const k of [-1, 1]) {
      const yaw = (s.yaw ?? 0) * k;
      const e = group(this.open, [k * s.eyeX, s.eyeY, s.eyeZ], [0, yaw, 0]);
      if (s.white) put(e, ball(r * s.white, r * s.white * 1.06, r * 0.5), felt("#fffaf0", { fuzz: 0.008 }), [0, 0, -r * 0.18]);
      put(e, ball(r, r * 1.15, r * 0.6), bead);
      put(e, ball(r * 0.3, r * 0.3, r * 0.2), glow("#ffffff", 1.6), [-r * 0.3, r * 0.45, r * 0.52]);
      put(e, ball(r * 0.14, r * 0.14, r * 0.1), glow("#ffffff", 1.2), [r * 0.32, -r * 0.3, r * 0.55]);
      if (s.lashes)
        for (const j of [0, 1]) {
          const a = ((38 + 24 * j) * Math.PI) / 180;
          const p: P3 = [k * Math.cos(a) * r, Math.sin(a) * r * 1.1, r * 0.2];
          put(e, tube([p, [p[0] * 1.3, p[1] * 1.3 + r * 0.12, p[2]]], r * 0.09, 4, 6), bead);
        }
      this.eyes.push(e);
      const arc = (g: THREE.Group, a: number, b: number) =>
        put(group(g, [k * s.eyeX, s.eyeY, s.eyeZ + r * 0.15], [0, yaw, 0]), tube([[-w, a * w, 0], [0, b * w, r * 0.25], [w, a * w, 0]], r * 0.2, 10, 8), bead);
      arc(this.happy, -0.35, 0.55);
      arc(this.sleep, 0.25, -0.4);
    }
    const m = s.mouthW;
    this.smile = group(head, [0, s.mouthY, s.mouthZ]);
    const curve: P3[] = [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((k) => [(m * k) / 4, m * (0.5 * (k / 4) ** 2 - 0.18), -m * (0.24 * (k / 4) ** 2 - 0.12)]);
    put(this.smile, tube(curve, m * 0.12, 18, 8), felt("#a03a35", { fuzz: 0 }));
    this.mouth = group(head, [0, s.mouthY, s.mouthZ]);
    put(this.mouth, ball(m * 0.95, m * 0.8, m * 0.35), plain("#7a1f22", 0.7));
    put(this.mouth, ball(m * 0.6, m * 0.36, m * 0.3), felt("#ef7f7f", { fuzz: 0 }), [0, -m * 0.38, m * 0.12]);
  }
  set(t: number, amp = 0, mood: Mood = "open", look: [number, number] = [0, 0]) {
    const blink = mood === "open" && (t + this.s.seed * 0.77) % 3.3 < 0.13;
    const m = blink ? "sleep" : mood;
    this.open.visible = m === "open" || m === "wow";
    this.happy.visible = m === "happy";
    this.sleep.visible = m === "sleep";
    const big = m === "wow" ? 1.18 : 1;
    this.eyes.forEach((e, i) => {
      e.position.set((i ? 1 : -1) * this.s.eyeX + look[0] * this.s.eyeR * 0.35, this.s.eyeY + look[1] * this.s.eyeR * 0.35, this.s.eyeZ);
      e.scale.setScalar(big);
    });
    const a = m === "wow" ? Math.max(0.55, amp) : amp;
    this.smile.visible = a <= 0.12;
    this.mouth.visible = a > 0.12;
    this.mouth.scale.set(m === "wow" ? 0.75 : 0.75 + 0.3 * a, 0.35 + 0.85 * a, 1);
  }
}

export class Girl {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  arms: THREE.Group[] = [];
  legs: THREE.Group[] = [];
  private locks: THREE.Group[] = [];
  private face: Face;
  constructor(parent: THREE.Object3D) {
    const g = (this.root = group(parent));
    const pink = felt("#f58db4", { fuzz: 0.013, width: 0.0015, cover: 0.9, knit: [34, 17], freq: 110 });
    const sleeve = felt("#f58db4", { fuzz: 0.013, width: 0.0015, cover: 0.9, knit: [12, 9], freq: 110 });
    const purple = felt("#7a68c8", { fuzz: 0.023 });
    const skin = felt(SKIN, { fuzz: 0.016, width: 0.0015, cover: 0.55, stand: 0.2, bump: 0.1, mottle: 0.06, vary: 0.05 });
    skin.emissive.set("#ff8a5c");
    skin.emissiveIntensity = 0.12;
    const hair = felt("#6b3d28", { fuzz: 0.06, width: 0.0024, cover: 2.2, stand: 0.09, comb: true, curl: 0.25, vary: 0.3, mottle: 0.3 });
    const white = felt("#fff6f6", { fuzz: 0.022, width: 0.0016 });
    for (const s of [-1, 1]) {
      const l = group(g, [s * 0.13, 0.42, 0]);
      put(l, tube([[0, 0, 0], [0, -0.26, 0]], 0.1), purple);
      put(l, ball(0.115, 0.085, 0.165), felt("#ffd24a", { fuzz: 0.028 }), [0, -0.345, 0.045]);
      this.legs.push(l);
    }
    this.body = group(g, [0, 0.36, 0]);
    put(this.body, lathe([[0.02, 0], [0.3, 0], [0.345, 0.06], [0.3, 0.25], [0.21, 0.44], [0.12, 0.54], [0.02, 0.56]], 1, 0.85), pink);
    put(this.body, lathe([[0.1, 0.49], [0.17, 0.48], [0.185, 0.53], [0.15, 0.57], [0.08, 0.57]]), white);
    for (const k of [0, 1]) put(this.body, ball(0.028, 0.028, 0.015), white, [0, 0.32 - 0.12 * k, 0.245 + 0.03 * k]);
    const h = (this.head = group(this.body, [0, 0.55, 0]));
    put(h, ball(0.4, 0.37, 0.37), skin, [0, 0.32, 0]);
    const cheek = felt(BLUSH, { fuzz: 0.011 });
    for (const s of [-1, 1]) {
      put(h, ball(0.05, 0.075, 0.065), skin, [s * 0.395, 0.28, 0.02]);
      put(h, ball(0.07, 0.052, 0.03), cheek, [s * 0.225, 0.215, 0.305], [0, s * 0.56, 0]);
    }
    put(h, ball(0.028, 0.022, 0.025), felt("#f3ab8e", { fuzz: 0.006 }), [0, 0.265, 0.375]);
    this.face = new Face(h, { eyeY: 0.315, eyeX: 0.145, eyeZ: 0.335, eyeR: 0.056, mouthY: 0.165, mouthZ: 0.345, mouthW: 0.062, seed: 2, lashes: true });
    // かみ: うしろの ドーム + まえがみ + ながい ふさ
    const dome = new THREE.SphereGeometry(1, 48, 32, 0, Math.PI, 0, Math.PI * 0.72);
    dome.rotateY(Math.PI);
    dome.scale(0.43, 0.41, 0.42);
    const hairIn = hair.clone();
    hairIn.onBeforeCompile = hair.onBeforeCompile;
    hairIn.customProgramCacheKey = hair.customProgramCacheKey;
    hairIn.side = THREE.DoubleSide;
    put(h, dome, hairIn, [0, 0.345, 0.02]);
    put(h, ball(0.385, 0.2, 0.37), hair, [0, 0.62, -0.015]);
    for (let i = 0; i < 9; i++) {
      const a = -1.32 + i * 0.33, sn = Math.sin(a), cs = Math.cos(a), k = Math.abs(i - 4);
      const y = 0.5 - 0.04 * k - (i % 2 ? 0.02 : 0);
      put(h, tube([[sn * 0.18, 0.755, cs * 0.18], [sn * 0.385, 0.625, cs * 0.355], [sn * 0.415, y, cs * 0.385]], [0.06, 0.082, 0.034]), hair);
    }
    for (let i = 0; i < 11; i++) {
      const a = ((-112 + i * 22.4) * Math.PI) / 180, sn = Math.sin(a), cs = Math.cos(a);
      const q = group(h, [sn * 0.37, 0.36, -0.05 - cs * 0.31]);
      const L = i > 1 && i < 9 ? 0.62 : 0.54, ox = sn * 0.05, oz = -cs * 0.05;
      put(q, tube([[0, 0.1, 0], [ox, -0.12, oz], [ox * 1.5, -0.36, oz * 1.5], [ox * 0.4, -L, oz * 0.6]], [0.085, 0.1, 0.09, 0.035]), hair);
      this.locks.push(q);
    }
    const f = group(h, [0.315, 0.6, 0.35], [-0.38, 0.6, -0.38]);
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5;
      put(f, ball(0.058, 0.058, 0.03), felt("#ff6fa5", { fuzz: 0.015 }), [Math.sin(a) * 0.062, Math.cos(a) * 0.062, 0]);
    }
    put(f, ball(0.04, 0.04, 0.035), felt("#ffd24a", { fuzz: 0.015 }), [0, 0, 0.02]);
    for (const s of [-1, 1]) {
      const a = group(this.body, [s * 0.2, 0.44, 0.02]);
      put(a, tube([[0, 0, 0], [0, -0.15, 0], [0, -0.29, 0]], [0.075, 0.08, 0.085]), sleeve);
      put(a, ball(0.068, 0.075, 0.062), skin, [0, -0.37, 0]);
      this.arms.push(a);
    }
  }
  /** うでは [ひだり（がめんの ひだり）, みぎ] の ほうこう */
  set(t: number, o: { amp?: number; mood?: Mood; look?: [number, number]; arms?: [P3, P3]; crouch?: number } = {}) {
    this.face.set(t, o.amp, o.mood, o.look);
    const arms = o.arms ?? [[-0.55, -1, 0.12], [0.55, -1, 0.12]];
    this.arms.forEach((a, i) => aim(a, arms[i]));
    const c = o.crouch ?? 0;
    this.legs.forEach((l) => {
      l.rotation.x = -1.35 * c;
      l.position.y = 0.42 - 0.27 * c;
    });
    this.body.position.y = 0.36 - 0.27 * c + 0.008 * wob(t, 0.4);
    this.body.rotation.x = 0.16 * c;
    this.locks.forEach((q, i) => (q.rotation.x = 0.04 * wob(t, 0.4, i * 0.5)));
  }
}

const C = (h: string) => new THREE.Color(h);
const BACK = C("#7a4a2e"), STRIPE = C("#ffd77a"), BELLY = C("#fbe6bd"), BLUE = C("#1f8ff2"), SKY = C("#7fd0ff"), NEW = C("#d8c6b0"), NEW2 = C("#a98f78");
const tmp = new THREE.Color();
/** せなかの しま。a=π/2 が まうえ */
function skin(u: number, a: number): THREE.Color {
  const up = Math.sin(a), x = Math.abs(Math.cos(a));
  const stripe = up > -0.2 && Math.min(x, Math.abs(x - 0.72)) < 0.13;
  const k = Math.max(0, Math.min(1, (u - TAIL_AT) / 0.012));
  tmp.copy(up < -0.25 ? BELLY : stripe ? STRIPE : BACK);
  return k > 0 ? tmp.lerp(tail2.copy(tailSkin(0, a, tail2)), k) : tmp;
}
const tail2 = new THREE.Color();
const CUT = new THREE.Color("#ff9d98");
/** あおい しっぽ。おなかがわは みずいろ */
function tailSkin(_s: number, a: number, to = tmp): THREE.Color {
  const up = Math.sin(a);
  return to.copy(BLUE).lerp(SKY, Math.max(0, Math.min(1, Math.max(0, (-up - 0.2) * 2))));
}

export type LizardPose = {
  amp?: number;
  mood?: Mood;
  look?: [number, number];
  /** 0=とまる 1=はしる。phase は あしの すすみ */
  run?: number;
  phase?: number;
  /** しっぽ: "blue" もとの / "none" きれた / 0〜1 はえて きた ながさ */
  tail?: "blue" | "none" | number;
  tailAmp?: number;
  lift?: number;
  curl?: number;
  /** プラスで カメラ（+Z）の ほうを むく */
  headYaw?: number;
  headPitch?: number;
};

/** まえは +X。からだの まんなかあたりが げんてん */
export class Lizard {
  root: THREE.Group;
  head: THREE.Group;
  private rig: THREE.Group;
  private face: Face;
  private main = new Tube(60, 40, 8);
  private back = new Tube(30, 36, 8);
  private fresh = new Tube(30, 36, 8);
  private backMesh: THREE.Mesh;
  private freshMesh: THREE.Mesh;
  private legs: { g: THREE.Group; u: number; s: number }[] = [];
  constructor(parent: THREE.Object3D) {
    this.root = group(parent);
    this.root.scale.setScalar(1.45);
    const g = (this.rig = group(this.root, [0.55, 0.2, 0]));
    const coat = { fuzz: 0.026, width: 0.0018, curl: 0.8, freq: 95, vertexColors: true } as const;
    put(g, this.main.geo, felt("#ffffff", coat));
    this.backMesh = put(g, this.back.geo, felt("#ffffff", coat));
    this.freshMesh = put(g, this.fresh.geo, felt("#ffffff", { ...coat, fuzz: 0.034 }));
    const brown = felt("#8a5636", { fuzz: 0.021 }), cream = felt("#fbe6bd", { fuzz: 0.019 });
    // あたまは +X むき。Face は +Z むきなので まわして つける
    const h = (this.head = group(g, [0.02, 0.09, 0]));
    const f = group(h, [0.14, 0.06, 0], [0, Math.PI / 2, 0]);
    put(f, ball(0.235, 0.195, 0.25), brown);
    put(f, ball(0.2, 0.115, 0.2), cream, [0, -0.075, 0.085]);
    for (const s of [-1, 0, 1]) put(f, tube([[s * 0.1, 0.165, 0.12], [s * 0.13, 0.195 - 0.02 * Math.abs(s), -0.03], [s * 0.1, 0.14, -0.18]], 0.013, 14, 8), felt("#ffd77a", { fuzz: 0.017 }));
    for (const s of [-1, 1]) {
      put(f, ball(0.045, 0.033, 0.02), felt(BLUSH, { fuzz: 0.009 }), [s * 0.165, -0.045, 0.165], [0, s * 0.75, 0]);
      put(f, ball(0.011, 0.009, 0.006), plain("#5a3322", 0.6), [s * 0.03, 0.012, 0.272]);
    }
    this.face = new Face(f, { eyeY: 0.075, eyeX: 0.138, eyeZ: 0.178, eyeR: 0.05, mouthY: -0.062, mouthZ: 0.289, mouthW: 0.062, seed: 4, white: 1.32, yaw: 0.55 });
    for (const [u, s] of [[0.1, -1], [0.1, 1], [0.39, -1], [0.39, 1]] as const) {
      const l = group(g);
      put(l, tube([[0, 0, 0], [0.03, -0.01, s * 0.13], [0.05, -0.12, s * 0.19]], [0.062, 0.052, 0.042]), brown);
      for (const k of [-1, 0, 1]) put(l, tube([[0.05, -0.135, s * 0.19], [0.13, -0.15, s * 0.2 + k * 0.055]], [0.032, 0.022], 8, 10), brown);
      this.legs.push({ g: l, u, s });
    }
    // せんいを うえる ばしょは さいしょの かたちで きまる。どの コマから かいても おなじに する
    this.set(0, { tail: 1 });
    this.set(0, {});
  }
  set(t: number, o: LizardPose) {
    const run = o.run ?? 0, ph = o.phase ?? 0, tail = o.tail ?? "blue";
    const sp = { length: 1.75, amp: 0.05 + 0.07 * run, phase: ph, tailAmp: o.tailAmp ?? 0.08, lift: o.lift ?? 0.05, curl: o.curl ?? 0 };
    if (run < 0.01) sp.phase = t * 2.2;
    const at = (u: number) => spine(u, sp);
    this.main.update((u) => at(u * BREAK_AT), (u) => bodyRadius(u * BREAK_AT), {
      // きれた ところは ももいろ、はえはじめたら あたらしい しっぽの いろ
      tint: (u, a, e) => (tail === "blue" || e < 0.02 ? skin(u * BREAK_AT, a) : typeof tail === "number" && tail > 0.02 ? NEW : e > 0.72 ? CUT : skin(u * BREAK_AT, a)),
    });
    this.backMesh.visible = tail === "blue";
    this.freshMesh.visible = typeof tail === "number" && tail > 0.02;
    if (tail === "blue") this.back.update((v) => at(mix(BREAK_AT, 1, v)), (v) => bodyRadius(mix(BREAK_AT, 1, v)), { tint: (s, a) => tailSkin(s, a) });
    if (typeof tail === "number" && tail > 0.02) {
      const to = mix(BREAK_AT, 1, NEW_LENGTH * tail);
      this.fresh.update((v) => at(mix(BREAK_AT + 0.02, to, v)), (v) => newTailRadius(v, tail), { tint: (v, a, e) => (e < -0.35 ? tailSkin(0, a) : Math.sin(v * 40) > 0.75 ? NEW2 : NEW) });
    }
    for (const { g, u, s } of this.legs) {
      const p = at(u), sw = Math.sin(ph * 1 + (s > 0 ? 0 : Math.PI) + (u > 0.2 ? Math.PI : 0)) * run;
      g.position.set(p[0] + 0.02, p[1] - 0.03, p[2] + s * 0.09);
      g.rotation.set(-s * Math.max(0, sw) * 0.35, s * sw * 0.75, 0);
    }
    this.rig.position.y = 0.2 + 0.02 * run * Math.abs(Math.sin(ph));
    const n = at(0);
    this.head.position.set(0.02, 0.09, n[2]);
    this.head.rotation.set(0, -(o.headYaw ?? 0), (o.headPitch ?? 0) + 0.02 * wob(t, 0.5));
    this.face.set(t, o.amp, o.mood, o.look);
  }
}

/** きれた しっぽ */
export class LooseTail {
  root: THREE.Group;
  private tube = new Tube(34, 36, 8);
  constructor(parent: THREE.Object3D) {
    this.root = group(parent);
    put(this.root, this.tube.geo, felt("#ffffff", { fuzz: 0.026, width: 0.0018, curl: 0.8, freq: 95, vertexColors: true }));
    this.set(0, 0);
  }
  /** k: くねくねの つよさ */
  set(t: number, k: number) {
    const at = (s: number): P3 => {
      const p = wriggle(s, t, k);
      return [-p[0], p[1] + 0.1, p[2]];
    };
    this.tube.update(at, (s) => bodyRadius(mix(BREAK_AT, 1, s)), { tint: (s, a, e) => (e < -0.72 ? CUT : tailSkin(s, a)) });
  }
}

/** おなかぺこぺこの とりさん。かおは +Z */
export class Bird {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  private wings: THREE.Group[] = [];
  private jaw: THREE.Group;
  private face: Face;
  private tuft: THREE.Group;
  constructor(parent: THREE.Object3D) {
    const g = (this.root = group(parent));
    const wool = felt("#f2a24b", { fuzz: 0.075, width: 0.0017, cover: 1.9, stand: 0.34, curl: 1.3 }), pale = felt("#fff3da", { fuzz: 0.075, width: 0.0017, cover: 1.9, stand: 0.34, curl: 1.3 }), wing = felt("#c9702f", { fuzz: 0.05, width: 0.0018, curl: 0.9, cover: 1.7 });
    const beak = felt("#ffc22e", { fuzz: 0.008, width: 0.0012, cover: 0.7 });
    for (const s of [-1, 1]) {
      put(g, tube([[s * 0.15, 0.3, 0], [s * 0.16, 0.03, 0.02]], 0.028, 8, 8), beak);
      for (const k of [-1, 0, 1]) put(g, tube([[s * 0.16, 0.03, 0.02], [s * 0.16 + k * 0.07, 0.025, 0.14]], 0.024, 6, 8), beak);
    }
    const b = (this.body = group(g, [0, 0.62, 0]));
    put(b, ball(0.42, 0.42, 0.42), wool);
    put(b, ball(0.33, 0.32, 0.22), pale, [0, -0.07, 0.275]);
    const patch = felt("#fff0d2", { fuzz: 0.027 });
    for (const k of [-1, 0, 1]) put(b, tube([[k * 0.05, -0.05, -0.36], [k * 0.13, 0.08, -0.72]], [0.07, 0.05]), wing);
    const h = (this.head = group(b, [0, 0.42, 0.06]));
    put(h, ball(0.32, 0.3, 0.3), wool, [0, 0.13, 0]);
    for (const s of [-1, 1]) {
      put(h, ball(0.13, 0.135, 0.07), patch, [s * 0.14, 0.145, 0.262], [0, s * 0.4, 0]);
      put(h, ball(0.055, 0.04, 0.025), felt(BLUSH, { fuzz: 0.011 }), [s * 0.215, 0.02, 0.29], [0, s * 0.6, 0]);
    }
    this.face = new Face(h, { eyeY: 0.155, eyeX: 0.135, eyeZ: 0.345, eyeR: 0.056, mouthY: -5, mouthZ: 0, mouthW: 0.01, seed: 7, yaw: 0.25 });
    const up = new THREE.ConeGeometry(0.085, 0.24, 24, 6);
    up.rotateX(Math.PI / 2);
    up.scale(1, 0.7, 1);
    put(h, up, beak, [0, 0.07, 0.4], [0.1, 0, 0]);
    this.jaw = group(h, [0, 0.035, 0.3]);
    const lo = new THREE.ConeGeometry(0.065, 0.17, 24, 4);
    lo.rotateX(Math.PI / 2);
    lo.scale(1, 0.55, 1);
    put(this.jaw, lo, felt("#f2ad2e", { fuzz: 0.009 }), [0, -0.01, 0.07]);
    this.tuft = group(h, [0, 0.4, 0]);
    for (const k of [-1, 0, 1]) put(this.tuft, tube([[k * 0.03, 0, 0], [k * 0.1, 0.14 - Math.abs(k) * 0.03, -0.04]], [0.035, 0.018], 8, 10), wing);
    for (const s of [-1, 1]) {
      const w = group(b, [s * 0.36, 0.14, 0]);
      const wg = ball(0.09, 0.3, 0.21);
      wg.translate(s * 0.05, -0.24, 0);
      put(w, wg, wing);
      for (const k of [-1, 0, 1]) put(w, ball(0.055, 0.13, 0.07), wing, [s * 0.06, -0.48 + Math.abs(k) * 0.05, k * 0.1]);
      this.wings.push(w);
    }
  }
  /** flap: はねを ひろげる かくど（0〜1） */
  set(t: number, o: { mood?: Mood; look?: [number, number]; flap?: number; jaw?: number; bob?: number } = {}) {
    this.face.set(t, 0, o.mood, o.look);
    this.wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.12 + 1.9 * (o.flap ?? 0))));
    this.jaw.rotation.x = 0.6 * (o.jaw ?? 0);
    this.tuft.rotation.x = 0.15 * wob(t, 1.1);
    this.body.position.y = 0.62 + (o.bob ?? 0);
  }
}
