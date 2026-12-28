// へんしんする こ。たまご → あおむし → さなぎ → ちょうちょ（モンシロチョウ）
// どれも +X が あたまの ほう、+Y が せなか。かおは +Z（カメラ）を むく
import * as THREE from "three";
import { crawlLift, shedSegment, spread, unfoldPoint } from "../lib/henshin";
import { ball, bend, clamp01, ell, felt, geoOnce, grp, join, mix, outline, rod, sculpt, sheet, tube, type V3 } from "./kit";
import { Eyes, type Mood } from "./puppets";

const C = (h: string) => new THREE.Color(h);
const S = [-1, 1];
const PI = Math.PI;

/** かお。r は あたまの はんけい。4つの すがたで おなじ かおを つかう */
export function makeFace(parent: THREE.Object3D, r: number, seed = 1) {
  const g = grp(parent);
  g.scale.setScalar(r);
  const eyes = new Eyes(g, S.map((s) => ({ p: [s * 0.4, 0.12, 0.88] as V3, yaw: s * 0.42 })), 0.17, seed);
  for (const s of S) felt(g, geoOnce("fcheek", () => ball(0.17, 0.12, 0.06, 16)), "#f58f8a", { fuzz: 0.012, dens: 0.6 }, [s * 0.62, -0.2, 0.75], [0, s * 0.7, 0]);
  const smile = felt(g, geoOnce("fsmile", () => tube([[-0.15, 0.05, -0.02], [0, -0.05, 0.02], [0.15, 0.05, -0.02]], 0.026, 12, 8)), "#8a2f2a", { fuzz: 0 }, [0, -0.24, 0.95]);
  const mouth = grp(g, [0, -0.27, 0.92]);
  felt(mouth, geoOnce("fmouth", () => ball(0.16, 0.15, 0.06, 20)), "#7a1f22", { fuzz: 0 });
  felt(mouth, geoOnce("ftongue", () => ball(0.1, 0.06, 0.05, 14)), "#ef7f7f", { fuzz: 0 }, [0, -0.07, 0.025]);
  return { root: g, set: (t: number, mood: Mood = "open", amp = 0) => {
    eyes.set(t, mood);
    const on = amp > 0.12 || mood === "wow", a = Math.max(amp, mood === "wow" ? 0.6 : 0);
    smile.visible = !on; mouth.visible = on;
    mouth.scale.set(0.75 + 0.3 * a, 0.35 + 0.85 * a, 1);
  } };
}

// ---------- たまご ----------
const EGG = "#f6cf4e";
/** とっくりの ような、たての すじの ある きいろい たまご。open で うえに あなが あく */
export function makeEgg(parent: THREE.Object3D, p: V3, s = 1) {
  const g = grp(parent, p); g.scale.setScalar(s);
  const rad = (y: number) => 0.235 * Math.sqrt(clamp01(1 - (2 * clamp01(y / 0.8) - 0.84) ** 2 / (y < 0.336 ? 0.95 : 1.35))) * (1 - 0.12 * clamp01(y / 0.8));
  const f = (x: number, y: number, z: number) => Math.max((Math.hypot(x, z) - rad(y) - 0.009 * Math.cos(Math.atan2(z, x) * 12)) * 0.8, -y, y - 0.8);
  const A = C(EGG), B = C("#ffe58a"), col = (x: number, _y: number, z: number) => A.clone().lerp(B, 0.5 + 0.5 * Math.cos(Math.atan2(z, x) * 12));
  const lo: V3 = [-0.3, -0.04, -0.3], hi: V3 = [0.3, 0.86, 0.3];
  const whole = felt(g, geoOnce("egg", () => sculpt(f, lo, hi, 84, col)), "#ffffff", { vc: true, fuzz: 0.008, mottle: 0.1 });
  const cut = felt(g, geoOnce("eggcut", () => sculpt((x, y, z) => Math.max(f(x, y, z), -(f(x, y, z) + 0.03), y - 0.5 - 0.035 * Math.cos(Math.atan2(z, x) * 5)), lo, hi, 84, col)), "#ffffff", { vc: true, fuzz: 0.008, mottle: 0.1 });
  return { root: g, open: (on: boolean) => { whole.visible = !on; cut.visible = on; } };
}

