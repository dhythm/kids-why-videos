// 12の ばめん。t は ばめんの はじめからの びょう。じかんは ぜんぶ せりふに あわせる
import * as THREE from "three";
import { clamp01, ease, felt, geoOnce, ball, grp, mix, mix3, pop, rng, type V3 } from "./kit";
import { Girl, makeHotoke, makeKoma, makeKozo, palms } from "./puppets";
import { JX, OX, PED, backdrop, cloud, ground, lights, makeBellTower, makeFork, makeHaiden, makeInside, makeNature, makeRings, makeShrineYard, makeSnowfall, makeSparkles, makeTempleYard, pedestal, saisen, sky, sugi } from "./sets";
import type { Cam } from "./stage";
import type { Timing } from "./timing";

export type Shot = { scene: THREE.Scene; update: (t: number) => Cam };
const PI = Math.PI;
/** ぴょこぴょこ ふる て */
const wave = (t: number, side: number): V3 => [side * (0.95 + 0.3 * Math.sin(t * 11)), 0.75, 0.45];
/** at から はじまる おじぎ（0→1→0） */
const bow = (t: number, at: number, len = 0.75) => ease(t, at, at + len * 0.38) * (1 - ease(t, at + len * 0.62, at + len));
/** てを たたく。hits の ときに ぴったり あう（1 = あって いる） */
const clap = (t: number, hits: number[]) => Math.max(0, ...hits.map((h) => 1 - clamp01(Math.abs(t - h - 0.04) / 0.2)));
const hopY = (t: number, h = 0.12, w = 7) => h * Math.abs(Math.sin(t * w));
const DOWN_L: V3 = [-0.5, -1, 0.2], DOWN_R: V3 = [0.5, -1, 0.2];
const CHEER_L: V3 = [-0.8, 0.6, 0.5], CHEER_R: V3 = [0.8, 0.6, 0.5];

const walk = (T: Timing): Shot => {
  const scene = new THREE.Scene(), tick = makeFork(scene), g = new Girl(scene);
  const a2 = T.at("a02"), see = a2 - 1.6;
  return { scene, update: (t) => {
    tick(t);
    const w = ease(t, 0.1, 3.9), hit = t > see && t < see + 0.4 ? Math.sin(((t - see) / 0.4) * PI) : 0;
    g.root.position.set(mix(-6.0, 0.1, w), 0.16 * hit, 2.6); g.root.rotation.y = mix(PI / 2, 0, ease(t, 3.5, 4.2));
    // あっちは ひだり（とりい）、こっちは みぎ（もん）を ゆびさす
    const L = ease(t, a2 - 0.1, a2 + 0.3) * (1 - ease(t, a2 + 1.6, a2 + 1.95)), R = ease(t, a2 + 1.75, a2 + 2.15);
    const look = 0.7 * Math.sin((t - see) * 2.6) * ease(t, 3.9, 4.3) * (1 - ease(t, a2 - 0.4, a2 - 0.1));
    g.pose(t, { amp: T.amp("girl", t), walk: w > 0 && w < 1 ? w * 8 : undefined, mood: t > see && t < see + 0.7 ? "wow" : "open", yaw: look - 0.75 * L + 0.75 * R, l: mix3(DOWN_L, [-1, 0.35, -0.15], L), r: mix3(DOWN_R, [1, 0.35, -0.15], R) });
    const near = ease(t, 0, 4.4), x = mix(-4.4, 0, near) - 1.5 * L + 1.5 * R;
    return { pos: [mix(x, x * 0.75, near), mix(1.5, 2.1, near), mix(9.2, 11.4, near) - 1.3 * Math.max(L, R)], look: [x, mix(1.3, 1.75, near), 0], fov: 32, focus: [x * 0.4, 1.2, mix(2.4, 0.6, near)], blur: 0.7 };
  } };
};

const title = (T: Timing): Shot => {
  const scene = new THREE.Scene(), tick = makeFork(scene), g = new Girl(scene), at = T.at("b01");
  g.root.position.set(0, 0, 3.6); g.root.scale.setScalar(1.2);
  return { scene, update: (t) => {
    tick(t);
    const l = ease(t, 0.1, 0.45) * (1 - ease(t, at + 0.7, at + 1.0)), r = ease(t, at + 0.75, at + 1.1) * (1 - ease(t, at + 1.6, at + 1.95)), q = ease(t, at + 1.65, at + 2.05);
    g.pose(t, { amp: T.amp("girl", t), yaw: -0.65 * l + 0.65 * r, roll: 0.16 * q, pitch: -0.06, l: mix3(mix3(DOWN_L, [-0.95, 0.4, 0.2], l), [-0.75, 0.1, 0.75], q), r: mix3(mix3(DOWN_R, [0.95, 0.4, 0.2], r), [0.75, 0.1, 0.75], q) });
    return { pos: [0, 2.15, mix(12.2, 11.6, ease(t, 0, T.dur))], look: [0, 2.55, 0], fov: 33, focus: [0, 1.4, 3.2], blur: 0.55 };
  } };
};

