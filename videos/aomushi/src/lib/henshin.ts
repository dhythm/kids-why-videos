// へんしんの うごき（かわを ぬぐ・はねが のびる・はう・はばたく）。じかんだけで きまる けいさん
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { const k = clamp01(v); return k * k * (3 - 2 * k); };

/** はう とき、うしろ（0）から あたま（1）へ すすむ からだの なみ。phase は あるいた かず */
export function crawlLift(u: number, phase: number): number {
  const c = (((phase % 1) + 1) % 1) * 1.7 - 0.35;
  const d = (u - c) / 0.3;
  return Math.abs(d) >= 1 ? 0 : (0.5 + 0.5 * Math.cos(d * Math.PI)) ;
}

/** かわを ぬぐ。u: ふしの ばしょ（0 あたま〜1 おしり）、k: どこまで ぬいだか。ぬいだ ところは くしゅっと たまる */
export function shedSegment(u: number, k: number): { u: number; squash: number } {
  const front = clamp01(k);
  if (u >= front) return { u, squash: 1 };
  const behind = front - u;
  return { u: Math.min(1, front + (1 - front) * 0.04 - behind * 0.055 * front), squash: Math.max(0.16, 1 - behind * 3.2) };
}

/** はねの てん（つけねが 0,0）を、しわしわ（k=0）から ぴん（k=1）へ。[x, y, あつみの ほうの ずれ] */
export function unfoldPoint(x: number, y: number, k: number): [number, number, number] {
  const r = Math.hypot(x, y);
  // つけねから さきへ、じゅんばんに のびる
  const g = smooth(clamp01(k) * 1.75 - 0.75 * clamp01(r / 1.5));
  const s = 0.34 + 0.66 * g, w = 1 - g;
  const fold = 0.055 * Math.sin(x * 17 + y * 6) + 0.04 * Math.sin(y * 21 - x * 5 + 1);
  return [x * s, y * s, w * fold * clamp01(r * 4)];
}

/** はばたき。0 は せなかで ぴったり とじた とき（ラジアン） */
export function flapAngle(t: number, hz = 3.2): number {
  return 0.82 + 0.66 * Math.sin(t * hz * Math.PI * 2);
}

/** だえんの なかに まんべんなく ちらばる てん */
export function spread(n: number, seed: number): [number, number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n, a = i * 2.399963 + seed, q = Math.sqrt(1 - y * y);
    const r = Math.cbrt((i * 0.754877666 + seed * 0.31) % 1);
    return [Math.cos(a) * q * r, y * r, Math.sin(a) * q * r];
  });
}
