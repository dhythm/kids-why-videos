// 13の ばめん。t は ばめんの はじめからの びょう。じかんは ぜんぶ せりふに あわせる
import * as THREE from "three";
import { ball, clamp01, ease, ell, felt, geoOnce, glow, grp, join, mix, mix3, pop, rng, sculpt, tube, type V3 } from "./kit";
import { Fish, Girl, Hippo, PoopKun, poopGeo } from "./puppets";
import { bag, Bird, cup, foam, label, lights, savanna, Shower, sky, Splash, table, tiles, toiletSeat, uchiwa, umbrella } from "./sets";
import type { Cam } from "./stage";
import type { Timing } from "./timing";

export type Shot = { scene: THREE.Scene; update: (t: number) => Cam };
const PI = Math.PI;
/** はやく ふる しっぽ（1びょうに なんかい）。きもち よく ギザギザ */
const buzz = (t: number, hz = 5.3) => Math.sin(t * hz * 2 * PI);
const REAR: V3 = [0, 1.05, -1.35];
/** カバの なかの ばしょ → せかい */
const world = (root: V3, yaw: number, p: V3): V3 => [root[0] + p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw), root[1] + p[1], root[2] - p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw)];

const river = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  const { water, clouds } = savanna(scene, { river: [-4.2, 12], seed: 3, clear: 0 });
  lights(scene, { sun: [-5, 8, 6] });
  const h = new Hippo(scene), b = new Bird(scene), sp = new Splash(scene, 90, 5, -0.15);
  const f1 = foam(scene, 0.68, [0, -0.13, 0.75]), f2 = foam(scene, 1, [0, -0.15, 0.1]);
  const up = T.at("a02") + 0.05;
  return { scene, update: (t) => {
    const k = pop(t, up, 0.75), out = ease(t, up, up + 0.4);
    h.root.position.set(0, mix(-1.7, -0.72, k) + 0.03 * Math.sin(t * 2), 0);
    const look = ease(t, 1.0, 1.4) - 2 * ease(t, 2.4, 2.8) + ease(t, up - 0.5, up - 0.2);
    h.pose(t, { ear: t < up - 0.3 ? (Math.sin(t * 2.2) > 0 ? 1 : 0.1) : out * (t < up + 1.2 ? 1 : 0), yaw: look * 0.3, mouth: out * (1 - 0.85 * ease(t, T.end("a02") + 0.1, T.end("a02") + 0.6)), pitch: -0.1 * out, mood: t > T.end("a02") + 0.2 ? "happy" : "open" });
    water.update(t, 0.25 + 1.3 * Math.exp(-Math.max(0, t - up) * 1.1) * out);
    sp.update(t - up);
    const w = Math.max(0, t - up);
    f1.scale.setScalar(mix(1 + 0.03 * Math.sin(t * 3), 1.65, out)); f2.scale.setScalar(1.7 + w * 1.6); f2.visible = w > 0 && w < 2.2;
    f2.scale.y = Math.max(0.01, 1.4 - w * 0.6);
    // とりさんは あたまの うえ。びっくり して とびあがる
    const hy = h.root.position.y + h.head.position.y;
    const fly = ease(t, up, up + 0.35) * (1 - ease(t, up + 1.5, up + 2.1));
    b.root.position.set(Math.sin(t * 5) * 0.3 * fly + look * 0.12, hy + 0.5 + fly * 1.0, 0.95); b.pose(t, fly);
    clouds.forEach((c, i) => (c.position.x += 0 * i));
    const d = ease(t, 0, up);
    return { pos: mix3(mix3([1.6, 0.95, 7.3], [0.5, 0.7, 5.6], d), [-0.6, 1.15, 6.6], out), look: mix3([0, 0.5, 0.4], [0, 0.62, 0.6], out), fov: 30, focus: [0, 0.4, 1.3] };
  } };
};

/** おかの うえの カバ（turn / spin で つかう） */
const bank = (o: { seed: number; clear?: number; at?: [number, number]; keep?: [number, number][]; river?: [number, number] }) => {
  const scene = new THREE.Scene();
  const s = savanna(scene, { river: o.river ?? [-8.5, -4.2], seed: o.seed, clear: o.clear ?? 2.5, at: o.at, keep: o.keep });
  lights(scene, { sun: [-5, 8, 7] });
  return { scene, ...s };
};

const turn = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 5 });
  const h = new Hippo(scene), b = new Bird(scene);
  const a = T.at("b01") + 0.35, e = T.end("b01") - 0.2;
  return { scene, update: (t) => {
    const k = ease(t, a, e);
    const yaw = 0.35 + k * (PI - 0.35 - 0.12);
    h.root.rotation.y = yaw;
    h.pose(t, { walk: k > 0 && k < 1 ? k * 3 : undefined, yaw: 0.9 * ease(t, e - 0.1, e + 0.35), mood: k >= 1 ? "happy" : "open", mouth: 0 });
    const tw = t > e ? Math.sin(t * 16) * 0.35 : 0.1 * Math.sin(t * 4);
    h.wag(tw, t > e ? 0.4 : 0);
    const p = world([0, 0, 0], yaw, [0, 1.74, 0.1]); b.root.position.set(p[0], p[1], p[2]); b.root.rotation.y = -yaw * 0.4; b.pose(t, 0);
    water.update(t);
    return { pos: mix3([1.5, 1.5, 7.2], [0.9, 1.35, 5.6], ease(t, 0.2, T.dur)), look: mix3([0, 1.05, 0], [0, 1.15, 0], k), fov: 30, focus: [0, 1.1, 1.2] };
  } };
};

