// 14の ばめん。t は ばめんの はじめからの びょう。じかんは ぜんぶ せりふに あわせる
import * as THREE from "three";
import { bounce, hash, longPath, reachesBottom, scatterDir, type P3 } from "../lib/hikari";
import { ball, clamp01, ease, felt, geoOnce, grp, mix, mix3, pop, rng, tube, type V3 } from "./kit";
import { LIGHT, makeBead, makeKumo, makeSun, makeTsubu, SKYCOLOR as K } from "./kumo";
import { Girl } from "./puppets";
import { hill, inner, makeSparkles, umbrella, world } from "./sets";
import type { Cam } from "./stage";
import type { Timing } from "./timing";

export type Shot = { scene: THREE.Scene; update: (t: number) => Cam };
const PI = Math.PI;
const wave = (t: number, side: number): V3 => [side * (0.95 + 0.3 * Math.sin(t * 11)), 0.75, 0.45];
const bump = (t: number, at: number, d: number) => (t > at && t < at + d ? Math.sin(((t - at) / d) * PI) : 0);
const tint = (a: string | THREE.Color, b: string | THREE.Color, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
const WHITEBEAD = "#fff3b0";

const outside = (seed: number, o: Parameters<typeof world>[1] = {}) => {
  const scene = new THREE.Scene(), air = world(scene, o);
  const land = hill(scene, seed);
  return { scene, air, land };
};

const found = (T: Timing): Shot => {
  const { scene, air } = outside(1);
  const k = makeKumo(scene), g = new Girl(scene), a2 = T.at("a02");
  g.root.position.set(-1.75, 0, 0.7); g.root.scale.setScalar(1.1);
  const c1 = a2 + 0.8, c2 = a2 + 2.05;
  return { scene, update: (t) => {
    // しろ → くろ → ピンク。いろが かわる たびに ぽよん
    const b = ease(t, c1 - 0.12, c1 + 0.12), p = ease(t, c2 - 0.12, c2 + 0.12), rain = b * (1 - p);
    air.set(t, rain * 0.9, p * 0.75);
    const inn = ease(t, 0, a2 - 0.6);
    k.root.position.set(mix(3.6, 0.95, inn), 2.35, 0);
    k.pose(t, { top: tint(tint(K.white, "#aab3bf", b), K.pink, p), low: tint(tint(K.white, K.gray, b), "#ff9fb0", p), glow: mix(0.24, 0.02, rain), grow: 0.42 * rain, puff: 0.1 * (bump(t, c1 - 0.1, 0.4) + bump(t, c2 - 0.1, 0.4)), yaw: -0.18, mood: t > c1 - 0.05 && t < c1 + 0.5 ? "wow" : "happy" });
    const up = t > a2 - 0.5;
    g.pose(t, { amp: T.amp("girl", t), mood: up && t < a2 + 0.5 ? "wow" : t > T.end("a02") ? "happy" : "open", yaw: 0.55, pitch: -0.24, roll: t > T.end("a02") ? 0.14 : 0, r: up ? [0.75, 0.75 + 0.05 * Math.sin(t * 8), 0.45] : [0.55, -1, 0.12], l: up ? [-0.6, 0.0, 0.6] : [-0.55, -1, 0.12] });
    const z = ease(t, 0.2, a2);
    return { pos: mix3([0.8, 2.4, 10], [0, 1.75, 7.6], z), look: mix3([0.6, 2.2, 0], [0, 1.95, 0], z), fov: 32, focus: [-0.4, 1.8, 0.5], blur: 0.8 };
  } };
};

const title = (T: Timing): Shot => {
  const { scene, air } = outside(2);
  const k = makeKumo(scene, { seed: 2 }), g = new Girl(scene), at = T.at("b01");
  k.root.scale.setScalar(0.72);
  g.root.position.set(-1.3, 0, 0.8); g.root.scale.setScalar(1.05);
  return { scene, update: (t) => {
    air.set(t);
    const q = ease(t, at + 1.0, at + 1.4), v = Math.max(0, t - at - 1.7);
    // いろが くるくる かわる
    const ring = [K.white, "#8d97a5", K.orange, K.pink, K.white], u = Math.min(3.999, v * 1.25), i = Math.floor(u), c = tint(ring[i], ring[i + 1], ease(u - i, 0.3, 0.9));
    k.root.position.set(1.05, 1.1, 0.5);
    k.pose(t, { top: c, yaw: -0.22, mood: v > 0 ? "happy" : "open", puff: 0.03 * Math.sin(v * 1.25 * 2 * PI) * (v > 0 ? 1 : 0) });
    g.pose(t, { amp: T.amp("girl", t), yaw: 0.5 * (1 - q), roll: 0.14 * q, pitch: -0.03, l: mix3([-0.5, -1, 0.2], [-0.8, 0.15, 0.7], q), r: mix3([0.8, 0.1, 0.7], [0.8, 0.15, 0.7], q), mood: t > T.end("b01") ? "happy" : "open" });
    return { pos: [0, 1.7, mix(6.9, 6.4, ease(t, 0, T.dur))], look: [0, 1.75, 0], fov: 32, focus: [0, 1.1, 0.9], blur: 0.9 };
  } };
};

const zoom = (T: Timing): Shot => {
  const { scene, air } = outside(3);
  const k = makeKumo(scene, { seed: 3 }), g = new Girl(scene);
  k.root.position.set(0.4, 2.3, 0); g.root.position.set(-1.7, 0, 0.7); g.root.scale.setScalar(1.1);
  return { scene, update: (t) => {
    air.set(t);
    const z = ease(t, 1.0, T.dur + 0.25), y = z * z;
    k.pose(t, { yaw: -0.05, mood: t > T.dur - 1.0 ? "wow" : "happy", bob: 1 - z });
    g.pose(t, { yaw: 0.5, pitch: -0.24, mood: "wow", l: [-0.6, 0, 0.6], r: [0.7, 0.3, 0.6] });
    return { pos: mix3([0, 1.75, 7.2], [0.78, 2.75, 1.05], y), look: mix3([0, 1.95, 0], [0.8, 2.75, 0], ease(z, 0, 0.7)), fov: 32, focus: [0.4, 2.3, 0.4], blur: 0.7 };
  } };
};

/** くもの なかの つぶたち。まえに いる 5つには かおが ある */
const FACES: [number, number, number, number][] = [[-0.15, 0.0, 0.5, 0.42], [-1.55, 0.55, 0.1, 0.32], [1.4, -0.45, 0.25, 0.35], [1.35, 0.85, -0.2, 0.27], [-1.2, -0.75, 0.3, 0.29]];
const drops = (scene: THREE.Scene, n: number) => {
  const r = rng(8), list = FACES.map(([x, y, z, s], i) => ({ at: [x, y, z] as V3, d: makeTsubu(scene, [x, y, z], s, { face: true, seed: i + 1 }), s: 1 }));
  for (let i = 0; i < n; i++) {
    // かおの うしろに かくれない ところを えらぶ
    let at: V3 = [0, 0, 0];
    do at = [r(-3.1, 3.1), r(-1.6, 1.6), r(-1.6, -0.1)]; while (FACES.some(([x, y, , s]) => Math.hypot(at[0] - x, at[1] - y) < s + 0.24));
    list.push({ at, d: makeTsubu(scene, at, r(0.07, 0.17), { ice: i % 5 === 2 }), s: 1 });
  }
  for (const { d } of list) d.root.traverse((o) => { o.castShadow = false; });
  return list;
};
const float = (t: number, i: number): V3 => [0.07 * Math.sin(t * 1.1 + i * 1.7), 0.09 * Math.sin(t * 1.5 + i * 2.3), 0];

const tsubu = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  inner(scene);
  const list = drops(scene, 84), c2 = T.at("c02"), many = c2 + 3.2;
  return { scene, update: (t) => {
    list.forEach(({ at, d }, i) => {
      // はじめは すこし、「いーっぱい」で ぜんぶ でてくる
      const s = i < 5 ? pop(t, 0.1 + i * 0.28, 0.5) : i % 3 === 0 ? pop(t, c2 + 0.4 + (i % 20) * 0.07, 0.45) : pop(t, many + ((i * 0.618) % 1) * 0.6, 0.45);
      const f = float(t, i), j = t > many ? 0.08 * Math.abs(Math.sin((t - many) * 6 + i)) : 0;
      d.root.visible = s > 0; d.root.scale.setScalar(Math.max(0.01, s));
      d.root.position.set(at[0] + f[0], at[1] + f[1] + (i < 5 ? j : 0), at[2]);
      d.root.rotation.z = 0.08 * Math.sin(t * 1.3 + i);
      d.set(t, t > many ? "happy" : "open");
    });
    return { pos: [mix(-0.25, 0.2, t / T.dur), 0.05, mix(4.4, 5.9, ease(t, c2 + 0.5, many + 0.6))], look: [0, 0, 0], fov: 31, focus: [0, 0, 0.5], blur: 0.9 };
  } };
};

