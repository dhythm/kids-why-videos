import { rng } from "../three/kit.ts";

/** べちゃっと した かたち（SVG の d） */
export function splatPath(cx: number, cy: number, r: number, seed: number): string {
  const q = rng(seed);
  const n = 14;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r * (i % 2 === 0 ? q(1.0, 1.75) : q(0.66, 0.82));
    return [cx + Math.cos(a) * k, cy + Math.sin(a) * k];
  });
  const mid = (a: number[], b: number[]) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`;
  return `M${mid(pts[n - 1], pts[0])}${pts.map((p, i) => `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % n])}`).join("")}Z`;
}

/** くるくる うんちの かたち（ひらく・とじる まど） */
export function swirlPath(cx: number, cy: number, r: number): string {
  const p = (x: number, y: number) => `${(cx + x * r).toFixed(1)} ${(cy + y * r).toFixed(1)}`;
  return `M${p(-0.7, 0.8)}C${p(-1.2, 0.8)} ${p(-1.15, 0.2)} ${p(-0.72, 0.2)}C${p(-1.0, -0.1)} ${p(-0.75, -0.42)} ${p(-0.42, -0.36)}C${p(-0.62, -0.8)} ${p(-0.1, -0.75)} ${p(0.05, -1.1)}C${p(0.3, -0.95)} ${p(0.5, -0.65)} ${p(0.38, -0.36)}C${p(0.78, -0.42)} ${p(1.0, -0.1)} ${p(0.72, 0.2)}C${p(1.15, 0.2)} ${p(1.2, 0.8)} ${p(0.7, 0.8)}Z`;
}
