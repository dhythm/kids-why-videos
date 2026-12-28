// 12の ばめん。t は ばめんの はじめからの びょう。じかんは ぜんぶ せりふに あわせる
import * as THREE from "three";
import type { P3 } from "../lib/strings";
import { ball, clamp01, ease, felt, geoOnce, grp, mix, mix3, pop, rng, tint, tube, type V3 } from "./kit";
import { Girl, makeKin, makeMame } from "./puppets";
import { makeArrow, makeBeans, makeBowl, makeColony, makeDust, makeFridge, makeHashi, makeHasami, makeHill, makeMuro, makeNeba, makePack, makeRings, makeRoom, makeSeiro, makeSparkles, makeSteam, makeWater } from "./sets";
import type { Cam } from "./stage";
import type { Timing } from "./timing";

export type Shot = { scene: THREE.Scene; update: (t: number) => Cam };
const PI = Math.PI;
type Thread = { a: P3; b: P3; len: number; w: number };
/** ぴょこぴょこ ふる て */
const wave = (t: number, side: number): V3 => [side * (0.95 + 0.3 * Math.sin(t * 11)), 0.75, 0.45];
/** つくえの おくに たつ（こしから したは つくえの ふちで かくれる） */
const seat = (scene: THREE.Scene, x = 0) => { const g = new Girl(scene); g.root.position.set(x, -0.66, -1.6); g.root.scale.setScalar(1.3); return g; };

/** おはしで もちあげる なっとうの ひとくち ＋ いと。base は うつわの なかの ばしょ */
function makeLift(scene: THREE.Scene, base: V3, spread: number, seed: number) {
  const bite = grp(scene, base), r = rng(seed), hashi = makeHashi(scene), neba = makeNeba(scene, 24, 0.55);
  makeBeans(bite, 10, 0.33, 3, seed, 0.1, [0, -0.08, 0], 0.8);
  const ends = Array.from({ length: 24 }, () => ({ top: [r(-0.15, 0.15), r(-0.14, -0.04), r(-0.12, 0.14)] as V3, bot: [r(-1, 1) * spread, r(-0.04, 0.05), r(-0.8, 0.8) * spread * 0.7] as V3, l: r(1.0, 1.35), w: r(0.004, 0.012) }));
  return { bite, set: (t: number, up: number, dx = 0, drop = 0) => {
    bite.position.set(base[0] + dx + 0.02 * Math.sin(t * 5), base[1] + up, base[2]);
    bite.rotation.y = 0.2 * Math.sin(t * 2);
    // おはしは みぎうえから。drop だけ うえに よけて おく
    const tip = bite.position.clone().add(new THREE.Vector3(0.02, 0.08 + drop, 0.06)); hashi.set(tip, tip.clone().add(new THREE.Vector3(0.5, 1.1, 0.12)));
    neba(ends.map((e): Thread => ({ a: [bite.position.x + e.top[0], bite.position.y + e.top[1], bite.position.z + e.top[2]], b: [base[0] + e.bot[0], base[1] + e.bot[1], base[2] + e.bot[2]], len: Math.hypot(up, 0.3) * e.l, w: up > 0.03 ? e.w : 0 })));
  } };
}

const tableShot = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene);
  const g = seat(scene), m = makeMame(scene);
  makeBowl(scene, [-0.98, 0, -0.1], "#6fa8dc", 0.92); makeBeans(scene, 52, 0.52, 0, 2, 0.085, [-0.98, 0.42, -0.1], 0.8);
  makeBowl(scene, [0.98, 0, -0.1], "#e07a5a", 0.92); makeBeans(scene, 48, 0.52, 3, 5, 0.09, [0.98, 0.42, -0.1], 0.8);
  const lift = makeLift(scene, [0.98, 0.58, -0.1], 0.3, 4), sp = makeSparkles(scene, 18, 3, [1.6, 1.1, 0.4], [-0.98, 0.9, 0]);
  m.root.scale.setScalar(0.36);
  const a2 = T.at("a02"), a3 = T.at("a03"), jump = a3 + 1.7;
  return { scene, update: (t) => {
    const neba = ease(t, a2 + 1.9, a2 + 2.8) * (1 - ease(t, a3 - 0.3, a3 + 0.4));
    const talk = t > a2 - 0.2 && t < T.end("a02"), left = ease(t, a2 - 0.2, a2 + 0.2) * (1 - ease(t, a2 + 1.5, a2 + 1.9)), right = ease(t, a2 + 1.5, a2 + 1.9) * (1 - ease(t, a2 + 3.7, a2 + 4.1)), look = ease(t, a3 + 1.2, a3 + 1.7);
    g.pose(t, { amp: T.amp("girl", t), mood: t > jump && t < jump + 1 ? "wow" : t > T.end("a02") ? "happy" : "open", yaw: -0.5 * left + 0.5 * right - 0.45 * look, pitch: 0.12 * (left + right + look), roll: talk ? 0.05 * Math.sin(t * 4) : 0.06, l: mix3([-0.8, -0.5, 0.8], [-0.95, 0.05, 0.75], left), r: mix3([0.8, -0.45, 0.8], [0.6, 0.35, 0.9], neba) });
    lift.set(t, 0.52 * neba);
    // まめちゃんが ぴょこん
    const k = clamp01((t - jump) / 0.6);
    m.root.visible = t > jump;
    m.root.position.set(mix(-0.98, -0.3, k), mix(0.45, 0, k) + 1.7 * k * (1 - k), mix(-0.1, 0.55, k)); m.root.rotation.y = 0.12;
    m.pose(t, { stage: 0, mood: "happy", hop: t > jump + 0.6 ? 0.6 : 0, l: [-0.8, 0.7, 0.4], r: [0.8, 0.7, 0.4] });
    m.root.position.y += (m.root.userData.hop as number) * 0.5;
    sp(t, ease(t, jump, jump + 0.3));
    const c = ease(t, a3 + 0.6, a3 + 2.0);
    return { pos: mix3([mix(-0.15, 0.15, t / T.dur), 1.5, 4.25], [-0.25, 1.25, 3.6], c), look: mix3([0, 0.66, -0.6], [-0.22, 0.62, -0.5], c), fov: 32, focus: mix3([0, 0.5, -0.4], [-0.3, 0.3, 0.2], c), blur: 0.8 };
  } };
};

