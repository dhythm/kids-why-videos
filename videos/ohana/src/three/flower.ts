// ひまわり（たね → ふたば → つぼみ → はな）と、ほかの おはな
import * as THREE from "three";
import { mixCurve, PETAL, petalSpine, SEPAL, stemPoints, type Curve } from "../lib/petal";
import { ball, clamp01, ease, ell, felt, geoOnce, grp, join, lathe, merge, mix, place, rng, rod, sculpt, tube, type V3 } from "./kit";
import { Eyes, type Mood } from "./puppets";

const C = (h: string) => new THREE.Color(h);
const N = 14, M = 8, S = [-1, 1];
type RingOpts = { n: number; width: number; thick: number; phase?: number; seed: number; base: string; tip: string; point?: number; vary?: number };

/** はなびらの わ。set で かたちを かえられる（じくは +Z） */
export function petalRing(parent: THREE.Object3D, o: RingOpts, fuzz = 0.014) {
  const r = rng(o.seed), v = o.vary ?? 1;
  const each = Array.from({ length: o.n }, (_, i) => ({ a: ((i + (o.phase ?? 0)) / o.n) * Math.PI * 2 + r(-0.05, 0.05) * v, d: r(-0.09, 0.09) * v, l: 1 + r(-0.07, 0.07) * v, lag: r(0, 1) }));
  const g = new THREE.BufferGeometry(), count = o.n * (N + 1) * M;
  const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), idx: number[] = [];
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  for (let i = 0; i < o.n; i++) for (let j = 0; j < N; j++) for (let k = 0; k < M; k++) {
    const b = i * (N + 1) * M, p = b + j * M + k, q = b + j * M + ((k + 1) % M);
    idx.push(p, p + M, q, q, p + M, q + M);
  }
  // さきっぽの あなを ふさぐ
  for (let i = 0; i < o.n; i++) { const e = (i * (N + 1) + N) * M; for (let k = 1; k < M - 1; k++) idx.push(e, e + k + 1, e + k); }
  g.setIndex(idx);
  const base = C(o.base), tip = C(o.tip), dry = C("#a88445"), c = new THREE.Color();
  const mesh = felt(parent, g, "#ffffff", { vc: true, fuzz, dens: 1.0, mottle: 0.14 });
  mesh.frustumCulled = false;
  let last = "";
  const set = (curve: (lag: number) => Curve, wide = 1, wilt = 0) => {
    const key = JSON.stringify([curve(0), curve(1), wide, wilt]);
    if (key === last) return;
    last = key;
    each.forEach((e, i) => {
      const cv = curve(e.lag), sp = petalSpine({ ...cv, len: cv.len * e.l, phi: cv.phi + e.d }, N);
      const sn = Math.sin(e.a), cs = Math.cos(e.a);
      sp.forEach((q, j) => {
        const s = j / N, w = Math.max(0.004, o.width * wide * Math.sin(Math.PI * Math.min(0.995, 0.1 + 0.9 * s ** (o.point ?? 0.8))) ** 0.75), th = Math.min(w, o.thick);
        c.copy(base).lerp(tip, Math.min(1, s * 1.6)).lerp(dry, wilt);
        for (let k = 0; k < M; k++) {
          const b = (k / M) * Math.PI * 2, x = Math.cos(b) * w, y = Math.sin(b) * th + 0.18 * w * Math.cos(b) ** 2;
          const R = q.r - Math.sin(q.a) * y, Z = q.z + Math.cos(q.a) * y, at = (i * (N + 1) * M + j * M + k) * 3;
          pos[at] = sn * R + cs * x; pos[at + 1] = cs * R - sn * x; pos[at + 2] = Z;
          col[at] = c.r; col[at + 1] = c.g; col[at + 2] = c.b;
        }
      });
    });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true;
    g.computeVertexNormals();
  };
  return { mesh, set };
}

/** はっぱ 1まい。ねもとが げんてん、+Y へ のびて うらへ すこし たれる */
const leafGeo = (len: number, w: number, curl: number, c1: string, c2: string) => geoOnce(`leaf${len}|${w}|${curl}|${c1}`, () => {
  const h = new THREE.Group(), r = petalRing(h, { n: 1, width: w, thick: 0.018, seed: 1, base: c1, tip: c2, point: 0.62, vary: 0 });
  r.set(() => ({ r0: 0, z0: 0, len, phi: 0.35, curl }));
  const vein = tube(petalSpine({ r0: 0.01, z0: 0.012, len: len * 0.93, phi: 0.35, curl }, 8).map((q) => [0, q.r - Math.sin(q.a) * 0.012, q.z + Math.cos(q.a) * 0.012] as V3), [0.013, 0.01, 0.004], 10, 6);
  return merge([{ geo: colored(r.mesh.geometry), m: place([0, 0, 0]) }, { geo: vein, m: place([0, 0, 0]), color: C("#b5d98a") }]);
});
/** merge は 頂点の いろを うけつがないので、いろを そのまま つかう しるし */
function colored(g: THREE.BufferGeometry) { g.userData.keep = true; return g; }