const torii = (T: Timing): Shot => {
  const scene = new THREE.Scene(), tick = makeShrineYard(scene), g = new Girl(scene), k = makeKoma(scene), s = makeKoma(scene, true);
  pedestal(scene, [-2.45, 0, 0.9]); pedestal(scene, [2.45, 0, 0.9]);
  s.root.position.set(2.45, PED, 0.9); s.root.rotation.y = -0.4;
  const sp = makeSparkles(scene, 30, 9, [4, 3, 0.8], [0, 1.9, -0.1]);
  const c1 = T.at("c01"), c2 = T.at("c02"), jump = c1 + 0.55;
  return { scene, update: (t) => {
    tick(t);
    // だいの うえから ぴょん！
    const j = ease(t, jump, jump + 0.55), y = PED * (1 - j) + 0.75 * Math.sin(clamp01((t - jump) / 0.55) * PI);
    k.root.position.set(mix(-2.45, -1.05, j), Math.max(0, y) + (t > jump + 0.6 && t < T.end("c01") ? hopY(t, 0.06) : 0), mix(0.9, 1.7, j)); k.root.rotation.y = mix(0.4, 0.12, j);
    const pt = ease(t, c1 + 2.2, c1 + 2.6) * (1 - ease(t, c2 + 0.6, c2 + 1));
    k.pose(t, { amp: T.amp("koma", t), mood: t < c1 ? "open" : t > T.end("c01") ? "happy" : "open", yaw: 0.35 * pt, r: pt > 0 ? mix3([0.12, -1, 0.3], [0.75, 0.75, 0.05], pt) : undefined, roll: 0.06 * Math.sin(t * 5) });
    s.pose(t);
    // おんなのこは ぺこり してから くぐる
    const b = bow(t, c2 + 0.35, 0.95), w = ease(t, c2 + 1.4, T.dur + 0.3);
    g.root.position.set(0.5, t > jump + 0.4 && t < jump + 0.8 ? hopY(t, 0.1) : 0, mix(1.8, -2.4, w)); g.root.rotation.y = mix(-0.45, PI, ease(t, c1 + 2.4, c2 + 0.2));
    g.body.rotation.x = 0.55 * b;
    g.pose(t, { mood: t > jump && t < jump + 0.8 ? "wow" : "happy", walk: w > 0 ? w * 5 : undefined, pitch: -0.12 * (1 - b), l: t < jump + 0.8 && t > jump ? CHEER_L : undefined, r: t < jump + 0.8 && t > jump ? CHEER_R : undefined });
    sp(t, 0.9 * ease(t, c2 + 0.4, c2 + 1));
    const o = ease(t, c1 + 2.0, c1 + 3.2), z = ease(t, c2 + 1.2, T.dur);
    return { pos: mix3(mix3([-0.6, 1.35, 7.2], [0.1, 1.7, 9.3], o), [0, 1.6, 7.6], z), look: mix3([-0.7, 1.1, 0.8], [0, 1.85, -0.4], o), fov: 32, focus: mix3([-1, 1, 1.5], [0, 1.6, 0], o), blur: 0.75 };
  } };
};

