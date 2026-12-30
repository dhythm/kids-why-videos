// ひかりの つぶの うごき（いつ かいても おなじ）
export type P3 = [number, number, number];
const frac = (v: number) => v - Math.floor(v);
/** i ばんめの きまった らんすう 0〜1 */
export const hash = (i: number, k = 0) => frac(Math.sin(i * 127.1 + k * 311.7) * 43758.5453);

/** つぶに あたって はねかえる ひかり。u<1 は むかう とちゅう、u>1 は はねた あと */
export function bounce(from: P3, hit: P3, dir: P3, u: number, reach: number): P3 {
  if (u <= 1) return [0, 1, 2].map((k) => from[k] + (hit[k] - from[k]) * u) as P3;
  return [0, 1, 2].map((k) => hit[k] + dir[k] * (u - 1) * reach) as P3;
}
/** まるく どの むきにも ちらばる むき */
export function scatterDir(i: number): P3 {
  const a = i * 2.39996, z = 0.55 * (hash(i, 3) * 2 - 1), r = Math.sqrt(1 - z * z);
  return [Math.cos(a) * r, Math.sin(a) * r, z];
}
/** ゆうがたの ながい みち。blue なら とちゅうで うえや したへ ちらばる。u は 0（おひさま）〜1（くも） */
export function longPath(i: number, blue: boolean, u: number, x0: number, x1: number, y: number): { p: P3; alive: number } {
  const lane = (hash(i, 1) - 0.5) * 0.7, z = (hash(i, 2) - 0.5) * 0.5, turn = 0.25 + 0.35 * hash(i, 4);
  const straight = (v: number): P3 => [x0 + (x1 - x0) * v, y + lane + 0.18 * Math.sin(v * Math.PI), z];
  if (!blue || u <= turn) return { p: straight(u), alive: u >= 0 && u < 1 ? 1 : 0 };
  const s = straight(turn), d = (u - turn) * 6, side = i % 2 ? 1 : -1, a = 0.5 + 1.6 * hash(i, 5);
  return { p: [s[0] + Math.cos(a) * d, s[1] + side * Math.sin(a) * d, s[2] + 0.4 * d * (hash(i, 6) - 0.3)], alive: Math.max(0, 1 - d / 2.1) };
}
/** あつい くもを とおる ひかり。grow（あつさ 0〜1）が ふえるほど、したまで とどく かずが へる */
export const reachesBottom = (i: number, grow: number) => hash(i, 7) > grow * 0.94;