/** かお（め・ほっぺ・くち）。s は おおきさ */
export function makeFace(parent: THREE.Object3D, p: V3, s: number, seed: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  const eyes = new Eyes(g, S.map((k) => ({ p: [k * 0.42, 0.12, 0.02] as V3, yaw: 0 })), 0.15, seed);
  for (const k of S) felt(g, geoOnce("fcheek", () => ball(0.15, 0.1, 0.045, 14)), "#f0796f", { fuzz: 0.006 }, [k * 0.7, -0.14, -0.02]);
  const mouth = felt(g, geoOnce("fmouth", () => ball(0.18, 0.18, 0.06, 18)), "#7a1f22", { fuzz: 0 }, [0, -0.22, 0.01]);
  const tongue = felt(mouth, geoOnce("ftongue", () => ball(0.11, 0.08, 0.04, 14)), "#ef7f7f", { fuzz: 0 }, [0, -0.08, 0.035]);
  const smile = felt(g, geoOnce("fsmile", () => tube([[-0.17, 0.05, 0], [0, -0.05, 0.02], [0.17, 0.05, 0]], 0.032, 12, 8)), "#7a1f22", { fuzz: 0 }, [0, -0.2, 0.03]);
  return { root: g, set: (t: number, mood: Mood, amp = 0) => {
    const a = Math.max(amp, mood === "wow" ? 0.6 : 0), on = a > 0.12;
    eyes.set(t, mood); mouth.visible = on; tongue.visible = mood !== "wow"; smile.visible = !on;
    mouth.scale.set(0.8 + 0.3 * a, 0.35 + 0.85 * a, 1);
    smile.rotation.z = mood === "sad" || mood === "sleep" ? Math.PI : 0;
  } };
}

const discGeo = () => geoOnce("disc", () => {
  const items: { geo: THREE.BufferGeometry; m: THREE.Matrix4; color: THREE.Color }[] = [{ geo: ball(0.275, 0.275, 0.085, 36), m: place([0, 0, 0]), color: C("#6b4024") }];
  const cols = ["#7d4a28", "#5a341d", "#935c30"].map(C), dot = ball(0.02, 0.02, 0.018, 8);
  for (let i = 0; i < 230; i++) { const a = i * 2.39996, q = 0.268 * Math.sqrt((i + 0.5) / 230); items.push({ geo: dot, m: place([Math.cos(a) * q, Math.sin(a) * q, 0.085 * Math.sqrt(1 - (q / 0.276) ** 2)]), color: q > 0.235 ? C("#e0962c") : cols[i % 3] }); }
  return merge(items);
});

export type Grow = { h: number; bud?: number; open?: number; face?: number; mood?: Mood; amp?: number; bend?: number; lean?: number; tilt?: number; yaw?: number; wave?: number; droop?: number; dry?: number; squeeze?: number };
const GREEN = "#6db04a";

