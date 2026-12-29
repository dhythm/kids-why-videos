/** はなびらの まんなかの すじ。r は そとむき、z は まえむき。phi から はじめて、s=1 までに curl だけ まがる */
export type Curve = { r0: number; z0: number; len: number; phi: number; curl: number };
export function petalSpine(c: Curve, n: number): { r: number; z: number; a: number }[] {
  const out: { r: number; z: number; a: number }[] = [];
  let r = c.r0, z = c.z0;
  for (let i = 0; i <= n; i++) {
    out.push({ r, z, a: c.phi + (c.curl * i) / n });
    const mid = c.phi + (c.curl * (i + 0.5)) / n;
    r += (Math.cos(mid) * c.len) / n;
    z += (Math.sin(mid) * c.len) / n;
  }
  return out;
}
export const mixCurve = (a: Curve, b: Curve, k: number): Curve => ({
  r0: a.r0 + (b.r0 - a.r0) * k, z0: a.z0 + (b.z0 - a.z0) * k, len: a.len + (b.len - a.len) * k,
  phi: a.phi + (b.phi - a.phi) * k, curl: a.curl + (b.curl - a.curl) * k,
});
/** がく（みどり）と はなびら（きいろ）の、つぼみの かたちと さいた かたち */
export const SEPAL: [Curve, Curve] = [{ r0: 0.12, z0: 0, len: 0.68, phi: 0.0, curl: 3.4 }, { r0: 0.2, z0: 0, len: 0.42, phi: -0.12, curl: -0.1 }];
export const PETAL: [Curve, Curve] = [{ r0: 0.1, z0: 0.05, len: 0.5, phi: 0.25, curl: 3.3 }, { r0: 0.24, z0: 0.05, len: 0.42, phi: 0.16, curl: -0.3 }];

/** くき。ねもとから さきへ、だんだん まがる（bend は さきの かたむき、ラジアン） */
export function stemPoints(h: number, bend: number, lean: number, n = 14): { x: number; y: number; z: number; a: number }[] {
  const out = [{ x: 0, y: 0, z: 0, a: 0 }];
  for (let i = 1; i <= n; i++) {
    const u = (i - 0.5) / n, a = bend * u * u + 0.05 * Math.sin(u * 5), p = out[i - 1];
    out.push({ x: p.x + (Math.sin(a) * h) / n, y: p.y + (Math.cos(a) * h) / n, z: p.z + (lean * u * h) / n, a: bend * (i / n) ** 2 });
  }
  return out;
}