const shine = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  inner(scene);
  const list = drops(scene, 52), d1 = T.at("d01"), d2 = T.at("d02"), start = d2 + 0.75, FROM: V3 = [-5.2, 3.6, 1.6];
  const hitAt = (i: number): V3 => { const q = FACES[i % 5]; return [q[0], q[1], q[2] + q[3] * 0.6]; };
  const N = 90, beads = Array.from({ length: N }, () => makeBead(scene, WHITEBEAD, 0.055));
  return { scene, update: (t) => {
    const flash = [0, 0, 0, 0, 0];
    beads.forEach((b, i) => {
      // さいしょの れつは ゆっくり やって きて、「ぶつかって」で あたる
      const hit = i < 10 ? start - 0.05 + i * 0.05 : start + 0.45 + (i - 10) * ((T.dur - start - 0.6) / (N - 10));
      const travel = i < 10 ? start - d1 - 1.0 : 1.1, u = t < hit ? 1 - (hit - t) / travel : 1 + (t - hit) / 1.25;
      const h = hitAt(i), from: V3 = [FROM[0] + 0.5 * hash(i, 1), FROM[1] + 0.9 * (hash(i, 2) - 0.5), FROM[2]];
      if (t > hit && t < hit + 0.28) flash[i % 5] = Math.max(flash[i % 5], 1 - (t - hit) / 0.28);
      b.visible = u > 0 && u < 2;
      b.position.set(...bounce(from as P3, h as P3, scatterDir(i), u, 4.6));
      b.scale.setScalar(1 + 0.5 * clamp01(1 - Math.abs(u - 1) * 6));
    });
    list.forEach(({ at, d }, i) => {
      const f = float(t, i), k = i < 5 ? flash[i] : 0;
      d.root.position.set(at[0] + (i < 5 ? 0.4 : 1) * f[0], at[1] + (i < 5 ? 0.4 : 1) * f[1], at[2]); d.root.scale.setScalar(1 + 0.1 * k);
      d.set(t, t < start - 0.6 ? "open" : t < start + 0.5 ? "wow" : "happy");
    });
    return { pos: [mix(0.2, -0.15, t / T.dur), 0.05, mix(5.6, 5.9, ease(t, d2, start + 1))], look: [0, 0, 0], fov: 31, focus: [0, 0, 0.5], blur: 0.7 };
  } };
};