const spin = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 5 });
  const h = new Hippo(scene), b = new Bird(scene);
  const yaw = PI - 0.42, t0 = T.at("b02") - 0.05, t1 = T.dur - 0.6;
  h.root.rotation.y = yaw;
  const sh = new Shower(scene, 11).emit({ t0, t1, n: 210, at: world([0, 0, 0], yaw, REAR), yaw, power: 1.1, up: 3.3, back: 3.1, side: (t) => buzz(t) });
  return { scene, update: (t) => {
    const on = ease(t, t0 - 0.1, t0 + 0.12) * (1 - ease(t, t1, t1 + 0.3));
    h.root.position.x = 0.02 * buzz(t, 7) * on;
    h.pose(t, { yaw: 0.95, pitch: -0.05, mood: "happy", ear: on });
    h.wag(1.25 * buzz(t) * on, 0.9 * on, on);
    sh.update(t);
    const p = world([0, 0, 0], yaw, [0, 1.74, 0.1]); b.root.position.set(p[0] - 0.5 * on * ease(t, t0, t0 + 1), p[1] + on * (0.9 + 0.15 * Math.sin(t * 5)), p[2] - on * 0.5); b.pose(t, on);
    water.update(t);
    const shake = 0.025 * on;
    return { pos: [0.5 + shake * Math.sin(t * 31), 1.25 + shake * Math.sin(t * 37), mix(5.4, 4.7, ease(t, 0, 2.5))], look: [-0.3, 1.15, 0], fov: 34, focus: [0, 1.1, 1.3] };
  } };
};

const title = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 9, clear: 1.8, at: [0.9, 1.6] });
  const h = new Hippo(scene), g = new Girl(scene), u = umbrella(g.root);
  h.root.position.set(-1.35, 0, -0.6);
  const yaw = PI - 0.6; h.root.rotation.y = yaw;
  g.root.position.set(1.25, 0, 1.2); g.root.rotation.y = -0.25; g.root.scale.setScalar(1.12);
  u.position.set(0.52, 1.72, 0.08); u.rotation.z = -0.1;
  const sh = new Shower(scene, 21).emit({ t0: -1.2, t1: T.dur, n: 90, at: world([-1.35, 0, -0.6], yaw, REAR), yaw, power: 0.85, up: 3.2, back: 1.2, side: (t) => buzz(t, 2.6) });
  return { scene, update: (t) => {
    h.pose(t, { yaw: 1.0, mood: "happy" }); h.wag(0.95 * buzz(t, 2.6), 0.75, 0.5);
    const a = T.amp("girl", t);
    g.pose(t, { amp: a, yaw: -0.35 + 0.3 * ease(t, T.at("c01") + 1.2, T.at("c01") + 1.7), pitch: -0.05, r: [0.5, 0.45, 0.4], l: t > T.at("c01") + 0.2 && t < T.end("c01") + 0.2 ? [-0.9, 0.25 + 0.1 * Math.sin(t * 7), 0.5] : [-0.45, -1, 0.25], roll: 0.09 });
    g.root.position.y = 0.03 * a; u.rotation.x = 0.03 * Math.sin(t * 3);
    sh.update(t); water.update(t);
    return { pos: [0.1, 1.9, mix(8.2, 7.6, ease(t, 0, T.dur))], look: [0, 1.98, 0], fov: 32, focus: [0.9, 1, 1.4], blur: 0.8 };
  } };
};

