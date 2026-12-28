/** うごきの どうぐ。ぜんぶ じこく t だけで きまる（なんど かきだしても おなじ） */
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = (x: number) => {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
};
/** a〜b で 0→1（なめらか） */
export const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
/** a から ぽんっと 0→1（すこし いきすぎて もどる） */
export const pop = (t: number, a: number, d = 0.45) => {
  if (t <= a) return 0;
  const u = clamp((t - a) / d) - 1;
  return 1 + 2.7 * u * u * u + 1.7 * u * u;
};
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const wob = (t: number, f = 1, ph = 0) => Math.sin(t * f * Math.PI * 2 + ph);
/** たねの きまった らんすう（mulberry32） */
export const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};
export type P3 = [number, number, number];
export const mix3 = (a: P3, b: P3, k: number): P3 => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
/** 3かいに わけて にょき・にょき・にょき（0〜1） */
export const spurts = (t: number, times: number[], d = 0.4) =>
  times.reduce((s, a) => s + pop(t, a, d), 0) / times.length;
