// 14の ばめん。t は ばめんの はじめからの びょう。じかんは ぜんぶ せりふに あわせる
// （「＋1.75」などは、こえの 波形で はかった ことばの はじまり）
import * as THREE from "three";
import { makeBloom, makePot, makeSeed, makeSprout, makeSunflower } from "./flower";
import { ball, clamp01, ease, felt, geoOnce, grp, mix, mix3, pop, tube, type V3 } from "./kit";
import { Girl, makeBaba } from "./puppets";
import { BED, makeButterfly, makeDrops, makeGarden, makeRings, makeSparkles, makeUnder } from "./sets";
import type { Cam } from "./stage";
import type { Timing } from "./timing";

export type Shot = { scene: THREE.Scene; update: (t: number) => Cam };
const PI = Math.PI;
const GROUND = BED * 0.9;
/** ぴょこぴょこ ふる て */
const wave = (t: number, side: number): V3 => [side * (0.95 + 0.3 * Math.sin(t * 11)), 0.75, 0.45];
const hopping = (t: number, on: boolean, h = 0.09) => (on ? h * Math.abs(Math.sin(t * 6.5)) : 0);

const garden = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene), g = new Girl(scene), f = makeSunflower(scene, [0, GROUND, -0.05], 1, 1);
  const b1 = makeButterfly(scene, "#ffb3cf", 1), b2 = makeButterfly(scene, "#fff2a0", 4), see = T.at("a02") - 0.5;
  return { scene, update: (t) => {
    g0.update(t); b1(t, [1.0, 1.9, 0.9]); b2(t, [-1.7, 1.5, 0.8]);
    f.set(t, { h: 1.62, bud: 1.08, open: 1 });
    // みちを てくてく → ひまわりに きづいて ぴょん
    const w = ease(t, 0.1, see - 1.2), hit = t > see && t < see + 0.4 ? Math.sin(((t - see) / 0.4) * PI) : 0;
    g.root.position.set(mix(4.4, 0.95, w), 0.05 + 0.2 * hit, mix(2.7, 1.75, w)); g.root.rotation.y = mix(-PI / 2 + 0.25, -0.62, ease(t, see - 1.8, see - 0.9));
    const y = t > see;
    g.pose(t, { amp: T.amp("girl", t), walk: w > 0 && w < 1 ? w * 7 : undefined, mood: y && t < see + 0.7 ? "wow" : t > T.end("a02") ? "happy" : "open", yaw: -0.35 * ease(t, see - 0.9, see - 0.2), pitch: -0.14 * ease(t, see - 0.6, see), l: y ? [-0.8, 0.55 + 0.08 * Math.sin(t * 8), 0.6] : undefined, r: y ? [0.7, 0.45 + 0.08 * Math.sin(t * 8), 0.6] : undefined });
    const d = ease(t, 0, see - 0.6), c = ease(t, see - 0.4, see + 0.7);
    return { pos: mix3(mix3([0.9, 2.7, 9.8], [0.35, 1.95, 7.6], d), [0.3, 1.55, 5.7], c), look: mix3(mix3([0.2, 1.7, 0], [0.2, 1.35, 0], d), [0.4, 1.32, 0.2], c), fov: 31, focus: mix3([0, 1.2, 0.3], [0.4, 1.4, 1.0], c), blur: 0.8 };
  } };
};

const title = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { seed: 5 }), g = new Girl(scene), f = makeSunflower(scene, [0.85, GROUND, 0.1], 1, 1);
  const b1 = makeButterfly(scene, "#ffb3cf", 2), at = T.at("b01");
  g.root.position.set(-0.55, 0.05, 1.55); g.root.scale.setScalar(1.05);
  return { scene, update: (t) => {
    g0.update(t); b1(t, [-1.7, 1.7, 0.9]);
    f.set(t, { h: 1.22, bud: 1.0, open: 1, bend: -0.1 });
    const q = ease(t, at + 1.4, at + 1.8);
    g.root.rotation.y = mix(0.45, 0.08, q);
    g.pose(t, { amp: T.amp("girl", t), yaw: mix(0.4, 0, q), pitch: -0.06, roll: 0.15 * q, l: mix3([-0.5, -1, 0.2], [-0.8, 0.15, 0.7], q), r: mix3([0.6, -0.2, 0.7], [0.8, 0.15, 0.7], q) });
    return { pos: [0.05, 1.7, mix(7.2, 6.7, ease(t, 0, T.dur))], look: [0.05, 1.95, 0], fov: 32, focus: [0, 1.3, 1.2], blur: 0.8 };
  } };
};

