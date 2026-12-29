/** うめの はなの かたち（ひらく・とじる まど） */
export function hanaPath(cx: number, cy: number, r: number): string {
  const n = 160;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r * (0.7 + 0.3 * Math.abs(Math.cos(a * 2.5)) ** 0.75);
    return `${(cx + Math.sin(a) * k).toFixed(1)} ${(cy - Math.cos(a) * k).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
}