const white = (T: Timing): Shot => {
  const { scene, air } = outside(4);
  const k = makeKumo(scene, { seed: 4 }), sun = makeSun(scene, [-2.75, 3.25, -0.6], 0.62), g = new Girl(scene), sp = makeSparkles(scene, 22, 5, [3.4, 2, 0.4], [0.9, 2.2, 0.9]);
  k.root.position.set(0.85, 2.15, 0); g.root.position.set(-2.0, 0, 0.9);
  const e2 = T.at("e02"), N = 70, beads = Array.from({ length: N }, () => makeBead(scene, WHITEBEAD, 0.055));
  return { scene, update: (t) => {
    air.set(t); sun.set(t);
    k.pose(t, { yaw: -0.08, glow: 0.2 + 0.14 * ease(t, 0.8, 2.6), amp: T.amp("kumo", t), mood: t > e2 - 0.2 ? "happy" : "open", puff: 0.06 * bump(t, e2 + 1.55, 0.5) });
    beads.forEach((b, i) => {
      const u = ((t + 1.2) / 2.3 + i / N) % 1 * 2, d = scatterDir(i), h: V3 = [0.85 + d[0] * 1.05, 2.2 + d[1] * 0.55, 0.45];
      b.visible = u < 1.95;
      b.position.set(...bounce([-2.3, 3.05, 0], h as P3, [d[0], d[1], 0.5], u, 2.2));
      b.scale.setScalar(u > 1 ? Math.max(0.05, 2 - u) : 1);
    });
    g.pose(t, { mood: "happy", yaw: 0.45, pitch: -0.18, l: [-0.7, 0.3 + 0.06 * Math.sin(t * 6), 0.6], r: [0.7, 0.3 + 0.06 * Math.sin(t * 6), 0.6] });
    sp(t, ease(t, e2 + 1.4, e2 + 1.8));
    return { pos: [mix(-0.2, 0.1, t / T.dur), 1.8, mix(7.9, 7.3, ease(t, e2 - 0.5, e2 + 1.5))], look: [0, 1.98, 0], fov: 32, focus: [0.3, 2, 0.5], blur: 0.7 };
  } };
};

/** くろく なる くもと、うえから ふる ひかり */
const NB = 80;
const rays = (scene: THREE.Object3D) => {
  const beads = Array.from({ length: NB }, () => makeBead(scene, WHITEBEAD, 0.05));
  return (t: number, grow: number, cx: number, cy: number) => beads.forEach((b, i) => {
    const u = (t * 0.42 + i / NB) % 1, x = (hash(i, 1) - 0.5) * 2.5, y = 6.4 - 6.4 * u, top = cy + 0.75 + 1.15 * grow - 0.25 * Math.abs(x), low = cy - 0.45;
    const pass = reachesBottom(i, grow), k = y > top ? 1 : y > low ? 0 : pass ? 1 : 0;
    b.visible = k > 0 && y > 0.1; b.position.set(cx + x, y, 0.25 * (hash(i, 2) - 0.5));
  });
};