const seed = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { others: false, seed: 6 }), b = makeBaba(scene), s = makeSeed(scene, 0.42);
  const hole = grp(scene, [0, BED + 0.012, 0.18]); felt(hole, geoOnce("hole", () => ball(0.2, 0.012, 0.13, 28)), "#3c2418", { fuzz: 0.01 });
  for (let i = 0; i < 9; i++) { const a = i * 0.7; felt(hole, geoOnce("clod", () => ball(0.05, 0.04, 0.045, 10)), "#8a5b3e", { fuzz: 0.014 }, [Math.cos(a) * 0.23, 0.0, Math.sin(a) * 0.15]); }
  const mound = felt(scene, geoOnce("mound", () => ball(0.33, 0.1, 0.24, 28)), "#8f6040", { fuzz: 0.035, dens: 0.5, mottle: 0.45 }, [0, BED - 0.02, 0.18]);
  const drops = makeDrops(scene, 26, 3), c1 = T.at("c01"), c2 = T.at("c02"), c3 = T.at("c03"), drop = c2 + 1.9, cover = T.end("c02") + 0.35;
  const sp = makeSparkles(scene, 14, 3, [0.9, 0.7, 0.2], [0, 0.98, 0.0]);
  return { scene, update: (t) => {
    g0.update(t);
    const back = ease(t, c1 + 2.0, c1 + 3.2), dig = ease(t, c2 - 0.4, c2 + 0.5), stand = ease(t, c3 - 0.7, c3 - 0.2);
    b.root.position.set(mix(0, -0.62, stand), 0, mix(-0.62, -0.52, stand)); b.root.rotation.y = 0.75 * stand;
    const bow = 0.3 * dig * (1 - stand), pat = t > cover && t < cover + 0.8;
    b.pose(t, { amp: T.amp("baba", t), mood: t < c2 || t > c3 ? "happy" : "open", bow, pitch: mix(0.14, 0.12, dig) * (1 - stand) + 0.15 * stand, can: pop(t, c3 - 0.45, 0.4), pour: ease(t, c3 - 0.1, c3 + 0.3) * (1 - ease(t, T.dur - 0.5, T.dur - 0.2)),
      l: stand > 0.5 ? undefined : [0.35, (pat ? -0.75 + 0.12 * Math.sin(t * 22) : mix(-0.05, -0.55, dig)), 0.9], r: stand > 0.5 ? undefined : [-0.35, (pat ? -0.75 - 0.12 * Math.sin(t * 22) : mix(-0.05, -0.55, dig)), 0.9] });
    // たね：ての うえ → あなへ ぽとん
    const hold: V3 = [0, mix(0.7, 0.55, dig) + 0.015 * Math.sin(t * 5), mix(-0.02, 0.14, dig)], u = clamp01((t - drop) / 0.32);
    s.root.position.set(hold[0], mix(hold[1], BED - 0.12, u * u), mix(hold[2], 0.18, u)); s.root.visible = t < cover; s.root.rotation.z = 0.12 * Math.sin(t * 3) + u * 0.4;
    s.set(t, u > 0 ? "wow" : t < c1 + 2.4 ? "happy" : "open");
    const k = pop(t, c2 + 0.55, 0.4), m = ease(t, cover, cover + 0.7);
    hole.visible = k > 0 && m < 0.95; hole.scale.setScalar(Math.max(0.01, k)); mound.visible = m > 0; mound.scale.set(Math.max(0.01, m), Math.max(0.01, m), Math.max(0.01, m));
    drops(t, ease(t, c3 + 0.15, c3 + 0.3) * (1 - ease(t, T.dur - 0.4, T.dur - 0.3)), b.rose(), [0.08, BED + 0.05, 0.2]);
    sp(t, (1 - back) * ease(t, 0.2, 0.8));
    return { pos: mix3(mix3([0, 1.05, 2.05], [0.35, 1.5, 4.7], back), [0.25, 1.35, 3.7], dig), look: mix3(mix3([0, 0.88, -0.1], [0, 0.95, -0.2], back), [-0.08, 0.72, 0], dig), fov: 31, focus: mix3([0, 0.8, -0.05], [0, 0.6, 0], back), blur: mix(0.35, 0.6, back) };
  } };
};

