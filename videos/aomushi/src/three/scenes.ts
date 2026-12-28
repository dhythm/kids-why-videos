// 13の ばめん。t は ばめんの はじめからの びょう。じかんは ぜんぶ せりふに あわせる
import * as THREE from "three";
import { flapAngle } from "../lib/henshin";
import { ball, clamp01, ease, felt, feltMat, geoOnce, grp, mix, mix3, pop, tube, type V3 } from "./kit";
import { grains, makeAomushi, makeChocho, makeEgg, makeFace, makeHalf, makePupa, makeShell } from "./mushi";
import { Girl } from "./puppets";
import { bigLeaf, cabbage, field, lights, makeRings, makeSparkles, nanohana, spring, stake } from "./sets";
import type { Cam } from "./stage";
import type { Timing } from "./timing";

export type Shot = { scene: THREE.Scene; update: (t: number) => Cam };
const PI = Math.PI;
const wave = (t: number, side: number): V3 => [side * (0.95 + 0.3 * Math.sin(t * 11)), 0.75, 0.45];
const bump = (t: number, at: number, d: number) => (t > at && t < at + d ? Math.sin(((t - at) / d) * PI) : 0);

/** はたけに たつ おおきさの ばめん */
const meadow = (o: Parameters<typeof field>[1] = {}) => {
  const scene = new THREE.Scene(), air = spring(scene);
  lights(scene, { sun: [-4.5, 7, 7.5], span: 6, at: [0, 0.6, 0] });
  field(scene, o);
  return { scene, air };
};
/** むしの めの おおきさの ばめん。まわりは おおきく ぼける */
const BARK = 0.35, POST = 0.34;
const closeup = () => {
  const scene = new THREE.Scene(), air = spring(scene);
  const lamp = lights(scene, { sun: [-4, 5.5, 8], span: 4, at: [0, 0.6, 0] });
  field(scene, { scale: 2.6, at: [0, -3.6, -8], seed: 5 });
  return { scene, air, lamp };
};
/** くいに たてに とまる ための わく（+X が うえ、せなかが ひだり） */
const perch = (scene: THREE.Object3D, y = 0) => grp(scene, [BARK, y, 0], [0, 0, PI / 2]);
/** おなかを とめる いと。draw で だんだん まわる */
const girdle = (parent: THREE.Object3D) => {
  const pts = Array.from({ length: 25 }, (_, i) => { const a = -0.55 + (i / 24) * (PI + 1.1); return [BARK - 0.2 - Math.sin(a) * 0.305, 0.12, Math.cos(a) * 0.31] as V3; });
  pts[0] = [BARK + 0.03, 0.17, 0.3]; pts[24] = [BARK + 0.03, 0.17, -0.3];
  const geo = tube(pts, 0.013, 60, 7), n = geo.index!.count;
  const m = felt(parent, geo, "#ffffff", { fuzz: 0.008, dens: 1.2, mottle: 0.02 });
  const pad = felt(parent, geoOnce("pad", () => ball(0.1, 0.09, 0.12, 18)), "#ffffff", { fuzz: 0.03, mottle: 0.02 }, [BARK - 0.07, -0.76, 0]);
  return { draw: (k: number, p = k) => { m.visible = k > 0.01; geo.setDrawRange(0, Math.floor((n * clamp01(k)) / 3) * 3); pad.visible = p > 0.01; pad.scale.setScalar(Math.max(0.01, p)); } };
};

const found = (T: Timing): Shot => {
  const { scene, air } = meadow({ clear: [[0, -1.5]] });
  cabbage(scene, [0, -0.05, 0.9], 1.45, 0.5);
  const a = makeAomushi(scene), g = new Girl(scene), see = T.at("a02") - 0.5;
  a.root.scale.setScalar(0.42);
  g.root.scale.setScalar(1.25);
  return { scene, update: (t) => {
    air.drift(t);
    // キャベツの うえを もそもそ
    const w = ease(t, 0.4, see - 0.3), up = pop(t, see - 0.15, 0.5);
    a.root.position.set(mix(-0.62, 0.05, w), 1.27 - 0.2 * (1 - w), 1.0); a.root.rotation.z = 0.5 * (1 - w);
    a.pose(t, { arc: 0.4, phase: w < 1 ? w * 4 : undefined, mood: t > see && t < see + 0.7 ? "wow" : t > T.end("a02") ? "happy" : "open", yaw: 0.3 });
    g.root.position.set(-0.05, mix(-1.75, 0.42, up), -0.35);
    g.pose(t, { amp: T.amp("girl", t), mood: t < see + 0.6 ? "wow" : t > T.end("a02") ? "happy" : "open", pitch: 0.12, l: [-0.8, 0.45 + 0.08 * Math.sin(t * 8), 0.6], r: [0.8, 0.45 + 0.08 * Math.sin(t * 8), 0.6] });
    const k = ease(t, 0.2, 3.6), c = ease(t, see - 0.3, see + 0.5);
    return { pos: mix3(mix3([1.6, 2.9, 10.5], [0.3, 1.75, 4.2], k), [0.05, 1.95, 6.0], c), look: mix3(mix3([0, 1.3, 0], [-0.05, 1.32, 0.9], k), [0, 1.72, 0.4], c), fov: 30, focus: mix3([0, 1.35, 1.1], [0, 1.4, 0.8], c), blur: 0.9 };
  } };
};