/** ひまわり。h は くきの たかさ、bud は つぼみの おおきさ、open は さきぐあい（0〜1） */
export function makeSunflower(parent: THREE.Object3D, p: V3, s = 1, seed = 1, roots = false) {
  const root = grp(parent, p); root.scale.setScalar(s);
  const stem = felt(root, tube([[0, 0, 0], [0, 1, 0]], 0.05), GREEN, { fuzz: 0.012 });
  stem.frustumCulled = false;
  const shell = stem.children[0] as THREE.InstancedMesh;
  const lg = leafGeo(0.5, 0.17, -1.0, "#4c9440", "#6fb54c");
  // u: くきの どこ、side: むき、z: まえうしろ、at: でてくる たかさ。はじめの 2まいは「て」に なる
  const leaves = ([[0.55, 1, 0.25, 0.8], [0.55, -1, 0.25, 0.8], [0.26, 1, 0.5, 0.35], [0.3, -1, -0.3, 0.42], [0.42, 1, -0.7, 0.6], [0.76, -1, -0.8, 1.05], [0.8, 1, -0.6, 1.15]] as const).map(([u, side, z, at], i) => {
    const g = grp(root), q = grp(g); felt(q, lg, "#ffffff", { vc: true, fuzz: 0.012 }); return { g, q, u, side, z, at, i };
  });
  // めが でた ときの ふたば
  const cg = leafGeo(0.24, 0.095, -0.7, "#7fbf52", "#9ed26a");
  const coty = S.map((k) => { const g = grp(root); felt(g, cg, "#ffffff", { vc: true, fuzz: 0.008 }); return { g, k }; });
  const neck = grp(root), head = grp(neck);
  const back = felt(head, geoOnce("calyx", () => ball(0.23, 0.23, 0.1, 28)), GREEN, { fuzz: 0.014 }, [0, 0, -0.01]);
  const core = felt(head, geoOnce("budcore", () => ball(0.27, 0.27, 0.185, 28)), "#74b54e", { fuzz: 0.014 }, [0, 0, 0.18]);
  const sepal = petalRing(head, { n: 15, width: 0.085, thick: 0.02, seed: seed + 3, base: "#57a043", tip: "#86c65a", point: 0.6 });
  const p1 = petalRing(head, { n: 17, width: 0.066, thick: 0.017, seed: seed + 5, base: "#f39a1c", tip: "#ffc928" });
  const p2 = petalRing(head, { n: 17, width: 0.062, thick: 0.017, seed: seed + 6, phase: 0.5, base: "#f5a623", tip: "#ffd83c" });
  const disc = felt(head, discGeo(), "#ffffff", { vc: true, fuzz: 0.006 }, [0, 0, 0.06]);
  const plate = grp(head, [0, 0, 0.13]);
  felt(plate, geoOnce("fplate", () => ball(0.222, 0.208, 0.045, 34)), "#f4c983", { fuzz: 0.006, mottle: 0.07 });
  const face = makeFace(plate, [0, 0.005, 0.043], 0.235, seed);
  const rootHair = grp(root);
  if (roots) { const r = rng(5); for (let i = 0; i < 11; i++) { const a = i * 2.4, l = r(0.22, 0.42), q = r(0.05, 0.2); felt(rootHair, tube([[0, 0.03, 0], [Math.cos(a) * q * 0.6, -l * 0.5, Math.sin(a) * q * 0.6], [Math.cos(a) * q * 1.3, -l, Math.sin(a) * q]], [0.03, 0.018, 0.005], 8, 6), "#efe0bd", { fuzz: 0.006 }); } }
  let key = "";
  const set = (t: number, o: Grow) => {
    const { h, bud = 0, open = 0, bend = 0, lean = 0, droop = 0, dry = 0 } = o;
    root.visible = h > 0.01;
    const b = bend + 0.035 * Math.sin(t * 1.5 + seed), pts = stemPoints(h, b, lean);
    const k = `${h.toFixed(3)}|${b.toFixed(3)}|${lean}`;
    if (k !== key) {
      key = k; stem.geometry.dispose();
      const w = mix(0.024, 0.05, clamp01(h / 1.2));
      stem.geometry = shell.geometry = tube([{ x: 0, y: -0.12, z: 0 }, ...pts].map((q) => [q.x, q.y, q.z] as V3), [w * 1.15, w, w * 0.85], 26, 12);
    }
    const on = (u: number) => { const x = u * 14, i = Math.min(13, Math.floor(x)), f = x - i, A = pts[i], B = pts[i + 1]; return { x: mix(A.x, B.x, f), y: mix(A.y, B.y, f), z: mix(A.z, B.z, f), a: mix(A.a, B.a, f) }; };
    leaves.forEach(({ g, q, u, side, z, at, i }) => {
      const c = on(u), sc = ease(h, at, at + 0.4) * (i > 4 ? 0.72 : 1);
      g.visible = sc > 0.02; g.scale.setScalar(Math.max(0.01, sc)); g.position.set(c.x, c.y, c.z);
      g.rotation.set(0, side > 0 ? -z : z, 0);
      const wv = i < 2 ? (o.wave ?? 0) : 0;
      q.rotation.set(0, 0, -side * (1.05 + 0.9 * droop - wv * (0.55 + 0.3 * Math.sin(t * 12 + i * 2)) + 0.05 * Math.sin(t * 1.9 + i)));
    });
    coty.forEach(({ g, k: d }) => { const c = on(Math.min(1, 0.22 / Math.max(h, 0.22))), sc = 1 - ease(h, 1.0, 1.5); g.visible = sc > 0.02; g.scale.setScalar(Math.max(0.01, sc)); g.position.set(c.x, c.y, c.z); g.rotation.set(0, 0, -d * (1.1 + 0.05 * Math.sin(t * 2))); });
    const e = pts[14];
    neck.position.set(e.x, e.y, e.z); neck.rotation.z = -e.a; neck.visible = bud > 0.02;
    const sq = o.squeeze ?? 0;
    head.scale.set(Math.max(0.01, bud * (1 + 0.04 * sq)), Math.max(0.01, bud * (1 - 0.05 * sq)), Math.max(0.01, bud));
    head.rotation.set(o.tilt ?? mix(-0.95, -0.12, open), o.yaw ?? 0, 0.03 * Math.sin(t * 1.7 + seed));
    head.position.z = 0.03;
    const s1 = (lag: number) => ease(open, 0.02 + 0.08 * lag, 0.55 + 0.1 * lag);
    const pk = (lag: number, d: number) => { const x = clamp01((open - 0.24 - d - 0.12 * lag) / (0.64 - d)); return open > 1 ? 1 + (open - 1) * 0.6 : x * x * (3 - 2 * x); };
    const fall = (c: Curve): Curve => ({ ...c, phi: c.phi - 0.25 * droop, curl: c.curl - 1.3 * droop });
    sepal.set((l) => fall(mixCurve(SEPAL[0], SEPAL[1], s1(l))), 1, dry * 0.5);
    p1.set((l) => fall(mixCurve(PETAL[0], PETAL[1], pk(l, 0))), 1 - 0.25 * dry, dry * 0.75);
    p2.set((l) => { const c = mixCurve(PETAL[0], PETAL[1], pk(l, 0.05)); return fall({ ...c, z0: c.z0 + 0.03 * clamp01(open), len: c.len * 0.94 }); }, 1 - 0.25 * dry, dry * 0.75);
    const cs = 1 - ease(open, 0.04, 0.16);
    core.visible = cs > 0.02; core.scale.setScalar(Math.max(0.01, cs));
    const ds = mix(0.35, 1, ease(open, 0.3, 0.95)); disc.scale.set(ds, ds, 1); back.scale.setScalar(mix(0.8, 1, clamp01(open)));
    const f = o.face ?? 0; plate.visible = f > 0.02; plate.scale.set(Math.max(0.01, f), Math.max(0.01, f), 1);
    face.set(t, o.mood ?? "open", o.amp ?? 0);
    rootHair.visible = roots;
  };
  return { root, set };
}