// ---------- あおむし ----------
export type Tone = "green" | "baby" | "skin";
const TONES: Record<Tone, [string, string, string]> = { green: ["#86c14e", "#d9e57a", "#a5d568"], baby: ["#f0dc72", "#fbeea6", "#f5e58c"], skin: ["#e6e6b4", "#f2f0cc", "#eeedc4"] };
export const SEGS = 11, LEN = 2.0;
export type MushiPose = { mood?: Mood; amp?: number; yaw?: number; nod?: number; reach?: V3; phase?: number; shed?: number; len?: number; up?: boolean; fat?: number; arc?: number };

export function makeAomushi(parent: THREE.Object3D, tone: Tone = "green", seed = 1) {
  const root = grp(parent), [base, line, side] = TONES[tone].map(C), F = { vc: true, fuzz: 0.016, dens: 0.9, mottle: 0.14 };
  // ふし ひとつ。せなかに うすい すじ、よこに きいろい てん
  const seg = geoOnce(`seg${tone}`, () => sculpt(ell([0, 0, 0], [0.155, 0.215, 0.22]), [-0.22, -0.26, -0.26], [0.22, 0.26, 0.26], 44, (x, y, z) => {
    const c = base.clone().lerp(side, clamp01(-y * 3));
    if (Math.abs(z) < 0.028 && y > 0) return c.lerp(line, 0.85);
    return Math.hypot(x, y - 0.0) < 0.034 && Math.abs(z) > 0.15 ? c.lerp(line, 0.9) : c;
  }));
  const segs = Array.from({ length: SEGS }, (_, i) => {
    const g = grp(root), k = i > SEGS - 3 ? 1 - 0.13 * (i - SEGS + 3) : 1;
    felt(g, seg, "#ffffff", F).scale.setScalar(k);
    // まえに ちいさな あし 3つい、うしろに ぷっくりした あし
    const legs = i >= 1 && i <= 3 ? 0.036 : i === 5 || i === 6 || i === 7 || i === 8 || i === 10 ? 0.062 : 0;
    if (legs) for (const s of S) felt(g, geoOnce(`mleg${legs}`, () => ball(legs, legs * 1.25, legs, 14)), `#${side.getHexString()}`, { fuzz: 0.008 }, [0, -0.185, s * 0.105]);
    return g;
  });
  const head = grp(root);
  const skull = felt(head, geoOnce("mhead", () => ball(0.27, 0.255, 0.255, 36)), `#${base.clone().lerp(side, 0.6).getHexString()}`, { fuzz: 0.013, dens: 1, mottle: 0.1 });
  for (const s of S) felt(head, geoOnce("mhorn", () => tube([[0, 0, 0], [0, 0.07, 0.01]], [0.016, 0.022], 5, 8)), `#${line.getHexString()}`, { fuzz: 0.006 }, [s * 0.1, 0.235, 0.05], [0, 0, -s * 0.35]);
  const face = makeFace(head, 0.27, seed);
  const pose = (t: number, o: MushiPose = {}) => {
    const len = LEN * (o.len ?? 1), shed = o.shed ?? 0, fat = o.fat ?? 1;
    segs.forEach((g, i) => {
      const u0 = (i + 0.7) / SEGS, { u, squash } = shedSegment(u0, shed), l = o.phase === undefined ? 0 : crawlLift(1 - u0, o.phase);
      const br = 1 + 0.014 * Math.sin(t * 2.6 - i * 0.55);
      // arc: まるい ものの うえで、からだを そわせる（1 / はんけい）
      const x = len * (0.5 - u) + 0.05 * l, th = x * (o.arc ?? 0);
      g.position.set(x, 0.225 + 0.13 * l - 0.5 * x * th, 0); g.rotation.z = -th;
      g.scale.set(squash * (o.len ?? 1) * (1 + 0.05 * l), fat * br, fat * br);
    });
    const h = shedSegment(0, shed), r = o.reach ?? [0, 0, 0];
    head.position.set(len * (0.5 - h.u) + 0.06 + r[0], 0.3 + r[1] - 0.42 * (o.arc ?? 0) * (len * 0.5) ** 2, r[2]);
    head.rotation.order = o.up ? "ZYX" : "XYZ";
    head.rotation.set(o.nod ?? 0, o.yaw ?? 0.35, (o.up ? -PI / 2 : 0) + 0.03 * Math.sin(t * 2.1));
    skull.scale.setScalar(1);
    head.scale.set(shed > 0 ? mix(1, 0.8, shed) : 1, shed > 0 ? Math.max(0.2, h.squash) : 1, 1);
    face.root.visible = shed <= 0 && tone !== "skin";
    face.set(t, o.mood ?? "open", o.amp ?? 0);
  };
  pose(0);
  return { root, pose, head, segs };
}