const title = (T: Timing): Shot => {
  const { scene, air } = meadow({ clear: [[0, -1.5]], seed: 2 });
  cabbage(scene, [0.85, -0.05, 0.9], 1.1, 1.4);
  const a = makeAomushi(scene), g = new Girl(scene), at = T.at("b01");
  a.root.scale.setScalar(0.4); a.root.position.set(0.85, 0.93, 0.98);
  g.root.position.set(-0.6, 0, 0.7); g.root.scale.setScalar(1.05);
  return { scene, update: (t) => {
    air.drift(t);
    const q = ease(t, at + 1.0, at + 1.4);
    a.pose(t, { arc: 0.45, yaw: 0.25 - 0.4 * q, mood: t > T.end("b01") ? "happy" : "open", nod: -0.15 });
    g.pose(t, { amp: T.amp("girl", t), yaw: 0.5 * (1 - q), roll: 0.14 * q, pitch: -0.05, l: mix3([-0.5, -1, 0.2], [-0.8, 0.15, 0.7], q), r: mix3([0.8, -0.1, 0.7], [0.8, 0.15, 0.7], q) });
    return { pos: [0, 1.7, mix(6.9, 6.4, ease(t, 0, T.dur))], look: [0.1, 1.75, 0], fov: 32, focus: [0, 1.1, 0.9], blur: 0.9 };
  } };
};

const egg = (T: Timing): Shot => {
  const { scene, air } = closeup();
  const L = bigLeaf(scene, 2.3); L.position.set(0.3, -0.2, 0); L.rotation.set(0.22, 0.35, 0);
  const e = makeEgg(scene, [0, -0.13, 0], 1.5), b = makeAomushi(scene, "baby", 2), sp = makeSparkles(scene, 18, 4, [2, 1.4, 0.5], [0, 1, 0.2]);
  b.root.scale.setScalar(0.72); b.root.rotation.z = PI / 2;
  const out = T.at("c02") + 1.25;
  return { scene, update: (t) => {
    air.drift(t);
    const shake = ease(t, out - 2.0, out - 0.4) * (t < out ? 1 : 0);
    e.root.rotation.z = 0.07 * shake * Math.sin(t * 24); e.root.scale.setScalar(1.5 * (1 + 0.05 * bump(t, out - 0.05, 0.3)));
    e.open(t > out);
    const k = pop(t, out, 0.55);
    b.root.visible = t > out;
    b.root.position.set(0.16, mix(0.05, 0.46, k), 0);
    b.pose(t, { up: true, len: 0.42, yaw: 0.12 * Math.sin(t * 3), amp: T.amp("mushi", t), mood: t > T.end("c02") ? "happy" : "open" });
    sp(t, ease(t, out, out + 0.3));
    const z = ease(t, 0.3, 3.8);
    return { pos: mix3([1.8, 4.2, 9.5], [0.25, 1.35, 4.3], z), look: mix3([0.3, 0.2, 0], [0, 0.72, 0], z), fov: 30, focus: [0, 0.5, 0.2], blur: 1.3 };
  } };
};

