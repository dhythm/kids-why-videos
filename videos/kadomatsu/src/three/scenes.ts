// 12の ばめん。t は ばめんの はじめからの びょう。じかんは ぜんぶ せりふに あわせる
import * as THREE from "three";
import { ball, clamp01, ease, felt, geoOnce, grp, mix, mix3, place, merge, pop, rng, tube, type V3 } from "./kit";
import { Girl, makeMoya, makeToshigami, riceEar } from "./puppets";
import { bamboo, cloud, lights, makeBare, makeHome, makePine, makeRings, makeShrine, makeSnowfall, makeSparkles, makeTown, makeTwist, sky, snowGround, table } from "./sets";
import type { Cam } from "./stage";
import type { Timing } from "./timing";

export type Shot = { scene: THREE.Scene; update: (t: number) => Cam };
const PI = Math.PI;
/** ぴょこぴょこ ふる て */
const wave = (t: number, side: number): V3 => [side * (0.95 + 0.3 * Math.sin(t * 11)), 0.75, 0.45];

const gate = (T: Timing): Shot => {
  const scene = new THREE.Scene(), home = makeHome(scene), g = new Girl(scene);
  const see = T.at("a02") - 0.55;
  return { scene, update: (t) => {
    home.update(t); home.open(0);
    home.kado.forEach((k) => k.pose(t));
    // みぎから てくてく。かどまつに きづいて ぴょん
    const w = ease(t, 0.2, 5.2), hit = t > see && t < see + 0.4 ? Math.sin(((t - see) / 0.4) * PI) : 0;
    g.root.position.set(mix(5.2, -0.45, w), 0.22 * hit, mix(2.0, 1.25, w));
    g.root.rotation.y = mix(-PI / 2 + 0.35, -0.75, ease(t, 4.6, 5.4)) ;
    g.pose(t, { amp: T.amp("girl", t), walk: w > 0 && w < 1 ? w * 7 : undefined, mood: t > see && t < see + 0.8 ? "wow" : t > T.end("a02") ? "happy" : "open", yaw: -0.12 * ease(t, 5, 5.6), l: t > see ? [-0.8, 0.5 + 0.08 * Math.sin(t * 8), 0.6] : undefined, r: t > see ? [0.7, 0.4 + 0.08 * Math.sin(t * 8), 0.6] : undefined });
    const d = ease(t, 0, 4.5), c = ease(t, see - 0.3, see + 0.7);
    return { pos: mix3(mix3([1.6, 1.9, 10.2], [0.2, 1.6, 8.0], d), [-0.35, 1.35, 5.9], c), look: mix3(mix3([0.2, 1.75, 0], [0, 1.6, 0], d), [-0.95, 1.12, 0.3], c), fov: 30, focus: mix3([0, 1, 0.6], [-0.9, 1, 0.8], c) };
  } };
};

const title = (T: Timing): Shot => {
  const scene = new THREE.Scene(), home = makeHome(scene, { seed: 2 }), g = new Girl(scene);
  g.root.position.set(0, 0, 1.3); g.root.scale.setScalar(1.05);
  const at = T.at("b01");
  return { scene, update: (t) => {
    home.update(t);
    home.kado.forEach((k) => k.pose(t));
    const a = T.amp("girl", t);
    // みぎの かどまつ → うえの しめなわ → 「なあに？」と こっちを みる
    const q = ease(t, at + 1.5, at + 1.9);
    g.pose(t, { amp: a, yaw: mix(0.5 * ease(t, 0, 0.4) - 0.9 * ease(t, at + 0.7, at + 1.1), 0, q), pitch: -0.1, roll: 0.14 * q, l: mix3([-0.5, -1, 0.2], [-0.8, 0.15, 0.7], q), r: mix3([0.5, -1, 0.2], [0.8, 0.15, 0.7], q) });
    return { pos: [0, 1.75, mix(7.6, 7.1, ease(t, 0, T.dur))], look: [0, 2.5, 0], fov: 32, focus: [0, 1.4, 0.8], blur: 0.6 };
  } };
};