// ---------- さなぎ ----------
/** さなぎの かたち。とがった あたま、せなかの かど、おなかの ふし */
const pupaSdf = (() => {
  const body = join(0.12, ell([0.24, 0.25, 0], [0.42, 0.24, 0.25]), rod([0, 0.23, 0], [-0.86, 0.13, 0], 0.235, 0.05), rod([0.5, 0.25, 0], [0.76, 0.25, 0], 0.19, 0.055));
  const edge = join(0.09, body, ell([0.3, 0.47, 0], [0.24, 0.1, 0.045]), ell([-0.04, 0.27, 0.24], [0.15, 0.045, 0.06]), ell([-0.04, 0.27, -0.24], [0.15, 0.045, 0.06]));
  return (x: number, y: number, z: number) => edge(x, y, z) + (x < -0.12 ? 0.011 * (0.5 + 0.5 * Math.cos((x + 0.12) * 52)) : 0);
})();
const LO: V3 = [-1.0, -0.1, -0.4], HI: V3 = [0.98, 0.68, 0.4];
const NEW = (x: number, y: number, z: number) => {
  const c = C("#b7d065").lerp(C("#dbe48c"), clamp01((y - 0.1) * 1.6));
  if (Math.abs(z) < 0.03 && y > 0.3) return C("#f2e38c");
  const wing = Math.abs(((x - 0.38) * 0.5 + (y - 0.36)) ) < 0.014 && x > -0.38 && x < 0.45;
  if (wing) return c.lerp(C("#7fa23f"), 0.55);
  const dot = Math.hypot(((x * 10 + 50) % 1.1) - 0.55, y * 10 - 4.1) < 0.22 && x < 0.1;
  return dot ? c.lerp(C("#5a6b35"), 0.75) : c;
};
/** はねが すけて みえる いろ */
const RIPE = (x: number, y: number, z: number) => {
  if (y < 0.36 - (x - 0.38) * 0.5 && y > 0.02 && x > -0.4 && x < 0.42 && Math.abs(z) > 0.05) {
    if (Math.hypot(x + 0.06, y - 0.24) < 0.055 || Math.hypot(x - 0.17, y - 0.2) < 0.042) return C("#3f3c46");
    return x < -0.31 ? C("#77747c") : C(Math.abs(((x * 0.6 + y) * 9) % 1) < 0.14 ? "#ded8bf" : "#fdf9ea");
  }
  return C("#a9a89a").lerp(C("#c9c6a2"), clamp01(y));
};
const EMPTY = () => C("#f3ecd2");
/** いろの うつりかわり: 0 わかい みどり → 1 すけた → 2 からっぽ */
function dye(meshes: THREE.Mesh[]) {
  const sets = meshes.map((m) => { const P = m.geometry.attributes.position; return [NEW, RIPE, EMPTY].map((f) => { const a = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) f(P.getX(i), P.getY(i), P.getZ(i)).toArray(a, i * 3); return a; }); });
  let now = -1;
  return (k: number) => {
    if (k === now) return;
    now = k;
    const j = Math.min(1, Math.floor(k)), f = k - j;
    meshes.forEach((m, q) => { const c = m.geometry.attributes.color as THREE.BufferAttribute, a = sets[q][j], b = sets[q][j + 1]; for (let i = 0; i < a.length; i++) (c.array as Float32Array)[i] = mix(a[i], b[i], f); c.needsUpdate = true; });
  };
}
const PF = { vc: true, fuzz: 0.009, dens: 1, mottle: 0.12 };

