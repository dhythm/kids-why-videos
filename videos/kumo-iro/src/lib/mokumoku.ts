/** もくもくの くもの かたち（ひらく・とじる まど） */
export function kumoPath(cx: number, cy: number, r: number): string {
  const n = 200;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r * (0.82 + 0.18 * Math.abs(Math.sin(a * 4)) ** 0.7);
    return `${(cx + Math.sin(a) * k * 1.12).toFixed(1)} ${(cy - Math.cos(a) * k * 0.9).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
}