const kami = (T: Timing): Shot => {
  const scene = new THREE.Scene(), tick = makeNature(scene), d2 = T.at("d02");
  // おやしろは べつの ところ（x = 40）
  const X = 60, yard = grp(scene, [X, 0, 0]), h = makeHaiden(scene, [X, 0, -1.6], 1.05);
  ground(yard, { paths: [[0, 1]], z0: 4.2 }); backdrop(yard, 8, -8);
  for (const [x, z, s] of [[-4, -2.4, 1.9], [4.1, -2.6, 2.0], [-5.6, -4.5, 2.3], [5.8, -4.8, 2.3], [-2.8, -5.6, 2.2], [2.9, -5.8, 2.2]] as const) sugi(scene, [X + x, 0, z], s);
  const own = makeSparkles(scene, 46, 13, [3.4, 3.4, 1], [X, 1.9, 0.9]);
  const sps = ([[-6.4, 2.6, -1], [0, 1.0, -0.2], [6.6, 3.0, 0.4]] as const).map((p, i) => makeSparkles(scene, 30, 20 + i, i === 1 ? [4.4, 1.4, 1] : [4.4, 3.6, 0.8], [...p]));
  const rig = scene.userData.rig, near = rig.jitter;
  const g = new Girl(scene), k = makeKoma(scene);
  const lit = scene.children.filter((c): c is THREE.DirectionalLight => c instanceof THREE.DirectionalLight);
  return { scene, update: (t) => {
    const first = t < d2 - 0.35;
    // ひかりと かげを いまの ばしょへ うつす
    rig.jitter = (a: [number, number], b: [number, number]) => { near(a, b); if (first) lit.forEach((l) => (l.position.x += X)); };
    lit.forEach((l) => l.target.position.setX(first ? X : 0));
    if (first) {
      h.sway(t, ease(t, 0.3, 0.5) * (1 - ease(t, 1.2, 1.8)));
      g.root.position.set(X + 1.75, 0, 1.9); g.root.rotation.y = PI + 0.75; g.pose(t, { mood: "wow", pitch: -0.2, yaw: 0.2 });
      k.root.position.set(X - 1.9, hopY(t, 0.04), 1.9); k.root.rotation.y = 0.5; k.pose(t, { mood: "happy", yaw: -0.2 });
      own(t, ease(t, 0.6, 1.4));
      return { pos: mix3([X + 0.3, 1.9, 9.3], [X + 0.1, 1.95, 7.9], ease(t, 0, d2)), look: [X, 1.75, -0.6], fov: 32, focus: [X, 1.6, 0.6], blur: 0.6 };
    }
    tick(t);
    // やま → うみ → おおきな き → ぜんぶ
    const s1 = ease(t, d2 + 0.28, d2 + 0.75), s2 = ease(t, d2 + 1.08, d2 + 1.7), all = ease(t, d2 + 2.9, d2 + 4.0), u = t - d2;
    sps.forEach((s, i) => s(t, ease(u, [0, 0.6, 1.6][i], [0.3, 0.9, 1.9][i])));
    g.root.position.set(1.5, 0, 6.2); g.root.rotation.y = 0.05; g.root.visible = k.root.visible = all > 0.05;
    const up = ease(u, 4.0, 4.6);
    g.pose(t, { mood: "happy", yaw: 0.35 * Math.sin(t * 1.6), pitch: -0.1, l: mix3(DOWN_L, CHEER_L, up), r: mix3(DOWN_R, CHEER_R, up) });
    k.root.position.set(-1.3, hopY(t, 0.05, 5), 6.2); k.root.rotation.y = -0.05; k.pose(t, { mood: "happy", yaw: -0.3 * Math.sin(t * 1.6) });
    const x = mix(mix(-6.3, 0, s1), 6.5, s2), y = mix(mix(2.0, 0.85, s1), 2.6, s2);
    return { pos: mix3([x, y + 0.4, mix(8.6, mix(5.6, 9.6, s2), s1)], [0, 3.0, 15.6], all), look: mix3([x, y, -1.5], [0, 2.2, -1], all), fov: 33, focus: mix3([x, y, -0.8], [0, 1.6, 2.5], all), blur: 0.5 };
  } };
};