const under = (T: Timing): Shot => {
  const scene = new THREE.Scene(); makeUnder(scene);
  const X = 0, Y0 = -1.0, Z = 0.13;
  felt(scene, geoOnce("nest", () => ball(0.4, 0.46, 0.05, 36)), "#5d3b27", { fuzz: 0.03, dens: 0.5 }, [X, Y0 + 0.02, 0.0]);
  const s = makeSeed(scene, 1.0), drops = Array.from({ length: 9 }, (_, i) => ({ i, m: felt(scene, geoOnce("udrop", () => ball(0.055, 0.08, 0.045, 16)), "#7cc8f5", { fuzz: 0.004 }) }));
  // ねっこ と くき
  const main = felt(scene, tube([[0, 0, 0], [0, -1, 0]], 0.05), "#f4e8c8", { fuzz: 0.012 }), ms = main.children[0] as THREE.InstancedMesh;
  const stem = felt(scene, tube([[0, 0, 0], [0, 1, 0]], 0.05), "#cfe6a4", { fuzz: 0.012 }), ss = stem.children[0] as THREE.InstancedMesh;
  const side = Array.from({ length: 8 }, (_, i) => { const k = i % 2 ? 1 : -1, q = grp(scene); felt(q, tube([[0, 0, 0], [k * 0.16, -0.06, 0.01], [k * (0.32 + 0.05 * (i % 3)), -0.2, 0]], [0.024, 0.016, 0.005], 10, 8), "#f4e8c8", { fuzz: 0.008 }); return { q, y: 0.16 + i * 0.095 }; });
  const d2 = T.at("d02"), rootAt = d2 + 1.6, upAt = d2 + 4.1, d1 = T.at("d01");
  const wig = (y: number, k = 1) => 0.045 * Math.sin(y * 5.5) * k;
  return { scene, update: (t) => {
    const r = ease(t, rootAt, rootAt + 0.75), pre = 0.35 * ease(t, d2 + 2.8, d2 + 3.7), up = Math.min(1, pre + 0.65 * ease(t, upAt, upAt + 1.1)), len = 1.0 * r, rise = 0.78 * up;
    const gulp = t > d1 + 2.9 && t < d2 - 0.2 ? Math.max(0, Math.sin((t - d1 - 2.9) * 8.5)) : 0;
    const fat = 1 + 0.12 * ease(t, d1 + 1.2, T.end("d01"));
    s.root.position.set(X + wig(rise * 1.2, 0.8), Y0 + rise + 0.012 * Math.sin(t * 3), Z); s.root.scale.set(fat * (1 + 0.08 * gulp), fat * (1 - 0.06 * gulp), fat);
    s.root.rotation.z = 0.07 * Math.sin(t * 2.4);
    s.set(t, t > upAt ? "happy" : t > rootAt && t < rootAt + 0.7 ? "wow" : gulp > 0 ? "happy" : "open", 0.7 * gulp);
    drops.forEach(({ i, m }) => { const u = ((t - 0.2) / 1.7 + i / 9) % 1, a = (i % 3) - 1; m.visible = t > 0.3 && t < d2 + 0.6; m.position.set(X + a * 0.5 * (1 - u) + wig(u * 3 + i, 0.6), mix(-0.02, Y0 + 0.3, u), 0.09); m.scale.setScalar(Math.min(1, 5 * (1 - u)) * Math.min(1, u * 6) + 0.001); });
    const base = Y0 - 0.26;
    main.visible = r > 0.01; stem.visible = up > 0.02;
    if (r > 0.01) { main.geometry.dispose(); main.geometry = ms.geometry = tube(Array.from({ length: 7 }, (_, i) => [X + wig((len * i) / 6), base + 0.06 - (len * i) / 6, Z - 0.02] as V3), [0.07, 0.055, 0.04, 0.015], 26, 12); }
    if (up > 0.02) { stem.geometry.dispose(); stem.geometry = ss.geometry = tube(Array.from({ length: 6 }, (_, i) => [X + wig((rise * 1.2 * i) / 5, 0.8), base + 0.03 + ((rise + 0.05) * i) / 5, Z - 0.03] as V3), 0.062, 20, 12); }
    side.forEach(({ q, y }, i) => { const k = ease(t, rootAt + 0.5 + i * 0.12, rootAt + 1.1 + i * 0.12); q.visible = k > 0.02 && len > y; q.scale.setScalar(Math.max(0.01, k)); q.position.set(X + wig(y), base + 0.06 - y, Z - 0.03); });
    const dn = ease(t, rootAt - 0.5, rootAt + 0.4), lift = ease(t, upAt - 1.0, upAt + 0.4);
    return { pos: [mix(0.12, -0.1, t / T.dur), mix(mix(-0.55, -1.2, dn), -0.65, lift), mix(3.9, 4.6, dn)], look: [0, mix(mix(-0.72, -1.22, dn), -0.72, lift), 0], fov: 31, focus: [0, -0.9, 0.2], blur: 0.6 };
  } };
};

