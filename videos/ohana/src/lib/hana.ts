/** ひまわりの かたち（ひらく・とじる まど）。はなびら 14まい */
export function hanaPath(cx: number, cy: number, r: number, petals = 14): string {
  const n = petals * 16;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = r * (0.76 + 0.24 * Math.abs(Math.cos((a * petals) / 2)) ** 0.8);
    return `${(cx + Math.sin(a) * k).toFixed(1)} ${(cy - Math.cos(a) * k).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
}
/** もくもくの くもの ふち（もしもの ばめん）。w・h は まどの おおきさ */
export function cloudPath(cx: number, cy: number, w: number, h: number, bumps = 18): string {
  const at = (i: number) => { const a = (i / bumps) * Math.PI * 2; return [cx + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.62 * (w / 2), cy - Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.62 * (h / 2)]; };
  let d = `M${at(0).map((v) => v.toFixed(1)).join(" ")}`;
  for (let i = 1; i <= bumps; i++) { const [x, y] = at(i), [px, py] = at(i - 1), r = Math.hypot(x - px, y - py) * 0.56; d += `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`; }
  return `${d}Z`;
}