const cloudShot = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  sky(scene, "#4fa8f0", "#d9f0fb", [20, 60]);
  lights(scene, { sun: [-4, 7, 7], color: "#ffe7c2", ground: "#ffe0c0", span: 5 });
  const cs = ([[-4.6, -0.2, -4, 1.3], [4.8, 0.6, -5, 1.4], [-2.2, 3.7, -8, 1.5], [3.4, -1.3, -2.5, 1.1], [-3.6, -1.7, -1.5, 1.0], [6.5, 3.4, -10, 1.8], [-8, 2.2, -10, 1.7]] as const).map(([x, y, z, s]) => cloud(scene, [x, y, z], s));
  const x0 = cs.map((c) => c.position.x), a = makeToshigami(scene), sp = makeSparkles(scene, 26, 4, [5.4, 3, 1.4], [0, 1.2, 0.4]);
  // うしろから のぼる おひさま
  const sun = felt(scene, geoOnce("hi", () => ball(1.5, 1.5, 0.3, 40)), "#ff9a5a", { fuzz: 0.05, dens: 0.4 }, [-2.9, -1, -13]);
  return { scene, update: (t) => {
    const k = ease(t, 0.2, 2.6), hi = T.at("c02");
    sun.position.y = mix(-1.5, 3.6, ease(t, 0, 5));
    cs.forEach((c, i) => (c.position.x = x0[i] - t * (0.09 + 0.03 * i)));
    a.root.position.set(mix(3.4, 0, k), mix(2.9, 0.3, k) + 0.07 * Math.sin(t * 2.2), mix(-6, 0, k)); a.root.rotation.y = mix(-0.7, 0, k);
    const go = t > hi - 0.15;
    a.pose(t, { amp: T.amp("toshi", t), mood: go ? "open" : "happy", r: go ? [0.6, 0.75 + 0.15 * Math.sin(t * 8), 0.45] : undefined, l: go ? [-0.8, 0.2, 0.5] : undefined, roll: go ? 0.05 * Math.sin(t * 4) : 0 });
    sp(t, ease(t, 2.4, 3.4));
    return { pos: mix3([0.2, 1.2, 6.6], [0, 1.15, 5.1], ease(t, 1, T.dur)), look: [0, 1.2, 0], fov: 31, focus: [0, 1, 0.4], blur: 1.1 };
  } };
};

const town = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  makeTown(scene);
  const a = makeToshigami(scene), fall = makeSnowfall(scene, 90, 8, [12, 8, 8], [0, 2, 5]);
  a.root.scale.setScalar(1.15);
  return { scene, update: (t) => {
    fall(t);
    const s = Math.sin(t * 1.15);
    a.root.position.set(1.5 * s, 2.65 + 0.12 * Math.sin(t * 2.3), 4.6); a.root.rotation.y = 0.35 * Math.cos(t * 1.15);
    // きょろきょろ。てを おでこに
    a.pose(t, { amp: T.amp("toshi", t), yaw: 0.6 * Math.sin(t * 2.6), pitch: 0.16, roll: 0.12 * Math.sin(t * 1.3), l: [-0.5, 0.75, 0.75] });
    return { pos: [0, 6.3, mix(11.6, 11.0, ease(t, 0, T.dur))], look: [0, 3.3, 3], fov: 34, focus: [0, 3.6, 4.8], blur: 0.8 };
  } };
};

