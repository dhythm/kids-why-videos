const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export const WATER = "#5bb8ff"; // あめ・かわ・うみの みず
export const WATER_DEEP = "#3a8fe0";
export const CLOUD = "#ffffff";
export const RAIN_CLOUD = "#aab6c8"; // あめを ふらせる くも

/** つぶが n こ くっついた ときの はんけい（かさは たしざん なので、はんけいは 3じょうこん） */
export function mergeRadius(r: number, n: number): number {
  return r * Math.cbrt(Math.max(1, n));
}

/** つぶが そらに ういて いられるか（limit より ちいさければ うく） */
export function floats(r: number, limit: number): boolean {
  return r < limit;
}

/** おちる つぶの たかさ。t フレームで だんだん はやく なり、じめん（groundY）で とまる */
export function fallY(t: number, fromY: number, groundY: number, g = 0.9): number {
  if (t <= 0) {
    return fromY;
  }
  return Math.min(groundY, fromY + 0.5 * g * t * t);
}

/** みずたまりに のこって いる みず（evap: 0 = ぬれた まま、1 = ぜんぶ そらへ） */
export function puddleLeft(evap: number): number {
  return 1 - clamp01(evap);
}

export type CycleStage = "rain" | "river" | "vapor" | "cloud";
const STAGES: CycleStage[] = ["rain", "river", "vapor", "cloud"];

const wrap01 = (t: number): number => ((t % 1) + 1) % 1;

/** みずの たびの いま どこ？（t: 0..1 で 1しゅう。あめ → かわ → うみから そらへ → くも） */
export function cycleStage(t: number): CycleStage {
  return STAGES[Math.min(3, Math.floor(wrap01(t) * 4))];
}

export type Point = { x: number; y: number };

/** てんを じゅんに つないだ わっかの うえの いち（t: 0..1 で 1しゅう） */
export function loopPoint(t: number, pts: Point[]): Point {
  if (pts.length === 0) {
    throw new Error("わっかの てんが ありません");
  }
  const k = wrap01(t) * pts.length;
  const i = Math.floor(k) % pts.length;
  const a = pts[i];
  const b = pts[(i + 1) % pts.length];
  const u = k - Math.floor(k);
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}