const BITES: [number, number, number][] = [[1.2, 0.05, 0.16], [1.16, -0.2, 0.17], [1.12, 0.28, 0.17], [1.0, 0.02, 0.17], [1.02, -0.4, 0.17], [0.96, 0.46, 0.17], [0.92, -0.2, 0.17], [0.86, 0.2, 0.17], [0.82, -0.42, 0.17], [0.76, 0.0, 0.17]];
const eat = (T: Timing): Shot => {
  const { scene, air } = closeup();
  const tray = grp(scene, [-0.9, 0, 0], [0.42, 0, 0]), SIZE = 2.1;
  const stages = Array.from({ length: BITES.length + 1 }, (_, i) => bigLeaf(tray, SIZE, BITES.slice(0, i)));
  const a = makeAomushi(tray), skin = makeAomushi(tray, "skin");
  const d2 = T.at("d02"), m1 = d2 + 0.85, m2 = d2 + 3.0;
  return { scene, update: (t) => {
    air.drift(t);
    const chew = (t < T.end("d01") ? 1 : 0) + (t > m1 + 1.0 && t < m2 ? 1 : 0) + (t > m2 + 1.1 ? 0.6 : 0);
    const n = Math.min(BITES.length, Math.floor(clamp01((t - 0.3) / 4) * 5 + clamp01((t - m1 - 0.9) / 1.1) * 3 + clamp01((t - m2 - 1.2) / 1.2) * 2));
    stages.forEach((m, i) => (m.visible = i === n));
    const s1 = ease(t, m1, m1 + 0.9), s2 = ease(t, m2, m2 + 0.9), s = 0.5 + 0.22 * s1 + 0.33 * s2;
    const edge = SIZE * (1.02 - 0.03 * n);
    const place = (g: THREE.Object3D, q: number) => { g.scale.setScalar(q); g.position.set(edge - 1.12 * q, 0.06, 0); };
    place(a.root, s * (1 + 0.05 * bump(t, m1 + 0.8, 0.3) + 0.05 * bump(t, m2 + 0.8, 0.3)));
    const c = Math.sin(t * 15);
    a.pose(t, { amp: chew ? 0.35 + 0.35 * c : T.amp("mushi", t), mood: t > m1 - 0.2 && t < m1 + 0.9 ? "sleep" : t > m2 - 0.1 && t < m2 + 0.9 ? "sleep" : t > m2 + 0.9 ? "happy" : "open", nod: chew ? -0.3 + 0.12 * c : -0.36, reach: [0, chew ? -0.03 + 0.025 * c : 0, chew ? 0.05 * Math.sin(t * 2.6) : 0], yaw: 0.4, fat: 1 });
    // ぬいだ かわは おしりの ほうへ くしゅくしゅ
    const k = t < m2 - 0.1 ? s1 : s2, gone = t < m2 - 0.1 ? ease(t, m1 + 1.0, m1 + 1.4) : ease(t, m2 + 1.1, m2 + 1.5);
    skin.root.visible = k > 0.001 && gone < 1;
    place(skin.root, (t < m2 - 0.1 ? 0.5 + 0.22 * s1 : s) * 1.0);
    skin.pose(t, { shed: k, fat: 1.1 * (1 - gone) });
    return { pos: mix3([0.75, 1.9, 4.1], [0.1, 2.1, 5.3], ease(t, m1, m2 + 1)), look: mix3([0.6, 0.35, 0], [0.0, 0.5, 0], ease(t, m1, m2 + 1)), fov: 30, focus: [0.2, 0.3, 0.2], blur: 1.0 };
  } };
};

/** いとで とまる → さいごの かわを ぬぐ → さなぎ。きらずに ずっと みせる */
const sanagi = (T: Timing): Shot => {
  const { scene, air } = closeup();
  stake(scene, BARK, POST);
  const rig = perch(scene), a = makeAomushi(rig), p = makePupa(rig), silk = girdle(scene), sp = makeSparkles(scene, 26, 6, [2.4, 2.4, 0.5], [0, 0.1, 0.4]);
  const e1 = T.at("e01"), e2 = T.at("e02"), s0 = T.end("e03") + 0.1, s1 = T.at("e04") - 0.1;
  p.root.position.x = 0.1;
  return { scene, update: (t) => {
    air.drift(t);
    const climb = ease(t, 0, e1 + 1.0), spin = ease(t, e1 + 1.1, e2 + 0.7), short = ease(t, T.at("e03") - 0.7, s0 - 0.6);
    const shed = ease(t, s0, s1), hug = bump(t, e2 + 0.85, 0.5);
    a.root.position.x = mix(-1.9, 0.02, climb);
    const sway = spin > 0 && spin < 1 ? Math.sin(t * 7.5) : 0;
    a.pose(t, { up: true, phase: climb < 1 ? climb * 4.5 : undefined, len: 1 - 0.26 * short - 0.05 * hug, fat: 1 + 0.1 * short + 0.06 * hug, reach: [-0.05 * Math.abs(sway), 0.1 * Math.abs(sway), 0.2 * sway], yaw: 0.12 + 0.3 * sway, amp: T.amp("mushi", t), mood: short > 0.3 ? "sleep" : hug > 0 || t > T.end("e02") ? "happy" : "open", shed });
    // ぬいだ かわは さいごに ぽとり
    const fall = Math.max(0, t - s1 - 0.25);
    a.root.visible = fall < 1.1;
    if (fall > 0) { a.root.position.x = 0.02 - 2.6 * fall * fall; a.root.position.y = 0.5 * fall; } else a.root.position.y = 0;
    silk.draw(spin, ease(t, e1 + 0.8, e1 + 1.5));
    p.root.visible = shed > 0;
    p.pose(t, { slip: ease(shed, 0.03, 0.34), puff: ease(shed, 0.45, 1), wiggle: shed > 0 && shed < 1 ? 0.7 : 0, mood: "sleep" });
    sp(t, ease(t, s1, s1 + 0.4) * (1 - ease(t, T.end("e05") + 0.4, T.end("e05") + 1.2)));
    const z = ease(t, s0 - 1, s0 + 0.4), o = ease(t, T.end("e04"), T.end("e05"));
    return { pos: mix3(mix3([-0.6, 0.5, 6.3], [-0.5, 0.35, 4.7], z), [-0.45, 0.3, 5.0], o), look: mix3([-0.25, 0.15, 0], [-0.2, 0.08, 0], z), fov: 30, focus: [0.1, 0.1, 0.2], blur: 1.2 };
  } };
};