/** たね（しろと くろの しましま）。かおつき。とがった ほうが した */
const seedGeo = () => geoOnce("seed", () => sculpt(join(0.05, ell([0, 0.06, 0], [0.2, 0.25, 0.13]), rod([0, 0, 0], [0, -0.27, 0], 0.13, 0.035)), [-0.28, -0.36, -0.2], [0.28, 0.38, 0.2], 80, (x, y) => {
  const w = 0.2 * Math.sqrt(Math.max(0.05, 1 - ((y - 0.02) / 0.36) ** 2)), q = Math.abs(x / w);
  return q > 0.22 && q < 0.45 || q > 0.7 && q < 0.9 ? C("#f3ead6") : C("#4a4148");
}));
export function makeSeed(parent: THREE.Object3D, s = 1) {
  const root = grp(parent); root.scale.setScalar(s);
  const g = grp(root);
  felt(g, seedGeo(), "#ffffff", { vc: true, fuzz: 0.007, mottle: 0.08 });
  const plate = grp(g, [0, 0.05, 0.115]);
  felt(plate, geoOnce("splate", () => ball(0.145, 0.12, 0.03, 26)), "#fbe6c0", { fuzz: 0.005, mottle: 0.05 });
  const face = makeFace(plate, [0, 0.0, 0.03], 0.15, 3);
  return { root, g, set: (t: number, mood: Mood, amp = 0, faceOn = 1) => { plate.visible = faceOn > 0.02; plate.scale.set(Math.max(0.01, faceOn), Math.max(0.01, faceOn), 1); face.set(t, mood, amp); } };
}