const sprout = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { others: false, seed: 7 }), s = makeSprout(scene, [0, BED, 0.1], 0.62), at = T.at("e01"), e2 = T.at("e02");
  const mound = felt(scene, geoOnce("mound", () => ball(0.33, 0.1, 0.24, 28)), "#8f6040", { fuzz: 0.035, dens: 0.5, mottle: 0.45 }, [0, BED - 0.03, 0.1]);
  const bits = Array.from({ length: 14 }, (_, i) => felt(scene, geoOnce("bit", () => ball(0.028, 0.024, 0.026, 10)), i % 2 ? "#8a5b3e" : "#6e4730", { fuzz: 0.008 }));
  const sp = makeSparkles(scene, 22, 4, [2.2, 1.1, 0.4], [0, 0.75, 0.1]), b1 = makeButterfly(scene, "#ffb3cf", 3);
  return { scene, update: (t) => {
    g0.update(t); b1(t, [mix(1.5, 0.75, ease(t, e2, e2 + 2)), 0.95, 0.1]);
    const sh = t < at - 0.05 ? ease(t, 0.3, at - 0.1) : 0;
    mound.scale.set(1 + 0.03 * sh * Math.sin(t * 40), 1 + 0.35 * sh + 0.1 * sh * Math.sin(t * 30), 1);
    const open = pop(t, e2 + 1.4, 0.6), amp = T.amp("mebae", t);
    s.set(t, { up: pop(t, at - 0.08, 0.5), open: open + 0.1 * ease(t, at, at + 0.3) * (1 - clamp01(open)), cap: 1 - clamp01((t - e2 - 0.75) / 0.75), mood: t < at + 0.35 ? "wow" : t > e2 ? "happy" : "open", amp });
    bits.forEach((m, i) => { const u = t - at, a = i * 2.4, v = 0.35 + 0.05 * (i % 5); m.visible = u > 0 && u < 0.75; m.position.set(Math.cos(a) * v * u * 1.6, BED + 0.05 + (1.7 + 0.1 * (i % 4)) * u - 2.9 * u * u, 0.1 + Math.sin(a) * v * u * 1.3); });
    sp(t, ease(t, e2 + 1.4, e2 + 1.8));
    return { pos: mix3([0.2, 0.7, 2.5], [-0.05, 0.8, 2.35], ease(t, 0, T.dur)), look: [0, 0.52, 0.1], fov: 31, focus: [0, 0.45, 0.2], blur: 0.42 };
  } };
};

const grow = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { others: false, seed: 8 }), b = makeBaba(scene), f = makeSunflower(scene, [0.25, GROUND, 0], 1, 1), drops = makeDrops(scene, 26, 5);
  const sun = grp(scene, [0, 0, -9]); felt(sun, geoOnce("ohi", () => ball(0.75, 0.75, 0.3, 40)), "#ffb03a", { fuzz: 0.05, dens: 0.5 });
  const rays = grp(sun); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; felt(rays, geoOnce("ray", () => ball(0.1, 0.24, 0.08, 14)), "#ffd050", { fuzz: 0.03 }, [Math.sin(a) * 1.15, Math.cos(a) * 1.15, 0], [0, 0, -a]); }
  const up = T.at("f02") + 1.95, cyc0 = 0.5, cyc1 = T.at("f02") + 0.1;
  const day = C2("#58b2f0"), dusk = C2("#5a6fb8"), lo = C2("#def3fb"), lo2 = C2("#ffc79a");
  return { scene, update: (t) => {
    g0.update(t);
    // おひさまが 3かい のぼって しずむ＝まいにち
    const c = clamp01((t - cyc0) / (cyc1 - cyc0)) * 3, u = c < 3 ? c % 1 : 1, n = c < 3 ? ease(Math.abs(u - 0.5), 0.3, 0.5) : 1 - ease(t, cyc1, cyc1 + 0.5), a = c < 3 ? u : 0.5 * ease(t, cyc1, cyc1 + 0.7);
    sun.position.x = mix(-5.2, 5.6, a) + (c >= 3 ? 1.4 : 0); sun.position.y = 0.6 + 4.1 * Math.sin(PI * Math.min(1, a)); rays.rotation.z = t * 0.6; sun.scale.setScalar(1 + 0.03 * Math.sin(t * 6));
    g0.day(1 - 0.42 * n); (g0.sky.uniforms.a.value as THREE.Color).copy(day).lerp(dusk, n); (g0.sky.uniforms.b.value as THREE.Color).copy(lo).lerp(lo2, n);
    // ぐんぐん！ 2だんに わけて のびる
    const h = 0.3 + 0.16 * clamp01(c / 3) + 0.5 * pop(t, up, 0.55) + 0.55 * pop(t, up + 0.72, 0.6);
    f.set(t, { h, wave: 0.6 * ease(t, up, up + 0.4) });
    const pour = t < cyc1 - 0.2 ? 1 : 0, j = t > up;
    b.root.position.set(-1.0, hopping(t, t > up + 1.2, 0.05), 0.0); b.root.rotation.y = mix(1.15, 0.7, ease(t, cyc1, cyc1 + 0.4)); b.root.scale.setScalar(1);
    b.root.position.z = -0.35;
    b.pose(t, { mood: j ? "happy" : "open", can: 1 - ease(t, cyc1 - 0.1, cyc1 + 0.2), pour, pitch: j ? -0.18 : 0.15, l: j ? [-0.8, 0.8 + 0.1 * Math.sin(t * 9), 0.4] : undefined, r: j ? [0.8, 0.8 + 0.1 * Math.sin(t * 9), 0.4] : undefined });
    drops(t, pour && t > 0.3 ? 1 : 0, b.rose(), [0.24, BED + 0.04, 0.0]);
    const z = ease(t, up - 0.6, up + 0.8);
    return { pos: mix3([0.1, 1.15, 5.0], [0.1, 1.3, 5.9], z), look: mix3([-0.1, 0.95, 0], [-0.1, 1.2, 0], z), fov: 32, focus: [0, 0.8, 0], blur: 0.55 };
  } };
};
const C2 = (h: string) => new THREE.Color(h);