const still = (T: Timing): Shot => {
  const { scene, air } = closeup();
  stake(scene, BARK, POST);
  const p = makePupa(perch(scene)), silk = girdle(scene), g = new Girl(scene), rings = makeRings(scene, 5, "#fff2a8", 1.5);
  p.root.position.x = 0.1; silk.draw(1); rings.root.position.set(0.1, 0.1, 0.5);
  g.root.scale.setScalar(2.5);
  const f2 = T.at("f02"), big = f2 + 2.1;
  return { scene, update: (t) => {
    air.drift(t);
    const k = pop(t, 0.1, 0.6), z = ease(t, big - 0.2, T.dur);
    g.root.position.set(-1.75 - 0.5 * z, mix(-5.4, -2.75, k), -1.5); g.root.rotation.y = 0.35;
    g.pose(t, { amp: T.amp("girl", t), mood: t > big ? "wow" : "open", yaw: 0.3, roll: t < f2 ? 0.16 : 0, pitch: 0.04, r: [0.7, 0.2, 0.7], l: [-0.6, 0.1, 0.6] });
    p.pose(t, { wiggle: ease(t, f2 + 0.4, f2 + 0.6) * (0.35 + 0.65 * ease(t, big, big + 0.2)) });
    rings.set(t, big, 0.3, 1.0);
    return { pos: mix3([-0.75, 0.45, 5.6], [-0.1, 0.3, 3.7], z), look: mix3([-0.65, 0.18, 0], [-0.1, 0.27, 0], z), fov: 31, focus: [0.1, 0.1, 0.2], blur: mix(0.8, 1.1, z) };
  } };
};

const inside = (T: Timing): Shot => {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#e8a86a");
  lights(scene, { sun: [-3, 4, 9], span: 2.2, amb: 1.9 });
  // まわりは やわらかい わたの かべ
  felt(scene, new THREE.PlaneGeometry(14, 9), "#f3b67c", { fuzz: 0.05, dens: 0.3, mottle: 0.3 }, [0, 0, -1.6]);
  for (let i = 0; i < 36; i++) felt(scene, geoOnce("idot", () => ball(0.1, 0.1, 0.03, 16)), ["#ffd79a", "#ffe6b4", "#f7a98f"][i % 3], { fuzz: 0.012 }, [-3.6 + (i % 9) * 0.9 + (Math.floor(i / 9) % 2) * 0.45, -1.5 + Math.floor(i / 9) * 0.95, -1.55]);
  const rig = grp(scene, [0.25, 0, 0], [0, 0, PI / 2]);
  makeHalf(rig);
  // さいごは ちいさな ちょうちょ。はねは まだ たたんで いる
  const spot = grp(rig, [0.44, 0.27, 0.06], [0, 0, -PI / 2]), skull = felt(spot, geoOnce("ihead", () => ball(0.19, 0.185, 0.14, 28)), "#c9dc86", { fuzz: 0.012 }), face = makeFace(spot, 0.19, 3), c = makeChocho(rig);
  const list = grains().map((q) => ({ ...q, m: felt(rig, geoOnce("grain", () => ball(1, 1, 1, 12)), q.ca, { fuzz: 0.16, dens: 0.05 }) }));
  const tint = list.map(({ ca, cb }) => Array.from({ length: 7 }, (_, i) => { const c = `#${new THREE.Color(ca).lerp(new THREE.Color(cb), i / 6).getHexString()}`; return [feltMat(c, { fuzz: 0.16, dens: 0.05 }, false), feltMat(c, { fuzz: 0.16, dens: 0.05 }, true)]; }));
  const sp = makeSparkles(scene, 22, 8, [2.2, 2.2, 0.3], [0, 0, 0.5]);
  const s0 = T.at("g01") + 0.6, s1 = T.end("g01") + 0.5;
  return { scene, update: (t) => {
    const done = ease(t, s1 - 0.25, s1 + 0.35), born = pop(t, s1 - 0.2, 0.7);
    list.forEach(({ a, b, r, m }, i) => {
      const d = ((i * 0.618) % 1) * 1.6, k = ease(t, s0 + d, s1 - 1.6 + d), w = Math.sin(k * PI);
      const an = t * 1.7 + i * 2.4, q = mix3(a, b, k);
      m.position.set(q[0] + w * 0.17 * Math.cos(an), q[1] + w * 0.085 * Math.sin(an), q[2] + w * 0.09 * (0.5 + 0.5 * Math.sin(an * 1.3)) + 0.004 * Math.sin(t * 3 + i));
      m.scale.setScalar(Math.max(0.001, mix(0.044, r, k) * (1 - done))); m.visible = done < 1;
      const [x, y] = tint[i][Math.round(k * 6)]; m.material = x; (m.children[0] as THREE.Mesh).material = y;
    });
    face.set(t, "sleep");
    void skull; spot.visible = born < 0.6;
    c.root.visible = born > 0; c.root.scale.setScalar(Math.max(0.01, 0.8 * born)); c.root.position.set(0.14, 0.25, 0.06);
    c.pose(t, { up: true, unfold: 0, free: 0.45, legs: 0.75, open: 0.35, yaw: 0, mood: t > s1 + 1.0 ? "happy" : "sleep" });
    sp(t, ease(t, s1 - 0.4, s1 + 0.2));
    return { pos: [mix(-0.25, 0.2, t / T.dur), 0.05, mix(4.2, 3.35, ease(t, 0, s1 - 1))], look: [0, -0.02, 0], fov: 30, focus: [0, 0, 0.1], blur: 0.6 };
  } };
};