const title = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene, { wall: "#ffdcae" });
  const g = seat(scene), m = makeMame(scene), n = makeMame(scene), q = T.at("b01") + 1.4;
  m.root.scale.setScalar(0.62); n.root.scale.setScalar(0.62);
  const ar = makeArrow(scene, [0, 0.3, 0.3], "#e8564a");
  return { scene, update: (t) => {
    const k = ease(t, q - 0.1, q + 0.3);
    g.pose(t, { amp: T.amp("girl", t), yaw: mix(-0.4, 0.4, k), pitch: 0.12, roll: 0.12 * Math.sin(t * 1.6), l: [-0.55, 0.25, 0.8], r: [0.55, 0.25, 0.8] });
    m.root.position.set(-1.02, 0, 0.2); m.root.rotation.y = 0.2; m.pose(t, { stage: 0.6, roll: 0.12 * Math.sin(t * 2), mood: "open" });
    // なっとうの かげ：まだ ひみつ
    const w = pop(t, q, 0.5);
    n.root.position.set(1.02, 0, 0.2); n.root.scale.setScalar(Math.max(0.001, 0.62 * w)); n.root.rotation.y = -0.2; n.pose(t, { stage: 3, goo: 1, mood: "happy", roll: -0.12 * Math.sin(t * 2) });
    const a = pop(t, q - 0.35, 0.4); ar.scale.setScalar(Math.max(0.001, a)); ar.position.x = 0.05 * Math.sin(t * 5);
    return { pos: [0, 1.45, mix(4.7, 4.4, ease(t, 0, T.dur))], look: [0, 1.0, -0.6], fov: 32, focus: [0, 0.4, 0], blur: 0.7 };
  } };
};

const soak = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene, { wall: "#cfe8d6" });
  const w = makeWater(scene, [0, 0, 0]), m = makeMame(scene), c1 = T.at("c01"), c2 = T.at("c02"), dive = c1 + 3.95, hit = dive + 0.55, r = rng(3);
  // なかまの まめ
  const mates = [[-0.78, 0.3, -0.1], [0.8, 0.3, -0.05], [-0.42, 0.2, -0.55], [0.45, 0.2, -0.5], [0, 0.18, -0.75], [-0.62, 0.17, 0.42], [0.66, 0.17, 0.4]].map(([x, y, z], i) => ({ f: felt(scene, geoOnce("mate", () => ball(0.2, 0.165, 0.16, 24)), "#efcf80", { fuzz: 0.008, own: `mate${i}` }, [x, y, z], [r(-0.5, 0.5), r(-1, 1), r(-0.5, 0.5)]), y, o: r(0, 6), d: r(0, 0.4) }));
  return { scene, update: (t) => {
    const inn = clamp01((t - dive) / 0.55);
    // ごっくん、ごっくん、ぷくーっ
    const g = 0.22 * ease(t, c2 + 0.1, c2 + 0.7) + 0.22 * ease(t, c2 + 1.0, c2 + 1.6) + 0.56 * pop(t, c2 + 2.0, 0.7), gulp = t > c2 && t < c2 + 1.9;
    w.update(t, hit - 0.1, ease(t, hit, hit + 0.3));
    m.root.position.set(mix(-2.05, 0, inn), mix(0, 0.12, inn) + 7.4 * inn * (1 - inn) + (t < dive - 0.6 ? 0 : t < dive ? -0.03 : 0), mix(0.55, 0.3, inn));
    m.root.scale.setScalar(mix(0.44, 0.92, g)); m.root.rotation.y = mix(0.5, 0, inn);
    m.root.rotation.z = -2 * PI * inn * (inn < 1 ? 1 : 0);
    const dryTap = t > c1 + 1.5 && t < c1 + 3 ? Math.sin(t * 24) * 0.06 : 0;
    m.pose(t, { stage: g, amp: T.amp("mame", t), roll: dryTap, mood: gulp ? "happy" : t > c2 + 2 && t < c2 + 3 ? "wow" : t > dive - 0.4 && inn < 1 ? "wow" : "open", l: gulp ? [-0.25, 0.4, 0.9] : t > c2 + 2 ? [-1, 0.6, 0.2] : undefined, r: gulp ? [0.25, 0.4, 0.9] : t > c2 + 2 ? [1, 0.6, 0.2] : undefined, soft: t > c2 + 2 ? Math.exp(-(t - c2 - 2) * 1.2) * 2 : 0 });
    mates.forEach(({ f, y, o, d }) => { const q = ease(t, c2 + 0.4 + d, c2 + 3 + d); f.scale.set(mix(0.85, 1.35, q), mix(0.95, 1.2, q), mix(0.95, 1.2, q)); f.position.y = y + 0.02 * Math.sin(t * 2 + o); tint(f, new THREE.Color("#efcf80").lerp(new THREE.Color("#f6e2a4"), q)); });
    const k = ease(t, dive - 0.2, dive + 1.0);
    return { pos: mix3([-0.95, 1.15, 4.6], [0, 1.25, 4.5], k), look: mix3([-0.75, 0.72, 0], [0, 0.82, 0], k), fov: 32, focus: mix3([-1.6, 0.4, 0.5], [0, 0.5, 0.5], k), blur: 0.8 };
  } };
};

