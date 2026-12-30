export type RopeSpec = { len: number; turns: number; r0: number; r1: number; sag: number; strands: number };
type P3 = [number, number, number];

/** なわの 1ぽんの すじ。よこ（x）に のびて、ひだりまきに ねじれる。r0 は ひだり、r1 は みぎの ふとさ */
export function strandPoints(i: number, o: RopeSpec, n: number): P3[] {
  return Array.from({ length: n + 1 }, (_, k) => {
    const u = k / n;
    const a = u * o.turns * Math.PI * 2 + (i / o.strands) * Math.PI * 2;
    const r = (o.r0 + (o.r1 - o.r0) * u) * 0.54;
    return [(u - 0.5) * o.len, r * Math.cos(a) - o.sag * 4 * u * (1 - u), -r * Math.sin(a)];
  });
}