const dark = (T: Timing): Shot => {
  const { scene, air } = outside(5, { sun: [-2.2, 9, 5] });
  const k = makeKumo(scene, { seed: 5 }), g = new Girl(scene), beam = rays(scene);
  k.root.position.set(0.7, 2.15, 0); g.root.position.set(-1.95, 0, 0.8); g.root.scale.setScalar(1.05);
  const f1 = T.at("f01"), f2 = T.at("f02"), f3 = T.at("f03"), f4 = T.at("f04");
  return { scene, update: (t) => {
    const grow = ease(t, f1 + 1.4, f2 + 0.3), dk = ease(t, f1 + 2.6, f3 - 0.1);
    air.set(t, 0.62 * dk);
    beam(t, grow, 0.7, 2.15);
    k.pose(t, { grow, top: tint(K.white, "#e8edf4", dk), low: tint(K.white, K.gray, dk), glow: mix(0.24, 0.0, dk), yaw: -0.1, amp: T.amp("kumo", t), mood: t > f4 - 0.3 && t < T.end("f04") + 0.2 ? "wow" : grow > 0 && grow < 1 ? "happy" : "open", puff: 0.05 * bump(t, f4, 0.5) });
    if (t > f4 - 0.1 && t < T.end("f04")) k.root.rotation.z = 0.06 * Math.sin((t - f4) * 16); else k.root.rotation.z = 0;
    g.pose(t, { amp: T.amp("girl", t), mood: t > f3 - 0.3 && t < f4 - 0.1 ? "wow" : t > f4 + 0.6 ? "happy" : "open", yaw: 0.5, pitch: -0.24, l: t > f3 - 0.2 ? [-0.75, 0.35, 0.6] : [-0.55, -1, 0.12], r: t > f3 - 0.2 ? [0.75, 0.35, 0.6] : [0.55, -1, 0.12] });
    const z = ease(t, f1 + 1.2, f2 + 0.6);
    return { pos: mix3([0, 1.7, 7.6], [0, 1.5, 9.3], z), look: mix3([0, 1.95, 0], [0, 2.35, 0], z), fov: 32, focus: [0, 2, 0.4], blur: 0.7 };
  } };
};

/** おなじ くもを うえから。カメラが すーっと のぼる */
const above = (T: Timing): Shot => {
  const { scene, air, land } = outside(5, { sun: [-2.2, 9, 5], at: [0, 2.8, 0], span: 7 });
  const k = makeKumo(scene, { seed: 5 }), g = new Girl(scene), beam = rays(scene), sp = makeSparkles(scene, 26, 7, [3.4, 1.0, 0.5], [0.7, 4.3, 0.8]);
  k.root.position.set(0.7, 2.15, 0);
  // ふうせんで ふわふわ のぼる
  const lift = grp(scene);
  g.root.removeFromParent(); lift.add(g.root);
  ([[0.12, 2.5, "#ff6f7f"], [0.86, 2.56, "#ffd24a"], [0.5, 2.86, "#6cc6e8"]] as const).forEach(([x, y, c]) => {
    felt(lift, geoOnce("balloon", () => ball(0.3, 0.36, 0.3, 32)), c, { fuzz: 0.014 }, [x, y, 0]);
    felt(lift, geoOnce(`string${x}`, () => tube([[0.49, 0.98, 0.17], [x * 0.35 + 0.42, 1.62, 0.12], [x, y - 0.36, 0]], 0.012, 14, 6)), "#fff6e0", { fuzz: 0 });
  });
  const far = [[-5.2, 1.9, -5, 1.4], [5.4, 1.5, -6, 1.6], [1.0, 1.0, -10, 1.8], [-4.6, 0.7, -12, 1.8], [8.5, 0.6, -14, 2.0], [-1.6, -0.4, -4, 1.5]].map(([x, y, z, s], i) => { const c = makeKumo(scene, { face: false, seed: 11 + i }); c.root.position.set(x, y, z); c.root.scale.setScalar(s); return { c, y }; });
  const g1 = T.at("g01"), g2 = T.at("g02");
  return { scene, update: (t) => {
    const u = ease(t, g1 + 0.7, g2 - 0.1);
    air.set(t, 0.62 * (1 - u));
    air.dome.uniforms.b.value.lerp(new THREE.Color("#a4dcfb"), u); air.dome.uniforms.a.value.lerp(new THREE.Color("#58b2f2"), u);
    beam(t, 1, 0.7, 2.15);
    land.position.y = -15 * u * u; // じめんが とおざかる
    k.pose(t, { grow: 1, top: "#ffffff", low: K.gray, glow: 0.26 * u, yaw: -0.1, mood: t > g2 ? "happy" : "open" });
    far.forEach(({ c, y }) => { c.root.visible = u > 0.1; c.root.position.y = y + 9 * (1 - u); c.pose(t, { glow: 0.24, low: "#d5e2ef", bob: 0.6 }); });
    lift.position.set(-2.4 + 0.08 * Math.sin(t * 1.4), mix(0, 1.75, ease(t, g1 + 0.5, g2 + 0.1)) + 0.07 * Math.sin(t * 1.9), 0.8); lift.rotation.z = 0.04 * Math.sin(t * 1.5);
    g.pose(t, { amp: T.amp("girl", t), mood: t > g2 - 0.3 && t < g2 + 1 ? "wow" : t > T.end("g02") ? "happy" : "open", yaw: 0.5, pitch: mix(-0.2, 0.16, u), l: t > g2 - 0.2 ? [-0.8, 0.4 + 0.08 * Math.sin(t * 8), 0.6] : [-0.55, -0.9, 0.2], r: [1, 0.75, 0.35], walk: u > 0 ? 0.12 * Math.sin(t * 2) : undefined });
    sp(t, ease(t, g2, g2 + 0.4));
    return { pos: mix3([0, 1.5, 9.3], [0, 5.7, 8.9], u), look: mix3([0, 2.35, 0], [0, 3.45, 0], u), fov: 32, focus: mix3([0, 2, 0.4], [0, 3.7, 0.5], u), blur: 0.7 };
  } };
};

