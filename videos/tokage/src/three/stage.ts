import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import timeline from "../timeline.json";
import envelope from "../envelope.json";
import beats from "../beats.json";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { clamp, ease, mix, mix3, type P3, pop, ramp, spurts, wob } from "../lib/motion.ts";
import { Bird, Girl, Lizard, LooseTail } from "./puppets.ts";
import { Burst, Garden, Inside } from "./sets.ts";

const ENV = envelope as Record<string, number[]>;
const LINES = timeline.lines;
/** いま しゃべって いる who の こえの おおきさ */
const voice = (t: number, who: string) => {
  const l = LINES.find((x) => x.who === who && t >= x.start && t < x.start + x.duration);
  return l ? (ENV[l.id]?.[Math.floor((t - l.start) * timeline.fps)] ?? 0) : 0;
};
/** 1コマを かさねる かいすう（おおい ほど なめらか） */
const SAMPLES = 40;
const halton = (i: number, b: number) => {
  let f = 1, r = 0;
  for (let k = i; k > 0; k = Math.floor(k / b)) r += (f /= b) * (k % b);
  return r;
};
type Cam = { pos: P3; look: P3; fov?: number; blur?: number; focus?: P3 };

export class Stage {
  private gl: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(32, 16 / 9, 0.2, 120);
  private sunLight = new THREE.DirectionalLight("#fff0d4", 3.2);
  /** そら全体の あかり。かさねる たびに むきを かえて、やわらかい かげを つくる */
  private skyLight = new THREE.DirectionalLight("#dcecff", 1);
  private fill = new THREE.HemisphereLight("#d8ecff", "#e8d9b4", 0.55);
  private one: THREE.WebGLRenderTarget;
  private sum: THREE.WebGLRenderTarget;
  private add = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, k: { value: 1 } },
    vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }",
    // とびぬけて あかるい てんは おさえてから たす
    fragmentShader: "varying vec2 u; uniform sampler2D map; uniform float k; void main(){ gl_FragColor=vec4(min(texture2D(map,u).rgb,vec3(4.))*k,1.); }",
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false,
  }));
  private out = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { map: { value: null } },
    vertexShader: "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }",
    fragmentShader: `varying vec2 u; uniform sampler2D map;
      float h(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
      void main(){ vec3 c=texture2D(map,u).rgb;
        vec2 q=u-.5; c*=1.-.22*dot(q,q)*1.6;
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(h(gl_FragCoord.xy)-.5)/255.; }`,
    depthTest: false, depthWrite: false,
  }));
  private focus = new THREE.Vector3();
  private blur = 1;
  private garden: Garden;
  private inside: Inside;
  private girl: Girl;
  private liz: Lizard;
  private bird: Bird;
  private loose: LooseTail;
  private snap: Burst;
  private food: Burst;

  constructor(canvas: HTMLCanvasElement, w: number, h: number) {
    this.gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
    this.gl.setPixelRatio(1);
    // めんを さきに、せんいは てまえから。かくれる ところを ぬらずに すむ
    this.gl.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || a.z - b.z);
    this.gl.autoClear = false; // かさねるので じぶんで けす
    this.gl.setSize(w, h, false);
    this.gl.toneMapping = THREE.NeutralToneMapping;
    this.gl.toneMappingExposure = 1.04;
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.BasicShadowMap; // かさねて ぼかすので 1回は くっきりで いい
    const pm = new THREE.PMREMGenerator(this.gl);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.22;
    for (const [l, half] of [[this.sunLight, 8], [this.skyLight, 8]] as const) {
      l.castShadow = true;
      l.shadow.mapSize.set(2048, 2048);
      Object.assign(l.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 34 });
      l.shadow.normalBias = 0.03;
      l.shadow.radius = 2;
      this.scene.add(l, l.target);
    }
    this.scene.add(this.fill);
    this.garden = new Garden(this.scene);
    this.inside = new Inside(this.scene);
    this.girl = new Girl(this.scene);
    this.girl.root.scale.setScalar(1.55);
    this.liz = new Lizard(this.scene);
    this.bird = new Bird(this.scene);
    this.loose = new LooseTail(this.scene);
    this.snap = new Burst(this.scene, "#ffd23c", 11);
    this.food = new Burst(this.scene, "#ffc93c", 6, true);
    const flat = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.one = new THREE.WebGLRenderTarget(w, h, { ...flat, type: THREE.HalfFloatType });
    this.sum = new THREE.WebGLRenderTarget(w, h, { ...flat, type: THREE.FloatType, depthBuffer: false });
  }

  /** おなじ コマを なんども かさねる: りんかく・ピントの ぼけ・かげが なめらかに なる */
  private develop(day: number, sun: P3) {
    const { gl, cam, sunLight, skyLight } = this, N = SAMPLES;
    const eye = cam.position.clone(), right = new THREE.Vector3(), up = new THREE.Vector3(), fwd = new THREE.Vector3();
    cam.updateMatrixWorld();
    cam.matrixWorld.extractBasis(right, up, fwd);
    const quat = cam.quaternion.clone(), dist = -this.focus.clone().sub(eye).dot(fwd);
    const at = this.focus.clone().setY(0);
    const S = new THREE.Vector3(...sun).normalize(), sx = new THREE.Vector3(0, 1, 0).cross(S).normalize(), sy = S.clone().cross(sx);
    skyLight.intensity = mix(0.5, 1.75, day);
    skyLight.color.set("#7f97e8").lerp(new THREE.Color("#e6f1ff"), day);
    gl.setRenderTarget(this.sum);
    gl.setClearColor(0, 1);
    gl.clear();
    const { width: w, height: h } = this.one;
    const G = 2.399963;
    for (let i = 0; i < N; i++) {
      const r = Math.sqrt((i + 0.5) / N), a = i * G;
      // レンズの なかの ばしょ
      const lx = Math.cos(a) * r * 0.032 * this.blur, ly = Math.sin(a) * r * 0.032 * this.blur;
      cam.position.copy(eye).addScaledVector(right, lx).addScaledVector(up, ly);
      cam.quaternion.copy(quat);
      // ピントの めんが うごかない ように ずらす + 1ドットの なかの ばしょ
      const px = halton(i + 1, 2) - 0.5, py = halton(i + 1, 3) - 0.5;
      const tan = Math.tan((cam.fov * Math.PI) / 360) * dist;
      cam.setViewOffset(w, h, px - (lx / (tan * cam.aspect)) * (w / 2), py + (ly / tan) * (h / 2), w, h);
      const q = 0.1 * Math.sqrt(halton(i + 1, 5)), b = halton(i + 1, 7) * Math.PI * 2;
      sunLight.target.position.copy(at);
      sunLight.position.copy(S).addScaledVector(sx, q * Math.cos(b)).addScaledVector(sy, q * Math.sin(b)).multiplyScalar(15).add(at);
      const z = Math.sqrt(1 - 0.9 * ((i + 0.5) / N)), e = Math.sqrt(1 - z * z), c = i * G * 1.7 + 0.4;
      skyLight.target.position.copy(at);
      skyLight.position.set(e * Math.cos(c), z, e * Math.sin(c)).multiplyScalar(15).add(at);
      gl.setRenderTarget(this.one);
      gl.setClearColor(0, 1);
      gl.clear();
      gl.render(this.scene, cam);
      const m = this.add.material as THREE.ShaderMaterial;
      m.uniforms.map.value = this.one.texture;
      m.uniforms.k.value = 1 / N;
      gl.setRenderTarget(this.sum);
      this.add.render(gl);
    }
    cam.position.copy(eye);
    cam.clearViewOffset();
    (this.out.material as THREE.ShaderMaterial).uniforms.map.value = this.sum.texture;
    gl.setRenderTarget(null);
    this.out.render(gl);
  }

  private shoot(c: Cam) {
    this.cam.position.set(...c.pos);
    this.cam.fov = c.fov ?? 32;
    this.cam.updateProjectionMatrix();
    this.cam.lookAt(...c.look);
    this.focus.set(...(c.focus ?? c.look));
    this.blur = c.blur ?? 1;
  }

  render(time: number) {
    const shot = timeline.shots.filter((x) => time >= x.start - 1e-6).at(-1) ?? timeline.shots[0];
    // 人形は 2コマ打ち。カメラは なめらかに
    const t = Math.floor(time * 12 + 1e-6) / 12;
    const T = t - shot.start, S = time - shot.start, D = shot.duration;
    const say = (id: string) => LINES.find((l) => l.id === id)!.start - shot.start;
    const len = (id: string) => LINES.find((l) => l.id === id)!.duration;
    const { girl, liz, bird, loose, garden, inside } = this;
    girl.root.visible = liz.root.visible = bird.root.visible = loose.root.visible = false;
    const out = shot.id !== "inside";
    garden.root.visible = out;
    inside.root.visible = !out;
    this.snap.set(0);
    this.food.set(0);
    garden.bush.position.set(4.6, 0, -1.2);
    let day = 1;
    const g = voice(t, "girl");
    const place = (o: THREE.Object3D, p: P3, yaw = 0) => {
      o.visible = true;
      o.position.set(...p);
      o.rotation.set(0, yaw, 0);
    };
    const TOP = 0.34; // いしの うえ
    bird.body.rotation.x = 0;
    if (out) garden.set(t, 1);

    switch (shot.id) {
      case "garden": {
        // ちょろちょろ → とまる → ちょろちょろ
        const a = say("a01"), run = ramp(T, a - 0.9, a + 0.9) * 0.55 + ramp(T, a + 1.7, a + 2.9) * 0.45;
        const v = Math.min(1, ((ramp(T + 0.05, a - 0.9, a + 0.9) - ramp(T - 0.05, a - 0.9, a + 0.9)) * 0.55 + (ramp(T + 0.05, a + 1.7, a + 2.9) - ramp(T - 0.05, a + 1.7, a + 2.9)) * 0.45) * 26);
        place(liz.root, [mix(-3.9, 0.45, run), mix(0.12, TOP, ramp(run, 0.22, 0.42)), 0.35], 0.1 * wob(t, 0.8) * v - 0.38);
        const seen = say("a02");
        liz.set(t, { run: v, phase: run * 34, tailAmp: 0.16, mood: T > seen + 1.4 ? "happy" : "open", headYaw: 0.35 + 0.45 * ramp(T, seen - 0.9, seen - 0.4), lift: 0.12 });
        const up = pop(T, seen - 0.55, 0.6);
        place(girl.root, [-1.55, mix(-2.3, 0.02, up), -1.75], 0.35);
        girl.root.visible = T > seen - 0.55;
        girl.set(t, { amp: g, look: [0.6, -0.7], mood: T > seen + 1.7 ? "happy" : "open", arms: [[-0.35, -1, 0.5], [0.6, mix(-1, 0.05, ramp(T, seen, seen + 0.5)), 1]] });
        girl.head.rotation.set(0.14, 0.12, 0.04 * wob(t, 0.5));
        const k = ease((S - 0.4) / (seen - 0.6));
        this.shoot({ pos: mix3([-2.2, 0.85, 4.6], [0.1, 1.6, 6.3], k), look: mix3([-1.4, 0.5, 0], [-0.25, 1.2, -0.6], k), focus: [0, 0.5, 0.2], fov: 32 });
        break;
      }
      case "bird": {
        const b = say("b01"), warn = say("b02");
        const land = b + 1.3, k = ramp(T, 0.1, land);
        const hop = clamp((T - land - 0.35) / 1.7), hops = Math.abs(Math.sin(hop * Math.PI * 3)) * (hop > 0 && hop < 1 ? 1 : 0);
        place(bird.root, [mix(mix(5.5, 0.1, k), -1.75, hop), mix(mix(4.6, 0.33, k), 0.33, hop) + 0.28 * hops, mix(-3.4, -0.75, k) + 0.25 * hop], mix(-0.7, 0.75, ramp(T, land - 0.3, land + 0.4)));
        const fly = 1 - ramp(T, land - 0.25, land + 0.1);
        bird.set(t, { flap: fly * (0.55 + 0.4 * wob(t, 3)) + 0.25 * hops, look: [0.7, -0.8], jaw: T > land ? 0.5 + 0.5 * wob(t, 2) : 0 });
        bird.head.rotation.set(0.25, 0, 0.06 * wob(t, 1));
        place(liz.root, [0.55 + 0.8 * ramp(T, warn + 0.9, warn + 1.7), TOP, 0.45], -0.42);
        const alarm = T > warn - 0.1;
        liz.set(t, { run: T > warn + 0.8 ? 1 : 0, phase: t * 22, mood: alarm ? "wow" : "happy", amp: alarm ? 0.6 : 0, headYaw: alarm ? 0.95 : 0.7, tailAmp: 0.13, lift: 0.1 });
        this.shoot({ pos: mix3([0.4, 1.7, 6.6], [0.0, 1.25, 5.4], ease(S / D)), look: mix3([0.4, 1.45, -0.6], [0, 0.85, -0.2], ramp(S, b + 0.6, b + 2)), focus: [0.3, 0.6, 0.1] });
        break;
      }
      case "snap": {
        const cut = say("b03") + 0.05, after = T - cut;
        const pull = T < cut ? 0.05 * wob(t, 6) : 0;
        const go = after > 0 ? 1.9 * (1 - (1 - clamp(after / 0.9)) ** 2) : 0;
        place(liz.root, [0.75 + pull + go * 0.55, TOP + 0.28 * Math.sin(clamp(after / 0.45) * Math.PI), 0.35], after > 0 ? -0.1 : -0.02);
        liz.set(t, { run: 1, phase: t * 26, tail: after > 0 ? "none" : "blue", mood: "wow", amp: 0.7, tailAmp: 0.02, lift: T < cut ? 0.15 : 0.05, headYaw: 0.9 });
        const back = clamp(after / 0.5);
        place(bird.root, [-1.74 + pull - 0.4 * back, 0.3 + 0.4 * Math.sin(back * Math.PI), 0.1 - 0.2 * back], 1.25 - 0.35 * back);
        bird.body.rotation.x = T < cut ? 0.8 : -0.2 * Math.sin(back * Math.PI);
        bird.set(t, { mood: after > 0 ? "wow" : "open", flap: after > 0 && after < 0.9 ? 0.6 + 0.3 * wob(t, 4) : T < cut ? 0.25 : 0.05, jaw: after > 0 ? 0.9 : 0.25, look: [0, -0.4] });
        bird.head.rotation.set(T < cut ? 0 : 0.1, 0, 0);
        if (after > 0) {
          const f = clamp(after / 0.7);
          place(loose.root, [mix(-0.55, -0.35, f), TOP + 0.02 + 0.85 * Math.sin(f * Math.PI), mix(0.35, 0.85, f)], after < 0.7 ? 6 * f : 6);
          loose.set(t, 1);
        }
        this.snap.root.position.set(-0.25, 0.78, 0.75);
        this.snap.set(after / 0.6, 0.95);
        const kick = after > 0 ? Math.exp(-after * 6) : 0;
        const wide = clamp((S - cut) / 0.22);
        this.shoot({ pos: [mix(-0.75, 0.3, wide), mix(0.95, 1.25, wide) + 0.05 * kick * wob(time, 9), mix(3.5 - 0.25 * S, 6.6, wide) - 0.4 * kick], look: mix3([-0.55, 0.92, 0], [0.4, 0.98, 0], wide), focus: [0, 0.8, 0.35] });
        break;
      }
      case "title": {
        place(girl.root, [0, 0, -0.6], 0);
        const k = pop(T, 0.05, 0.4);
        girl.set(t, { amp: g, mood: T < 1.4 ? "wow" : "open", look: [0, 0.5], arms: [[-0.62, 0.45 * k, 0.75], [0.62, 0.45 * k, 0.75]] });
        girl.head.rotation.set(-0.06, 0, 0.12 * ramp(T, 1.5, 2) * wob(t, 0.45));
        this.shoot({ pos: [0, 1.95, mix(5.6, 5.0, ease(S / D))], look: [0, 2.32, -0.6], focus: [0, 1.5, -0.2], blur: 2.4 });
        break;
      }
      case "trick": {
        const d2 = say("d02");
        const hop = Math.abs(Math.sin(t * 4.6));
        place(loose.root, [-0.45 + 0.35 * Math.sin(t * 1.3), TOP + 0.24 * hop, 0.85], 0.5 * wob(t, 0.35));
        loose.set(t, 1.15);
        place(bird.root, [-1.75, 0.3, -0.45], 0.72 + 0.12 * wob(t, 0.65));
        bird.set(t, { mood: T < d2 ? "wow" : "open", look: [0.8 * Math.sin(t * 1.3 + 0.4), -0.6 + 0.6 * hop], jaw: 0.6, flap: 0.08 + 0.1 * hop, bob: 0.05 * hop });
        bird.head.rotation.set(0.25 - 0.18 * hop, 0.25 * Math.sin(t * 1.3), 0.12 * wob(t, 0.7));
        const run = clamp((T - d2 - 1.7) / 2.6), peek = T < d2 + 1.7;
        place(liz.root, [mix(1.75, 6.6, run ** 1.2), mix(TOP, 0.12, ramp(run, 0.1, 0.35)), mix(-0.35, -0.9, run)], 0.05);
        liz.set(t, { tail: "none", run: peek ? 0 : 1, phase: t * 28, mood: T < d2 ? "open" : "happy", headYaw: peek ? 0.7 : 0 });
        const k = ramp(S, d2 + 0.2, d2 + 2.2);
        this.shoot({ pos: mix3([-0.4, 1.05, 4.7], [0.9, 1.5, 6.6], k), look: mix3([-0.65, 0.78, 0.2], [0.65, 0.8, -0.2], k), focus: mix3([-0.45, 0.5, 0.8], [0.4, 0.6, 0.1], k) });
        break;
      }
      case "hide": {
        const k = pop(T, 0.25, 0.6);
        garden.bush.position.set(4.1, 0, 0.3);
        place(liz.root, [mix(3.2, 4.45, k), 0.08, -0.1], -0.75);
        liz.set(t, { tail: "none", mood: T > say("d03") + 1.9 ? "happy" : "open", headYaw: 0.6 + 0.2 * wob(t, 0.3), headPitch: 0.08, run: T < 0.8 ? 1 : 0, phase: t * 24 });
        this.shoot({ pos: mix3([5.4, 1.0, 4.3], [5.5, 0.9, 3.5], ease(S / D)), look: [4.95, 0.68, -0.2], focus: [5.0, 0.4, -0.2] });
        break;
      }
      case "inside": {
        const e2 = say("e02"), e3 = say("e03"), cut = e3 + 0.15, sq = e3 + beats.squeeze;
        const split = clamp((T - cut) / 0.9);
        inside.set(t, ramp(T, e2 + beats.marks, e2 + beats.marks + 1.2), split, clamp(pop(T, sq, 0.5), 0, 1.1));
        const k = ramp(S, e2 - 0.3, e2 + 1.8), q = ramp(S, cut + 0.35, sq + 0.3);
        const a = mix3(mix3([0, 0.6, 11.5], [0, 0.35, mix(6.9, 5.3, ramp(S, e2 + 1, e3 + 0.2))], k), [2.9, 0.75, 4.7], q);
        this.shoot({ pos: a, look: mix3([0, 0.05, 0], [-0.95, 0.12, 0], q), fov: 34, blur: 0.35 });
        break;
      }
      case "grow": {
        const f1 = say("f01");
        const times = beats.grow.map((k) => f1 + k);
        const grown = 0.12 * ramp(T, 0.3, f1 + 1.2) + 0.55 * spurts(T, times) + 0.33 * ramp(T, say("f02"), say("f02") + len("f02"));
        // ひると よるが くるくる
        const cyc = (S / D) * 4;
        day = clamp(0.5 + 1.1 * Math.cos(cyc * Math.PI * 2));
        garden.set(t, day, mix(0.55, 1.12, S / D));
        const ph = cyc * Math.PI * 2;
        garden.sun.position.set(7.5 * Math.sin(ph), -3 + 9.5 * Math.cos(ph), -14);
        garden.moon.visible = true;
        garden.moon.position.set(-7.5 * Math.sin(ph), -3 - 9.5 * Math.cos(ph), -14);
        const jump = times.reduce((s, a) => s + (T > a && T < a + 0.4 ? Math.sin(((T - a) / 0.4) * Math.PI) : 0), 0);
        place(liz.root, [0.75, TOP + 0.07 * jump, 0.4], -0.12);
        liz.set(t, { tail: Math.max(0.03, grown), mood: jump > 0 ? "wow" : day < 0.4 ? "sleep" : "happy", amp: jump * 0.5, headYaw: 0.75, tailAmp: 0.05, lift: 0.3, curl: 0.12 });
        this.shoot({ pos: mix3([-2.7, 1.5, 4.9], [-1.9, 1.35, 4.7], ease(S / D)), look: [0.3, 0.92, 0], focus: [0, 0.6, 0.4], blur: 0.8 });
        break;
      }
      case "newtail": {
        const f4 = say("f04"), show = ramp(T, f4 + 0.4, f4 + 1);
        place(liz.root, [0.95, TOP, 0.55], 0.1);
        liz.set(t, { tail: 1, mood: show > 0.5 ? "happy" : "open", headYaw: 0.85, tailAmp: 0.1 + 0.1 * show, lift: 0.34, curl: 0.1 });
        place(girl.root, [-1.9, 0, -1.45], 0.42);
        girl.set(t, { amp: g, look: [0.7, -0.7], mood: T > f4 + 2.6 ? "happy" : "open", arms: [[-0.4, -1, 0.3], [0.45, mix(-1, -0.1, ramp(T, 0.4, 0.9)), 1]] });
        girl.head.rotation.set(0.16, 0.15, 0.14 * ramp(T, 0.5, 1));
        // まえの あおい しっぽを、うえに ならべて くらべる
        const p = pop(T, f4 + 1.5, 0.5);
        if (p > 0) {
          place(loose.root, [0.85, 1.95 + 0.04 * wob(t, 0.5), 0.2], 0);
          loose.set(t, 0.15);
          loose.root.scale.setScalar(p * 1.4);
        }
        this.food.root.position.set(0.85, 2.02, 0.2);
        this.food.set((T - f4 - 1.5) / 0.7, 1.1);
        this.shoot({ pos: mix3([-0.2, 1.8, 6.5], [0.25, 1.55, 5.8], ramp(S, f4, f4 + 1.6)), look: mix3([-0.1, 1.2, -0.4], [0.2, 1.28, 0], ramp(S, f4, f4 + 1.6)), focus: [0, 0.8, 0.2] });
        break;
      }
      case "balance": {
        garden.branch.visible = true;
        const g1 = say("g01"), l1 = len("g01"), k = clamp((T - 0.1) / (D - 0.6));
        const tip = wob(t, 0.55);
        place(liz.root, [mix(-1.7, 1.75, k), 1.17 + 0.03 * Math.abs(wob(t, 1.6)), 0], 0);
        liz.root.rotation.x = 0.13 * tip;
        const fed = g1 + l1 * 0.18;
        liz.set(t, { tail: 1, run: 0.6, phase: t * 9, mood: T > g1 + l1 * 0.6 ? "happy" : "open", headYaw: 0.65, tailAmp: 0.1, lift: 0.42, curl: -0.5 * tip });
        // えいようの つぶが しっぽに すいこまれる
        const f = (T - fed) / 1.3;
        this.food.root.position.set(liz.root.position.x - 1.1, 1.55, 0.1);
        this.food.set(f > 0 && f < 1 ? 1 - f * 0.98 : 0, 0.75);
        this.shoot({ pos: [mix(-0.5, 1.4, ease(S / D)), 1.15, 5.3], look: [mix(-0.9, 0.7, ease(S / D)), 1.62, 0], focus: [0, 1.3, 0] });
        break;
      }
      case "gentle": {
        const g2 = say("g02"), back = ramp(T, g2 + 0.7, g2 + 1.3);
        place(liz.root, [0.8, TOP, 0.55], -0.3);
        liz.set(t, { tail: 1, mood: back > 0.5 ? "happy" : "open", headYaw: 0.8, tailAmp: 0.1, lift: 0.25 });
        place(girl.root, [-1.85, 0, -0.95], 0.72);
        // てを のばしかけて → ほっぺに もどして、そーっと
        girl.set(t, {
          crouch: 0.85,
          look: [0.6, -0.4],
          mood: back > 0.7 ? "happy" : "open",
          arms: [mix3([-0.3, -0.8, 0.7], [-0.42, 0.5, 0.85], back), mix3([0.25, -0.12, 1], [0.42, 0.5, 0.85], back)],
        });
        girl.head.rotation.set(0.06, 0, 0.1 * wob(t, 0.4) * back);
        this.shoot({ pos: mix3([0.1, 1.3, 6.1], [0.05, 1.2, 5.6], ease(S / D)), look: [0.0, 0.98, -0.1], focus: [0, 0.7, 0.2] });
        break;
      }
      default: {
        const h2 = say("h02"), bye = T > h2 + beats.wave;
        place(girl.root, [-1.9, 0, -1.1], 0.18);
        const wave = bye ? 0.45 * wob(t, 1.7) : 0;
        girl.set(t, { amp: g, mood: T > h2 ? "happy" : "open", look: [0.5, T > h2 ? 0 : -0.6], arms: [[-1 + wave, mix(-1.4, 0.75, ramp(T, h2 + beats.wave - 0.4, h2 + beats.wave + 0.1)), 0.5], [0.55, -0.8, 0.4]] });
        girl.head.rotation.set(T > h2 ? -0.02 : 0.12, 0, 0.09 * wob(t, 0.7));
        place(liz.root, [0.85, TOP + (bye ? 0.09 * Math.abs(wob(t, 0.85)) : 0), 0.6], -0.38);
        liz.set(t, { tail: 1, mood: "happy", headYaw: 0.75, headPitch: 0.1, tailAmp: 0.22, lift: 0.4, curl: 0.35 * wob(t, 0.8) });
        place(bird.root, [3.35, 0.1, -1.5], -0.45);
        bird.root.visible = T > 0.2;
        bird.set(t, { mood: "happy", flap: bye ? 0.45 + 0.25 * wob(t, 1.7) : 0.05, jaw: 0.3, bob: bye ? 0.05 * Math.abs(wob(t, 1)) : 0 });
        bird.head.rotation.set(0, 0, 0.1 * wob(t, 0.6));
        const k = ease(S / D);
        this.shoot({ pos: mix3([0, 1.65, 6.2], [0.1, 2.0, 8.1], k), look: mix3([0, 1.2, -0.3], [0.1, 1.7, -0.6], k), focus: [0, 1, 0] });
      }
    }
    if (shot.id !== "newtail") loose.root.scale.setScalar(1.35);
    this.sunLight.color.set("#8fa6ff").lerp(new THREE.Color("#fff0d4"), day);
    this.sunLight.intensity = mix(0.8, 2.5, day);
    this.fill.intensity = mix(0.35, 0.6, day);
    this.develop(day, out ? [-5, 8, 7] : [-2.5, 6, 9]);
  }
}