const sign = (T: Timing): Shot => {
  const scene = new THREE.Scene(), home = makeHome(scene, { seed: 3 }), a = makeToshigami(scene);
  const rings = [-1, 1].map((s) => { const r = makeRings(scene, 6, "#fff0a0", 1.5); r.root.position.set(s * 1.62, 1.3, 0.5); return r; });
  const sp = makeSparkles(scene, 34, 6, [6, 2.8, 0.6], [0, 1.5, 1.0]);
  const at = T.at("e01"), find = T.at("e03") - 0.1;
  return { scene, update: (t) => {
    home.update(t);
    const amp = T.amp("matsu", t), wake = pop(t, at - 0.5, 0.5);
    home.kado.forEach((k) => k.pose(t, { face: wake, amp, hop: ease(t, at - 0.1, at) * (1 - 0.55 * ease(t, T.end("e01") + 0.6, T.end("e01") + 1.2)), mood: amp > 0.1 || t > T.end("e01") ? "happy" : "open" }));
    rings.forEach((r) => r.set(t, at, 0.38, 1.1));
    sp(t, ease(t, at, at + 0.4));
    // そらから としがみさまが みつけて おりてくる
    const k = ease(t, find - 2.2, find + 0.9);
    a.root.position.set(mix(4.6, 0.1, k), mix(5.4, 0.75, k) + 0.06 * Math.sin(t * 2.4), mix(-0.5, 1.5, k)); a.root.rotation.y = -0.6 * (1 - k); a.root.visible = k > 0;
    a.root.scale.setScalar(0.95);
    a.pose(t, { amp: T.amp("toshi", t), mood: t > find && t < find + 0.7 ? "wow" : t > T.end("e03") ? "happy" : "open", yaw: -0.5 * ease(t, find, find + 0.3) * (1 - ease(t, find + 1.1, find + 1.5)), l: t > find ? [-1, 0.3, 0.5] : undefined, r: t > find ? [0.8, 0.6, 0.4] : undefined });
    const o = ease(t, T.end("e01") + 0.5, T.at("e02") + 1.6);
    return { pos: mix3([0, 1.1, 6.3], [0, 1.65, 7.9], o), look: mix3([0, 1.35, 0], [0, 1.95, 0], o), fov: 32, focus: [0, 1, 0.6], blur: 0.7 };
  } };
};

const pine = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  sky(scene, "#6db8ee", "#e6f3fb", [16, 46]);
  lights(scene, { sun: [-4.5, 7, 7], color: "#ffe9cb", ground: "#c9cfe0", span: 8, at: [3, 0.5, 0] });
  snowGround(scene, 9);
  const p = makePine(scene, [-0.75, 0, 0], 1.0), g = new Girl(scene);
  makeBare(scene, [2.0, 0, -1.4], 1.5, 1.3); makeBare(scene, [-3.4, 0, -2.2], 1.6, 2.7); makeBare(scene, [4.2, 0, -3.8], 1.7, 4.1); makeBare(scene, [-5.5, 0, -4], 1.7, 5.2);
  // たけは もうひとつの ばしょ（みぎ）で のびる
  const X = 8.4, r = rng(14);
  const take = Array.from({ length: 11 }, (_, i) => {
    const h = grp(scene, [X - 0.2 + (i - 5) * 0.62 + r(-0.12, 0.12), 0, i % 2 ? -1.3 : -0.4 - r(0, 0.3)]);
    const b = bamboo(h, 4.6, 0.12 + (i % 3) * 0.012, [0, 0, 0], 0.2);
    // さきは たけのこの ように とがる
    felt(h, geoOnce("tip", () => new THREE.ConeGeometry(0.15, 0.62, 20)), "#9cc765", { fuzz: 0.012 }, [0, 4.72, 0]);
    const leaf = tube([[0, 0, 0], [0.14, 0.03, 0], [0.32, -0.03, 0]], [0.008, 0.032, 0.003], 8, 6).scale(1, 0.5, 1);
    const its = Array.from({ length: 46 }, (_, k) => ({ geo: leaf, m: place([0, 1.75 + (k / 46) * 2.8, 0], [0, k * 2.4, r(-0.6, 0.15)], r(1.4, 2.1)), color: new THREE.Color(["#5fa84a", "#7cc05a", "#4b9446"][k % 3]) }));
    felt(h, merge(its), "#ffffff", { vc: true, fuzz: 0 });
    return { h, b, d: r(0, 0.6), k: r(0.86, 1.08) };
  });
  const fall = makeSnowfall(scene, 170, 11, [16, 6, 7], [3.5, 0, 1]);
  g.root.scale.setScalar(1.05);
  const cut = T.at("f02") - 0.4, up = T.at("f02") + 0.6;
  return { scene, update: (t) => {
    fall(t);
    if (t < cut) {
      g.root.position.set(1.05, 0, 1.3); g.root.rotation.y = -0.5;
      const cold = t < T.at("f01") + 2.4;
      g.pose(t, { yaw: -0.25, pitch: -0.18, mood: cold ? "open" : "happy", l: cold ? [0.35, -0.3, 0.9] : [-0.8, 0.6, 0.5], r: cold ? [-0.35, -0.3, 0.9] : [0.7, 0.4, 0.5] });
      g.root.position.x += cold ? 0.012 * Math.sin(t * 40) : 0;
      p.rotation.z = 0.008 * Math.sin(t * 1.4);
      return { pos: mix3([0.9, 1.6, 7.4], [0.4, 1.75, 6.3], ease(t, 0, cut)), look: [0.05, 1.68, 0], fov: 32, focus: [-0.2, 1.5, 0.6] };
    }
    // ぐんぐん！ こどもも いっしょに せのび
    take.forEach(({ h, d, k }, i) => { const q = 0.12 + 0.88 * ease(t, up + d, up + d + 1.9); h.position.y = -4.7 * k * (1 - q); h.scale.setScalar(k); h.rotation.z = 0.012 * Math.sin(t * 1.6 + i); });
    const q = ease(t, up + 0.2, up + 1.8), j = t > up + 1.9 ? Math.abs(Math.sin((t - up - 1.9) * 5.5)) : 0;
    g.root.position.set(X, 0.14 * j, 1.3); g.root.rotation.y = 0; g.root.scale.set(1.05 - 0.04 * q, 1.05 + 0.1 * q, 1.05);
    g.pose(t, { mood: t > up + 1.5 ? "happy" : "open", l: mix3([-0.5, -1, 0.2], [-0.85, 1, 0.3], q), r: mix3([0.5, -1, 0.2], [0.85, 1, 0.3], q), pitch: -0.12 * q });
    return { pos: mix3([X + 0.2, 1.3, 6.4], [X, 1.75, 7.2], ease(t, cut, up + 2)), look: mix3([X, 1.35, 0], [X, 1.8, 0], ease(t, cut, up + 2)), fov: 32, focus: [X, 1.1, 1], blur: 0.8 };
  } };
};