const slow = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 13, clear: 3 });
  const h = new Hippo(scene), u = uchiwa(scene);
  h.root.rotation.y = PI;
  const c0 = T.at("d02"), c1 = T.at("d03"), words = T.words("d02", 4);
  const hz = 1.5;
  // みぎ（がめんの みぎ）から はじめて、せりふに あわせて ひだりへ
  const angle = (t: number) => {
    if (t < c0 - 0.15) return 0.12 * Math.sin(t * 3);
    if (t < c1) { let a = 0; words.forEach((w, i) => { a = mix(a, i % 2 ? 1.05 : -1.05, ease(t, w - 0.1, w + 0.2)); }); return a * (1 - ease(t, T.end("d02") + 0.05, T.end("d02") + 0.35)); }
    return -1.1 * Math.sin((t - c1) * hz * 2 * PI) * ease(t, c1 - 0.05, c1 + 0.3);
  };
  const sh = new Shower(scene, 31).emit({ t0: c1 + 0.9, t1: T.dur + 0.5, n: 85, at: world([0, 0, 0], PI, REAR), yaw: PI, power: 0.75, up: 2.7, back: 1.1, side: (t) => Math.sign(angle(t)) * 0.9 });
  return { scene, update: (t) => {
    const a = angle(t);
    h.pose(t, { mood: "open" });
    // 「ぺったんこ」で しっぽを よこに ひねって うすさを みせる
    const tw = ease(t, T.end("d01") - 1.3, T.end("d01") - 0.9) * (1 - ease(t, T.end("d01") + 0.1, T.end("d01") + 0.4));
    h.wag(a, 0.55 * ease(t, c0 - 0.3, c0)); h.tail.rotation.y = tw * 1.45 * Math.sin((t - T.end("d01") + 1.3) * 2.4);
    const k = pop(t, c1 + 0.1, 0.5);
    u.visible = k > 0; u.scale.setScalar(Math.max(0.01, k * 1.15)); u.position.set(1.3, 0.85, 1.3); u.rotation.z = a * 0.6;
    sh.update(t); water.update(t);
    const z = ease(t, 0, 2.6), o = ease(t, c1 - 0.3, c1 + 0.7);
    return { pos: mix3(mix3([1.3, 1.7, 5.4], [0.25, 1.35, 4.2], z), [0.2, 1.4, 5.0], o), look: mix3([0, 1.12, 1], [0.25, 1.1, 1], o), fov: 30, focus: [0, 1.15, 1.45], blur: 1.1 };
  } };
};

const RING: V3[] = [[-1.9, 0, 1.9], [1.75, 0, 2.0], [-3.1, 0, 0.1], [3.0, 0, 0.2], [0.1, 0, 2.75], [-2.4, 0, -1.8], [2.5, 0, -1.7]];
const why = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 17, clear: 1.4, keep: [[-7, 1.5], [-6.6, 3], ...RING.map((p): [number, number] => [p[0], p[2] + 0.3])] });
  const h = new Hippo(scene), g = new Girl(scene), b = new Bird(scene);
  g.root.position.set(-7, 0, 1.5);
  const kuns = RING.map((p, i) => { const k = new PoopKun(scene, i); k.root.position.set(...p); k.root.rotation.y = Math.atan2(p[0], 6) * -0.6; return k; });
  const cut = T.at("e02") - 0.45;
  return { scene, update: (t) => {
    water.update(t);
    if (t < cut) {
      g.pose(t, { amp: T.amp("girl", t), mood: t < T.at("e01") + 0.9 ? "wow" : "open", l: [-0.75, 0.35, 0.9], r: [0.75, 0.35, 0.9], roll: 0.1 * ease(t, T.at("e01") + 0.9, T.at("e01") + 1.3), yaw: 0.1 });
      kuns.forEach((k) => k.pose(t, 0, 0));
      return { pos: [-6.6, 1.25, mix(5.1, 4.7, ease(t, 0, cut))], look: [-7, 0.98, 1.5], fov: 28 };
    }
    const a = T.amp("kaba", t), e = T.at("e03");
    h.pose(t, { amp: a, mouth: a > 0 ? 0.35 + a * 0.5 : 0, mood: t > T.end("e02") + 0.1 ? "happy" : "open", pitch: -0.08 - 0.1 * a, ear: a > 0.3 ? 1 : 0 });
    h.root.position.y = 0;
    b.root.position.set(0.1, 1.86, 1.0); b.pose(t, 0);
    kuns.forEach((k, i) => k.pose(t + i * 0.3, pop(t, T.end("e02") - 0.3 + i * 0.2, 0.5), ease(t, e + 0.9 + i * 0.12, e + 1.6 + i * 0.12)));
    const o = ease(t, T.end("e02") - 0.2, e + 1.6);
    return { pos: mix3([0.5, 1.35, 6.0], [0.4, 4.3, 8.9], o), look: mix3([0, 1.15, 0.7], [0, 0.75, 0.2], o), fov: 31, focus: mix3([0, 1.2, 1.7], [0, 0.6, 2], o), blur: mix(1, 0.6, o) };
  } };
};

const visitor = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 23, clear: 1.6, at: [0.4, 0.8] });
  const h = new Hippo(scene, "blue"), me = new Hippo(scene);
  me.root.position.set(-3.7, 0, -2.9); me.root.rotation.y = 0.55;
  const kuns = [[-1.35, 0, 1.2], [-2.15, 0, 0.5], [-0.75, 0, 0.35]].map((p, i) => { const k = new PoopKun(scene, i + 2); k.root.position.set(...(p as V3)); k.root.rotation.y = 0.55; return k; });
  const st = T.at("f01") + 1.5, w = T.at("f02") - 0.05;
  return { scene, update: (t) => {
    water.update(t);
    const k = ease(t, -0.5, st), back = ease(t, w + 0.9, w + 2.6);
    h.root.position.set(mix(5.6, 1.6, k) + 0.7 * back, 0, 0.55);
    h.root.rotation.y = -PI / 2 + 0.38;
    const sniff = ease(t, st - 0.1, st + 0.3) * (1 - ease(t, w - 0.15, w));
    const a = T.amp("visitor", t);
    h.pose(t, { walk: k < 1 ? k * 3.2 : back > 0 && back < 1 ? 1 - back : undefined, pitch: sniff * (0.42 + 0.07 * Math.sin(t * 13)) - 0.12 * (t > w ? 1 : 0), amp: a, mood: t > w && t < w + 1.1 ? "wow" : t > w + 2.2 ? "happy" : "open", ear: t > w && t < w + 0.6 ? 1 : 0 });
    h.root.position.y = t > w && t < w + 0.35 ? 0.35 * Math.sin(((t - w) / 0.35) * PI) : 0;
    h.wag(0.2 * Math.sin(t * 4));
    me.pose(t, { mood: "happy", mouth: t > w + 2 ? 0.3 + 0.2 * Math.sin(t * 9) : 0 }); me.wag(0.3 * Math.sin(t * 5));
    kuns.forEach((q, i) => q.pose(t + i * 0.4, 1, 0.55 + 0.45 * sniff));
    return { pos: mix3([0.7, 1.7, 7.7], [0.1, 1.5, 6.4], ease(t, 0, st + 0.6)), look: [-0.1, 1.0, 0.3], fov: 31, focus: [0, 0.8, 1.2] };
  } };
};