const rain = (T: Timing): Shot => {
  const { scene, air } = outside(6, { sun: [-2.2, 9, 5] });
  const k = makeKumo(scene, { seed: 6 }), g = new Girl(scene), um = umbrella(scene), h1 = T.at("h01"), pour = h1 + 2.75;
  k.root.position.set(0.25, 2.75, -0.5); k.root.scale.setScalar(1.12);
  g.root.position.set(0.55, 0, 1.1); um.position.set(1.1, 1.13, 1.34); um.rotation.z = -0.06;
  // くっついて おもく なる つぶ
  const pairs = Array.from({ length: 6 }, (_, i) => { const x = -1.35 + i * 0.62, y = 2.28 - 0.1 * (i % 2); return { x, y, a: makeTsubu(scene, [x, y, 0.35], 0.1, { face: i % 2 === 0, seed: i }), b: makeTsubu(scene, [x, y, 0.35], 0.1) }; });
  const N = 170, geo = geoOnce("raindrop", () => { const q = ball(0.04, 0.11, 0.04, 14); return q; });
  const mat = new THREE.MeshPhysicalMaterial({ color: "#8fd0f5", roughness: 0.1, clearcoat: 1, emissive: "#3a86b8", emissiveIntensity: 0.35 });
  const fall = Array.from({ length: N }, () => { const m = new THREE.Mesh(geo, mat); scene.add(m); return m; });
  return { scene, update: (t) => {
    air.set(t, 0.95);
    k.pose(t, { grow: 0.75, top: "#cfd6df", low: K.gray, glow: 0, mood: t > pour ? "happy" : "open", puff: 0.04 * bump(t, pour - 0.1, 0.5) });
    pairs.forEach(({ x, y, a, b }, i) => {
      const m = ease(t, h1 + 0.7 + i * 0.07, h1 + 1.5 + i * 0.07), s = 1 + 0.75 * pop(m, 0.8, 0.2), d = Math.max(0, t - pour - i * 0.09), sh = pop(t, 0.15 + i * 0.06, 0.4);
      a.root.position.set(x - 0.2 * (1 - m), y - 3.5 * d * d, 0.35); b.root.position.set(x + 0.2 * (1 - m), y, 0.35);
      a.root.scale.setScalar(Math.max(0.01, s * sh)); b.root.scale.setScalar(Math.max(0.01, sh)); b.root.visible = m < 0.85; a.root.visible = y - 3.5 * d * d > 0.05;
      a.set(t, d > 0 ? "wow" : "open");
    });
    const on = clamp01((t - pour) / 0.35);
    fall.forEach((m, i) => {
      const u = (t * 1.5 + hash(i, 9)) % 1, x = -1.75 + 4.1 * hash(i, 1), z = -0.6 + 2.6 * hash(i, 2), y = 2.45 - 2.45 * u;
      const under = Math.hypot(x - 1.1, z - 1.34) < 1.12 && y < 1.85;
      m.visible = t > pour && i < N * on && y < 2.45 - 2.45 * Math.max(0, 1 - (t - pour) * 1.5) + 2.45 && !under && (t - pour) * 1.5 > u; m.position.set(x, y, z);
    });
    const op = pop(t, pour - 0.5, 0.45);
    um.scale.set(Math.max(0.05, op), Math.max(0.2, op), Math.max(0.05, op)); um.visible = t > pour - 0.5;
    g.pose(t, { mood: t > pour + 0.3 ? "happy" : t > pour - 0.5 ? "wow" : "open", yaw: -0.1, pitch: t < pour ? -0.2 : -0.05, r: t > pour - 0.6 ? [1, 0.22, 0.55] : [0.55, -1, 0.12], l: [-0.6, -0.4, 0.5] });
    return { pos: [mix(-0.2, 0.15, t / T.dur), 1.7, mix(8.2, 8.0, t / T.dur)], look: [0, 2.0, 0], fov: 32, focus: [0.3, 1.8, 0.7], blur: 0.6 };
  } };
};