const days = (T: Timing): Shot => {
  const { scene, air, lamp } = closeup();
  stake(scene, BARK, POST);
  const p = makePupa(perch(scene)), silk = girdle(scene), g = new Girl(scene);
  p.root.position.x = 0.1; silk.draw(1); g.root.scale.setScalar(2.5);
  const sun = felt(scene, geoOnce("sun", () => ball(1.5, 1.5, 0.4, 40)), "#ffcc3a", { fuzz: 0.06, dens: 0.4 }), moon = felt(scene, geoOnce("moon", () => ball(1.2, 1.2, 0.35, 40)), "#fff3c0", { fuzz: 0.05, dens: 0.4 });
  for (const m of [sun, moon]) m.traverse((o) => { o.castShadow = false; });
  const h2 = T.at("h02"), stop = h2 - 1.0, turns = 3;
  const col = (n: string, d: string, k: number) => new THREE.Color(n).lerp(new THREE.Color(d), k);
  const base = { sun: lamp.sun.intensity, sky: lamp.sky.intensity, hemi: lamp.hemi.intensity };
  const fog = scene.fog as THREE.Fog;
  return { scene, update: (t) => {
    air.drift(t * 4);
    // 1 まわりで 1にち。さいごは ひるで とまる
    const day = Math.min(1, t / stop) * turns, a = day * 2 * PI, light = clamp01(0.5 + 0.95 * Math.cos(a));
    const orbit = (q: number): V3 => [-2.4 + Math.sin(q) * 6.4, -1.4 + Math.cos(q) * 6.2, -17];
    sun.position.set(...orbit(a)); moon.position.set(...orbit(a + PI));
    const top = col("#16214f", "#3f9fec", light), low = col("#3d4c86", "#d3effa", light);
    air.dome.uniforms.a.value.copy(top); air.dome.uniforms.b.value.copy(low); fog.color.copy(low);
    lamp.sun.intensity = base.sun * mix(0.22, 1, light); lamp.sky.intensity = base.sky * mix(0.5, 1, light); lamp.hemi.intensity = base.hemi * mix(0.5, 1, light);
    lamp.sun.color.copy(col("#9fb4ff", "#ffe7c2", light));
    p.color(ease(t, stop - 1.2, h2 + 0.2));
    p.pose(t, { wiggle: 0.25 * bump(t, stop + 0.3, 0.8) });
    const k = pop(t, h2 - 0.3, 0.5), z = ease(t, stop - 0.4, h2 + 0.6);
    g.root.position.set(-1.75, mix(-5.6, -2.75, k), -1.5); g.root.rotation.y = 0.35; g.root.visible = k > 0;
    g.pose(t, { amp: T.amp("girl", t), mood: t < h2 + 0.5 ? "wow" : t > T.end("h02") ? "happy" : "open", yaw: 0.3, r: [0.8, 0.35, 0.7], l: [-0.7, 0.35, 0.6] });
    return { pos: mix3([-0.9, 0.5, 6.4], [-0.6, 0.35, 4.6], z), look: mix3([-0.6, 0.35, 0], [-0.5, 0.18, 0], z), fov: 31, focus: [0.1, 0.1, 0.2], blur: 0.7 };
  } };
};