const voice = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 29, clear: 2 });
  const h = new Hippo(scene), b = new Bird(scene);
  const hear = T.end("g01") + 0.15, go = T.at("g02") - 0.1, t1 = T.dur - 0.7;
  const yaw1 = PI + 0.5;
  const sh = new Shower(scene, 41).emit({ t0: go, t1, n: 430, at: world([0, 0, 0], yaw1, REAR), yaw: yaw1, power: 1.35, up: 4.1, back: 2.2, side: (t) => buzz(t, 6.1) });
  const arcs = Array.from({ length: 5 }, () => { const m = glow(scene, geoOnce("arc", () => new THREE.TorusGeometry(1, 0.075, 10, 40, 1.5)), "#fff1b8", [0, 0, 0], 0.9); m.rotation.z = -0.75; return m; });
  return { scene, update: (t) => {
    water.update(t);
    const tn = ease(t, go - 0.75, go - 0.05), on = ease(t, go - 0.05, go + 0.12) * (1 - ease(t, t1, t1 + 0.3));
    h.root.rotation.y = mix(0.25, yaw1, tn);
    const wake = t > hear + 0.35;
    h.pose(t, { mood: !wake ? "sleep" : tn < 0.5 ? "wow" : "happy", pitch: wake ? 0 : 0.2 + 0.13 * Math.sin(t * 2.4), yaw: wake && tn === 0 ? -0.6 : tn > 0.6 ? -0.95 : 0, ear: wake ? 1 : 0, walk: tn > 0 && tn < 1 ? tn * 2 : undefined, mouth: wake && tn === 0 ? 0.3 : 0 });
    h.wag(1.35 * buzz(t, 6.1) * on, on, on);
    arcs.forEach((m, i) => { const k = (t - hear + 0.25 - i * 0.24) / 1.0; m.visible = k > 0 && k < 1; m.position.set(-4.2 + k * 2.2, 1.9, 0.6); m.scale.setScalar(0.3 + k * 1.0); (m.material as THREE.MeshBasicMaterial).opacity = 0.9 * Math.sin(clamp01(k) * PI); });
    (arcs as THREE.Mesh[]).forEach((m) => ((m.material as THREE.MeshBasicMaterial).transparent = true));
    sh.update(t);
    const fl = ease(t, hear + 0.3, hear + 0.6); b.root.position.set(fl * (0.9 + 0.2 * Math.sin(t * 3)), mix(1.72, 2.75, fl) + 0.1 * Math.sin(t * 6) * fl, 0.1 - fl * 0.6); b.pose(t, fl);
    const s = 0.035 * on;
    return { pos: [mix(0.4, -0.2, tn) + s * Math.sin(t * 33), 1.6 + s * Math.sin(t * 41), mix(7.2, 6.6, ease(t, 0, hear)) + 0.9 * on], look: [-0.25 + 0.25 * tn, 1.3, 0], fov: 31, focus: [0, 1.2, 1.2] };
  } };
};

