/** ひっぱる つよさ（0 = そのまま、1 = 2ばいの ながさ）。これを こえると ぷつん */
export const BREAK_AT = 1.6;

export type Strand = { length: number; thickness: number; broken: boolean };

/**
 * うどん 1ぽんを ひっぱった ときの ながさと ふとさ。
 * かさ（ながさ × ふとさ²）は かわらない ので、のびると ほそく なる。
 */
export function pullStrand(
  pull: number,
  baseLength: number,
  baseThickness: number,
): Strand {
  const p = Math.max(0, pull);
  const length = baseLength * (1 + p);
  const thickness = baseThickness * Math.sqrt(baseLength / length);
  return { length, thickness, broken: p > BREAK_AT };
}

/** こねた ぶん（0..1）で、total 本の うち なん本の「て」が つながったか */
export function linksFormed(knead: number, total: number): number {
  const k = Math.min(1, Math.max(0, knead));
  return Math.round(k * total);
}

/** つゆに つけて minutes ぷん たった ときの ふとさ（1 = ゆでたて、さいだい 1.6 ばい） */
export function swell(minutes: number): number {
  const t = Math.max(0, minutes);
  return 1 + 0.6 * (1 - Math.exp(-t / 4));
}

/**
 * てを はなして frames フレーム たった ときの のび（1 = はなした しゅんかん）。
 * rest まで ぴょんと もどって、すこし ゆれて おちつく。
 */
export function springBack(frames: number, rest: number): number {
  const f = Math.max(0, frames);
  return rest + (1 - rest) * Math.exp(-f / 7) * Math.cos(f * 0.28);
}

/** ゆでたての とき、つゆ（おゆ）が しみこんで いる ふかさ（0 = そとがわ、1 = まんなか） */
export const BOILED = 0.55;
/** でんぷんの つぶが いちばん ふくらんだ ときの おおきさ（もとの なんばいか） */
export const GRAIN_MAX = 1.6;

/**
 * つゆに つけて minutes ぷん たった ときに、どこまで しみこんだか（0..1）。
 * start は ゆでた ときに もう しみて いる ふかさ。heat が おおきい（あつい）ほど はやい。
 */
export function soakFront(minutes: number, start: number, heat = 1): number {
  const t = Math.max(0, minutes) * Math.max(0, heat);
  const s = Math.min(1, Math.max(0, start));
  return s + (1 - s) * (1 - Math.exp(-t / 5));
}

/** ふかさ depth（0 = そとがわ、1 = まんなか）の つぶの おおきさ。front まで しみて いれば ふくらむ */
export function grainSize(depth: number, front: number): number {
  const k = Math.min(1, Math.max(0, (front - depth) / 0.2 + 0.5));
  const smooth = k * k * (3 - 2 * k);
  return 1 + (GRAIN_MAX - 1) * smooth;
}

/** どんぶりに のこって いる つゆ（1 = さいしょ）。うどんが のんだ ぶん へる */
export function soupLeft(minutes: number): number {
  const t = Math.max(0, minutes);
  return 1 - 0.55 * (1 - Math.exp(-t / 6));
}
