import { mix } from "./color.ts";

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export const MUCUS = "#c9ecc0"; // ネバネバの はなみず
export const BOOGER = "#8f9a4c"; // かわいた はなくそ
export const MEMBRANE = "#ffb3c1";
export const BLOOD = "#e5484d";

export type Catcher = "hair" | "mucus";

/** ゴミを つかまえるのは だれ？ おおきな ゴミ（size 0.5 いじょう）は はなげ、ちいさな ゴミは ネバネバ */
export function catcher(size: number): Catcher {
  return size >= 0.5 ? "hair" : "mucus";
}

/** はなの トンネルを すすむ ゴミの いち（0 = いりぐち、1 = おく）。stopAt で つかまって とまる */
export function travel(progress: number, stopAt: number): number {
  return Math.min(clamp01(progress), clamp01(stopAt));
}

/** はなみずの いろ（dry: 0 = ネバネバ、1 = かわいて はなくそ） */
export function boogerColor(dry: number): string {
  return mix(MUCUS, BOOGER, dry);
}

/** かわくと みずが ぬけて ちぢむ（1 → 0.7） */
export function boogerScale(dry: number): number {
  return 1 - 0.3 * clamp01(dry);
}

/**
 * はなくその かず。
 * dust: すった ゴミの おおさ（0..1）、dryAir: くうきの かわき（0..1）、max: いちばん おおい とき
 */
export function boogerCount(dust: number, dryAir: number, max: number): number {
  return Math.round(max * clamp01(dust) * (0.5 + 0.5 * clamp01(dryAir)));
}