const bud = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { seed: 9 }), f = makeSunflower(scene, [0, GROUND, 0], 1, 1), b1 = makeButterfly(scene, "#fff2a0", 2);
  const g1 = T.at("g01"), g2 = T.at("g02"), sp = makeSparkles(scene, 18, 6, [1.5, 1.1, 0.3], [0, 1.65, 0.3]);
  return { scene, update: (t) => {
    g0.update(t, 0, 0.92); b1(t, [mix(1.6, 0.72, ease(t, g2 - 1, g2 + 1)), 1.95, 0.2]);
    const k = 0.45 + 0.55 * ease(t, 0.2, g1 + 1.6) + 0.12 * (pop(t, g1 + 4.7, 0.45)), op = 0.27 * ease(t, g2 + 0.7, g2 + 2.1), sq = t > g2 + 2.45 && t < g2 + 3.7 ? Math.sin((t - g2 - 2.45) * 16) : 0;
    f.set(t, { h: 1.42 + 0.05 * ease(t, 0, 3), bud: k, open: op, tilt: mix(-0.75, -0.2, ease(t, g2 - 0.6, g2 + 0.8)), squeeze: sq });
    sp(t, 0.8 * ease(t, g2 + 1.6, g2 + 2.2));
    const c = ease(t, g1 + 0.6, g1 + 2.2), z = ease(t, g2 - 0.5, g2 + 1.0);
    return { pos: mix3(mix3([0.5, 1.5, 5.2], [0.2, 1.95, 2.9], c), [0.1, 1.86, 1.95], z), look: mix3(mix3([0, 1.2, 0], [0, 1.68, 0.05], c), [0, 1.62, 0.15], z), fov: 31, focus: mix3([0, 1.5, 0.15], [0, 1.6, 0.3], z), blur: mix(0.6, 0.32, z) };
  } };
};

const bloom = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { seed: 10 }), f = makeSunflower(scene, [0, GROUND, 0.05], 1, 1);
  const h1 = T.at("h01"), h2 = T.at("h02"), sp = makeSparkles(scene, 40, 7, [4, 2.2, 0.6], [0, 1.6, 0.4]), rings = makeRings(scene, 4, "#fff0a0", 1.7), b1 = makeButterfly(scene, "#ffb3cf", 2), b2 = makeButterfly(scene, "#c9b6ff", 5);
  rings.root.position.set(0, 1.68, -0.35);
  return { scene, update: (t) => {
    const k = 0.27 + 0.18 * ease(t, h1 + 1.1, h1 + 2.4) + 0.14 * ease(t, h1 + 2.7, h1 + 3.3) + 0.14 * ease(t, h1 + 3.5, h1 + 4.1) + 0.12 * ease(t, h1 + 4.3, h1 + 5), full = pop(t, h2 - 0.25, 0.5);
    g0.update(t, 0.2 + 0.8 * ease(t, h2 - 0.2, h2 + 0.5)); b1(t, [1.15, 2.0, 0.6]); b2(t, [-1.2, 1.35, 0.7]);
    const amp = T.amp("hima", t);
    f.set(t, { h: 1.47 + 0.05 * full, bud: 1.12 + 0.12 * full, open: mix(k, 1, full), face: pop(t, h2 - 0.12, 0.4), mood: t > T.end("h02") ? "happy" : "open", amp, tilt: mix(-0.2, -0.06, full), wave: ease(t, h2, h2 + 0.3), bend: 0.07 * Math.sin(t * 5) * full });
    rings.set(t, h2 - 0.1, 0.18, 1.0); sp(t, ease(t, h2 - 0.1, h2 + 0.3));
    const o = ease(t, h2 - 0.45, h2 + 0.25);
    return { pos: mix3(mix3([0.1, 1.86, 2.0], [-0.15, 1.75, 2.7], ease(t, 0, h2)), [0, 1.6, 4.9], o), look: mix3([0, 1.62, 0.15], [0, 1.45, 0], o), fov: 31, focus: [0, 1.6, 0.3], blur: mix(0.32, 0.6, o) };
  } };
};