/** さなぎ。up は たてに とまった とき（かおを おこす） */
export function makePupa(parent: THREE.Object3D, up = true) {
  const root = grp(parent), g = grp(root);
  const m = felt(g, sculpt(pupaSdf, LO, HI, 108, NEW), "#ffffff", PF);
  const color = dye([m]);
  const spot = grp(g, [0.44, 0.27, 0.045], [0, 0, up ? -PI / 2 : 0]);
  const face = makeFace(spot, 0.2, 3);
  return { root, body: g, face, color, pose: (t: number, o: { mood?: Mood; puff?: number; wiggle?: number; slip?: number } = {}) => {
    // puff 0: あおむしの かわの なかに おさまる ほそさ
    const p = o.puff ?? 1, w = o.wiggle ?? 0;
    g.scale.set(mix(0.9, 1, p), mix(0.76, 1, p), mix(0.7, 1, p));
    g.rotation.z = 0.05 * w * Math.sin(t * 17);
    // slip 0: あおむしの あたまの ばしょ → 1: さなぎの かおの ばしょ
    const q = o.slip ?? 1;
    spot.position.set(mix(0.78, 0.44, q), mix(0.39, 0.27, q), mix(0.1, 0.045, q)); spot.scale.setScalar(mix(1.6, 1, q));
    face.set(t, o.mood ?? "sleep");
  } };
}
/** われる さなぎの から。open 0〜1 で あたまの ほうが ぱかっと ひらく */
export function makeShell(parent: THREE.Object3D) {
  const root = grp(parent), X = 0.14, Y = 0.3;
  const wall = (x: number, y: number, z: number) => { const d = pupaSdf(x, y, z); return Math.max(d, -(d + 0.04)); };
  const zig = (z: number) => 0.022 * Math.cos(z * 42);
  const base = felt(root, sculpt((x, y, z) => Math.max(wall(x, y, z), x - X - zig(z)), LO, HI, 108, NEW), "#ffffff", PF);
  const hinge = (y: number) => grp(root, [X, y, 0]);
  const hb = hinge(0.52), hf = hinge(0.02);
  const back = felt(hb, sculpt((x, y, z) => Math.max(wall(x, y, z), X + zig(z) - x, Y - y), LO, HI, 108, NEW), "#ffffff", PF, [-X, -0.52, 0]);
  const front = felt(hf, sculpt((x, y, z) => Math.max(wall(x, y, z), X + zig(z) - x, y - Y), LO, HI, 108, NEW), "#ffffff", PF, [-X, -0.02, 0]);
  const color = dye([base, back, front]);
  const face = makeFace(grp(root, [0.44, 0.27, 0.045], [0, 0, -PI / 2]), 0.2, 3);
  face.set(0, "sleep");
  return { root, color, open: (k: number) => { face.root.visible = k < 0.03; hb.rotation.z = 1.25 * k; hf.rotation.z = -0.42 * k; } };
}

/** はんぶんに きって、なかが みえる さなぎ */
export function makeHalf(parent: THREE.Object3D) {
  const f = (x: number, y: number, z: number) => { const d = pupaSdf(x, y, z); return Math.max(d - 0.03, -(d + 0.035), z - 0.05); };
  return felt(parent, sculpt(f, LO, HI, 120, (x, y, z) => (pupaSdf(x, y, z) < -0.022 ? C("#ffeeb0") : NEW(x, y, z))), "#ffffff", PF);
}

/** なかみの つぶ。あおむしの ならび（a）から ちょうちょの ならび（b）へ */
export type Grain = { a: V3; b: V3; ca: string; cb: string; r: number };
export function grains(): Grain[] {
  const out: { p: V3; c: string; r: number }[] = [];
  const put = (p: V3, c: string, r = 0.036) => out.push({ p, c, r });
  spread(46, 2).forEach(([x, y, z]) => put([0.06 + x * 0.17, 0.27 + y * 0.12, -0.04 + z * 0.07], "#b9b4c4"));
  spread(44, 4).forEach(([x, y, z]) => put([-0.4 + x * 0.36, 0.17 + y * 0.07 * (1.3 + x * 0.6), -0.05 + z * 0.05], "#f1ead2"));
  // はね
  for (let i = 0; i < 15; i++) for (let j = 0; j < 6; j++) { const x = 0.3 - i * 0.048, y = 0.1 + j * 0.044 + 0.022 * (i % 2); if (y > 0.4 - (0.3 - x) * 0.28 || (j === 0 && i > 11)) continue; put([x, y, 0.1 + 0.012 * Math.sin(i + j)], (i > 12 || Math.hypot(x + 0.04, y - 0.23) < 0.04) ? "#5d5a66" : "#ffffff", 0.031); }
  // ながい あし・しょっかく
  for (const k of [0, 1, 2]) for (let i = 0; i < 12; i++) put([0.3 - i * 0.052, 0.075 + 0.02 * k - 0.0012 * i * i * (k === 0 ? 0.4 : 0), 0.14 + k * 0.012], "#6a6272", 0.018);
  for (let i = 0; i < 14; i++) put([0.4 - i * 0.045, 0.4 - i * 0.004, 0.12], "#5a5262", i === 13 ? 0.028 : 0.016);
  const n = out.length;
  // あおむしの ならび: まるい ふしが 9つ
  return out.map(({ p, c, r }, i) => { const j = (i * 7) % n, s = j % 9, a = (j / 9) * 2.4, q = 0.145 * Math.sqrt(((j / 9) % 17) / 17) * (s > 6 ? 0.72 - (s - 7) * 0.25 : 1); return { b: p, cb: c, r, a: [0.34 - s * 0.128 + 0.03 * Math.sin(j), 0.245 - (s > 5 ? (s - 5) * 0.022 : 0) + Math.sin(a) * q, 0.05 + Math.cos(a) * q * 0.5], ca: j % 5 === 0 ? "#d9e57a" : j % 2 ? "#86c14e" : "#a5d568" }; });
}