const name = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  sky(scene, "#ffdca8", "#fff0d0");
  lights(scene, { sun: [-4, 6, 5], span: 4, amb: 1.7 });
  felt(scene, new THREE.PlaneGeometry(16, 9), "#ffe2b0", { fuzz: 0.02, dens: 0.4 }, [0, 2, -3]);
  const r = rng(3);
  for (let i = 0; i < 26; i++) felt(scene, geoOnce("dot", () => ball(0.13, 0.13, 0.03, 16)), ["#ffc58a", "#ffb0b8", "#bfe0b0"][i % 3], { fuzz: 0.012 }, [-5.4 + (i % 9) * 1.35 + (Math.floor(i / 9) % 2) * 0.65, 0.7 + Math.floor(i / 9) * 1.15 + r(-0.05, 0.05), -2.95]);
  table(scene);
  const g = new Girl(scene); g.root.position.set(0, -0.62, -0.72); g.root.scale.setScalar(1.25);
  const c = cup(scene, [-1.25, 0, 0.35]), k = bag(scene, [1.35, 0, 0.1]);
  const l1 = label(c, "なまえ", 0.34, 0.16, [0, 0.29, 0.262]), l2 = label(k, "なまえ", 0.5, 0.22, [0, 0.29, 0.225]);
  const crayon = grp(g.arms[1], [0, -0.42, 0.06], [0.5, 0, 0.3]);
  felt(crayon, geoOnce("cray", () => tube([[0, 0.12, 0], [0, -0.12, 0]], 0.028, 6, 10)), "#e8564a", { fuzz: 0.004 });
  const paper = label(scene, "なまえ", 0.8, 0.36, [0.05, 0.012, 0.42], [-PI / 2, 0, 0]);
  const at = T.at("h01");
  return { scene, update: (t) => {
    g.pose(t, { mood: t > T.end("h01") - 0.6 ? "happy" : "open", pitch: t > T.end("h01") - 0.6 ? 0 : 0.22, r: [0.05 + 0.1 * Math.sin(t * 9), -0.75, 0.8], l: [-0.4, -0.8, 0.6] });
    [l1, l2].forEach((l, i) => l.scale.setScalar(Math.max(0.01, pop(t, at + 0.9 + i * 0.5, 0.4))));
    paper.scale.setScalar(1); c.rotation.y = 0.25; k.rotation.y = -0.2;
    return { pos: [mix(-0.35, 0.2, t / T.dur), 1.35, 4.3], look: [0, 0.52, 0], fov: 29, focus: [0, 0.4, 0.4] };
  } };
};

const sign = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 37, clear: 1.7, at: [0, 1.1] });
  const h = new Hippo(scene), b = new Bird(scene), q = new PoopKun(scene, 5);
  h.root.position.set(-0.75, 0, -0.5); h.root.rotation.y = 0.32;
  q.root.position.set(1.0, 0.12, 1.75);
  const r = rng(4);
  for (let i = 0; i < 26; i++) felt(scene, poopGeo(), "#8a5a35", { fuzz: 0.01 }, [1.0 + r(-0.6, 0.6) * r(0.3, 1), 0.05, 1.7 + r(-0.4, 0.4)], [r(0, 6), r(0, 6), 0]).scale.setScalar(r(0.8, 1.3));
  const s = grp(scene, [2.05, 0, 1.1], [0, -0.18, 0.03]);
  felt(s, tube([[0, -0.1, 0], [0, 1.25, 0]], 0.055, 10, 10), "#a87848", { fuzz: 0.01 });
  felt(s, new THREE.BoxGeometry(1.12, 0.6, 0.08), "#c99562", { fuzz: 0.012, mottle: 0.3 }, [0, 1.15, 0.05]);
  label(s, "カバ", 0.98, 0.46, [0, 1.15, 0.105], [0, 0, 0], "#7a4a28", "#fff3da");
  return { scene, update: (t) => {
    water.update(t);
    const k = pop(t, T.at("h02") + 1.0, 0.55);
    s.scale.setScalar(Math.max(0.01, k)); s.rotation.z = 0.03 + 0.25 * (1 - k);
    h.pose(t, { mood: "happy", yaw: 0.25, roll: 0.07 * Math.sin(t * 3), pitch: -0.06 }); h.wag(0.5 * Math.sin(t * 9), 0.3);
    q.pose(t, pop(t, T.at("h02") + 0.4, 0.5) * 1.35, 0.95);
    b.root.position.set(2.05, 1.425 * Math.max(0.01, k), 1.13); b.root.visible = k > 0.5; b.root.rotation.y = -0.6; b.pose(t, 0);
    return { pos: mix3([0.9, 1.4, 6.9], [0.75, 1.3, 6.1], ease(t, 0, T.dur)), look: [0.5, 0.98, 0.5], fov: 31, focus: [0.4, 0.8, 1.6] };
  } };
};