/** うか → はねが のびる。きらずに ずっと みせる */
const emerge = (T: Timing): Shot => {
  const { scene, air } = closeup();
  stake(scene, BARK, POST);
  const rig = perch(scene), shell = makeShell(rig), silk = girdle(scene);
  shell.root.position.x = 0.1; silk.draw(1);
  // くいの まわりを まわれる ように、じくは くいの まんなか
  const pivot = grp(scene, [BARK + POST, 0, 0]), hang = grp(pivot, [-POST, 0, 0], [0, 0, PI / 2]), c = makeChocho(hang);
  c.root.scale.setScalar(0.88);
  const sp = makeSparkles(scene, 34, 9, [3.4, 2.6, 0.5], [-0.3, 1.2, 0.6]);
  const i1 = T.at("i01"), i2 = T.at("i02"), out = i2 + 1.63, i3 = T.at("i03"), i4 = T.at("i04"), i5 = T.at("i05");
  return { scene, update: (t) => {
    air.drift(t);
    // ぴくぴく → ぱかっ → よいしょ、よいしょ → でたー！
    const crack = 0.3 * ease(t, i1 - 0.5, i1 + 0.1) + 0.7 * ease(t, i2 - 0.5, i2 + 0.4);
    shell.open(crack); shell.root.rotation.z = 0.035 * Math.sin(t * 19) * (t < out ? ease(t, 0.3, 0.7) : 0);
    shell.color(1 + ease(t, i2, out + 0.6));
    const climb = 0.16 * ease(t, i2 - 0.6, i2) + 0.26 * ease(t, i2, i2 + 0.55) + 0.26 * ease(t, i2 + 0.8, i2 + 1.4) + 0.32 * ease(t, out - 0.05, out + 0.5);
    const free = ease(climb, 0.45, 1), k = ease(t, i4 + 0.3, i5 + 0.1);
    c.root.visible = crack > 0.02;
    c.root.position.set(mix(0.12, 1.55, climb), mix(0.25, 0.4, ease(climb, 0.6, 1)), 0);
    // ひろがったら、せなかを こっちへ
    const turn = ease(t, i5 - 0.2, i5 + 0.7);
    pivot.rotation.y = 0.95 * turn;
    const wob = Math.sin(t * 2.4);
    const open = t < i5 ? 0.07 + 0.03 * wob + 0.25 * bump(t, i3 + 0.3, 0.9) : mix(0.07, 1.12 + 0.22 * Math.sin((t - i5) * 3.4), ease(t, i5, i5 + 0.45));
    c.pose(t, { up: true, unfold: k, free, legs: free, open, yaw: mix(0.1, -0.85, turn) + (t > i3 && t < i4 ? -0.35 * ease(t, i3, i3 + 0.3) : 0), amp: T.amp("mushi", t), mood: climb < 0.3 ? "sleep" : t < T.end("i02") ? "open" : t < i4 ? "wow" : t < i5 - 0.6 ? (Math.floor(t * 0.7) % 3 ? "open" : "sleep") : t > T.end("i05") ? "happy" : "open", curl: 0.16 * Math.sin(t * 3) * (1 - k) });
    sp(t, ease(t, i5 - 0.1, i5 + 0.3));
    const u = ease(t, i2 + 0.2, out + 0.6), w = ease(t, i4, i4 + 3), v = ease(t, i5 - 0.4, i5 + 0.6);
    const pos = mix3(mix3(mix3([-0.5, 0.5, 4.6], [-0.35, 1.3, 5.2], u), [-0.55, 1.45, 5.0], w), [-0.5, 1.5, 6.0], v);
    return { pos, look: mix3(mix3(mix3([-0.15, 0.2, 0], [-0.1, 1.12, 0], u), [-0.35, 1.42, 0], w), [-0.35, 1.5, 0], v), fov: 31, focus: mix3([0.1, 0.4, 0.2], [0, 1.4, 0.2], u), blur: 1.0 };
  } };
};

