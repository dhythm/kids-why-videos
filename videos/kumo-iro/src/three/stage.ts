// カメラと しあげ。1コマを なんども すこしずつ ずらして かき、へいきんする。
// りんかく（がその なかの ずれ）・ピントの ボケ（レンズの なかの ばしょ）・やわらかい かげ（ひかりの ばしょ）・
// そらの ひかりの かげ（むき）・けばだちの そうの すきまが、ぜんぶ なめらかに なる
import { getInputProps } from "remotion";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";
import { SHELL_SHIFT, type V3 } from "./kit";
import { SCENES, type SceneId, type Shot } from "./scenes";
import type { Rig } from "./sets";
import { timing } from "./timing";

export type Cam = { pos: V3; look: V3; fov: number; focus?: V3; blur?: number; roll?: number };
/** おおきさ。したがきは --props で ちいさく できる */
const SCALE = Number(getInputProps().scale ?? 1);
export const W = Math.round(1920 * SCALE), H = Math.round(1080 * SCALE);
/** かさねる かず。したがきは --props で すくなく できる */
export const SAMPLES = Number(getInputProps().samples ?? 32);

/** 0〜1 に まんべんなく ちらばる てん（R2 れつ） */
const spread = (i: number, k: number) => (0.5 + (i + 1) * [0.7548776662, 0.569840291, 0.8191725134, 0.6710436067, 0.5497004779, 0.4503][k]) % 1;
const disc = (u: number, v: number): [number, number] => [Math.sqrt(u) * Math.cos(v * 6.28318), Math.sqrt(u) * Math.sin(v * 6.28318)];

export class Stage {
  private r: THREE.WebGLRenderer; private env: THREE.Texture;
  private one: THREE.WebGLRenderTarget; private sum: THREE.WebGLRenderTarget;
  private add: FullScreenQuad; private out: FullScreenQuad;
  private shots = new Map<SceneId, Shot>();
  private cam = new THREE.PerspectiveCamera(30, W / H, 0.5, 120);
  constructor(canvas: HTMLCanvasElement) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    this.r.setPixelRatio(1);
    this.r.setSize(W, H, false);
    this.r.autoClear = false;
    // てまえの ものから かく（かくれる ところを ぬらずに すむ）
    this.r.setOpaqueSort((a, b) => a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id);
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.r.toneMapping = THREE.NeutralToneMapping;
    this.r.toneMappingExposure = 0.92;
    this.env = new THREE.PMREMGenerator(this.r).fromScene(new RoomEnvironment(), 0.04).texture;
    const opt = { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.one = new THREE.WebGLRenderTarget(W, H, opt);
    this.sum = new THREE.WebGLRenderTarget(W, H, { ...opt, depthBuffer: false });
    const vertexShader = "varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }";
    const base = { vertexShader, depthTest: false, depthWrite: false };
    this.add = new FullScreenQuad(new THREE.ShaderMaterial({ ...base, toneMapped: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { t: { value: this.one.texture } }, fragmentShader: `uniform sampler2D t; varying vec2 u; void main(){ gl_FragColor=vec4(min(texture2D(t,u).rgb,vec3(6.))/${SAMPLES.toFixed(1)},1.); }` }));
    this.out = new FullScreenQuad(new THREE.ShaderMaterial({ ...base, uniforms: { t: { value: this.sum.texture } }, fragmentShader: `uniform sampler2D t; varying vec2 u;
      float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
      void main(){ gl_FragColor=vec4(texture2D(t,u).rgb,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (h(gl_FragCoord.xy)-.5)/255.; }` }));
  }
  draw(id: SceneId, t: number) {
    let s = this.shots.get(id);
    if (!s) {
      s = SCENES[id](timing(id));
      s.scene.environment = this.env;
      s.scene.environmentIntensity = 0.22;
      this.shots.set(id, s);
    }
    const c = s.update(t), cam = this.cam, r = this.r;
    const rig = s.scene.userData.rig as Rig;
    cam.position.set(...c.pos);
    cam.up.set(Math.sin(c.roll ?? 0), Math.cos(c.roll ?? 0), 0);
    cam.lookAt(...c.look);
    cam.fov = c.fov;
    cam.updateMatrixWorld();
    const at = cam.position.clone();
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
    const focus = -new THREE.Vector3(...(c.focus ?? c.look)).applyMatrix4(cam.matrixWorldInverse).z;
    const lens = 0.034 * (c.blur ?? 1);
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(this.sum);
    r.clear();
    for (let i = 0; i < SAMPLES; i++) {
      const [lx, ly] = disc((i + 0.5) / SAMPLES, (i * 0.61803399) % 1).map((v) => v * lens);
      cam.position.copy(at).addScaledVector(right, lx).addScaledVector(up, ly);
      cam.updateProjectionMatrix();
      const P = cam.projectionMatrix.elements;
      P[8] += -(lx * P[0]) / focus + ((spread(i, 0) - 0.5) * 2.4) / W;
      P[9] += -(ly * P[5]) / focus + ((spread(i, 1) - 0.5) * 2.4) / H;
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      cam.updateMatrixWorld();
      rig.jitter([spread(i, 2), spread(i, 3)], [spread(i, 4), spread(i, 0)]);
      SHELL_SHIFT.value = spread(i, 5);
      r.setRenderTarget(this.one);
      r.clear();
      r.render(s.scene, cam);
      r.setRenderTarget(this.sum);
      this.add.render(r);
    }
    r.setRenderTarget(null);
    r.clear();
    this.out.render(r);
  }
}
