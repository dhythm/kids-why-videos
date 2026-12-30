export type RoofSpec = { a: number; b: number; c: number; h: number; lift: number };

/** そった やねの てん。sx, sz は のきの うえの ばしょ（どちらかが ±1）、v は のき 0 → むね 1 */
export function roofPoint(o: RoofSpec, sx: number, sz: number, v: number): [number, number, number] {
  const corner = Math.min(Math.abs(sx), Math.abs(sz)) ** 3;
  return [sx * (o.a + (o.c - o.a) * v), o.h * v ** 1.45 + o.lift * corner * (1 - v) ** 2, sz * o.b * (1 - v)];
}