const fly = (T: Timing): Shot => {
  const { scene, air } = meadow({ seed: 3, clear: [[1.7, -1.5]] });
  const c = makeChocho(scene), g = new Girl(scene), sp = makeSparkles(scene, 40, 12, [7, 2.4, 1], [0, 2.4, 0.6]);
  g.root.position.set(1.5, 0, 0.2);
  for (const [x, z, s] of [[-3.5, -0.3, 1.1], [-2.7, -0.1, 0.9], [3.2, 1.9, 1.05]] as const) nanohana(scene, [x, 0, z], s, 1);
  const path = (t: number): V3 => { const k = ease(t, -0.6, 4.4); return [mix(-3.4, -0.35, k) + 0.75 * Math.sin(t * 1.5), 1.05 + 0.9 * k + 0.24 * Math.sin(t * 3.3), mix(2.6, 0.9, k) + 0.3 * Math.cos(t * 1.7)]; };
  return { scene, update: (t) => {
    air.drift(t);
    const p = path(t), n = path(t + 0.08), vx = (n[0] - p[0]) / 0.08, vy = (n[1] - p[1]) / 0.08;
    c.root.scale.setScalar(0.8);
    c.root.position.set(p[0], p[1] + 0.05 * Math.sin(t * 3.2 * 2 * PI + 2), p[2]);
    c.root.rotation.set(0.68, -0.45 - 0.12 * vx, 0.16 + 0.16 * vy);
    c.pose(t, { open: flapAngle(t), yaw: -0.05, amp: T.amp("mushi", t), mood: t > T.end("j01") || t < T.at("j01") ? "happy" : "open", legs: 0.7 });
    const look = Math.atan2(p[0] - 1.5, 2.2);
    g.root.position.y = 0.1 * Math.abs(Math.sin(t * 6)) * ease(t, T.at("j01"), T.at("j01") + 0.3);
    g.pose(t, { mood: "happy", yaw: clamp01(-look) * -0.7, pitch: -0.2, l: wave(t, -1), r: wave(t + 0.2, 1) });
    sp(t, ease(t, T.at("j01"), T.at("j01") + 0.4));
    return { pos: mix3([-1.4, 1.7, 7.2], [0.1, 1.85, 7.6], ease(t, 0, 3.4)), look: mix3([-1.5, 1.6, 0], [0.1, 1.85, 0], ease(t, 0, 3.4)), fov: 32, focus: mix3([-2, 1.6, 2.2], [0.8, 1.6, 0.6], ease(t, 0, 3)), blur: 0.7 };
  } };
};

const nectar = (T: Timing): Shot => {
  const { scene, air } = closeup();
  nanohana(scene, [0.62, -2.75, 0], 2.1, 1); nanohana(scene, [2.35, -2.9, -1.3], 1.9, 0); nanohana(scene, [-2.6, -3.1, -1.6], 2.0, 2);
  const c = makeChocho(scene), k1 = T.at("k01") + 2.0;
  return { scene, update: (t) => {
    air.drift(t);
    const land = ease(t, -0.4, 0.9), sip = ease(t, k1, k1 + 0.9), drink = ease(t, k1 + 1.1, k1 + 1.5);
    c.root.position.set(mix(-1.6, 0.18, land), mix(1.6, 0.76, land) + 0.012 * Math.sin(t * 2.4), 0.12);
    c.root.rotation.set(0, -0.35, 0.1);
    c.pose(t, { open: land < 1 ? flapAngle(t) : 0.32 + 0.24 * Math.sin(t * 1.9), yaw: 0.3, nod: 0.12 * sip + 0.03 * drink * Math.sin(t * 9), sip: sip, mood: drink > 0.3 ? "happy" : "open" });
    return { pos: mix3([-0.3, 1.5, 6.0], [0.1, 1.35, 5.3], ease(t, 0.4, k1 + 0.6)), look: mix3([0, 0.95, 0], [0.05, 0.95, 0], ease(t, 0.4, k1 + 0.6)), fov: 31, focus: [0.4, 0.8, 0.25], blur: 1.1 };
  } };
};