const want = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { seed: 11 }), g = new Girl(scene), f = makeSunflower(scene, [0.5, GROUND, 0.42], 1, 1), i1 = T.at("i01"), i2 = T.at("i02");
  return { scene, update: (t) => {
    g0.update(t);
    // てを のばして くきを つかむ → 「まって！」で びっくり
    const grab = ease(t, i1 + 1.6, i1 + 2.4) * (1 - ease(t, i2 + 0.05, i2 + 0.3)), oh = t > i2, tug = grab * Math.sin(t * 9) * 0.05;
    g.root.position.set(mix(-0.75, -0.12, ease(t, i1 + 1.4, i1 + 2.2)) - 0.3 * ease(t, i2, i2 + 0.3), 0.05 + (oh && t < i2 + 0.35 ? 0.13 * Math.sin(((t - i2) / 0.35) * PI) : 0), 0.72); g.root.rotation.y = 1.1;
    g.pose(t, { amp: T.amp("girl", t), mood: oh ? "wow" : t < i1 + 1.4 ? "happy" : "open", yaw: -0.15, pitch: -0.12, l: mix3([-0.45, -0.1, 0.8], [0.05, -0.1 + tug, 1], grab), r: mix3([0.45, -0.1, 0.8], [-0.12, 0.05 - tug, 1], grab) });
    const amp = T.amp("hima", t), sc = ease(t, i1 + 2.3, i1 + 2.8);
    f.set(t, { h: 1.74, bud: 1.02, open: 1, face: 1, mood: amp > 0.1 ? "open" : sc > 0.3 ? "wow" : "happy", amp: Math.max(amp, oh ? amp : 0), yaw: -0.3 * sc, bend: 0.14 * ease(t, i1 + 2.2, i2) + tug * 1.5 + (oh ? 0.05 * Math.sin(t * 18) : 0), wave: oh ? 1.3 : 0 });
    const c = ease(t, i2 - 0.25, i2 + 0.15);
    return { pos: mix3([mix(-0.3, 0, t / i2), 1.5, 5.3], [0.2, 1.6, 4.5], c), look: mix3([-0.0, 1.27, 0.3], [0.12, 1.4, 0.3], c), fov: 31, focus: [0, 1.2, 0.7], blur: 0.55 };
  } };
};

const moshimo = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { others: false, seed: 12 }), b = makeBaba(scene), hold = grp(scene, [0, GROUND, 0.25]), f = makeSunflower(hold, [0, 0, 0], 1, 1, true);
  const hole = felt(scene, geoOnce("hole", () => ball(0.2, 0.012, 0.13, 28)), "#3c2418", { fuzz: 0.01 }, [0, BED + 0.01, 0.25]);
  const j1 = T.at("j01"), j2 = T.at("j02"), pull = j1 + 0.75;
  return { scene, update: (t) => {
    g0.update(t); g0.day(1 - 0.22 * ease(t, j1 + 1.6, j2));
    // すぽっと ぬける → だんだん しおれる → ぱたり
    const p = pop(t, pull, 0.5), w = ease(t, j1 + 1.7, T.end("j01") + 0.1), down = ease(t, T.end("j01") - 0.35, T.end("j01") + 0.35);
    hold.position.set(mix(0, -0.35, down), GROUND + 0.42 * p * (1 - down) + 0.05 * down, 0.25); hold.rotation.z = 0.05 * Math.sin(t * 7) * p * (1 - w) + 1.15 * down; hole.visible = p > 0.02;
    f.set(t, { h: 1.2, bud: 1, open: 1, face: 1, mood: t < pull ? "happy" : t < j1 + 1.7 ? "wow" : t > T.end("j01") ? "sleep" : "sad", bend: 1.45 * w - 0.3 * down, droop: w, dry: 0.85 * w, tilt: mix(-0.1, 0.2, w) });
    const c = ease(t, j2 - 0.7, j2 + 0.5), a = t - j2 - 1.8;
    b.root.position.set(mix(2.6, 0.72, ease(t, j2 - 0.7, j2 + 0.9)), 0, -0.42); b.root.rotation.y = -0.45; b.root.visible = t > j2 - 0.75;
    b.pose(t, { mood: "sad", pitch: 0.24, yaw: -0.18, l: [0.3, 0.1, 0.8], r: [-0.3, 0.1, 0.8], tear: a > 0 ? (a / 1.2) % 1.2 : 0 });
    return { pos: mix3([0.1, 1.35, 5.6], [0.0, 1.2, 4.5], c), look: mix3([0, 1.16, 0.1], [0.05, 0.85, 0], c), fov: 32, focus: mix3([0, 1, 0.3], [0.5, 0.9, 0], c), blur: 0.55 };
  } };
};