const steam = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene, { wall: "#ffd0b8" });
  makeSeiro(scene);
  makeBeans(scene, 34, 1.04, 1.6, 6, 0.15, [0, 1.06, 0], 0.35);
  const m = makeMame(scene), st = makeSteam(scene, 15, [2.5, 1.9, 1.2], [0, 1.05, -0.35], 4, 0.34), st2 = makeSteam(scene, 8, [2.9, 1.0, 0.4], [0, 0.55, 1.15], 8, 0.16), d2 = T.at("d02");
  m.root.scale.setScalar(0.86);
  return { scene, update: (t) => {
    const k = ease(t, 0.6, d2 + 1.5), melt = ease(t, d2 + 1.2, d2 + 2.4);
    st(t + 3, mix(0.45, 1, ease(t, 0, 2))); st2(t + 2, 0.9);
    m.root.position.set(0, 1.05, 0.4);
    m.pose(t, { stage: 1 + k, amp: T.amp("mame", t), mood: t > T.end("d02") ? "happy" : t < d2 ? "open" : "happy", soft: 0.4 + 1.4 * melt, roll: 0.09 * Math.sin(t * 2.4) * melt, l: mix3([-0.8, -0.5, 0.4], [-0.35, 0.25, 0.9], melt), r: mix3([0.8, -0.5, 0.4], [0.35, 0.25, 0.9], melt) });
    m.root.scale.set(0.86 * (1 + 0.07 * melt), 0.86 * (1 - 0.08 * melt), 0.86);
    const c = ease(t, 0.3, d2 + 0.6);
    return { pos: mix3([0.5, 1.9, 6.4], [0, 1.95, 4.6], c), look: mix3([0, 1.15, 0], [0, 1.55, 0], c), fov: 32, focus: [0, 1.4, 0.5], blur: 0.8 };
  } };
};

const kin = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene, { wall: "#cfe6f5" });
  felt(scene, geoOnce("zaru", () => tube(Array.from({ length: 41 }, (_, i) => [Math.cos((i / 40) * 2 * PI) * 1.75, 0.1, Math.sin((i / 40) * 2 * PI) * 0.95] as V3), 0.09, 90, 12)), "#c9925a", { fuzz: 0.008, mottle: 0.3 });
  makeBeans(scene, 60, 1.62, 2, 9, 0.17, [0, 0.1, 0], 0.3).root.scale.z = 0.56;
  const m = makeMame(scene), ks = Array.from({ length: 8 }, (_, i) => makeKin(scene, i)), fall = makeDust(scene, 70, 6, [4.2, 3, 1.4], [0, 0.3, 0.2], "#c8f7dd", 0.022), sp = makeSparkles(scene, 20, 5, [3.8, 1.8, 0.5], [0, 1.5, 0]);
  const st = makeSteam(scene, 5, [2.6, 0.9, 0.4], [0, 0.5, -0.8], 3, 0.17);
  const to: V3[] = [[0.92, 0.42, 0.72], [-1.2, 0.5, 0.35], [-0.72, 0.36, 0.86], [1.45, 0.5, 0.2], [-1.62, 0.42, -0.1], [0.5, 0.4, -0.5], [-0.5, 0.4, -0.55], [1.15, 0.45, -0.45]];
  const e1 = T.at("e01"), e2 = T.at("e02");
  m.root.scale.setScalar(0.92);
  return { scene, update: (t) => {
    fall(t, ease(t, 0.2, 0.9) * (1 - ease(t, e2 - 0.6, e2 + 0.3))); sp(t, ease(t, e1 + 1.6, e1 + 2)); st(t + 2, 0.8);
    m.root.position.set(-0.08, 0.22, 0.15);
    const up = 1 - ease(t, e2 - 1, e2 - 0.4);
    m.pose(t, { stage: 2, mood: t > e1 + 1.6 && t < e1 + 2.6 ? "wow" : t > e2 ? "happy" : "open", yaw: 0.35 * (1 - up), roll: 0.1 * Math.sin(t * 2), l: t > e2 ? wave(t, -1) : [-0.8, -0.3, 0.4], r: [0.8, 0.1, 0.5] });
    ks.forEach((k, i) => {
      // ふわふわ おりてくる。おおきさは ちいさな つぶから
      const s = e1 + 0.9 + i * 0.33 + (i === 0 ? 0.5 : 0), u = ease(t, s, s + (i === 0 ? e2 - 0.35 - s : 2.7)), sw = (1 - u) * Math.sin(t * 2.6 + i * 2);
      k.root.visible = u > 0;
      k.root.position.set(to[i][0] + 0.32 * sw, mix(3.1, to[i][1] + 0.1, u), to[i][2]);
      k.root.scale.setScalar(mix(0.2, i === 0 ? 0.98 : 0.68, ease(u, 0, 0.75)));
      k.pose(t, { amp: i === 0 ? T.amp("kin", t) : 0, roll: 0.3 * sw, mood: i === 0 ? "open" : i % 2 ? "happy" : "open", hop: u >= 1 ? (t > e2 ? 0.9 : 0.35) : 0, yaw: i === 0 ? -0.15 : 0 });
    });
    return { pos: [mix(-0.2, 0.2, t / T.dur), 1.55, mix(4.9, 4.3, ease(t, 0, e2))], look: [0, 0.98, 0], fov: 32, focus: [0, 0.6, 0.5], blur: 0.7 };
  } };
};