// ---------- ちょうちょ ----------
const WHITE = C("#ffffff").multiplyScalar(1.5), GREY = C("#5d5a66"), VEIN = C("#f3eedd").multiplyScalar(1.12);
const FORE = outline([[0.02, -0.02], [0.17, 0.4], [0.27, 0.86], [0.2, 1.2], [0.0, 1.3], [-0.28, 1.14], [-0.52, 0.82], [-0.52, 0.42], [-0.2, 0.06]]);
const HIND = outline([[0.02, 0.02], [-0.16, 0.42], [-0.46, 0.72], [-0.84, 0.74], [-1.08, 0.46], [-1.08, 0.1], [-0.84, -0.16], [-0.46, -0.2], [-0.1, -0.08]]);
const veins = (x: number, y: number, a0: number, n: number) => { const a = Math.atan2(y, x), r = Math.hypot(x, y); if (r < 0.2) return false; for (let i = 0; i < n; i++) if (Math.abs(Math.sin(a - a0 - i * 0.24)) * r < 0.0105 && Math.cos(a - a0 - i * 0.24) > 0) return true; return false; };
const wingGeo = (hind: boolean) => geoOnce(`wing${hind}`, () => sheet(hind ? HIND : FORE, hind ? [-1.2, -0.32] : [-0.66, -0.12], hind ? [0.12, 0.86] : [0.4, 1.42], 0.024, 96, (x, y) => {
  if (hind) return Math.hypot(x + 0.42, y - 0.57) < 0.062 ? GREY : veins(x, y, 1.9, 6) ? VEIN : C("#fffbe6").multiplyScalar(1.38);
  if (y - x * 0.35 > 1.08) return GREY;
  if (Math.hypot(x + 0.13, y - 0.82) < 0.075 || Math.hypot(x + 0.33, y - 0.52) < 0.062) return GREY;
  return veins(x, y, 1.3, 6) ? VEIN : WHITE;
}));