const promise = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { seed: 13 }), g = new Girl(scene), f = makeSunflower(scene, [0.78, GROUND, 0.5], 1, 1), k1 = T.at("k01"), k2 = T.at("k02");
  const sp = makeSparkles(scene, 24, 8, [2.6, 1.6, 0.4], [0.1, 1.5, 0.5]), b1 = makeButterfly(scene, "#ffb3cf", 2);
  return { scene, update: (t) => {
    g0.update(t); b1(t, [-1.35, 1.75, 0.5]);
    const vow = ease(t, k1 + 2.5, k1 + 2.8), nod = t > k1 + 0.1 && t < k1 + 0.9 ? Math.max(0, Math.sin((t - k1 - 0.1) * 7.8)) : 0;
    const look = ease(t, k2 + 0.4, k2 + 0.8), smell = ease(t, k2 + 1.25, k2 + 1.7) * (1 - ease(t, T.end("k02") - 0.55, T.end("k02") - 0.1)), joy = t > T.end("k02") - 0.3;
    g.root.position.set(-0.6 + 0.1 * smell, 0.05 + hopping(t, joy), 0.72); g.root.rotation.y = mix(0.25, 0.85, look); g.body.rotation.x = 0.16 * smell;
    g.pose(t, { amp: T.amp("girl", t), mood: smell > 0.4 || joy ? "happy" : "open", yaw: 0.1 * look, pitch: 0.28 * nod - 0.1 * look + 0.1 * smell, l: joy ? [-0.9, 0.7, 0.3] : mix3([-0.45, -0.8, 0.4], [0.25, 0.1, 0.95], Math.max(vow * (1 - look), smell)), r: joy ? [0.9, 0.7, 0.3] : mix3([0.45, -0.8, 0.4], [-0.25, 0.1, 0.95], Math.max(vow * (1 - look), smell)) });
    // ひまわりが、おじぎして かおを よせる
    f.set(t, { h: 1.4, bud: 1.0, open: 1, face: 1, mood: t > k1 + 2.4 ? "happy" : "open", bend: -0.5 * smell + (joy ? 0.08 * Math.sin(t * 6) : 0), yaw: -0.4 * look - 0.25 * smell, tilt: -0.08 + 0.1 * smell, wave: joy ? 1 : 0.2 * look });
    sp(t, ease(t, k2 + 1.4, k2 + 1.9));
    return { pos: [mix(-0.1, 0.12, t / T.dur), 1.42, mix(4.9, 4.2, ease(t, k2 - 0.4, k2 + 1.2))], look: [0.02, 1.2, 0.3], fov: 31, focus: [0, 1.2, 0.7], blur: 0.55 };
  } };
};

const gift = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { seed: 14 }), g = new Girl(scene), b = makeBaba(scene), f = makeSunflower(scene, [0, GROUND, -0.1], 1, 1), l1 = T.at("l01"), l2 = T.at("l02");
  const seeds = [0, 1, 2].map(() => makeSeed(scene, 0.3)), sp = makeSparkles(scene, 30, 9, [4.4, 2, 0.6], [0, 1.7, 0.5]);
  return { scene, update: (t) => {
    g0.update(t);
    const inn = ease(t, 0, 1.2), yay = t > l2 - 0.1, k = pop(t, l1 + 1.25, 0.5);
    b.root.position.set(mix(-3.2, -0.86, inn), 0.05 + 0.03 * Math.abs(Math.sin(t * 9)) * (1 - inn), 1.05); b.root.rotation.y = mix(1.4, 0.5, inn);
    b.pose(t, { amp: T.amp("baba", t), mood: T.amp("baba", t) > 0.1 && t < l1 + 1.2 ? "open" : "happy", yaw: 0.1, r: k > 0 ? [0.45, 0.25, 0.85] : undefined, l: k > 0 ? [0.1, 0.1, 0.95] : undefined });
    g.root.position.set(0.86, 0.05 + hopping(t, yay, 0.2), 1.05); g.root.rotation.y = -0.45;
    g.pose(t, { amp: T.amp("girl", t), mood: t > T.end("l02") || (t > l1 && t < l1 + 1.2) ? "happy" : k > 0 && !yay ? "wow" : "open", yaw: -0.15, l: yay ? [-0.7, 1, 0.3] : [-0.4, -0.7, 0.5], r: yay ? [0.7, 1, 0.3] : [0.4, -0.7, 0.5] });
    f.set(t, { h: 1.62, bud: 1.05, open: 1, face: 1, mood: "happy", bend: 0.09 * Math.sin(t * (yay ? 7 : 2.5)), wave: yay ? 1.2 : 0.2 });
    // 「たね」の そうぞう：ふわっと うかぶ
    seeds.forEach((s, i) => { s.root.visible = k > 0.02; s.root.scale.setScalar(Math.max(0.01, 0.5 * pop(t, l1 + 1.25 + i * 0.12, 0.45))); s.root.position.set((i - 1) * 0.3, 0.62 + 0.07 * Math.sin(t * 3 + i * 1.3) + (i === 1 ? 0.12 : 0), 1.75); s.root.rotation.z = 0.15 * Math.sin(t * 2 + i); s.set(t + i, "happy"); });
    sp(t, 0.6 * ease(t, l1 + 1.2, l1 + 1.6) + 0.4 * ease(t, l2, l2 + 0.2));
    return { pos: [0, 1.5, mix(5.9, 5.4, ease(t, 0, T.dur))], look: [0, 1.3, 0.3], fov: 32, focus: [0, 1.2, 1.1], blur: 0.6 };
  } };
};

