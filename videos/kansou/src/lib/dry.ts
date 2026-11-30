const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

export const WATER = "#5ab4ff";
export const OIL = "#ffd35c";
export const SKIN = "#ffd9b8";
export const CRACK = "#e5484d";

/**
 * くうき 1m³ が もてる みずの おもさ（g）＝ ほうわ すいじょうき りょう。
 * Tetens の しきで ほうわ すいじょうきあつ（hPa）を だして、g/m³ に なおす。
 */
export function vaporCapacity(tempC: number): number {
  const es = 6.1078 * Math.pow(10, (7.5 * tempC) / (tempC + 237.3));
  return (216.7 * es) / (tempC + 273.15);
}

/** そうたい しつど（0..1）。water: くうき 1m³ に ある みずの おもさ（g） */
export function relativeHumidity(water: number, tempC: number): number {
  return clamp01(water / vaporCapacity(tempC));
}

/**
 * レンガの すきまを ふさぐ あぶらが、どれだけ のこって いるか（すきま ごと 0..1）。
 * oil（0..1）が へるほど、ばらばらの じゅんばんで すきまが あいて いく。
 */
export function mortarFill(count: number, oil: number): number[] {
  const o = clamp01(oil);
  return Array.from({ length: count }, (_, i) => {
    // すきまが あきはじめる あぶらの りょう（黄金比で ちらす）
    const threshold = 0.1 + 0.8 * ((i * 0.618034 + 0.31) % 1);
    return clamp01((o - threshold) / 0.1 + 0.5);
  });
}

/** ひふから みずが にげる いきおい（0..1）。oil: バリアの あぶら、dryness: くうきの かわき */
export function waterEscape(oil: number, dryness: number): number {
  return clamp01(dryness) * (1 - 0.85 * clamp01(oil));
}

/** あかぎれの ふかさ（0..1）。moisture: ひふの うるおい、bend: ゆびの まげぐあい */
export function crackDepth(moisture: number, bend: number): number {
  const stiff = clamp01((0.7 - moisture) / 0.7);
  return clamp01(stiff * clamp01(bend));
}