export type ChochoPose = { mood?: Mood; amp?: number; open?: number; unfold?: number; up?: boolean; yaw?: number; nod?: number; sip?: number; legs?: number; curl?: number; free?: number };
export function makeChocho(parent: THREE.Object3D, seed = 5) {
  const root = grp(parent), body = grp(root);
  felt(body, geoOnce("cthorax", () => ball(0.25, 0.18, 0.18, 28)), "#b9b4c4", { fuzz: 0.045, dens: 0.55, mottle: 0.12 });
  const tail = grp(body, [-0.16, 0, 0]);
  felt(tail, geoOnce("cabd", () => sculpt((x, y, z) => join(0.05, rod([0, 0, 0], [-0.62, -0.02, 0], 0.13, 0.065))(x, y, z) + 0.006 * Math.cos(x * 46), [-0.75, -0.17, -0.17], [0.17, 0.17, 0.17], 64)), "#f1ead2", { fuzz: 0.018, dens: 0.8 });
  const head = grp(body, [0.36, 0.05, 0]);
  felt(head, geoOnce("chead", () => ball(0.225, 0.215, 0.215, 34)), "#fff6df", { fuzz: 0.014, dens: 0.9, mottle: 0.06 });
  const face = makeFace(head, 0.225, seed);
  const feelers = S.map((s) => {
    const a = grp(head, [s * 0.07, 0.18, 0.05]);
    felt(a, geoOnce(`cfeel${s}`, () => tube([[0, 0, 0], [s * 0.07, 0.2, 0.03], [s * 0.2, 0.4, 0.06]], [0.014, 0.011, 0.012], 12, 7)), "#5a5262", { fuzz: 0.004 });
    felt(a, geoOnce("cknob", () => ball(0.034, 0.045, 0.034, 14)), "#5a5262", { fuzz: 0.006 }, [s * 0.21, 0.42, 0.062]);
    return a;
  });
  // ストローの くち: くるくる ／ ながく のびた とき
  const coil = felt(head, geoOnce("ccoil", () => tube(Array.from({ length: 26 }, (_, i) => { const a = i * 0.5, r = 0.065 * (1 - i / 34); return [Math.sin(a) * r, Math.cos(a) * r - 0.05, 0] as V3; }), 0.011, 60, 6)), "#5a5262", { fuzz: 0 }, [0.0, -0.19, 0.12]);
  const straw = felt(head, geoOnce("cstraw", () => tube([[0, 0, 0], [0.02, -0.2, 0.05], [0, -0.42, 0.04], [-0.02, -0.62, 0]], [0.018, 0.015, 0.013, 0.01], 18, 8)), "#5a5262", { fuzz: 0 }, [0, -0.15, 0.13]);
  // ながい あし 6ぽん
  const legs = [0, 1, 2].flatMap((i) => S.map((s) => {
    const l = grp(body, [0.14 - i * 0.13, -0.1, s * 0.09]);
    felt(l, geoOnce(`cleg${i}${s}`, () => tube([[0, 0, 0], [0.04 - i * 0.05, -0.13, s * 0.13], [0.07 - i * 0.09, -0.3, s * 0.1], [0.1 - i * 0.1, -0.34, s * 0.1]], [0.02, 0.016, 0.013, 0.011], 12, 7)), "#6a6272", { fuzz: 0.004 });
    return l;
  }));
  const wings = S.map((s) => {
    const w = grp(body, [0.06, 0.1, s * 0.035]);
    const parts = [false, true].map((h) => {
      const geo = wingGeo(h).clone();
      geo.setAttribute("rest", wingGeo(h).attributes.position.clone());
      return felt(w, geo, "#ffffff", { vc: true, fuzz: 0.012, dens: 1, mottle: 0.05, rest: true }, [h ? -0.05 : 0, 0, s * (h ? 0.0 : 0.05)]);
    });
    return { w, parts, s };
  });
  let now = 1;
  const unfold = (k: number) => {
    if (k === now) return;
    now = k;
    for (const { parts, s } of wings) for (const m of parts) {
      const R = m.geometry.attributes.rest, P = m.geometry.attributes.position;
      for (let i = 0; i < P.count; i++) { const [x, y, z] = unfoldPoint(R.getX(i), R.getY(i), k); P.setXYZ(i, x, y, R.getZ(i) + z * s); }
      P.needsUpdate = true;
      if (k >= 1) (m.geometry.attributes.normal as THREE.BufferAttribute).needsUpdate = true;
      m.geometry.computeVertexNormals();
    }
  };
  const pose = (t: number, o: ChochoPose = {}) => {
    const a = o.open ?? 0.12, k = o.unfold ?? 1;
    const fr = o.free ?? 1;
    unfold(k);
    // a: せなかで とじた ところから ひらく かくど
    wings.forEach(({ w, parts, s }) => { w.rotation.x = s * a; w.scale.setScalar(mix(0.42, 1, fr)); parts[0].rotation.z = -0.1 * clamp01(a); });
    head.rotation.order = o.up ? "ZYX" : "XYZ";
    head.rotation.set(o.nod ?? 0, o.yaw ?? 0.3, (o.up ? -PI / 2 : 0) + 0.03 * Math.sin(t * 2));
    feelers.forEach((f, i) => { f.rotation.z = S[i] * (0.02 + 0.07 * Math.sin(t * 3.1 + i)); f.scale.setScalar(mix(0.25, 1, fr)); });
    const sip = o.sip ?? 0;
    coil.visible = sip < 0.05; straw.visible = !coil.visible; straw.scale.set(1, Math.max(0.05, sip), 1);
    const lk = o.legs ?? 1;
    legs.forEach((l, i) => { l.scale.setScalar(Math.max(0.05, lk)); l.rotation.z = 0.05 * Math.sin(t * 5 + i * 1.3); });
    tail.rotation.z = (o.curl ?? 0) + 0.03 * Math.sin(t * 2.3);
    face.set(t, o.mood ?? "open", o.amp ?? 0);
  };
  pose(0);
  return { root, body, head, pose };
}
export { bend };