const recap = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { others: false, seed: 15 }), at = T.at("m01"), X = [-1.75, -0.62, 0.58, 1.75];
  const s = makeSeed(scene, 0.95), p = makeSprout(scene, [X[1], BED, 0.1], 0.95), b = makeSunflower(scene, [X[2], GROUND, 0], 0.95, 4), f = makeSunflower(scene, [X[3], GROUND, 0], 1, 1), when = [at - 0.1, at + 1.6, at + 3.1, at + 4.5];
  const sp = makeSparkles(scene, 36, 10, [5, 2, 0.5], [0, 1.2, 0.4]);
  return { scene, update: (t) => {
    g0.update(t);
    const k = when.map((w) => pop(t, w, 0.5)), hop = (i: number) => 0.05 * Math.abs(Math.sin(t * 5 + i));
    s.root.visible = k[0] > 0; s.root.position.set(X[0], BED + 0.3 * k[0] + hop(0), 0.15); s.root.scale.setScalar(Math.max(0.01, 0.95 * k[0])); s.root.rotation.z = 0.1 * Math.sin(t * 3); s.set(t, "happy");
    p.set(t, { up: k[1], open: pop(t, when[1] + 0.25, 0.5), cap: 0, mood: "happy" });
    b.set(t, { h: 0.98 * k[2], bud: 0.95 * pop(t, when[2] + 0.15, 0.5), open: 0, tilt: -0.55 });
    f.set(t, { h: 1.35 * k[3], bud: 1.05 * k[3], open: Math.max(0, pop(t, when[3] + 0.15, 0.6)), face: pop(t, when[3] + 0.35, 0.4), mood: "happy", wave: ease(t, when[3] + 0.5, when[3] + 0.8) });
    sp(t, ease(t, when[3] + 0.3, when[3] + 0.7));
    return { pos: [mix(-0.25, 0.1, ease(t, 0, T.dur)), 1.35, 5.6], look: [0, 1.12, 0], fov: 32, focus: [0, 0.8, 0.1], blur: 0.55 };
  } };
};

const goodbye = (T: Timing): Shot => {
  const scene = new THREE.Scene(), g0 = makeGarden(scene, { colorful: true, seed: 16 }), g = new Girl(scene), b = makeBaba(scene), f = makeSunflower(scene, [0, GROUND, -0.15], 1.05, 1), n1 = T.at("n01"), by = T.at("n02") - 0.1;
  makePot(scene, [0, 0.05, 1.75], 0.85);
  const p = makeSprout(scene, [0, 0.38, 1.75], 0.62), sp = makeSparkles(scene, 40, 11, [5.6, 2.4, 0.6], [0, 1.9, 0.5]), b1 = makeButterfly(scene, "#ffb3cf", 2), b2 = makeButterfly(scene, "#fff2a0", 5);
  makeBloom(scene, [2.75, 0.02, 0.4], "cosmos", "#e86aa8", "#ffb4d4", 0.62, 31); makeBloom(scene, [-2.75, 0.02, 0.4], "cosmos", "#fff6f8", "#ffffff", 0.58, 32);
  return { scene, update: (t) => {
    g0.update(t); b1(t, [1.75, 1.95, 0.9]); b2(t, [-1.8, 2.0, 0.9]);
    const w = t > by;
    g.root.position.set(0.8, 0.05 + hopping(t, w), 1.35); g.root.rotation.y = -0.12;
    g.pose(t, { mood: w ? "happy" : "open", yaw: w ? 0 : -0.25 * Math.sin((t - n1) * 1.8), pitch: w ? 0 : 0.1, roll: w ? 0 : 0.08, r: w ? wave(t, 1) : [0.5, -0.8, 0.3], l: [-0.55, -0.7, 0.4] });
    b.root.position.set(-0.8, 0.05, 1.3); b.root.rotation.y = 0.12;
    b.pose(t, { mood: "happy", yaw: w ? 0 : 0.2, l: w ? wave(t + 0.2, -1) : undefined });
    f.set(t, { h: 1.58, bud: 1.05, open: 1, face: 1, mood: w && t < T.end("n02") ? "open" : "happy", amp: T.amp("hima", t), bend: 0.08 * Math.sin(t * (w ? 6 : 2)), wave: w ? 1.3 : 0.2 });
    p.set(t, { up: 1, open: pop(t, n1 + 1.8, 0.6), cap: 0, mood: "happy" });
    sp(t, ease(t, by, by + 0.3));
    return { pos: [0, 1.55, mix(6.5, 5.9, ease(t, 0, T.dur))], look: [0, 1.24, 0.2], fov: 32, focus: [0, 1.1, 1.3], blur: 0.6 };
  } };
};

export const SCENES = { garden, title, seed, under, sprout, grow, bud, bloom, want, moshimo, promise, gift, recap, goodbye };
export type SceneId = keyof typeof SCENES;
/** うごきが はやい ばめんは 24コマ、ほかは 人形アニメらしく 12コマ */
export const ON_ONES: SceneId[] = [];