const room = (T: Timing): Shot => {
  const scene = new THREE.Scene(), h = makeMuro(scene), p = makePack(scene, [0, 0, 0.1], 1.1), m = makeMame(p.root);
  makeBeans(p.root, 40, 0.75, 2.1, 4, 0.12, [0, 0.12, 0], 0.7).root.scale.z = 0.68;
  const ks = [[-0.5, 0.47, 0.25], [0.52, 0.47, 0.22], [0.28, 0.5, -0.28], [-0.36, 0.5, -0.26]].map(([x, y, z], i) => { const k = makeKin(p.root, i); k.root.position.set(x, y, z); k.root.scale.setScalar(0.4); return k; });
  m.root.position.set(0, 0.26, 0.05); m.root.scale.setScalar(0.62);
  const warm = makeDust(scene, 34, 8, [5, 3, 1.4], [0, 0.2, 0], "#ffe9a8", 0.02), f2 = T.at("f02");
  return { scene, update: (t) => {
    h.update(ease(t, T.at("f01") + 0.8, f2 - 0.2)); warm(-t, 1);
    p.open(1);
    m.pose(t, { stage: 2.1, mood: t > f2 ? "open" : "sleep", roll: 0.08 * Math.sin(t * 1.6) });
    ks.forEach((k, i) => k.pose(t, { mood: i % 2 ? "happy" : "open", hop: 0.4, amp: 0.4 + 0.4 * Math.sin(t * 9 + i) }));
    const c = ease(t, f2 - 0.2, T.dur);
    return { pos: mix3([0.1, 1.95, 5.9], [-0.4, 1.12, 1.75], c), look: mix3([0, 1.35, -0.6], [-0.45, 0.5, 0.3], c), fov: 32, focus: mix3([0, 0.9, 0.2], [-0.5, 0.55, 0.35], c), blur: mix(0.8, 0.6, c) };
  } };
};

const eat = (T: Timing): Shot => {
  const scene = new THREE.Scene(), hill = makeHill(scene, 2), k = makeKin(scene, 0), g3 = T.at("g03"), g2 = T.at("g02");
  const times = [g3 + 0.95, g3 + 3.0, g3 + 3.9, g3 + 4.5, g3 + 5.1], col = makeColony(scene, times, hill.y, [0, 0, 0.2]);
  // たべる だいずの かけら
  const r = rng(6), bits = Array.from({ length: 14 }, (_, i) => ({ m: felt(scene, geoOnce(`bit${i % 3}`, () => ball(0.09 + 0.02 * (i % 3), 0.075, 0.08, 14)), ["#f7dc94", "#efc36a", "#ffe9b0"][i % 3], { fuzz: 0.012 }), a: r(0, 6.28), o: r(0, 1), s: r(0.6, 1.1) }));
  const lump = felt(scene, geoOnce("lump", () => ball(0.42, 0.36, 0.3, 32)), "#f2cd7c", { fuzz: 0.02 });
  const sp = makeSparkles(scene, 26, 4, [7, 2.2, 1], [0, 1.6, 0]);
  return { scene, update: (t) => {
    const solo = t < times[0] - 0.75, bite = Math.max(0, Math.sin(t * 9)), full = ease(t, g2 + 0.4, g3), eaten = ease(t, 0.8, g3 - 0.3);
    k.root.visible = solo; col(solo ? null : t);
    k.root.scale.setScalar(mix(1.5, 1, ease(t, g3 - 0.5, g3 + 0.2)));
    k.root.position.set(-0.16 * (1 - full), 0.24 * k.root.scale.x + 0.03 + 0.04 * bite, 0.2);
    k.pose(t, { amp: t < T.end("g01") ? Math.max(T.amp("kin", t), t < T.at("g01") + 1.8 ? bite * 0.8 : 0) : bite * 0.7, mood: t > T.at("g01") + 2 && t < T.end("g01") ? "happy" : t > times[0] - 1.1 ? "open" : t > g2 ? "happy" : "open", long: 0.28 * full, yaw: 0.35 * (1 - ease(t, T.at("g01") + 1.8, T.at("g01") + 2.2)) * (t < g2 ? 1 : 0), roll: 0.05 * Math.sin(t * 9) });
    lump.position.set(0.82, 0.16, 0.42); lump.scale.setScalar(Math.max(0.001, 1 - eaten)); lump.visible = eaten < 0.98;
    bits.forEach(({ m, a, o, s }) => { const u = (o + t * 0.9) % 1, on = t < g3 - 0.2; m.visible = on; m.position.set(0.86 + Math.cos(a) * u * 0.45, 0.35 + 1.5 * u - 1.9 * u * u, 0.62 + Math.sin(a) * u * 0.3); m.scale.setScalar(Math.max(0.001, s * (1 - u) * 0.8)); });
    sp(t, ease(t, times[4], times[4] + 0.4));
    const c = ease(t, times[1] - 0.8, times[4] + 0.5), d = ease(t, g3 - 0.8, g3 + 0.4);
    return { pos: mix3(mix3([0.25, 0.95, 3.7], [0, 1.1, 4.4], d), [0, 3.4, 8.6], c), look: mix3(mix3([0.12, 0.62, 0], [0, 0.6, 0], d), [0, 0.75, -0.1], c), fov: 32, focus: mix3([0, 0.35, 0.4], [0, 0.2, 0.8], c), blur: 0.8 };
  } };
};