const clapShot = (T: Timing): Shot => {
  const scene = new THREE.Scene(), tick = makeShrineYard(scene, true), g = new Girl(scene), k = makeKoma(scene);
  saisen(scene, [0, 0, 2.5], 1.15);
  const e1 = T.at("e01"), e2 = T.at("e02"), e3 = T.at("e03"), hits = [e2 + 0.06, e2 + 0.7];
  const rings = [0, 1].map(() => makeRings(scene, 2, "#fff0a0", 0.62)), sp = makeSparkles(scene, 34, 15, [4.6, 2.2, 0.8], [0, 1.5, 0.6]);
  g.root.position.set(0.85, 0, 0.6); g.root.scale.setScalar(1.1); k.root.position.set(-0.85, 0, 0.7); k.root.scale.setScalar(1.15);
  return { scene, update: (t) => {
    tick(t);
    const b = bow(t, e1 + 1.0, 0.78) + bow(t, e1 + 1.92, 0.78) + bow(t, e3 + 1.85, 1.1);
    const up = ease(t, e2 - 0.55, e2 - 0.2) * (1 - ease(t, e3 + 0.9, e3 + 1.5)), c = t > hits[1] + 0.05 ? 1 : clap(t, hits);
    const p = palms(c), done = t > T.end("e03") + 0.35;
    const cheer = ease(t, T.end("e03") + 0.4, T.end("e03") + 0.75);
    g.body.rotation.x = 0.62 * b;
    g.pose(t, { mood: done || (c === 1 && up > 0.5) ? "happy" : "open", pitch: 0.12 * b, l: mix3(mix3([-0.3, -1, 0.25], p.l, up), CHEER_L, cheer), r: mix3(mix3([0.3, -1, 0.25], p.r, up), CHEER_R, cheer) });
    k.pose(t, { amp: T.amp("koma", t), bow: b, mood: done ? "happy" : "open", l: mix3(mix3([-0.12, -1, 0.3], p.l, up), CHEER_L, cheer), r: mix3(mix3([0.12, -1, 0.3], p.r, up), CHEER_R, cheer) });
    g.root.position.y = k.root.position.y = done ? hopY(t, 0.08) : 0;
    rings.forEach((r, i) => { r.root.position.set(i ? 0.85 : -0.85, i ? 0.98 : 0.68, 1.1); r.set(t, hits[0], 0.64, 0.5); });
    sp(t, ease(t, T.end("e03") + 0.3, T.end("e03") + 0.6));
    const z = ease(t, e2 - 0.6, e2) * (1 - ease(t, e3 + 0.6, e3 + 1.4));
    return { pos: [0, 1.55, mix(6.9, 6.1, z)], look: [0, mix(1.12, 1.05, z), 0], fov: 31, focus: [0, 1, 0.9], blur: 0.9 };
  } };
};

/** ほうき */
function broom(parent: THREE.Object3D) {
  const g = new THREE.Group(); parent.add(g);
  felt(g, geoOnce("bstick", () => new THREE.CylinderGeometry(0.025, 0.025, 1.3, 12)), "#c99a66", { fuzz: 0.004 }, [0, 0.95, 0]);
  felt(g, geoOnce("bhead", () => new THREE.ConeGeometry(0.17, 0.42, 20)), "#b5853f", { fuzz: 0.045, dens: 0.6 }, [0, 0.2, 0]);
  return g;
}

const gate = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g = new Girl(scene), z = makeKozo(scene), br = broom(scene);
  makeTempleYard(scene);
  const f1 = T.at("f01"), f2 = T.at("f02"), r = rng(4);
  const leaves = Array.from({ length: 12 }, (_, i) => ({ m: felt(scene, geoOnce("happa", () => ball(0.085, 0.012, 0.055, 12)), ["#f0a45a", "#e2703f", "#f3c44d"][i % 3], { fuzz: 0.006 }), x: r(-1.4, -0.2), z: r(1.7, 2.7), a: r(0, 6.28) }));
  const sp = makeSparkles(scene, 32, 17, [6, 1.8, 0.8], [0, 3.7, 0.9]);
  z.root.position.set(-0.95, 0, 1.6); z.root.scale.setScalar(1.05);
  return { scene, update: (t) => {
    const sweep = 1 - ease(t, f1 - 0.45, f1 - 0.1), s = Math.sin(t * 7) * sweep;
    leaves.forEach((l, i) => { l.m.position.set(l.x - 0.25 * Math.min(t, f1) * (1 + (i % 3) * 0.2), 0.06 + 0.06 * Math.max(0, s), l.z); l.m.rotation.set(0.2 * s, l.a + t * 0.6 * sweep, 0); });
    br.position.set(-0.5 + 0.12 * s, 0, 2.05); br.rotation.set(0.12, 0, -0.16 + 0.16 * s);
    const pt = ease(t, f1 + 1.3, f1 + 1.7), up = ease(t, f2 + 0.6, f2 + 1.1);
    z.pose(t, { amp: T.amp("kozo", t), mood: t > T.end("f01") ? "happy" : "open", yaw: 0.25 * sweep + 0.2 * (1 - sweep) - 0.4 * pt * (1 - up), pitch: 0.25 * sweep - 0.12 * up, l: sweep > 0 ? mix3([-0.75, 0.55, 0.1], [0.3, -0.35, 0.8], sweep) : mix3([-0.4, -1, 0.2], [-0.75, 0.75, 0.05], pt), r: [0.75 + 0.1 * s, -0.25, 0.7], bow: 0.7 * bow(t, f1 - 0.05, 0.7) });
    const w = ease(t, 0, 1.7);
    g.root.position.set(mix(4.8, 1.0, w), 0, mix(2.5, 1.7, w)); g.root.rotation.y = mix(-PI / 2, mix(-0.55, PI - 0.5, up), ease(t, 1.3, 2));
    g.pose(t, { walk: w < 1 ? w * 5 : undefined, mood: up > 0.5 ? "wow" : "happy", pitch: -0.28 * up, l: mix3(DOWN_L, CHEER_L, up), r: mix3(DOWN_R, CHEER_R, up) });
    sp(t, ease(t, f2 + 0.8, f2 + 1.3));
    const o = ease(t, f1 + 1.0, f1 + 2.4);
    return { pos: mix3([-0.1, 1.45, 6.9], [0.3, 1.5, 10.2], o), look: mix3([0, 1.15, 0.6], [0, 2.3, -0.8], o), fov: 32, focus: mix3([-0.4, 1, 1.7], [0, 2, 0.4], o), blur: 0.75 };
  } };
};