const straw = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  sky(scene, "#ffdca8", "#fff0d0");
  lights(scene, { sun: [-4, 6, 5], span: 4, amb: 1.7 });
  felt(scene, new THREE.PlaneGeometry(16, 9), "#ffe2b0", { fuzz: 0.02, dens: 0.4 }, [0, 2, -3]);
  for (let i = 0; i < 27; i++) felt(scene, geoOnce("wdot", () => ball(0.13, 0.13, 0.03, 16)), ["#ffc58a", "#ffb0b8", "#bfe0b0"][i % 3], { fuzz: 0.012 }, [-5.4 + (i % 9) * 1.35 + (Math.floor(i / 9) % 2) * 0.65, 0.7 + Math.floor(i / 9) * 1.15, -2.95]);
  const desk = grp(scene); desk.scale.x = 0.52; table(desk);
  // つくえの おくに たつ（こしから したは つくえの ふちで かくれる）
  const g = new Girl(scene); g.root.position.set(0, -0.66, -1.55); g.root.scale.setScalar(1.3);
  // いねの たば
  const ine = grp(scene, [-1.0, 0, -0.35]), r = rng(8);
  const st = tube([[0, 0, 0], [0.01, 0.35, 0], [0, 0.7, 0]], [0.012, 0.011, 0.009], 5, 5);
  felt(ine, merge(Array.from({ length: 90 }, (_, i) => { const a = i * 2.4, q = Math.sqrt(i / 90) * 0.11; return { geo: st, m: place([Math.cos(a) * q, 0, Math.sin(a) * q], [Math.sin(a) * q * 1.5, 0, -Math.cos(a) * q * 1.5]), color: new THREE.Color(["#e8c678", "#d9b05c", "#c9b25c"][i % 3]) }; })), "#ffffff", { vc: true, fuzz: 0 });
  felt(ine, geoOnce("tie", () => new THREE.TorusGeometry(0.125, 0.035, 10, 32).rotateX(PI / 2)), "#e8564a", { fuzz: 0.01 }, [0, 0.33, 0]);
  for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 0.05 + 0.05 * (i / 13); riceEar(ine, [Math.cos(a) * q, 0.4, Math.sin(a) * q], [0, -a + r(-0.2, 0.2), 0], 0.95); }
  // なわ
  const rope = makeTwist(scene, { len: 1.35, r0: 0.075, r1: 0.105, sag: 0, strands: 3 });
  const sp = makeSparkles(scene, 22, 3, [3.4, 1.6, 0.4], [0, 0.8, -0.3]);
  const g2 = T.at("g02"), g3 = T.at("g03"), done = g3 + 3.1;
  return { scene, update: (t) => {
    const k = pop(t, g2 - 0.1, 0.55), off = ease(t, g3 - 0.55, g3 - 0.15);
    ine.visible = k > 0 && off < 1; ine.scale.setScalar(Math.max(0.01, k * (1 - off) * 1.15)); ine.rotation.y = 0.35 * Math.sin(t * 1.6);
    const n = pop(t, g3 - 0.35, 0.5), tw = ease(t, g3 + 0.05, done);
    rope.mesh.visible = n > 0;
    const yank = t > done && t < done + 0.5 ? Math.sin((t - done) * 26) * 0.03 : 0;
    rope.mesh.position.set(0, 0.2 + 0.02 * Math.sin(t * 9) * (1 - tw) + yank, -1.14); rope.mesh.scale.set(Math.max(0.01, n) * (1.08 - 0.08 * tw), Math.max(0.01, n), Math.max(0.01, n));
    rope.twist(Math.round(tw * 45) / 10);
    const ask = t < g2 - 0.2, hold = n > 0, w = hold && t < done ? 0.12 * Math.sin(t * 13) : 0;
    g.pose(t, { amp: T.amp("girl", t), mood: t > done ? "happy" : "open", roll: ask ? 0.14 : 0, yaw: !ask && !hold ? -0.45 : 0, pitch: ask ? -0.05 : t > done ? 0 : 0.14, l: hold ? [-1.25, -0.3 + w, 1.05] : ask ? [0.18, 0.05, 1] : [-0.7, -0.3, 0.8], r: hold ? [1.25, -0.3 - w, 1.05] : [0.7, -0.5, 0.8] });
    sp(t, ease(t, done, done + 0.3));
    return { pos: [mix(-0.25, 0.2, t / T.dur), 1.3, mix(4.0, 3.2, ease(t, g3 - 0.5, g3 + 0.8))], look: [0, 0.74, -0.6], fov: 30, focus: [0, 0.5, -1.0], blur: 0.8 };
  } };
};