const change = (T: Timing): Shot => {
  const scene = new THREE.Scene(), hill = makeHill(scene, 2.25), N = 11, h1 = T.at("h01"), h2 = T.at("h02"), cut = h1 + 2.35, um = h1 + 5.2;
  // おおきな つぶ：うまみの もとが つながった くさり
  const cs = ["#ef8f6a", "#f2b84e", "#e9789a", "#8fb8e8"], gold = new THREE.Color("#ffc52e"), balls = Array.from({ length: N }, (_, i) => {
    const g = grp(scene), m = felt(g, geoOnce("amino", () => ball(0.27, 0.27, 0.27, 28)), cs[i % 4], { fuzz: 0.02, own: `am${i}` });
    const face = grp(g); for (const s of [-1, 1]) felt(face, geoOnce("aeye", () => ball(0.032, 0.042, 0.02, 12)), "#3a2420", { fuzz: 0 }, [s * 0.09, 0.03, 0.262]);
    felt(face, geoOnce("asm", () => tube([[-0.05, 0.015, 0], [0, -0.02, 0.008], [0.05, 0.015, 0]], 0.011, 8, 6)), "#8a2f2a", { fuzz: 0 }, [0, -0.05, 0.27]);
    return { g, m, face, c: new THREE.Color(cs[i % 4]) };
  });
  const links = Array.from({ length: N - 1 }, () => felt(scene, geoOnce("link", () => tube([[-0.16, 0, 0], [0.16, 0, 0]], 0.075, 4, 12)), "#fff3d6", { fuzz: 0.012 }));
  const ks = [0, 1, 2].map((i) => makeKin(scene, i)), hs = [0, 1, 2].map(() => makeHasami(scene)), sp = makeSparkles(scene, 40, 9, [6.4, 2.6, 1], [0, 1.3, 0.3]), neba = makeNeba(scene, 26, 0.7), r = rng(21);
  const wire = (i: number): V3 => { const x = (i - (N - 1) / 2) * 0.56; return [x, 0.92 + 0.2 * Math.sin(i * 0.95), 0.1 + 0.12 * Math.cos(i * 1.3)]; };
  // きる じゅんばん（3びきが てわけ）
  const order = [1, 4, 8, 0, 5, 9, 2, 6, 7, 3], when = (l: number) => cut + 0.12 + order.indexOf(l) * 0.2;
  const spots = Array.from({ length: 26 }, () => ({ i: Math.floor(r(0, 3)), a: [r(-0.4, 0.4), r(-0.12, 0.15), r(0, 0.15)] as V3, x: r(-1.1, 1.1), z: r(-0.45, 0.5), l: r(1.01, 1.12), w: r(0.014, 0.03) }));
  const home: V3[] = [[-1.72, 0.42, 1.0], [0, 0.42, 1.2], [1.72, 0.42, 1.0]];
  return { scene, update: (t) => {
    const g = ease(t, um - 0.1, um + 0.5);
    balls.forEach(({ g: b, m, face, c }, i) => {
      const w = wire(i), free = Math.min(i ? when(i - 1) : 99, i < N - 1 ? when(i) : 99), f = ease(t, free, free + 0.7), a = i * 2.4;
      b.position.set(w[0] + 0.12 * Math.cos(a) * f, w[1] + (0.38 + 0.26 * Math.sin(a)) * f + 0.05 * Math.sin(t * 2.4 + i) - 0.25 * ease(t, h2 - 0.4, h2 + 0.5), w[2] + 0.1 * f);
      b.scale.setScalar(mix(1, 0.78, f) * (1 + 0.12 * g * Math.sin(t * 5 + i))); b.rotation.z = 0.2 * f * Math.sin(t * 2 + i);
      tint(m, c.clone().lerp(gold, g)); face.visible = g > 0.4;
    });
    links.forEach((l, i) => { const p = balls[i].g.position, q = balls[i + 1].g.position; l.visible = t < when(i); l.position.copy(p).add(q).multiplyScalar(0.5); l.rotation.set(0, 0, Math.atan2(q.y - p.y, q.x - p.x)); });
    const work = t > cut - 0.6 && t < when(3) + 0.3;
    ks.forEach((k, i) => {
      const mine = order.filter((_, j) => j % 3 === i), j = mine.findIndex((l) => t < when(l) + 0.12), now = j < 0 ? mine.length - 1 : j, l = mine[now], prev = mine[Math.max(0, now - 1)];
      // きりおわったら、つぎの つなぎめへ すっと うごく
      const mid = (n: number) => { const p = balls[n].g.position, q = balls[n + 1].g.position; return [(p.x + q.x) / 2, (p.y + q.y) / 2]; }, step = now ? ease(t, when(prev) + 0.12, when(prev) + 0.44) : 1, [ax, ay] = mid(prev), [bx, by] = mid(l);
      const go = ease(t, cut - 0.8, cut - 0.1) * (1 - ease(t, um - 0.3, um + 0.3)), x = mix(ax, bx, step), y = hill.y(home[i][0], home[i][2]);
      const nx = mix(home[i][0], x, go);
      k.root.position.set(nx, mix(home[i][1] + y, 0.36, go) , mix(home[i][2], 0.95, go)); k.root.scale.setScalar(1.12);
      k.pose(t, { mood: t > um ? "happy" : "open", hop: t > um ? 0.8 : 0.3, amp: t > um ? 0.5 : work ? 0.4 * Math.abs(Math.sin(t * 10)) : 0, yaw: t < cut ? (i - 1) * -0.25 : 0 });
      const u = t - when(l), sn = t < cut - 0.5 ? 0.6 + 0.4 * Math.sin(t * 6 + i) : clamp01(-u / 0.14);
      hs[i].root.visible = t > h1 + 1.6 && t < um; hs[i].root.position.set(nx + 0.05, mix(0.95 + y, mix(ay, by, step) - 0.32, go), mix(home[i][2] + 0.1, 0.42, go)); hs[i].root.rotation.z = PI / 2; hs[i].root.scale.setScalar(1.05); hs[i].snip(sn);
    });
    sp(t, 0.9 * g);
    // ネバネバ：なっとうきんと まめの あいだに いとが はる
    const n = ease(t, h2 - 0.1, h2 + 1.6);
    neba(spots.map((s, i): Thread => { const q = clamp01(n * 1.6 - (i / 26) * 0.6), k = ks[s.i].root.position, a: P3 = [k.x + s.a[0], k.y + s.a[1] + 0.05, k.z + s.a[2]], bx = k.x + s.x, bz = k.z + s.z, o = ks[(s.i + 1) % 3].root.position, u = balls[(s.i * 4 + (i % 4)) % N].g.position, b: P3 = i % 3 === 0 ? [u.x, u.y - 0.15, u.z] : i % 3 === 1 && s.i < 2 ? [o.x + s.x * 0.25, o.y + s.a[1], o.z + s.a[2]] : [bx, hill.y(bx, bz) + 0.05, bz]; const e: P3 = [mix(a[0], b[0], q), mix(a[1], b[1], q), mix(a[2], b[2], q)]; return { a, b: e, len: Math.hypot(a[0] - e[0], a[1] - e[1], a[2] - e[2]) * s.l, w: s.w * clamp01(q * 3) }; }));
    const c = ease(t, h2 - 0.6, h2 + 0.8);
    return { pos: mix3([mix(-0.25, 0.2, t / T.dur), 1.75, 6.7], [0, 1.5, 5.6], c), look: mix3([0, 1.12, 0], [0, 0.95, 0.3], c), fov: 34, focus: [0, 0.7, 0.8], blur: 0.7 };
  } };
};

