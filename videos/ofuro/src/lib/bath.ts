/**
 * おふろの おゆの たかさ。かさ（おおきさ）は「こども ひとりぶん = 1」で かぞえる。
 * からだが おゆに はいると、からだの ぶんだけ おゆが どいて あがる（おもさ では なく おおきさ）。
 */
export type Tub = { water: number; capacity: number }; // water: いまの おゆ、capacity: ふちまでの かさ

export type Soaked = { level: number; spilled: number };

/** からだ（body の かさ）が おゆに はいった ときの おゆの たかさと、あふれた かさ */
export function soak(tub: Tub, body: number): Soaked {
  if (body < 0) {
    throw new Error(`からだの おおきさが マイナスです: ${body}`);
  }
  const total = tub.water + body;
  return {
    level: Math.min(total, tub.capacity),
    spilled: Math.max(0, total - tub.capacity),
  };
}

/** おふろから でた あとの おゆ。あふれた ぶんは もどって こない */
export function getOut(tub: Tub, body: number): Tub {
  const { spilled } = soak(tub, body);
  return { water: tub.water - spilled, capacity: tub.capacity };
}

/**
 * a が b の なんばい くらい おおきいか。
 * ひとの からだは だれでも おなじ くらいの おもさの わりあい（みず と ほぼ おなじ）なので、
 * おもさの わりあい ≒ おおきさの わりあい として、いちばん ちかい せいすうに する
 */
export function timesBigger(aKg: number, bKg: number): number {
  if (aKg <= 0 || bKg <= 0) {
    throw new Error(`おもさは 0 より おおきく してください: ${aKg}, ${bKg}`);
  }
  return Math.round(aKg / bKg);
}

/** まくうちの おすもうさんの へいきん たいじゅう（およそ）と、4〜5さいの こどもの たいじゅう（およそ） */
export const SUMO_KG = 160;
export const KID_KG = 18;

/** おゆの かさを、えの なかの たかさ（y）に する。bottom が そこ、top が ふち */
export function levelY(volume: number, capacity: number, bottom: number, top: number): number {
  return bottom + (top - bottom) * (volume / capacity);
}

/** こども ひとりぶんの おおきさ（かさの たんい）と、おすもうさんの おおきさ */
export const KID = 1;
export const SUMO = timesBigger(SUMO_KG, KID_KG);

/** おうちの おふろ: ふちまで あと こども 3にんぶん */
export const HOME_TUB: Tub = { water: 9, capacity: 12 };

/** コップの みずと いし（コップの なかの かさで かぞえる） */
export const CUP_WATER: Tub = { water: 6, capacity: 10 };
export const SMALL_STONE = 1;
export const BIG_STONE = 6;