const shrine = (T: Timing): Shot => {
  const scene = new THREE.Scene(), s = makeShrine(scene), g = new Girl(scene), sp = makeSparkles(scene, 34, 9, [4.4, 3, 0.8], [0, 1.9, 0.3]);
  g.root.position.set(0, 0, 1.5);
  return { scene, update: (t) => {
    s.update(t);
    // とりいを みあげて ぺこり
    const b = ease(t, T.at("h01") + 2.0, T.at("h01") + 2.5) * (1 - ease(t, T.at("h01") + 3.3, T.at("h01") + 3.8)), tn = ease(t, T.end("h01") - 1.3, T.end("h01") - 0.6);
    g.root.rotation.y = mix(PI - 0.5, 2 * PI - 0.1, tn); g.root.rotation.x = 0; g.body.rotation.x = 0.55 * b;
    g.pose(t, { pitch: -0.25 * (1 - b) * (1 - tn), mood: tn > 0.5 ? "happy" : "open", l: tn > 0.5 ? [-0.9, 0.7, 0.3] : [-0.35, -1, 0.35], r: tn > 0.5 ? [0.9, 0.7, 0.3] : [0.35, -1, 0.35] });
    sp(t, ease(t, T.at("h01") + 1.6, T.at("h01") + 2.2));
    const k = ease(t, 0, 3.2);
    return { pos: mix3([0.7, 2.8, 4.7], [0.35, 1.75, 9.1], k), look: mix3([0.2, 3.0, -0.5], [0, 1.62, -0.3], k), fov: 32, focus: mix3([0.2, 2.4, -0.3], [0, 1.4, 1], k), blur: 0.8 };
  } };
};