const evening = (T: Timing): Shot => {
  const { scene, air } = outside(7, { sun: [-8, 3.2, 5.5] });
  const k = makeKumo(scene, { seed: 7 }), g = new Girl(scene), sun = makeSun(scene, [0, 0, 0], 3.1, "#ff9d3a", "#ff7434"), i1 = T.at("i01");
  k.root.position.set(1.55, 2.4, 0); g.root.position.set(0.25, 0, 0.9);
  return { scene, update: (t) => {
    const cl = ease(t, 0, i1 + 0.8), e = ease(t, i1 + 0.6, i1 + 2.4), s = ease(t, i1 + 0.3, i1 + 3.8);
    air.set(t, 0.8 * (1 - cl), e);
    sun.root.position.set(-12.6, mix(17, 4.4, s), -35); sun.set(t, "happy");
    k.pose(t, { grow: 0.75 * (1 - cl), top: tint("#cfd6df", K.white, cl), low: tint(K.gray, K.white, cl), glow: 0.03, yaw: -0.2, mood: "open" });
    g.pose(t, { yaw: -0.6 * e, pitch: -0.08, mood: t > i1 + 2 ? "happy" : "open", l: t > i1 + 2.3 ? [-0.95, 0.15, 0.4] : [-0.55, -1, 0.12] });
    return { pos: [0, 1.75, 7.8], look: [-0.1, 1.95, 0], fov: 32, focus: [0.8, 1.8, 0.5], blur: 0.6 };
  } };
};

const BLUE = [3, 4, 5];
const path = (T: Timing): Shot => {
  const { scene, air } = outside(8, { sun: [-9, 4, 6], span: 7, clouds: false });
  const sun = makeSun(scene, [-4.15, 1.75, 0], 0.72, "#ff9d3a", "#ff7434"), k = makeKumo(scene, { seed: 8 });
  k.root.position.set(3.45, 1.85, 0); k.root.scale.setScalar(0.92);
  const X0 = -3.4, X1 = 2.55, Y = 1.75, j1 = T.at("j01"), j2 = T.at("j02"), j3 = T.at("j03"), N = 108;
  // そらの くうき（ちいさな つぶ）
  const r = rng(5), dust = Array.from({ length: 34 }, () => felt(scene, geoOnce("dust", () => ball(0.05, 0.05, 0.05, 14)), "#fff3e6", { fuzz: 0.012 }, [r(X0 + 0.7, X1 - 0.6), Y + r(-0.75, 0.95), r(-0.5, 0.2)]));
  const beads = Array.from({ length: N }, (_, i) => makeBead(scene, LIGHT[i % 6], 0.075));
  const SPAN = 3.6, first = j1 + 0.9;
  return { scene, update: (t) => {
    air.set(t, 0, 0.9); sun.set(t);
    dust.forEach((d, i) => { d.rotation.z = t + i; });
    beads.forEach((b, i) => {
      const cyc = (T.dur + 1 - first) / 3, start = first + (i / N) * cyc, n = Math.floor((t - start) / cyc), u = (t - start - Math.max(0, n) * cyc) / SPAN;
      const q = longPath(i + 131 * Math.max(0, n), BLUE.includes(i % 6), u, X0, X1, Y);
      b.visible = t > start && u < 1 && q.alive > 0.03; b.position.set(...q.p); b.scale.setScalar(Math.max(0.01, 0.35 + 0.65 * q.alive));
    });
    const c = ease(t, j3 - 0.3, T.end("j03") + 0.7);
    k.pose(t, { top: tint(K.white, K.orange, c), low: tint(K.white, "#ff8a66", c), glow: 0.06 + 0.1 * c, yaw: -0.35, mood: t < j3 ? "open" : t < T.end("j03") - 0.4 ? "wow" : "happy", puff: 0.04 * bump(t, j3 + 1.6, 0.5) });
    // あおい ひかりの ところへ よってから、くもの ほうへ
    const a = ease(t, j2 - 0.6, j2 + 0.6), b = ease(t, j3 - 0.5, j3 + 0.9);
    return { pos: mix3(mix3([0, 1.75, 10.6], [-0.9, 1.85, 7.4], a), [1.5, 1.8, 7.8], b), look: mix3(mix3([0, 1.9, 0], [-0.9, 1.75, 0], a), [1.55, 1.75, 0], b), fov: 32, focus: [0, 1.8, 0.2], blur: 0.6 };
  } };
};