const hotoke = (T: Timing): Shot => {
  const scene = new THREE.Scene(), tick = makeInside(scene), h = makeHotoke(scene, [0, 0.68, -1.3], 1.12), g = new Girl(scene), z = makeKozo(scene);
  const g1 = T.at("g01"), g2 = T.at("g02"), sp = makeSparkles(scene, 36, 19, [3.4, 2.6, 0.5], [0, 2.2, -0.5]);
  return { scene, update: (t) => {
    tick(t); h.rays.rotation.z = t * 0.12;
    z.root.position.set(-1.55, 0, 0.75); z.root.rotation.y = mix(PI - 0.6, 0.45, ease(t, g2 + 0.2, g2 + 0.8));
    const b = ease(t, g1 + 0.3, g1 + 0.7) * (1 - ease(t, g2 - 0.2, g2 + 0.2)), tell = ease(t, g2 + 0.7, g2 + 1.1), p = palms(1, 0.2);
    z.pose(t, { mood: tell > 0.5 ? "open" : "happy", bow: 0.45 * b, l: tell > 0 ? mix3(p.l, [-0.6, 0.05 + 0.18 * Math.sin(t * 4), 0.7], tell) : p.l, r: tell > 0 ? mix3(p.r, [0.6, 0.05 - 0.18 * Math.sin(t * 4), 0.7], tell) : p.r, amp: tell > 0.5 && t < T.end("g02") ? 0.35 + 0.35 * Math.sin(t * 13) : 0 });
    g.root.position.set(1.55, 0, 0.75); g.root.rotation.y = mix(PI + 0.6, -0.5, ease(t, g2 + 0.6, g2 + 1.2));
    g.pose(t, { mood: tell > 0.4 ? "happy" : "open", yaw: -0.15 * tell, pitch: -0.12 + 0.1 * tell * Math.sin(t * 5), l: palms(1, 0.1).l, r: palms(1, 0.1).r });
    sp(t, ease(t, g1 + 1.1, g1 + 1.7));
    const o = ease(t, g2 - 0.3, g2 + 1.2);
    return { pos: mix3(mix3([0, 1.5, 7.4], [0, 1.95, 5.3], ease(t, 0, g1 + 2.2)), [0, 1.7, 6.7], o), look: mix3([0, 1.85, -1.2], [0, 1.6, -0.8], o), fov: 32, focus: mix3([0, 1.9, -1], [0, 1.4, 0], o), blur: 0.7 };
  } };
};

const gassho = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g = new Girl(scene), z = makeKozo(scene);
  makeTempleYard(scene, true);
  const h1 = T.at("h01"), h2 = T.at("h02"), h3 = T.at("h03"), sp = makeSparkles(scene, 30, 23, [4.6, 2.2, 0.7], [0, 1.5, 0.5]);
  g.root.position.set(-0.85, 0, 0.6); g.root.scale.setScalar(1.1); z.root.position.set(0.85, 0, 0.6); z.root.scale.setScalar(1.08);
  return { scene, update: (t) => {
    // おんなのこ：ぱんぱんの まね（ても ぴたっと とめる）
    const try_ = ease(t, h1 + 0.5, h1 + 0.9) * (1 - ease(t, h2 + 0.3, h2 + 0.8)), beat = 0.5 + 0.5 * Math.sin((t - h1) * 13);
    const quiet = ease(t, h2 + 2.7, h2 + 3.4), b = bow(t, h3 + 2.35, 1.5), a = palms(mix(0.35, 0.8, beat)), p = palms(1, 0.2);
    const no = ease(t, h2, h2 + 0.2) * (1 - ease(t, h2 + 1.35, h2 + 1.6));
    g.body.rotation.x = 0.55 * b; g.root.rotation.y = 0.3 * (1 - quiet);
    const calm = t > h3 + 0.3;
    g.pose(t, { amp: T.amp("girl", t), mood: calm ? "sleep" : "open", roll: 0.13 * try_, yaw: 0.25 * (1 - quiet), pitch: 0.12 * quiet, l: mix3(mix3(DOWN_L, a.l, try_), p.l, ease(t, h3 - 0.5, h3 + 0.4)), r: mix3(mix3(DOWN_R, a.r, try_), p.r, ease(t, h3 - 0.5, h3 + 0.4)) });
    z.root.rotation.y = -0.3 * (1 - quiet);
    z.pose(t, { amp: T.amp("kozo", t), mood: calm ? "sleep" : "open", yaw: -0.25 * (1 - quiet) + 0.32 * no * Math.sin(t * 11), pitch: 0.08 * quiet, bow: 0.9 * b, l: mix3([-0.45, -1, 0.2], p.l, quiet), r: mix3([0.45, -1, 0.2], p.r, quiet) });
    sp(t, 0.8 * ease(t, h3 + 0.8, h3 + 1.6));
    const o = ease(t, h2 + 2.4, h3 + 0.6);
    return { pos: [0, 1.5, mix(6.7, 5.7, o)], look: [0, 1.08, 0], fov: 31, focus: [0, 1, 0.9], blur: 0.9 };
  } };
};

