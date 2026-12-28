import * as THREE from "three";
import { clamp, mix, type P3, pop, rng, wob } from "../lib/motion.ts";
import { ball, felt, glow, group, lathe, put, Tube, tube } from "./kit.ts";

const flower = (parent: THREE.Object3D, pos: P3, color: string, h: number, r = 0.085) => {
  const g = group(parent, pos);
  put(g, tube([[0, 0, 0], [0.02, h * 0.5, 0], [0, h, 0]], 0.016, 8, 8), felt("#4f9a4a", { fuzz: 0.011 }));
  const top = group(g, [0, h, 0], [0.75, 0, 0]);
  const m = felt(color, { fuzz: 0.022 });
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    put(top, ball(r, 0.03, r), m, [Math.sin(a) * r * 1.25, 0, Math.cos(a) * r * 1.25]);
  }
  put(top, ball(r * 0.75, 0.045, r * 0.75), felt("#ffd24a", { fuzz: 0.022 }), [0, 0.02, 0]);
  return g;
};

export class Garden {
  root: THREE.Group;
  flowers: THREE.Group[] = [];
  sun: THREE.Group;
  moon: THREE.Group;
  branch: THREE.Group;
  bush: THREE.Group;
  private clouds: THREE.Group[] = [];
  private flies: { g: THREE.Group; w: THREE.Group[] }[] = [];
  private sky: THREE.ShaderMaterial;
  constructor(scene: THREE.Object3D) {
    const g = (this.root = group(scene));
    const r = rng(11);
    this.sky = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } },
      vertexShader: "varying float y; void main(){ y=normalize(position).y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "varying float y; uniform vec3 top,low; void main(){ gl_FragColor=vec4(mix(low,top,smoothstep(-.02,.42,y)),1.); }",
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 24), this.sky);
    g.add(dome);
    // しばふ
    const lawn = new THREE.PlaneGeometry(34, 20, 120, 80);
    lawn.rotateX(-Math.PI / 2);
    const p = lawn.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), far = clamp((Math.hypot(x, z * 1.3) - 4) / 6);
      p.setY(i, far * (0.35 * Math.sin(x * 0.6) * Math.cos(z * 0.5) + 0.25));
    }
    lawn.computeVertexNormals();
    put(g, lawn, felt("#7da65a", { fuzz: 0.2, width: 0.013, cover: 2, stand: 0.95, curl: 0.5, vary: 0.28, tile: 2.5, freq: 24, mottle: 0.4 }), [0, 0, -2]).castShadow = false;
    for (const [x, z, s, c] of [[-9, -15, 7, "#a3c184"], [4, -17, 9, "#92b874"], [14, -15, 7, "#aac78b"]] as const)
      put(g, ball(s, s * 0.42, s * 0.6), felt(c, { fuzz: 0.26, width: 0.02, cover: 1.6, stand: 0.6, vary: 0.2, tile: 3, freq: 16, mottle: 0.3 }), [x, -0.6, z]).castShadow = false;
    // き
    for (const [x, z, s, c] of [[-7.4, -8.5, 1.3, "#649e58"], [7.2, -8, 1.45, "#74a557"], [10.4, -10.5, 1.2, "#5f9860"], [-11, -11, 1.4, "#7dab63"]] as const) {
      const t = group(g, [x, 0.1, z]);
      t.scale.setScalar(s);
      put(t, tube([[0, 0, 0], [0.05, 0.9, 0], [0, 1.8, 0]], [0.24, 0.17]), felt("#9b6a44", { fuzz: 0.05, width: 0.006 }));
      const m = felt(c, { fuzz: 0.13, width: 0.007, cover: 2, stand: 0.55, curl: 0.7, vary: 0.25, freq: 24, mottle: 0.35 });
      for (const [a, b, d, q] of [[0, 2.5, 0, 0.95], [-0.7, 2.05, 0.15, 0.68], [0.72, 2.1, 0.1, 0.7], [0.1, 1.95, 0.55, 0.62], [0.05, 3.15, 0, 0.6]] as const) put(t, ball(q, q * 0.92, q), m, [a, b, d]);
    }
    // さく
    const wood = felt("#fff4df", { fuzz: 0.034, width: 0.005, cover: 1.2 });
    for (let i = 0; i < 17; i++) {
      const x = -7.6 + i * 0.95;
      put(g, tube([[x, 0.1, -6.1], [x, 1.15, -6.1]], [0.17, 0.15], 8, 14), wood);
    }
    for (const y of [0.45, 0.88]) put(g, tube([[-8, y, -6.24], [8, y, -6.24]], 0.08, 12, 10), wood);
    // ひなたぼっこの いし
    const stone = felt("#c9c2bd", { fuzz: 0.05, width: 0.0035, cover: 1.5, stand: 0.2, vary: 0.2, freq: 60, mottle: 0.3 });
    put(g, lathe([[0.02, 0], [1.75, 0], [1.95, 0.12], [1.8, 0.27], [1.3, 0.33], [0.02, 0.35]], 1.15, 0.72, 64), stone, [0.2, 0, 0]);
    for (const [x, z, s] of [[-2.6, 1.15, 0.24], [2.95, 0.75, 0.3], [3.4, 1.2, 0.18], [-3.5, -1.8, 0.35]] as const) put(g, ball(s * 1.2, s * 0.8, s), stone, [x, s * 0.4, z]);
    // おはな
    const cols = ["#ff8fb8", "#ffffff", "#ffb347", "#b79bf0", "#ff7f7a"];
    for (let i = 0; i < 26; i++) {
      const side = i % 2 ? 1 : -1;
      const x = side * (2.7 + r() * 4.4), z = -4.9 + r() * 5.6;
      if ((Math.abs(x) < 3.5 && z > -1.8 && x < 0) || (x > 2.9 && x < 6.6 && z > -2)) continue;
      this.flowers.push(flower(g, [x, 0.05, z], cols[i % 5], 0.35 + r() * 0.4));
    }
    // きのこと くさむら（かくれる ところ）
    this.bush = group(g, [4.6, 0, -1.2]);
    const leaf = felt("#548f52", { fuzz: 0.1, width: 0.005, cover: 2, stand: 0.55, curl: 0.6, vary: 0.25, freq: 30, mottle: 0.35 });
    for (const [x, y, z, s] of [[-0.55, 0.3, -0.5, 0.55], [0.35, 0.45, -0.6, 0.7], [1.05, 0.3, -0.35, 0.5]] as const) put(this.bush, ball(s, s * 0.85, s * 0.8), leaf, [x, y, z]);
    for (let i = 0; i < 9; i++) {
      const x = -0.9 + i * 0.26, h = 0.35 + 0.25 * r();
      put(this.bush, tube([[x, 0, 0.42], [x + 0.04, h * 0.6, 0.45], [x + (r() - 0.5) * 0.35, h, 0.52]], [0.06, 0.05, 0.012], 10, 8), felt("#6dbb52", { fuzz: 0.022 }));
    }
    for (const [x, z, s] of [[1.35, 0.3, 1], [1.7, 0.55, 0.65]] as const) {
      const m = group(this.bush, [x, 0, z]);
      m.scale.setScalar(s);
      put(m, tube([[0, 0, 0], [0, 0.4, 0]], [0.12, 0.09]), felt("#fff3dd", { fuzz: 0.022 }));
      put(m, lathe([[0.02, 0.32], [0.3, 0.33], [0.36, 0.4], [0.28, 0.58], [0.02, 0.68]]), felt("#ee5a4f", { fuzz: 0.032 }));
      for (const [a, y, q] of [[0.2, 0.55, 0.05], [1.3, 0.48, 0.06], [-1, 0.5, 0.055], [0.3, 0.42, 0.045]] as const) put(m, ball(q, q, 0.03), felt("#fff8ea", { fuzz: 0.014 }), [Math.sin(a) * 0.31, y, Math.cos(a) * 0.31], [0, a, 0]);
    }
    // えだの はし
    this.branch = group(g);
    put(this.branch, tube([[-3.2, 1.0, 0], [-1.2, 1.12, 0.03], [1.2, 1.06, -0.03], [3.2, 1.05, 0]], [0.15, 0.12, 0.12, 0.14], 40), felt("#a8754a", { fuzz: 0.032, mottle: 0.35 }));
    for (const s of [-1, 1]) put(this.branch, ball(0.62, 0.95, 0.6), stone, [s * 3.35, 0.12, 0]);
    put(this.branch, tube([[1.7, 1.1, -0.05], [1.95, 1.4, -0.2]], [0.05, 0.03], 8, 8), felt("#a8754a"));
    put(this.branch, ball(0.13, 0.05, 0.09), leaf, [2.02, 1.47, -0.22], [0, 0, 0.5]);
    // たいよう・つき・くも
    const disc = (color: string, k: number) => {
      const s = group(g);
      put(s, ball(0.95, 0.95, 0.3), felt(color, { fuzz: 0.090, freq: 30, sheen: 0.8 }));
      if (k) for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; put(s, ball(0.09, 0.24, 0.08), felt("#ffb52e", { fuzz: 0.054 }), [Math.sin(a) * 1.4, Math.cos(a) * 1.4, 0], [0, 0, -a]); }
      s.traverse((o) => { o.castShadow = false; if (o instanceof THREE.Mesh) { o.material.emissive = new THREE.Color(color); o.material.emissiveIntensity = 0.45; } });
      return s;
    };
    this.sun = disc("#ffc93c", 1);
    this.moon = disc("#fff0b8", 0);
    const cotton = felt("#ffffff", { fuzz: 0.3, width: 0.007, cover: 1.6, stand: 0.45, curl: 0.9, vary: 0.05, freq: 14, mottle: 0.05 });
    for (const [x, y, z, s] of [[-7.5, 5.6, -14, 1.1], [1.5, 6.9, -16, 0.9], [8.5, 5.2, -14, 1.25]] as const) {
      const c = group(g, [x, y, z]);
      c.scale.setScalar(s);
      for (const [a, b, q] of [[0, 0, 0.9], [-1, -0.2, 0.65], [1, -0.18, 0.7], [0.45, 0.35, 0.62], [-1.7, -0.35, 0.4], [1.7, -0.35, 0.42]] as const) put(c, ball(q, q * 0.82, q * 0.7), cotton, [a, b, 0]).castShadow = false;
      this.clouds.push(c);
    }
    for (const c of ["#ffe066", "#ffffff"]) {
      const f = group(g);
      put(f, ball(0.02, 0.02, 0.08), felt("#5b4636", { fuzz: 0.007 }));
      const w = [-1, 1].map((s) => {
        const q = group(f);
        const m = felt(c, { fuzz: 0.014 });
        put(q, ball(0.09, 0.008, 0.075), m, [s * 0.085, 0, 0.035]);
        put(q, ball(0.065, 0.008, 0.055), m, [s * 0.065, 0, -0.06]);
        return q;
      });
      this.flies.push({ g: f, w });
    }
  }
  /** day: 1=ひる 0=よる。bloom: はなの おおきさ */
  set(t: number, day: number, bloom = 1) {
    const c = (n: string, d: string) => new THREE.Color(n).lerp(new THREE.Color(d), day);
    this.sky.uniforms.top.value = c("#101c4a", "#58b8f0");
    this.sky.uniforms.low.value = c("#3a4a86", "#e9f8ff");
    this.clouds.forEach((q, i) => (q.position.x = [-7.5, 1.5, 8.5][i] + 0.12 * (t % 60) - 3));
    this.flowers.forEach((f, i) => {
      f.rotation.z = 0.06 * wob(t, 0.35, i);
      f.scale.setScalar(bloom);
    });
    this.flies.forEach(({ g, w }, i) => {
      const a = t * (0.5 + 0.12 * i) + i * 2.4;
      g.position.set((i ? 3.1 : -3.3) + Math.sin(a) * 0.8, 1.15 + 0.3 * Math.sin(a * 2.3), -1.4 + Math.cos(a) * 0.7);
      g.rotation.y = a;
      w.forEach((q, k) => (q.rotation.z = (k ? 1 : -1) * (0.5 + 0.6 * wob(t, 4))));
      g.visible = day > 0.6;
    });
    this.sun.position.set(6.2, 6.8, -15);
    this.moon.visible = false;
    this.branch.visible = false;
  }
}