const recap = (T: Timing): Shot => {
  const { scene, air } = meadow({ seed: 6, clear: [[0, -1.5], [-1.75, -1.5], [1.75, -1.5]] });
  // まるたの だいに ならぶ
  felt(scene, geoOnce("log", () => tube([[-3.9, 0, 0], [0, 0.02, 0], [3.9, 0, 0]], 0.36, 40, 24)), "#b98455", { fuzz: 0.02, mottle: 0.35 }, [0, 0.2, 1.2]);
  const spots = [-2.85, -1.5, 1.05, 2.6].map((x) => grp(scene, [x, 0.54, 1.2]));
  const e = makeEgg(spots[0], [0, 0, 0], 0.95), a = makeAomushi(spots[1], "green", 2);
  e.open(false); a.root.scale.setScalar(0.6);
  const post = felt(spots[2], geoOnce("rpost", () => tube([[0, -0.1, 0], [0, 1.4, 0]], 0.13, 8, 16)), "#c99a66", { fuzz: 0.012, mottle: 0.3 }, [0.2, 0, 0]);
  const p = makePupa(spots[2]); p.root.rotation.z = PI / 2; p.root.position.set(0.09, 0.72, 0); p.root.scale.setScalar(0.72); void post;
  const c = makeChocho(spots[3]); c.root.scale.setScalar(0.68); c.root.position.y = 0.32;
  const g = new Girl(scene); g.root.scale.setScalar(1.15);
  const sp = makeSparkles(scene, 40, 11, [7, 2, 0.6], [0, 1.6, 1.4]), l1 = T.at("l01"), l2 = T.at("l02");
  const cues = [0, 1.2, 2.44, 3.65].map((v) => l1 + v - 0.05);
  return { scene, update: (t) => {
    air.drift(t);
    spots.forEach((s, i) => { const k = pop(t, cues[i], 0.45); s.visible = k > 0; s.scale.setScalar(Math.max(0.01, k)); s.position.y = 0.54 + (t > l2 ? 0.1 * Math.abs(Math.sin((t - l2) * 6 + i * 0.7)) : 0); });
    const joy = t > l2;
    a.pose(t, { yaw: 0.2, mood: joy ? "happy" : "open" }); p.pose(t, { wiggle: joy ? 0.6 : 0 });
    c.pose(t, { open: joy ? 0.5 + 0.35 * Math.sin(t * 9) : 0.2 + 0.1 * Math.sin(t * 3), yaw: 0.1, mood: joy ? "happy" : "open" });
    c.root.rotation.y = -0.2;
    const up = pop(t, l2 - 0.4, 0.5);
    g.root.position.set(0.02, mix(-1.9, 0.18, up), -0.1); g.root.visible = up > 0;
    g.pose(t, { amp: T.amp("girl", t), mood: t > T.end("l02") ? "happy" : "open", l: [-0.95, 0.35 + 0.1 * Math.sin(t * 7), 0.4], r: [0.95, 0.35 + 0.1 * Math.sin(t * 7 + 1), 0.4] });
    sp(t, ease(t, l2, l2 + 0.3));
    return { pos: [mix(-0.25, 0.1, t / T.dur), 1.9, mix(8.1, 7.7, ease(t, 0, T.dur))], look: [0, 1.45, 0.6], fov: 31, focus: [0, 0.9, 1.3], blur: 0.7 };
  } };
};

const goodbye = (T: Timing): Shot => {
  const { scene, air } = meadow({ seed: 7, clear: [[0, -1.5]] });
  cabbage(scene, [-1.55, -0.05, 1.1], 1.1, 0.4); cabbage(scene, [1.75, -0.05, 0.9], 1.05, 2.2);
  const a = makeAomushi(scene, "green", 3), c = makeChocho(scene), g = new Girl(scene), sp = makeSparkles(scene, 36, 10, [7, 2.4, 0.8], [0, 2.2, 0.4]);
  a.root.scale.setScalar(0.42); a.root.position.set(-1.55, 0.93, 1.18);
  g.root.position.set(0.15, 0, 0.8); g.root.scale.setScalar(1.05);
  const by = T.at("m02") - 0.1;
  return { scene, update: (t) => {
    air.drift(t);
    const w = t > by, th = t * 1.25 + 2.2;
    a.pose(t, { arc: 0.45, yaw: 0.05, mood: w ? "happy" : "open", nod: -0.1, reach: [0, 0.05 + 0.05 * Math.sin(t * (w ? 10 : 4)), 0] });
    // ちょうちょは まわりを ひらひら
    c.root.scale.setScalar(0.5);
    const near = ease(t, by - 1.2, by), p = mix3([1.5 * Math.sin(th) + 0.3, 2.05 + 0.28 * Math.sin(t * 2.9), 1.0 + 0.5 * Math.cos(th)], [1.45, 1.75 + 0.1 * Math.sin(t * 3), 1.4], near);
    c.root.position.set(...p); c.root.rotation.set(0.45, mix(-0.45, -0.6, near), 0.2);
    c.pose(t, { open: flapAngle(t, 3), yaw: 0.05, amp: T.amp("mushi", t), mood: w && t < T.end("m02") ? "open" : "happy", legs: 0.7 });
    g.pose(t, { mood: w ? "happy" : "open", yaw: w ? 0 : clamp01(Math.abs(p[0] - 0.15)) * Math.sign(p[0] - 0.15) * 0.4, pitch: w ? 0 : -0.16, l: w ? wave(t + 0.2, -1) : [-0.55, -0.8, 0.3], r: w ? wave(t, 1) : [0.5, 0.3, 0.8] });
    g.root.position.y = w ? 0.07 * Math.abs(Math.sin(t * 6)) : 0;
    sp(t, ease(t, by, by + 0.3));
    return { pos: [0.05, 1.65, mix(7.4, 6.6, ease(t, 0, T.dur))], look: [0.05, 1.62, 0], fov: 32, focus: [0, 1.1, 1.0], blur: 0.7 };
  } };
};

export const SCENES = { found, title, egg, eat, sanagi, still, inside, days, emerge, fly, nectar, recap, goodbye };
export type SceneId = keyof typeof SCENES;
/** はばたく ばめんは 24コマ、ほかは 人形アニメらしく 12コマ */
export const ON_ONES: SceneId[] = ["fly", "goodbye"];