const bell = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  sky(scene, "#1d2a5e", "#5a6cae", [18, 48]);
  lights(scene, { sun: [-4, 7, 7], color: "#cfdcff", power: 2.1, sky: "#9fb4f0", ground: "#6a6f9e", amb: 1.5, span: 6, at: [0, 1, 0] });
  ground(scene, { paths: [], grass: "#c9d4ee" });
  // あんどんの あかり
  for (const x of [-2.9, 3.0]) { const l = new THREE.PointLight("#ffbf66", 9, 7, 1.6); l.position.set(x, 1.0, 1.9); scene.add(l); felt(scene, geoOnce("andon", () => new THREE.BoxGeometry(0.42, 0.62, 0.42)), "#8d5b3c", { fuzz: 0.006 }, [x, 0.32, 1.6]); scene.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.44), new THREE.MeshBasicMaterial({ color: "#ffdf9a" })), {}).translateX(x).translateY(0.36).translateZ(1.61)); }
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 40, 28), new THREE.MeshBasicMaterial({ color: "#fff2c4", fog: false })); moon.position.set(-9.4, 9.6, -24); scene.add(moon);
  const r = rng(77), stars = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: "#fff6d8", fog: false }), 90);
  for (let i = 0; i < 90; i++) stars.setMatrixAt(i, new THREE.Matrix4().makeScale(1, 1, 1).setPosition(r(-22, 22), r(4, 19), -30));
  stars.frustumCulled = false; scene.add(stars);
  for (const [x, z, s] of [[-5, -3, 2.1], [5.2, -3.2, 2.2], [-6.8, -5.4, 2.4], [7, -5.6, 2.4], [-3.2, -6.4, 2.2], [3.5, -6.6, 2.2]] as const) sugi(scene, [x, 0, z], s, "#3f6d74");
  const b = makeBellTower(scene, [0.3, 0, -0.6]), z = makeKozo(scene), g = new Girl(scene, true), fall = makeSnowfall(scene, 110, 6, [12, 7, 8], [0, 0, 1]);
  const hit = T.at("i01") - 0.02, rings = makeRings(scene, 6, "#ffe9a0", 3.3); rings.root.position.set(0.55, 1.7, 0.3);
  cloud(scene, [8, 7, -22], 1.6);
  return { scene, update: (t) => {
    fall(t);
    const pull = ease(t, 0.15, hit - 0.35), go = clamp01((t - hit + 0.35) / 0.35) ** 2, f = Math.max(0, t - hit);
    const back = f > 0 ? 0.32 * Math.sin(Math.min(f * 2.4, PI)) : pull * (1 - go);
    b.set(back, f > 0 ? 0.075 * Math.exp(-f * 0.6) * Math.sin(f * 4.4) : 0);
    z.root.position.set(-1.9 - 0.45 * back, 0.5, 0.45); z.root.rotation.y = mix(PI / 2 - 0.2, 0.5, ease(t, hit + 1.3, hit + 1.9)); z.root.scale.setScalar(0.98);
    const h = 1 - ease(t, hit + 1.2, hit + 1.7);
    z.pose(t, { amp: T.amp("kozo", t), mood: f > 1.3 ? "happy" : "open", l: mix3([-0.45, -1, 0.2], [-0.1, 0.55, 0.9], h), r: mix3([0.55, -0.7, 0.4], [0.1, 0.45, 0.9], h), bow: 0.12 * back });
    g.root.position.set(1.9, f > 0 && f < 0.35 ? 0.12 * Math.sin((f / 0.35) * PI) : 0, 2.1); g.root.rotation.y = -0.55;
    const ear = ease(t, hit - 0.25, hit) * (1 - ease(t, hit + 1.6, hit + 2.1));
    g.pose(t, { mood: f > 0 && f < 1.4 ? "wow" : "happy", yaw: -0.25, pitch: -0.12, l: mix3(DOWN_L, [-0.55, 1, 0.35], ear), r: mix3(DOWN_R, [0.55, 1, 0.35], ear) });
    rings.set(t, hit, 0.32, 1.9);
    const o = ease(t, hit + 1.6, hit + 3.4), shake = f > 0 ? 0.035 * Math.exp(-f * 5) * Math.sin(f * 55) : 0;
    return { pos: mix3([-0.2, 1.9 + shake, 7.9], [0, 1.9, 11.2], o), look: mix3([0, 1.75 + shake, 0], [0, 1.95, -0.4], o), fov: 32, focus: [0, 1.6, 0.4], blur: 0.55 };
  } };
};