const fish = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  sky(scene, "#a8eef0", "#2b93b5", [6, 24]);
  lights(scene, { sun: [1, 10, 3], color: "#d8fff4", power: 2.6, sky: "#bdf6ff", ground: "#3f8fa0", amb: 1.7 });
  const g = new THREE.PlaneGeometry(40, 26, 80, 60); g.rotateX(-PI / 2);
  const P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setY(i, 0.12 * Math.sin(P.getX(i) * 1.1) * Math.cos(P.getZ(i) * 0.9)); g.computeVertexNormals();
  felt(scene, g, "#e6cf9c", { fuzz: 0.04, dens: 0.35, mottle: 0.25 }, [0, 0, -4]);
  const r = rng(12);
  const weeds: THREE.Mesh[] = [];
  for (let i = 0; i < 26; i++) { const x = r(-5.5, 5.5), z = r(-4, 1.2); if (Math.abs(x) < 2.6 && z > -3.6) continue; const H = r(0.8, 1.9); weeds.push(felt(scene, tube([[0, 0, 0], [0.12, H * 0.35, 0], [-0.1, H * 0.7, 0], [0.05, H, 0]], [0.06, 0.08, 0.06, 0.02], 16, 8), ["#3f9a6a", "#5bb37a", "#79c26a"][i % 3], { fuzz: 0.02 }, [x, 0, z])); }
  for (let i = 0; i < 9; i++) felt(scene, geoOnce("stone", () => ball(1, 0.6, 0.8, 20)), ["#c7b6a6", "#a9b4ba"][i % 2], { fuzz: 0.05, dens: 0.4 }, [r(-4, 4), 0.05, r(-3, 0.8)]).scale.setScalar(r(0.12, 0.35));
  // ひかりの すじ
  const rays = Array.from({ length: 6 }, (_, i) => { const m = glow(scene, new THREE.PlaneGeometry(0.55 + (i % 3) * 0.3, 11), "#eafff6", [-4.5 + i * 1.8, 4.2, -2.6 - (i % 2)], 0.13); m.rotation.z = -0.28; (m.material as THREE.MeshBasicMaterial).blending = THREE.AdditiveBlending; return m; });
  // カバさんは かわの そこを あるく（ほんとうに およがずに あるく）
  const h = new Hippo(scene); h.root.position.set(0.3, 0, -2.6); h.root.rotation.y = 1.15;
  const fs = [new Fish(scene, "#ff8a4a", "#ffe6b8", 0), new Fish(scene, "#ffd04a", "#fff6d8", 1.4), new Fish(scene, "#6aa8f0", "#e6f4ff", 2.6), new Fish(scene, "#f07aa0", "#ffe3ea", 4)];
  const goal: V3[] = [[-0.75, 1.02, 0.7], [0.95, 0.72, 0.9], [-0.35, 0.42, 1.2], [0.8, 1.45, 0.35]];
  const from: V3[] = [[-5.5, 1.8, 0], [5.4, 0.7, 0.3], [-5, 0.3, 0.8], [5, 2.3, -0.3]];
  // むし（みずの なかの ちいさな むし）
  const bugs = [0, 1, 2].map((i) => { const b = grp(scene, [-1.6 + i * 1.5, 0.1, 1.55 - i * 0.12]); felt(b, geoOnce("bug", () => sculpt(join(0.05, ell([0, 0.07, 0], [0.13, 0.07, 0.08]), ell([0.13, 0.08, 0], [0.06, 0.055, 0.055])), [-0.2, -0.05, -0.15], [0.25, 0.2, 0.15], 26)), ["#d86a5a", "#8a6ac8", "#d86a5a"][i], { fuzz: 0.012 }); glow(b, ball(0.013, 0.013, 0.013, 8), "#17100f", [0.165, 0.1, 0.035]); for (const s of [-1, 1]) felt(b, tube([[0.17, 0.12, s * 0.02], [0.25, 0.2, s * 0.05]], 0.007, 4, 5), "#5a3a40", { fuzz: 0 }); return b; });
  const food = Array.from({ length: 34 }, (_, i) => { const m = felt(scene, poopGeo(), "#8a5a35", { fuzz: 0.008 }); m.userData = { x: r(-1.5, 1.8), z: r(0, 1.2), t0: -1.8 + i * 0.2, s: r(0.5, 0.95) }; return m; });
  const eat = T.at("i01") + 1.7;
  return { scene, update: (t) => {
    h.pose(t, { walk: t * 0.55, mood: "happy" }); h.root.position.x = 0.1 + t * 0.12; h.wag(1.1 * buzz(t, 3), 0.7, 0.6);
    weeds.forEach((w, i) => (w.rotation.z = 0.12 * Math.sin(t * 1.4 + i)));
    rays.forEach((m, i) => ((m.material as THREE.MeshBasicMaterial).opacity = 0.1 + 0.06 * Math.sin(t * 1.1 + i * 1.7)));
    fs.forEach((f, i) => {
      const k = ease(t, 0.2 + i * 0.25, eat + i * 0.12), a = t * 2.1 + i * 1.6;
      const p = mix3(from[i], [goal[i][0] + 0.22 * Math.sin(a), goal[i][1] + 0.12 * Math.cos(a * 1.3), goal[i][2]], k);
      f.root.position.set(...p); f.root.rotation.set(0, from[i][0] < 0 ? -0.25 : PI + 0.25, 0.12 * Math.cos(a)); f.pose(t, ease(t, eat, eat + 0.3));
    });
    bugs.forEach((b, i) => { b.position.x = -1.6 + i * 1.5 + 0.18 * Math.sin(t * 1.3 + i * 2); b.position.y = 0.13 + 0.03 * Math.abs(Math.sin(t * 8 + i)); b.rotation.y = Math.cos(t * 1.3 + i * 2) > 0 ? 0 : PI; });
    food.forEach((m) => { const d = m.userData as { x: number; z: number; t0: number; s: number }; const k = t - d.t0; const o = ease(k, 0, 2.0), y = 1.45 + 1.5 * k * Math.exp(-k * 0.9) - Math.max(0, k - 0.6) * 0.5; m.visible = k > 0; m.position.set(mix(-1.15, d.x, o) + 0.13 * Math.sin(k * 2 + d.x * 5) * o, Math.max(0.1, y), mix(-3.1, d.z, o)); m.rotation.set(k * 1.1, k, 0); m.scale.setScalar(d.s * (t > eat ? 1 - 0.75 * ease(k, 2.4, 3.4) : 1)); });
    return { pos: [mix(-0.4, 0.35, t / T.dur), 1.45, mix(6.1, 5.5, ease(t, 0, T.dur))], look: [0.1, 1.28, 0], fov: 33, focus: [0, 1, 0.8], blur: 0.8 };
  } };
};