const pink = (T: Timing): Shot => {
  const { scene, air } = outside(9, { sun: [-8, 3.4, 6] });
  const k = makeKumo(scene, { seed: 9 }), g = new Girl(scene), sun = makeSun(scene, [-14.6, 4.0, -35], 3.1, "#ff9d3a", "#ff7434"), k1 = T.at("k01"), k2 = T.at("k02");
  const others = ([[-2.2, 3.5, -3.2, 0.95, K.pink], [3.9, 3.7, -3.6, 1.0, K.pink], [-6.8, 4.5, -6.5, 0.9, K.dusk], [5.6, 2.2, -6, 0.9, "#ffb18a"]] as const).map(([x, y, z, s, c], i) => { const q = makeKumo(scene, { face: i < 2, seed: 20 + i }); q.root.position.set(x, y, z); q.root.scale.setScalar(s); return { q, c, x }; });
  const sp = makeSparkles(scene, 34, 10, [7, 2.2, 0.8], [0, 2.7, 0.4]);
  g.root.position.set(-1.5, 0, 0.9); g.root.scale.setScalar(1.08);
  return { scene, update: (t) => {
    air.set(t, 0, 1); sun.set(t);
    const c = ease(t, k1 - 0.25, k1 + 0.35);
    k.root.position.set(1.0, 1.95, 0.2);
    k.pose(t, { top: tint("#ffc49a", K.orange, c), low: tint("#ffb09a", "#ff8866", c), glow: 0.06 + 0.14 * c, yaw: -0.12, amp: T.amp("kumo", t), mood: t > k1 - 0.2 && t < k1 + 0.5 ? "wow" : t > T.end("k01") ? "happy" : "open", puff: 0.12 * bump(t, k1 - 0.1, 0.5) });
    others.forEach(({ q, c: col, x }, i) => { const s = ease(t, k2 - 1.0 + i * 0.12, k2 - 0.1 + i * 0.12); q.root.position.x = x + (x < 0 ? -1 : 1) * 2.4 * (1 - s); q.pose(t, { top: col, low: tint(col, "#ff9a7a", 0.4), glow: 0.14, mood: "happy", yaw: x < 0 ? 0.2 : -0.2 }); });
    const joy = t > T.at("k02") + 1.3;
    g.pose(t, { amp: T.amp("girl", t), mood: t > k2 - 0.3 && !joy ? "wow" : joy && t > T.end("k02") ? "happy" : "open", yaw: t < k2 - 0.4 ? 0.5 : 0.1, pitch: -0.18, l: joy ? [-0.85, 0.7, 0.5] : [-0.6, 0.1, 0.6], r: t > k2 - 0.3 ? [0.8, 0.75, 0.5] : [0.6, 0.1, 0.6] });
    g.root.position.y = joy ? 0.09 * Math.abs(Math.sin(t * 6)) : 0;
    sp(t, ease(t, k2 + 1.2, k2 + 1.6));
    const z = ease(t, k2 - 1.0, k2 + 0.4);
    return { pos: mix3([0.35, 1.7, 6.3], [0, 1.75, 8.3], z), look: mix3([0.35, 1.7, 0], [0, 2.1, 0], z), fov: 32, focus: [0, 1.8, 0.6], blur: 0.6 };
  } };
};

