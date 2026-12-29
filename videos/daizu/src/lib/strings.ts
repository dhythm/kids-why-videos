// ネバネバの いとの かたち（まえの「なっとうは どうして ネバネバ なの？」の けいさんを 3D に した もの）
export type P3 = [number, number, number];

/** ながさ length の いとを、きょり dist に かけた ときの たるみ（あさい ほうぶつせん） */
export function sagFor(dist: number, length: number): number {
  return dist >= length ? 0 : Math.sqrt((3 / 8) * Math.max(dist, 0) * (length - dist));
}

/** のびるほど ほそく なる（かさは かわらない） */
export function threadWidth(dist: number, rest: number, base: number): number {
  return dist <= rest ? base : Math.max(base * 0.18, base * Math.sqrt(rest / dist));
}

/** a から b へ、まんなかが たるむ いとの てん（n + 1 こ） */
export function threadPoints(a: P3, b: P3, length: number, n: number): P3[] {
  const s = sagFor(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), length);
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = i / n;
    return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u - (k === 1 ? 4 * s * u * (1 - u) : 0)) as P3;
  });
}