const toilet = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  sky(scene, "#dff3f6", "#eef9fa");
  lights(scene, { sun: [2.5, 7, 7], color: "#fff0d8", power: 2.6, amb: 1.6, ground: "#d8c8b8", span: 5 });
  tiles(scene, 7.5, 4.5, [0, 0, -1.9], [0, 0, 0]);
  tiles(scene, 7, 4.5, [-3.1, 0, 0.5], [0, PI / 2, 0], "#c4e4ec", "#e2f3f5");
  felt(scene, new THREE.PlaneGeometry(9, 9).rotateX(-PI / 2), "#f3cfa0", { fuzz: 0.02, dens: 0.5, mottle: 0.25 }, [0, 0, 1.5]);
  felt(scene, geoOnce("mat", () => ball(1, 0.05, 0.62, 36)), "#ffb3c8", { fuzz: 0.06, dens: 0.4 }, [1.55, 0.02, 1.3]);
  // カバさんは からだを おこして、ちょこんと すわる
  const yaw = PI / 2 - 0.16, lean = -0.8, size = 0.82, base: V3 = [0.15, 0.93, -0.2];
  const sit = (p: V3): V3 => world(base, yaw, [p[0] * size, (p[1] * Math.cos(lean) - p[2] * Math.sin(lean)) * size, (p[1] * Math.sin(lean) + p[2] * Math.cos(lean)) * size]);
  const seat = sit([0, 0.62, -0.98]);
  toiletSeat(scene, [seat[0], 0, seat[2]], yaw);
  const h = new Hippo(scene); h.root.position.set(...base); h.root.rotation.order = "YXZ"; h.root.rotation.set(lean, yaw, 0); h.root.scale.setScalar(size);
  const paper = grp(scene, [1.55, 2.0, -1.75]);
  felt(paper, geoOnce("roll", () => new THREE.CylinderGeometry(0.2, 0.2, 0.42, 28).rotateZ(PI / 2)), "#fffdf8", { fuzz: 0.014 });
  felt(paper, new THREE.BoxGeometry(0.4, 0.55, 0.02), "#fffdf8", { fuzz: 0.008 }, [0, -0.3, 0.19]);
  // ドアから のぞく おんなのこ
  felt(scene, new THREE.BoxGeometry(0.16, 4.4, 1.5), "#e8b273", { fuzz: 0.012, mottle: 0.3 }, [3.05, 2.2, -0.9]);
  const g = new Girl(scene); g.root.rotation.y = -0.75; g.root.scale.setScalar(1.15);
  const go = T.at("j02") - 0.05, t1 = T.dur - 0.9;
  const sh = new Shower(scene, 51).emit({ t0: go, t1, n: 260, at: sit([0, 1.3, -1.45]), yaw, power: 0.95, up: 3.9, back: 1.1, side: (t) => buzz(t, 5.7) });
  // かべに べちゃ
  const r = rng(9);
  const splat = Array.from({ length: 46 }, (_, i) => {
    const left = i % 3 === 0;
    const m = felt(scene, geoOnce(`splat${i % 4}`, () => { const q = rng(i + 3); return sculpt(join(0.05, ell([0, 0, 0], [0.16, 0.15, 0.05]), ...Array.from({ length: 6 }, (_, k) => { const a = k * 1.05 + q(0, 0.5), d = q(0.14, 0.23); return ell([Math.cos(a) * d, Math.sin(a) * d, 0], [q(0.04, 0.075), q(0.04, 0.075), 0.035]); })), [-0.36, -0.36, -0.1], [0.36, 0.36, 0.1], 34); }), "#8a5a35", { fuzz: 0.01 }, left ? [-3.03, r(0.8, 3.3), r(-1.4, 1.6)] : [r(-2.7, 2.6), r(1.0, 3.5), -1.82], [0, left ? PI / 2 : 0, r(0, 6)]);
    m.userData = { t0: go + 0.35 + (i / 46) * (t1 - go), s: r(0.7, 1.5) };
    return m;
  });
  return { scene, update: (t) => {
    const on = ease(t, go - 0.05, go + 0.12) * (1 - ease(t, t1, t1 + 0.3));
    const strain = ease(t, go - 1.0, go - 0.2) * (1 - ease(t, go, go + 0.1));
    h.root.position.set(base[0] + 0.012 * Math.sin(t * 40) * (on + strain), base[1] + 0.05 * strain * Math.sin(t * 22), base[2]);
    h.pose(t, { mood: strain > 0.2 ? "sleep" : "happy", yaw: -0.75, pitch: 0.62 + 0.12 * strain, roll: 0.1 * Math.sin(t * 4.2) * (1 - on), ear: on, mouth: on * 0.35 });
    h.legs.forEach((l, i) => { l.rotation.x = i < 2 ? 0.35 + 0.06 * Math.sin(t * 6 + i) : -0.35 + 0.18 * Math.sin(t * 5 + i * PI); });
    h.wag(1.3 * buzz(t, 5.7) * on + 0.15 * Math.sin(t * 5), 0.95 * on, on);
    sh.update(t);
    splat.forEach((m) => { const d = m.userData as { t0: number; s: number }; const k = pop(t, d.t0, 0.3); m.visible = k > 0; m.scale.setScalar(Math.max(0.01, k * d.s)); });
    const a = T.amp("girl", t), j = ease(t, T.at("j03") - 0.35, T.at("j03"));
    g.root.position.set(mix(5.4, 2.35, j), 0.12 * Math.abs(Math.sin(t * 9)) * (a > 0.1 ? 1 : 0), mix(0.3, 0.9, j));
    g.pose(t, { amp: a, mood: "wow", l: [-0.7, 0.75, 0.5], r: [0.7, 0.75, 0.5], yaw: -0.2 });
    const s = 0.02 * on;
    // ごきげんな かおの アップから ひいて、「トイレだった！」
    const o = ease(t, T.at("j01") + 0.9, T.at("j01") + 2.2);
    const p = mix3([1.5, 2.35, 4.0], [0.5, 1.75, mix(7.6, 7.2, ease(t, 2.5, go))], o);
    return { pos: [p[0] + s * Math.sin(t * 33), p[1] + s * Math.sin(t * 39), p[2]], look: mix3([0.35, 2.3, 0], [0, 1.5, 0], o), fov: 31, focus: mix3([0.6, 2.3, 0.4], [0.4, 1.4, 0.6], o), blur: 0.5 };
  } };
};