const recap = (T: Timing): Shot => {
  const { scene, air } = outside(10);
  const l1 = T.at("l01"), l2 = T.at("l02"), l3 = T.at("l03"), at = [l1 - 0.05, l1 + 0.65, l1 + 1.7], X = [-2.75, 0, 2.75];
  const ks = X.map((x, i) => { const k = makeKumo(scene, { seed: 30 + i }); k.root.position.set(x, 1.85, 0); return k; });
  const g = new Girl(scene), sp = makeSparkles(scene, 34, 11, [8, 2, 0.6], [0, 2.0, 1]);
  const beads = Array.from({ length: 66 }, (_, i) => makeBead(scene, i % 3 === 2 ? LIGHT[(i >> 1) % 2] : WHITEBEAD, 0.045));
  const kids = X.flatMap((x, i) => [-0.42, 0, 0.42].map((d, j) => ({ x: x + d, y: 0.82 + (j === 1 ? -0.1 : 0.05), i, j, d: makeTsubu(scene, [x + d, 1.0, 0.5], 0.19, { face: true, seed: i * 3 + j }) })));
  return { scene, update: (t) => {
    air.set(t);
    const look = [{ top: K.white, low: K.white, grow: 0 }, { top: "#dfe5ec", low: K.gray, grow: 0.7 }, { top: K.orange, low: "#ff8866", grow: 0 }];
    ks.forEach((k, i) => { const s = pop(t, at[i], 0.45), j = t > l3 ? 0.08 * Math.abs(Math.sin((t - l3) * 6 + i)) : 0; k.root.visible = s > 0; k.root.scale.setScalar(Math.max(0.01, 0.76 * s)); k.root.position.y = (i === 1 ? 1.68 : 1.85) + j; k.pose(t, { ...look[i], glow: i === 0 ? 0.24 : i === 1 ? 0.02 : 0.12, mood: t > l3 - 0.2 ? "happy" : "open" }); });
    // ひかりの とどきかた：しろは いっぱい、くろは うえだけ、オレンジは あかい ひかり
    const on = ease(t, l2 - 0.3, l2 + 0.2) * (1 - ease(t, l3 - 0.7, l3 - 0.3));
    beads.forEach((b, i) => {
      const c = i % 3, u = (t * 0.75 + hash(i, 3)) % 1, d = (hash(i, 1) - 0.5) * 1.5;
      const stop = c === 1 ? 2.55 : 1.15, y = c === 2 ? 1.9 + (hash(i, 2) - 0.5) * 0.9 : 4.4 - 3.3 * u, x = c === 2 ? X[2] + 2.3 - 1.5 * u : X[c] + d;
      b.visible = on > 0.02 && (c === 2 ? i % 2 === 0 : (y > stop && (c === 1 || y > 2.35 || y < 1.55))); b.position.set(x, y, 0.35); b.scale.setScalar(Math.max(0.01, on));
    });
    kids.forEach(({ x, y, i, j, d }) => { const s = pop(t, l3 + 0.55 + i * 0.12 + j * 0.08, 0.45); d.root.visible = s > 0; d.root.scale.setScalar(Math.max(0.01, s)); d.root.position.set(x, mix(1.5, y, clamp01(s)) + 0.04 * Math.sin(t * 4 + i + j * 2), 0.55); d.set(t, "happy"); });
    const up = pop(t, l3 - 0.45, 0.5);
    g.root.visible = up > 0; g.root.position.set(1.38, mix(-1.8, 0, up), 1.5); g.root.scale.setScalar(0.86);
    g.pose(t, { amp: T.amp("girl", t), mood: t > T.end("l03") ? "happy" : "open", yaw: -0.15, l: [-0.9, 0.3 + 0.1 * Math.sin(t * 7), 0.4], r: [0.9, 0.3 + 0.1 * Math.sin(t * 7 + 1), 0.4] });
    sp(t, ease(t, l3 + 0.5, l3 + 0.9));
    return { pos: [mix(-0.15, 0.15, t / T.dur), 1.75, 8.6], look: [0, 1.8, 0], fov: 32, focus: [0, 1.7, 0.5], blur: 0.6 };
  } };
};

const goodbye = (T: Timing): Shot => {
  const { scene, air } = outside(11);
  const k = makeKumo(scene, { seed: 12 }), g = new Girl(scene), sp = makeSparkles(scene, 34, 10, [7, 2.4, 0.8], [0, 2.3, 0.4]), by = T.at("m02") - 0.1, m1 = T.at("m01");
  k.root.position.set(1.15, 1.75, 0.3); g.root.position.set(-1.3, 0, 0.9); g.root.scale.setScalar(1.08);
  const ring = [K.white, "#8d97a5", K.orange, K.pink, K.white];
  return { scene, update: (t) => {
    air.set(t);
    const u = Math.min(3.999, Math.max(0, t - m1 - 0.4) * (4 / Math.max(1, by - m1 - 0.6))), i = Math.floor(u), w = t > by;
    k.pose(t, { top: tint(ring[i], ring[i + 1], ease(u - i, 0.3, 0.9)), glow: 0.22, yaw: -0.12, amp: T.amp("kumo", t), mood: w && t < T.end("m02") ? "open" : "happy" });
    k.root.rotation.z = w ? 0.09 * Math.sin((t - by) * 7) : 0;
    g.pose(t, { mood: w ? "happy" : "open", yaw: w ? 0 : 0.45, pitch: w ? 0 : -0.14, roll: w ? 0 : 0.1, l: w ? wave(t + 0.2, -1) : [-0.55, -0.8, 0.3], r: w ? wave(t, 1) : [0.5, 0.3, 0.8] });
    g.root.position.y = w ? 0.07 * Math.abs(Math.sin(t * 6)) : 0;
    sp(t, ease(t, by, by + 0.3));
    return { pos: [0, 1.7, mix(7.4, 6.8, ease(t, 0, T.dur))], look: [0, 1.75, 0], fov: 32, focus: [0, 1.4, 0.9], blur: 0.7 };
  } };
};

export const SCENES = { found, title, zoom, tsubu, shine, white, dark, above, rain, evening, path, pink, recap, goodbye };
export type SceneId = keyof typeof SCENES;
/** ひかりや あめが はやく うごく ばめんは 24コマ、ほかは 人形アニメらしく 12コマ */
export const ON_ONES: SceneId[] = ["shine", "rain"];
