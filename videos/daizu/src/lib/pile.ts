export type Bean = { x: number; y: number; z: number; rot: P3 };
type P3 = [number, number, number];

/** うつわに もった まめの やま。r は うつわの はんけい、b は まめの はんけい */
export function pile(n: number, r: number, b: number, seed: number): Bean[] {
  const rand = (i: number, k: number) => { const v = Math.sin((i + 1) * 127.1 + k * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
  const out: Bean[] = [];
  for (let layer = 0; out.length < n; layer++) {
    const R = Math.max(0, r - b - layer * b * 0.9), start = out.length;
    // そとから うちへ わを つくって ならべる
    for (let q = R; q >= 0 && out.length < n; q -= b * 1.9) {
      const count = q < b * 0.9 ? 1 : Math.floor((Math.PI * 2 * q) / (b * 1.95));
      for (let i = 0; i < count && out.length < n; i++) {
        const a = (i / count) * Math.PI * 2 + layer * 0.7 + q * 9;
        const id = out.length;
        out.push({ x: Math.cos(a) * q, y: layer * b * 1.15, z: Math.sin(a) * q, rot: [rand(id, 1) * 6.28, rand(id, 2) * 6.28, rand(id, 3) * 6.28] });
      }
    }
    if (R === 0 || out.length === start) break;
  }
  return out;
}