const goodbye = (T: Timing): Shot => {
  const { scene, water } = bank({ seed: 43, clear: 1.9, at: [0.4, 0.9], keep: [[-2.2, 1.9], [2.65, 1.5]] });
  const h = new Hippo(scene), g = new Girl(scene), b = new Bird(scene);
  h.root.position.set(-0.95, 0, -0.3);
  g.root.position.set(1.55, 0, 0.9); g.root.scale.setScalar(1.15); g.root.rotation.y = -0.15;
  const kuns = [[-2.2, 0, 1.6], [0.45, 0, 2.0], [2.65, 0, 1.2]].map((p, i) => { const k = new PoopKun(scene, i + 7); k.root.position.set(...(p as V3)); return k; });
  const k2 = T.at("k02"), tn0 = T.end("k01") - 1.3, tn1 = k2 - 0.15;
  return { scene, update: (t) => {
    water.update(t);
    // うしろむきで しっぽを ふってから、くるりと こっちを むいて「またねー」
    const tn = ease(t, tn0, tn1), yaw = mix(PI + 0.72, 2 * PI + 0.22, tn);
    h.root.rotation.y = yaw;
    const a = T.amp("kaba", t), late = t > T.end("k02");
    h.pose(t, { yaw: tn < 0.3 ? -0.95 : 0, mood: a > 0.1 ? "open" : "happy", mouth: Math.max(a * 0.8, 0), walk: tn > 0 && tn < 1 ? tn * 3 : undefined, roll: late ? 0.09 * Math.sin(t * 5) : 0, ear: late || a > 0 ? 1 : 0 });
    h.wag((tn < 0.5 ? 1.0 : 0.6) * Math.sin(t * 13), 0.7, 0.3);
    const wv = t > k2 - 0.1;
    g.pose(t, { mood: "happy", r: wv ? [0.6 + 0.35 * Math.sin(t * 11), 1, 0.25] : [0.7, 0.35 + 0.15 * Math.sin(t * 6), 0.4], l: wv ? [-0.55, -1, 0.12] : [-0.7, 0.35 - 0.15 * Math.sin(t * 6), 0.4], yaw: wv ? 0.1 : -0.35 });
    g.root.position.y = 0.05 * Math.abs(Math.sin(t * 5.5));
    kuns.forEach((q, i) => q.pose(t + i * 0.4, 1, ease(t, T.at("k01") + 1.0, T.at("k01") + 1.8)));
    const p = world([-0.95, 0, -0.3], yaw, [0, 1.74, 0]); b.root.position.set(...p); b.root.rotation.y = 0.2; b.pose(t, late ? 0 : 0);
    return { pos: [0.2, 1.65, mix(7.4, 6.7, ease(t, 0, T.dur))], look: [0.15, 1.28, 0], fov: 32, focus: [0.3, 1, 1.0], blur: 0.8 };
  } };
};

export const SCENES = { river, turn, spin, title, slow, why, visitor, voice, name, sign, fish, toilet, goodbye };
export type SceneId = keyof typeof SCENES;
/** うごきが はやい ばめんは 24コマ、ほかは 人形アニメらしく 12コマ */
export const ON_ONES: SceneId[] = ["spin", "voice", "toilet"];