const rest = (T: Timing): Shot => {
  const scene = new THREE.Scene(), f = makeFridge(scene), p = makePack(scene, [0, 0, -0.25], 1.3), m = makeMame(p.root);
  makeBeans(p.root, 40, 0.75, 2.8, 4, 0.12, [0, 0.12, 0], 0.7).root.scale.z = 0.68;
  p.open(1);
  m.root.position.set(0, 0.26, 0.08); m.root.scale.setScalar(0.66);
  const ks = [[-0.52, 0.5, 0.25], [0.54, 0.5, 0.22]].map(([x, y, z], i) => { const k = makeKin(p.root, i); k.root.position.set(x, y, z); k.root.scale.setScalar(0.46); return k; });
  const cold = makeDust(scene, 60, 8, [4, 2.3, 1.4], [0, 0, 0], "#ffffff", 0.018), i2 = T.at("i02");
  return { scene, update: (t) => {
    cold(t * 0.6, 1);
    const z = ease(t, i2 - 0.3, i2 + 0.2), br = Math.sin(t * 2.2);
    m.pose(t, { stage: 2.85, goo: 0.8, amp: T.amp("mame", t), mood: t > i2 - 0.2 ? "sleep" : "open", roll: 0.13 * z + 0.03 * br, soft: 0.2 });
    ks.forEach((k, i) => k.pose(t * 0.5, { mood: t > i2 - 0.8 + i * 0.3 ? "sleep" : "open", roll: (i ? -0.12 : 0.12) * z }));
    f.door(1 - ease(t, T.end("i02") + 0.4, T.dur - 0.1));
    return { pos: [0, 1.35, mix(6.1, 5.4, ease(t, 0, i2 + 0.6))], look: [0, 0.98, -0.2], fov: 32, focus: [0, 0.8, 0], blur: 0.6 };
  } };
};