const moya = (T: Timing): Shot => {
  const scene = new THREE.Scene(), home = makeHome(scene, { seed: 4 }), m = makeMoya(scene);
  const rings = makeRings(scene, 5, "#ffe9a0", 2.1); rings.root.position.set(0.1, 1.75, 0.35);
  const sp = makeSparkles(scene, 26, 5, [2.6, 2.2, 0.5], [0, 2, 0.3]);
  const i2 = T.at("i02"), hit = T.at("i03") + 0.05;
  return { scene, update: (t) => {
    home.update(t); home.open(0);
    home.kado.forEach((k) => k.pose(t, { face: 1, mood: t > hit ? "happy" : "open", hop: ease(t, hit, hit + 0.2) }));
    // しのびよる → とびかかる → ぽよーん
    const sneak = ease(t, i2 - 0.9, i2 + 0.2), jump = ease(t, hit - 0.45, hit), fly = Math.max(0, t - hit);
    let p = mix3([4.4, 1.0, 2.2], [1.75, 1.5, 1.7], sneak);
    p = mix3(p, [0.15, 1.75, 0.75], jump);
    p[1] += 0.08 * Math.sin(t * 5) * (1 - jump);
    const stick = 0.22, f = Math.max(0, fly - stick);
    if (f > 0) p = [0.15 + f * 2.1, 1.75 + 3.0 * f - 0.55 * f * f, 0.75 + 0.5 * f];
    m.root.position.set(...p); m.root.visible = sneak > 0 && p[1] < 7;
    m.root.rotation.z = -f * 7 + 0.1 * Math.sin(t * 4) * (1 - jump); m.root.rotation.y = mix(-0.45, -0.15, jump);
    m.pose(t, { amp: T.amp("moya", t), mood: t > hit ? "wow" : "open", squash: t > hit && f <= 0 ? Math.sin((fly / stick) * PI) : 0 });
    rings.set(t, hit, 0.16, 0.9); sp(t, 0.6 * ease(t, 1.5, 2.2) * (1 - ease(t, i2 - 1, i2)) + ease(t, hit, hit + 0.2));
    home.shime.root.scale.setScalar(1 + 0.14 * (fly > 0 ? Math.exp(-fly * 4) * Math.cos(fly * 20) : 0));
    const o = ease(t, i2 - 1.1, i2 - 0.1);
    return { pos: mix3([0.15, 2.5, mix(3.0, 2.75, ease(t, 0, 4))], [0.1, 1.75, 6.6], o), look: mix3([0, 2.62, -0.6], [0.15, 1.75, 0], o), fov: 32, focus: mix3([0, 2.75, -0.5], [0.4, 1.6, 0.9], o), blur: mix(0.7, 0.9, o) };
  } };
};

const visit = (T: Timing): Shot => {
  const scene = new THREE.Scene(), home = makeHome(scene, { seed: 5 }), a = makeToshigami(scene), g = new Girl(scene);
  const sp = makeSparkles(scene, 40, 7, [6, 3, 1], [0, 1.7, 0.8]);
  const open = T.at("j02") - 0.75;
  g.root.scale.setScalar(1.05);
  return { scene, update: (t) => {
    home.update(t); home.open(pop(t, open, 0.5));
    home.kado.forEach((k) => k.pose(t, { face: 1, mood: "happy", hop: 0.4 + 0.6 * ease(t, open, open + 0.3) }));
    const k = ease(t, 0, 2.2);
    a.root.position.set(mix(4.4, 1.0, k), 0.42 + 0.06 * Math.sin(t * 2.4), mix(2.8, 1.35, k)); a.root.scale.setScalar(0.92); a.root.rotation.y = mix(-0.9, -0.55, k);
    const hi = t > open + 0.4;
    a.pose(t, { amp: T.amp("toshi", t), mood: hi ? "happy" : "open", yaw: hi ? -0.1 : 0.25, pitch: hi ? 0.1 : -0.08, l: [-0.7, 0.1 + 0.1 * Math.sin(t * 5), 0.6] });
    const o = ease(t, open + 0.15, open + 0.75);
    g.root.position.set(-0.4, 0.09 * Math.abs(Math.sin(t * 7)) * (t > T.at("j02") ? 1 : 0), mix(-1.9, 0.15, o)); g.root.visible = o > 0; g.root.rotation.y = 0.42;
    g.pose(t, { amp: T.amp("girl", t), mood: t > T.end("j02") ? "happy" : "open", walk: o > 0 && o < 1 ? o * 2 : undefined, l: [-0.8, 0.55, 0.5], r: [0.8, 0.55, 0.5], yaw: 0.1 });
    sp(t, ease(t, open, open + 0.4));
    return { pos: mix3([0.3, 1.6, 7.4], [0.1, 1.5, 6.3], ease(t, 0, T.dur)), look: [0.05, 1.6, 0], fov: 31, focus: [0.3, 1.1, 1.0], blur: 0.7 };
  } };
};