/** しっぽの なか（よこから きって のぞいた ずかん） */
export class Inside {
  root: THREE.Group;
  private left: THREE.Group;
  private right: THREE.Group;
  private marks: THREE.Mesh[] = [];
  private pads: THREE.Group[] = [];
  private vesselEnd: THREE.Mesh;
  constructor(scene: THREE.Object3D) {
    const g = (this.root = group(scene));
    const wall = new THREE.PlaneGeometry(60, 30, 80, 50);
    put(g, wall, felt("#ffe9c4", { fuzz: 0.17, width: 0.012, cover: 0.7, stand: 0.15, vary: 0.08, tile: 3, freq: 26, mottle: 0.12 }), [0, 0, -3.6]).castShadow = false;
    const dots = ["#ffd0d8", "#cfeccb", "#cfe6fb"];
    const r = rng(5);
    for (let i = 0; i < 44; i++) put(g, ball(0.16 + r() * 0.12, 0.16 + r() * 0.1, 0.04, 18, 12), felt(dots[i % 3], { fuzz: 0.05, width: 0.005, cover: 1.2 }), [-13 + r() * 26, -4.4 + r() * 8.8, -3.54]).castShadow = false;
    this.left = group(g);
    this.right = group(g);
    const rad = (x: number) => 0.98 - 0.09 * x;
    const open: [number, number] = [-Math.PI * 0.64, Math.PI * 0.64];
    const side = (into: THREE.Group, x0: number, x1: number) => {
      const at = (u: number): P3 => [mix(x0, x1, u), 0, 0];
      const rr = (u: number) => rad(mix(x0, x1, u));
      const mk = (k: number, c: string, f: number) => put(into, new Tube(24, 36, 0, open).update(at, (u) => rr(u) * k).geo, felt(c, { fuzz: f, side: THREE.DoubleSide }));
      mk(1, "#2f8fee", 0.04);
      const lining = mk(0.93, "#ffc2b4", 0.032).material as THREE.MeshStandardMaterial;
      lining.emissive.set("#ff9d8c");
      lining.emissiveIntensity = 0.28;
    };
    side(this.left, -5.2, 0);
    side(this.right, 0, 5.2);
    // ほね（まんなかに きれる めじるし）
    const bone = felt("#fffaf0", { fuzz: 0.022, bump: 0.25 });
    const half = (into: THREE.Group, x: number, s: number) => {
      const b = lathe([[0.02, 0], [0.19, 0], [0.2, 0.16], [0.24, 0.32], [0.33, 0.4], [0.3, 0.5], [0.02, 0.52]]);
      put(into, b, bone, [x, 0.12, 0], [0, 0, -s * Math.PI / 2]);
      put(into, tube([[x + s * 0.3, 0.32, 0], [x + s * 0.36, 0.62, 0]], [0.11, 0.07], 8, 12), bone);
    };
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.18;
      half(i <= 0 ? this.left : this.right, x, -1);
      half(i < 0 ? this.left : this.right, x, 1);
      const m = put(i <= 0 ? this.left : this.right, new THREE.TorusGeometry(0.215, 0.035, 12, 36), felt("#ff7a3c", { fuzz: 0.018 }), [x, 0.12, 0], [0, Math.PI / 2, 0]);
      this.marks.push(m);
    }
    const red = felt("#e0393e", { fuzz: 0.022 });
    put(this.left, tube([[-5.2, -0.42, 0.1], [-2.6, -0.46, 0.12], [-0.02, -0.4, 0.1]], 0.085, 40), red);
    put(this.right, tube([[0.02, -0.4, 0.1], [2.6, -0.36, 0.1], [5.2, -0.3, 0.08]], [0.085, 0.06], 40), red);
    this.vesselEnd = put(this.left, ball(0.09), red, [0, -0.4, 0.1]);
    // きんにくの わ
    for (let i = 0; i < 9; i++) {
      const q = group(this.left);
      put(q, ball(0.2, 0.3, 0.25), felt(i % 2 ? "#f2737c" : "#f78c92", { fuzz: 0.029 }));
      this.pads.push(q);
    }
  }
  /** mark: めじるしが でる / split: はなれる / squeeze: きんにくが しまる */
  set(t: number, mark: number, split: number, squeeze: number) {
    this.marks.forEach((m, i) => m.scale.setScalar(Math.max(0.001, pop(mark * 2.2, 0.12 * Math.abs(i - 4), 0.5) * (i === 4 ? 1.12 + 0.1 * wob(t, 1.4) : 1))));
    this.marks[4].visible = split < 0.02;
    const shake = split > 0 && split < 0.1 ? 0.03 * wob(t, 12) : 0;
    this.left.position.set(-0.55 * split, shake, 0);
    this.right.position.set(6.6 * split ** 1.5, 0.35 * Math.sin(split * Math.PI) + shake, 0);
    this.right.rotation.z = -0.35 * split;
    this.vesselEnd.visible = squeeze < 0.5;
    this.pads.forEach((q, i) => {
      const a = (i / 9) * Math.PI * 2, r = mix(0.72, 0.27, squeeze), s = split > 0.03 ? Math.min(1, split * 4) : 0.001;
      const beat = squeeze > 0.95 ? 0.03 * wob(t, 1.6) : 0;
      q.position.set(0.02 + 0.13 * squeeze, Math.cos(a) * (r + beat) - 0.02, Math.sin(a) * (r + beat));
      q.rotation.x = a;
      q.scale.set(s, s * mix(0.8, 1.12, squeeze), s * mix(1, 0.9, squeeze));
    });
  }
}

/** ぷちん！の ほうせんと きらきら */
export class Burst {
  root: THREE.Group;
  private bits: THREE.Object3D[] = [];
  constructor(scene: THREE.Object3D, color: string, private n = 10, round = false) {
    this.root = group(scene);
    for (let i = 0; i < n; i++) this.bits.push(put(this.root, round ? ball(0.055, 0.055, 0.055) : ball(0.045, 0.15, 0.04), round ? glow(color, 1.25) : felt(color, { fuzz: 0.022 })));
  }
  /** k: 0→1 で ひろがって きえる */
  set(k: number, size = 1) {
    this.root.visible = k > 0 && k < 1;
    this.bits.forEach((b, i) => {
      const a = (i / this.n) * Math.PI * 2, r = size * (0.2 + 0.8 * (1 - (1 - k) ** 3));
      b.position.set(Math.sin(a) * r, Math.cos(a) * r, 0);
      b.rotation.z = -a;
      b.scale.setScalar(Math.max(0.001, Math.sin(Math.min(1, k * 1.05) * Math.PI) * 1.3));
    });
  }
}