/** ふたつの いりぐちに こまちゃんと こぞうさんが いる */
const both = (T: Timing) => {
  const scene = new THREE.Scene(), tick = makeFork(scene), g = new Girl(scene), k = makeKoma(scene), z = makeKozo(scene);
  k.root.position.set(JX + 0.2, 0, 1.2); z.root.position.set(OX - 0.2, 0, 1.0); g.root.position.set(0, 0, 2.7);
  k.root.scale.setScalar(1.25); z.root.scale.setScalar(1.1); g.root.scale.setScalar(1.1);
  return { scene, tick, g, k, z, T };
};

const quiz = (T: Timing): Shot => {
  const { scene, tick, g, k, z } = both(T), j2 = T.at("j02"), j3 = T.at("j03"), j4 = T.at("j04");
  const sL = makeSparkles(scene, 34, 31, [4.4, 3.4, 0.6], [JX, 2, 0.6]), sR = makeSparkles(scene, 34, 32, [5, 4, 0.6], [OX, 2.2, 0.6]);
  const rL = makeRings(scene, 3, "#fff0a0", 2.3), rR = makeRings(scene, 3, "#fff0a0", 2.5); rL.root.position.set(JX, 1.7, 0.2); rR.root.position.set(OX, 1.9, 0.2);
  return { scene, update: (t) => {
    tick(t);
    const A = ease(t, j2 - 0.15, j2 + 0.15) * (1 - ease(t, j3 - 0.5, j3 - 0.1)), B = ease(t, j4 - 0.15, j4 + 0.15);
    const think = (t < j2 - 0.2 || (t > j3 + 0.2 && t < j4 - 0.2)) ? 1 : 0, look = think * 0.55 * Math.sin(t * 2.5), hands = ease(t, j3 + 0.3, j3 + 0.9);
    g.pose(t, { amp: T.amp("girl", t), mood: A > 0.6 || B > 0.6 ? (T.amp("girl", t) > 0.1 ? "open" : "happy") : "open", yaw: look - 0.65 * A + 0.65 * B, roll: 0.13 * think, l: mix3(think ? [0.3, 0.2, 0.75] : DOWN_L, [-1, 0.5, 0.05], A), r: mix3(DOWN_R, [1, 0.5, 0.05], B) });
    g.root.position.y = A > 0.9 || B > 0.9 ? hopY(t, 0.07) : 0;
    k.root.position.y = A > 0.5 ? hopY(t, 0.16) : 0; k.pose(t, { mood: A > 0.5 ? "happy" : "open", yaw: 0.35 * (1 - A), l: mix3([-0.12, -1, 0.3], CHEER_L, A), r: mix3([0.12, -1, 0.3], CHEER_R, A) });
    const p = palms(1, 0.2), h = hands;
    z.root.position.y = B > 0.5 ? hopY(t, 0.05, 5) : 0; z.pose(t, { mood: B > 0.5 ? "happy" : "open", yaw: -0.35 * (1 - B), l: mix3([-0.45, -1, 0.2], p.l, h), r: mix3([0.45, -1, 0.2], p.r, h) });
    sL(t, A); sR(t, B); rL.set(t, j2, 0.25, 0.9); rR.set(t, j4, 0.25, 0.9);
    const x = -1.5 * A + 1.5 * B;
    return { pos: [x * 0.8, 2.1, mix(11.6, 10.4, Math.max(A, B))], look: [x, 1.8, 0], fov: 32, focus: [x, 1.2, 1.4], blur: 0.6 };
  } };
};