const open = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene, { wall: "#ffe2b0" });
  const g = seat(scene), p = makePack(scene, [0, 0, 0.32], 0.86), m = makeMame(scene);
  makeBeans(p.root, 46, 0.78, 3, 4, 0.115, [0, 0.27, 0], 0.75).root.scale.z = 0.68;
  const lift = makeLift(scene, [0.05, 0.42, 0.37], 0.42, 7), j1 = T.at("j01"), j2 = T.at("j02"), j3 = T.at("j03"), pa = j1 + 1.2, sp = makeSparkles(scene, 40, 5, [4, 1.8, 0.5], [0, 1, -0.4]), rings = makeRings(scene, 3, "#fff0a0", 1.3);
  rings.root.position.set(0, 0.6, -0.5);
  m.root.scale.setScalar(0.62); g.root.position.z = -1.95; g.root.position.y = -0.56;
  return { scene, update: (t) => {
    p.open(1.52 * ease(t, pa, pa + 0.4)); rings.set(t, pa, 0.14, 0.7);
    const up = ease(t, j2 + 0.35, j2 + 1.5), jump = clamp01((t - (j3 - 0.45)) / 0.5), hold = ease(t, j1 + 0.2, pa) * (1 - ease(t, pa + 0.2, pa + 0.6));
    const sway = up * 0.1 * Math.sin(t * 2.2);
    g.pose(t, { amp: T.amp("girl", t), mood: t > pa && t < pa + 0.9 ? "wow" : t > T.end("j02") ? "happy" : "open", pitch: 0.16 * (1 - up), yaw: -0.3 * ease(t, j3 - 0.4, j3), l: mix3([-0.45, -0.35, 1], [-0.95, 0.3, 0.6], ease(t, pa, pa + 0.3)), r: mix3(mix3([0.45, -0.35, 1], [0.95, 0.3, 0.6], ease(t, pa, pa + 0.3) * (1 - up)), [0.5, 0.75, 0.75], up), roll: 0.03 * Math.sin(t * 4) - 0.05 * hold });
    // もちあげた なっとうは かおの よこ（みぎ）で のばす
    lift.bite.visible = t > pa + 0.05;
    lift.set(t, 0.8 * up, 0.62 * up + sway, 2.4 * (1 - ease(t, pa + 0.3, j2 + 0.25)));
    m.root.visible = t > j3 - 0.45;
    m.root.position.set(mix(-0.2, -1.15, jump), mix(0.35, 0, jump) + 1.9 * jump * (1 - jump), mix(0.35, 0.6, jump)); m.root.rotation.y = 0.2 + 2 * PI * (1 - jump) * (jump > 0 ? 1 : 0);
    m.pose(t, { stage: 3, goo: 1, amp: T.amp("mame", t), mood: t > T.end("j03") ? "happy" : "open", hop: jump >= 1 ? 0.8 : 0, l: [-0.85, 0.8, 0.3], r: [0.85, 0.8, 0.3] });
    m.root.position.y += (m.root.userData.hop as number) * 0.6;
    sp(t, ease(t, j3 - 0.2, j3 + 0.2));
    const c = ease(t, pa, j2 + 1.2);
    return { pos: mix3([0, 1.75, 4.2], [0, 1.6, 4.4], c), look: mix3([0, 0.72, -0.4], [0, 0.82, -0.4], c), fov: 32, focus: [0, 0.6, -0.3], blur: 0.7 };
  } };
};