/** めの こ。up: つちから でる、open: ふたばが ひらく、cap: たねの からの ぼうし */
export function makeSprout(parent: THREE.Object3D, p: V3, s = 1) {
  const root = grp(parent, p); root.scale.setScalar(s);
  const g = grp(root), G = "#a6d873";
  felt(g, geoOnce("spstem", () => tube([[0, -0.75, 0], [0.02, -0.2, 0], [0, 0.18, 0]], [0.05, 0.055, 0.06], 16, 12)), "#b9e08a", { fuzz: 0.01 });
  const head = grp(g, [0, 0.3, 0]);
  felt(head, geoOnce("sphead", () => ball(0.2, 0.175, 0.17, 32)), G, { fuzz: 0.01, mottle: 0.08 });
  const face = makeFace(head, [0, 0, 0.165], 0.19, 5);
  const lg = leafGeo(0.42, 0.15, -0.75, "#6fbb48", "#93d162");
  const leaf = S.map((k) => { const q = grp(head, [k * 0.03, 0.13, 0], [0, 0, 0]); felt(q, lg, "#ffffff", { vc: true, fuzz: 0.012 }); return { q, k }; });
  const cap = grp(head, [0, 0.42, 0]); felt(cap, seedGeo(), "#ffffff", { vc: true, fuzz: 0.007, mottle: 0.08 }, [0, 0, 0], [0, 0, Math.PI]);
  return { root, set: (t: number, o: { up: number; open: number; cap?: number; mood?: Mood; amp?: number }) => {
    g.position.y = mix(-1.15, 0.12, o.up); g.visible = o.up > 0.001;
    g.rotation.z = 0.06 * Math.sin(t * 2.6);
    const c = o.cap ?? 1; // 1 → 0 で ぼうしが ぽーんと とぶ
    cap.visible = c > 0.02; cap.position.set(1.5 * (1 - c), 0.42 + 1.5 * (1 - c) - 2.6 * (1 - c) ** 2, 0.4 * (1 - c)); cap.rotation.z = -7 * (1 - c);
    leaf.forEach(({ q, k }) => { q.rotation.set(0.05, k * 0.4 * (1 - o.open), -k * mix(0.06, 1.0 + 0.07 * Math.sin(t * 5), o.open)); q.scale.setScalar(mix(0.8, 1, o.open)); });
    face.set(t, o.mood ?? "open", o.amp ?? 0);
  } };
}

/** いろいろな おはな。kind: cosmos（ひらいた 8まい）・tulip（コップの かたち） */
export function makeBloom(parent: THREE.Object3D, p: V3, kind: "cosmos" | "tulip", color: string, light: string, h: number, seed: number) {
  const root = grp(parent, p), r = rng(seed), x = r(-0.06, 0.06);
  felt(root, tube([[0, -0.1, 0], [x, h * 0.5, 0], [0, h, 0]], 0.026, 14, 8), "#69ad48", { fuzz: 0.008 });
  for (const k of S) { const l = felt(root, kind === "tulip" ? leafGeo(0.5, 0.07, -0.5, "#4c9a4a", "#74bb58") : leafGeo(0.3, 0.05, -0.6, "#5aa648", "#7cc05a"), "#ffffff", { vc: true, fuzz: 0.008 }, [x * 0.5, kind === "tulip" ? 0.02 : h * 0.4, 0]); l.rotation.set(0, 0, -k * (kind === "tulip" ? 0.4 : 0.9)); }
  const head = grp(root, [0, h, 0.02], [kind === "tulip" ? -1.45 : -0.2, 0, 0]);
  if (kind === "tulip") {
    const a = petalRing(head, { n: 3, width: 0.15, thick: 0.02, seed, base: color, tip: light, point: 0.75, vary: 0.3 }), b = petalRing(head, { n: 3, phase: 0.5, width: 0.14, thick: 0.02, seed: seed + 1, base: color, tip: color, point: 0.75, vary: 0.3 });
    a.set(() => ({ r0: 0.01, z0: 0, len: 0.42, phi: 0.35, curl: 1.75 })); b.set(() => ({ r0: 0.01, z0: 0, len: 0.4, phi: 0.45, curl: 1.8 }));
  } else {
    const a = petalRing(head, { n: 8, width: 0.082, thick: 0.015, seed, base: color, tip: light, point: 1.25 });
    a.set(() => ({ r0: 0.05, z0: 0, len: 0.23, phi: 0.2, curl: -0.25 }));
    felt(head, geoOnce("cosc", () => ball(0.075, 0.075, 0.05, 18)), "#ffd24a", { fuzz: 0.014 }, [0, 0, 0.03]);
  }
  return (t: number) => { root.rotation.z = 0.04 * Math.sin(t * 1.6 + seed); };
}

/** うえきばち */
export function makePot(parent: THREE.Object3D, p: V3, s: number) {
  const g = grp(parent, p); g.scale.setScalar(s);
  felt(g, geoOnce("pot", () => lathe([[0.02, 0], [0.2, 0], [0.22, 0.03], [0.28, 0.32], [0.33, 0.33], [0.34, 0.42], [0.3, 0.43], [0.28, 0.38], [0.02, 0.38]])), "#e8865a", { fuzz: 0.012 });
  felt(g, geoOnce("potsoil", () => ball(0.28, 0.06, 0.28, 24)), "#7a4f34", { fuzz: 0.03, dens: 0.6, mottle: 0.4 }, [0, 0.37, 0]);
  return g;
}