const recap = (T: Timing): Shot => {
  const { scene, tick, g, k, z } = both(T), k1 = T.at("k01"), k2 = T.at("k02"), h = makeHotoke(scene, [OX + 1.55, 0, 0.55], 0.62);
  const sp = makeSparkles(scene, 30, 41, [3, 2.6, 0.6], [JX - 0.6, 2.5, 0.4]), all = makeSparkles(scene, 44, 42, [11, 3.4, 0.8], [0, 2.3, 1]);
  return { scene, update: (t) => {
    tick(t); h.rays.rotation.z = t * 0.12;
    const o = ease(t, k1 + 2.45, k1 + 3.0), w = ease(t, k2 - 0.45, k2 + 0.5), p = palms(1, 0.2), thx = bow(t, k2 + 0.75, 1.3);
    // かみさまは すがたを かかずに、ひかりで
    sp(t, ease(t, k1 + 1.5, k1 + 1.9) * (1 - o)); all(t, w);
    h.root.visible = w < 0.6; h.root.scale.setScalar(0.62 * Math.max(0.01, pop(t, k1 + 4.4, 0.5) * (1 - ease(t, k2 - 0.4, k2))));
    k.pose(t, { mood: "happy", yaw: 0.15 * Math.sin(t * 2), l: t < k1 + 2.5 && t > k1 + 0.6 ? [-0.75, 0.75, 0.05] : undefined, bow: 0.8 * thx }); k.root.position.y = hopY(t, 0.05, 5) * (1 - w);
    z.pose(t, { mood: "happy", l: mix3(p.l, p.l, 1), r: p.r, bow: 0.7 * thx });
    g.root.visible = w > 0.2; g.body.rotation.x = 0.5 * thx; g.pose(t, { mood: "happy", l: p.l, r: p.r });
    const x = mix(JX + 0.1, OX + 0.35, o);
    return { pos: mix3([x, 1.75, 8.4], [0, 2.1, 11.5], w), look: mix3([x, 1.7, 0], [0, 1.8, 0], w), fov: 31, focus: mix3([x, 1.2, 0.8], [0, 1.2, 1.6], w), blur: 0.6 };
  } };
};

const goodbye = (T: Timing): Shot => {
  const { scene, tick, g, k, z } = both(T), by = T.at("l02") - 0.1, sp = makeSparkles(scene, 44, 51, [10, 3, 0.8], [0, 2.7, 1]);
  return { scene, update: (t) => {
    tick(t);
    // まんなかに あつまって てを ふる
    const m = ease(t, 0.2, 2.6), w = t > by;
    k.root.position.set(mix(JX + 0.2, -1.35, m), m > 0 && m < 1 ? hopY(t, 0.14, 9) : w ? hopY(t, 0.09, 6) : 0, mix(1.2, 2.6, m)); z.root.position.set(mix(OX - 0.2, 1.3, m), w ? hopY(t + 0.3, 0.05, 6) : 0, mix(1.0, 2.5, m));
    k.root.rotation.y = 0.9 * Math.sin(m * PI); z.root.rotation.y = -0.9 * Math.sin(m * PI);
    const look = w ? 0 : 0.5 * Math.sin(t * 2.2);
    g.pose(t, { mood: w ? "happy" : "open", yaw: look, l: w ? wave(t + 0.2, -1) : [-0.45, 0.85, 0.7], r: w ? wave(t, 1) : DOWN_R }); g.root.position.y = w ? hopY(t, 0.08, 6) : 0;
    k.pose(t, { amp: T.amp("koma", t), mood: w && t < T.end("l02") ? "open" : "happy", l: w ? wave(t, -1) : undefined });
    z.pose(t, { mood: "happy", walk: m > 0 && m < 1 ? m * 4 : undefined, r: w ? wave(t + 0.1, 1) : undefined, amp: w && t < T.end("l02") ? 0.6 : 0 });
    sp(t, ease(t, by, by + 0.3));
    return { pos: [0, 2.0, mix(11.4, 9.6, ease(t, 0, by + 0.5))], look: [0, 1.95, 0], fov: 32, focus: [0, 1.2, 2.5], blur: 0.6 };
  } };
};

export const SCENES = { walk, title, torii, kami, clap: clapShot, gate, hotoke, gassho, bell, quiz, recap, goodbye };
export type SceneId = keyof typeof SCENES;
/** うごきが はやい ばめんは 24コマ、ほかは 人形アニメらしく 12コマ */
export const ON_ONES: SceneId[] = [];