const recap = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene, { wall: "#d8ecd2", w: 9, span: 6 });
  const X = [-2.7, -0.9, 0.9, 2.7], ms = X.map(() => makeMame(scene)), k1 = T.at("k01"), k2 = T.at("k02"), at = [k1 - 0.3, k1 + 2.3, k2, k2 + 3.1], cs = ["#8fc7ee", "#ffb38a", "#9ee0c0", "#ffd479"];
  X.forEach((x, i) => felt(scene, geoOnce("dai", () => ball(0.72, 0.1, 0.5, 40)), cs[i], { fuzz: 0.014 }, [x, 0.04, 0.2]));
  const ar = [0, 1, 2].map((i) => makeArrow(scene, [X[i] + 0.9, 0.5, 0.35], "#e8564a"));
  const drip = makeDust(scene, 26, 3, [1.5, 1.4, 0.2], [X[0], 0.25, -0.35], "#7cc4f2", 0.045), st = makeSteam(scene, 7, [1.1, 1.1, 0.4], [X[1], 0.2, -0.15], 3, 0.17), ks = [0, 1, 2, 3].map((i) => makeKin(scene, i)), sp = makeSparkles(scene, 22, 6, [1.7, 1.6, 0.4], [X[3], 0.9, 0.1]);
  return { scene, update: (t) => {
    ms.forEach((m, i) => {
      const k = pop(t, at[i] - 0.1, 0.45); m.root.visible = k > 0; m.root.position.set(X[i], 0.12, 0.2); m.root.scale.setScalar(Math.max(0.001, k * (i ? 0.86 : mix(0.55, 0.86, ease(t, at[0] + 0.7, at[0] + 1.7)))));
      const st3 = [ease(t, at[0] + 0.7, at[0] + 1.7), 1 + ease(t, at[1], at[1] + 1.5), 2 + 0.55 * ease(t, at[2] + 0.8, at[2] + 2.4), 3][i];
      m.pose(t, { stage: st3, mood: i === 3 || i === 1 ? "happy" : "open", soft: i === 1 ? 1 : 0, goo: i === 3 ? 1 : i === 2 ? 0.7 * ease(t, at[2] + 1, at[2] + 2.4) : 0, hop: i === 3 ? 0.8 : 0, l: i === 3 ? [-0.85, 0.8, 0.3] : undefined, r: i === 3 ? [0.85, 0.8, 0.3] : undefined });
      m.root.position.y += (m.root.userData.hop as number) * 0.6;
    });
    ar.forEach((a, i) => { const k = pop(t, at[i + 1] - 0.4, 0.4); a.scale.setScalar(Math.max(0.001, 0.72 * k)); a.position.x = X[i] + 0.9 + 0.04 * Math.sin(t * 5); });
    drip(t, ease(t, at[0], at[0] + 0.3)); st(t + 2, ease(t, at[1], at[1] + 0.4)); sp(t, ease(t, at[3], at[3] + 0.3));
    ks.forEach((k, i) => { const q = pop(t, at[2] + 0.15 + i * 0.12, 0.4); k.root.visible = q > 0; k.root.scale.setScalar(Math.max(0.001, 0.4 * q)); k.root.position.set(X[2] + [-0.42, 0.42, -0.2, 0.25][i], [0.32, 0.3, 1.02, 1.0][i], [0.7, 0.72, 0.3, 0.28][i]); k.pose(t, { amp: 0.5 + 0.5 * Math.sin(t * 12 + i), hop: 0.4, mood: i % 2 ? "happy" : "open" }); });
    const p = mix(X[0] + 0.35, X[1] - 0.2, ease(t, at[1] - 0.6, at[1] + 0.3)), q = mix(p, X[2] - 0.1, ease(t, at[2] - 0.6, at[2] + 0.4)), wide = ease(t, at[3] - 0.7, at[3] + 0.6), x = mix(q, 0, wide);
    return { pos: [x, mix(1.25, 1.75, wide), mix(4.3, 7.3, wide)], look: [x, mix(0.72, 0.75, wide), 0], fov: 32, focus: [x, 0.5, 0.4], blur: 0.7 };
  } };
};

const goodbye = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeRoom(scene, { wall: "#ffe0ea" });
  const g = seat(scene), m = makeMame(scene), k = makeKin(scene, 0), k2 = makeKin(scene, 1), k3 = makeKin(scene, 2);
  makeBowl(scene, [0, 0, 0.0], "#6fa8dc", 0.86);
  felt(scene, geoOnce("gohan", () => new THREE.SphereGeometry(1, 40, 16, 0, PI * 2, 0, PI / 2).scale(0.49, 0.2, 0.49)), "#fffdf4", { fuzz: 0.025, dens: 0.5, mottle: 0.05 }, [0, 0.35, 0]);
  makeBeans(scene, 24, 0.37, 3, 5, 0.085, [0, 0.55, 0], 0.7);
  const sp = makeSparkles(scene, 34, 10, [5, 1.7, 0.6], [0, 1.2, -0.5]), by = T.at("l02") - 0.1;
  m.root.scale.setScalar(0.66);
  return { scene, update: (t) => {
    const w = t > by;
    g.pose(t, { mood: w || t > 2.6 ? "happy" : "open", pitch: w ? 0 : 0.12, l: w ? wave(t + 0.2, -1) : [-0.3, -0.05, 1], r: w ? wave(t, 1) : [0.3, -0.05, 1], roll: 0.04 * Math.sin(t * 3) });
    m.root.position.set(-1.2, 0, 0.45); m.root.rotation.y = 0.2; m.pose(t, { stage: 3, goo: 1, mood: "happy", hop: w ? 0.9 : 0.2, l: w ? wave(t, -1) : undefined, r: w ? wave(t + 0.3, 1) : undefined }); m.root.position.y = (m.root.userData.hop as number) * 0.6;
    const q = pop(t, T.at("l01") + 1.5, 0.5);
    [k, k2, k3].forEach((x, i) => { x.root.visible = q > 0; x.root.scale.setScalar(Math.max(0.001, q * [0.86, 0.46, 0.46][i])); x.root.position.set([1.28, 0.75, 1.52][i], [0.28, 0.17, 0.17][i], [0.2, 0.8, 0.75][i]); x.pose(t + i, { amp: i === 0 ? T.amp("kin", t) : 0, mood: i === 0 && t > by && t < T.end("l02") ? "open" : "happy", hop: w ? 1 : 0.4, roll: w ? 0.12 * Math.sin(t * 7 + i) : 0, yaw: -0.12 }); });
    sp(t, ease(t, by, by + 0.3));
    return { pos: [0, 1.5, mix(4.6, 4.25, ease(t, 0, T.dur))], look: [0, 0.82, -0.5], fov: 32, focus: [0, 0.5, -0.1], blur: 0.7 };
  } };
};

export const SCENES = { table: tableShot, title, soak, steam, kin, room, eat, change, rest, open, recap, goodbye };
export type SceneId = keyof typeof SCENES;
/** うごきが はやい ばめんは 24コマ、ほかは 人形アニメらしく 12コマ */
export const ON_ONES: SceneId[] = [];