const recap = (T: Timing): Shot => {
  const scene = new THREE.Scene(), home = makeHome(scene, { seed: 6 }), cut = T.at("k02") - 0.35;
  const rings = makeRings(scene, 5, "#fff0a0", 1.2); rings.root.position.set(-1.62, 1.2, 0.5);
  const sp = makeSparkles(scene, 30, 8, [2.4, 1.3, 0.3], [0, 2.75, -0.2]);
  return { scene, update: (t) => {
    home.update(t); home.open(0);
    home.kado.forEach((k) => k.pose(t, { face: 1, mood: Math.floor(t * 1.3) % 2 ? "happy" : "open", hop: 0.6, amp: t > T.at("k01") + 0.7 && t < T.at("k01") + 1.7 ? 0.5 + 0.5 * Math.sin(t * 14) : 0 }));
    rings.set(t, T.at("k01") + 0.7, 0.4, 1.2); sp(t, t > cut ? 1 : 0);
    if (t < cut) return { pos: [mix(-1.1, -1.4, t / cut), 1.25, 4.6], look: [-1.5, 1.28, 0], fov: 32, focus: [-1.62, 1, 0.3], blur: 0.8 };
    return { pos: [mix(-0.25, 0.25, (t - cut) / (T.dur - cut)), 2.45, 2.9], look: [0, 2.5, -0.6], fov: 32, focus: [0, 2.75, -0.5], blur: 0.7 };
  } };
};

const goodbye = (T: Timing): Shot => {
  const scene = new THREE.Scene(), home = makeHome(scene, { seed: 7 }), a = makeToshigami(scene), g = new Girl(scene), m = makeMoya(scene);
  const sp = makeSparkles(scene, 36, 10, [7, 2.4, 0.8], [0, 2.4, 0.4]);
  g.root.position.set(-0.56, 0, 1.2); g.root.scale.setScalar(1); g.root.rotation.y = 0.05;
  m.root.scale.setScalar(0.5);
  const by = T.at("l02") - 0.1;
  return { scene, update: (t) => {
    home.update(t); home.open(1);
    const w = t > by;
    home.kado.forEach((k) => k.pose(t, { face: 1, mood: "happy", hop: w ? 1 : 0.4 }));
    a.root.position.set(0.56, 0.36 + 0.07 * Math.sin(t * 2.4), 1.0); a.root.scale.setScalar(0.82); a.root.rotation.y = -0.05;
    a.pose(t, { amp: T.amp("toshi", t), mood: w && t < T.end("l02") ? "open" : "happy", l: w ? [-0.6, -0.4, 0.6] : [-0.6, -0.8, 0.4], r: w ? wave(t, 1) : undefined, roll: w ? 0.06 * Math.sin(t * 5) : 0 });
    // あたりを さがす しぐさ
    g.pose(t, { mood: w ? "happy" : "open", yaw: w ? 0 : 0.45 * Math.sin(t * 2.2), l: w ? wave(t + 0.2, -1) : [-0.45, 0.85, 0.7], r: [0.5, -1, 0.2] });
    g.root.position.y = w ? 0.07 * Math.abs(Math.sin(t * 6)) : 0;
    // もやもやは、やねの うえから こっそり
    const k = ease(t, 1.2, 1.8) * (1 - ease(t, 3.0, 3.4));
    const q = clamp01(k); m.root.visible = q > 0; m.root.position.set(2.45, mix(2.9, 4.0, q), -1.7); m.pose(t, {}); m.root.scale.multiplyScalar(0.62);
    sp(t, ease(t, by, by + 0.3));
    return { pos: [0.05, 1.7, mix(7.6, 6.9, ease(t, 0, T.dur))], look: [0.05, 1.8, 0], fov: 32, focus: [0, 1.1, 1.0], blur: 0.7 };
  } };
};

export const SCENES = { gate, title, cloud: cloudShot, town, sign, pine, straw, shrine, moya, visit, recap, goodbye };
export type SceneId = keyof typeof SCENES;
/** うごきが はやい ばめんは 24コマ、ほかは 人形アニメらしく 12コマ */
export const ON_ONES: SceneId[] = [];
