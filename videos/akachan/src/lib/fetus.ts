export type Point = { x: number; y: number };
export type Cell = Point & { r: number };

// 妊娠週数 → 身長（あたまから かかとまで）の めやす（cm）
const HEIGHTS: [number, number][] = [
  [4, 0.1],
  [6, 0.5],
  [8, 1.6],
  [10, 3.2],
  [12, 6],
  [16, 16],
  [20, 25],
  [28, 37],
  [40, 50],
];

function lerpTable(table: [number, number][], x: number): number {
  if (x <= table[0][0]) {
    return table[0][1];
  }
  for (let i = 1; i < table.length; i++) {
    const [x1, y1] = table[i];
    const [x0, y0] = table[i - 1];
    if (x <= x1) {
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return table[table.length - 1][1];
}

/** 妊娠週数ごとの しんちょう（cm）の めやす */
export function heightCm(week: number): number {
  return lerpTable(HEIGHTS, week);
}

/** からだつき（あたまを 1 と した ときの からだ・てあしの そだちぐあい） */
export function babyShape(week: number): { body: number; limb: number } {
  return {
    body: lerpTable([[8, 0.66], [20, 0.88], [40, 1]], week),
    limb: lerpTable([[8, 0.5], [20, 0.9], [40, 1]], week),
  };
}

/** n かい わかれた あとの つぶの ならび（2^n こ）。size は ぜんたいの はんけい */
export function cellLayout(n: number, size: number): Cell[] {
  const count = 2 ** n;
  if (count === 1) {
    return [{ x: 0, y: 0, r: size }];
  }
  if (count <= 4) {
    const r = size * (count === 2 ? 0.62 : 0.55);
    return Array.from({ length: count }, (_, i) => {
      const a = (i * 2 * Math.PI) / count + (count === 4 ? Math.PI / 4 : 0);
      return { x: Math.cos(a) * r * 0.95, y: Math.sin(a) * r * 0.95, r };
    });
  }
  // ひまわりの たねの ならび
  const r = (size * 1.25) / Math.sqrt(count);
  return Array.from({ length: count }, (_, i) => {
    const d = (size * 1.1 - r * 0.9) * Math.sqrt((i + 0.5) / count);
    const a = i * 2.399963;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, r };
  });
}

/** ゆびの のびぐあい（0..1）。starts[i] から duration フレームで のびる */
export function fingerGrow(frame: number, starts: number[], duration: number): number[] {
  return starts.map((s) => Math.min(1, Math.max(0, (frame - s) / duration)));
}

/** 画面の 座標を、うごかして まわした 絵の なかの 座標に なおす */
export function toLocal(p: Point, t: { x: number; y: number; rotate: number; s: number }): Point {
  const a = (-t.rotate * Math.PI) / 180;
  const dx = p.x - t.x;
  const dy = p.y - t.y;
  return {
    x: (dx * Math.cos(a) - dy * Math.sin(a)) / t.s,
    y: (dx * Math.sin(a) + dy * Math.cos(a)) / t.s,
  };
}

/** へその おの とおりみち（from = たいばん、to = おへそ）。k は 0..1 */
export function cordPoint(k: number, from: Point, to: Point): Point {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  // くるんと たわむ（はしでは 0）
  const w = Math.sin(k * Math.PI) * (0.36 + 0.16 * Math.sin(k * Math.PI * 4));
  return { x: from.x + dx * k - dy * w, y: from.y + dy * k + dx * w };
}

/** へその おの 線（SVG の path） */
export function cordPath(from: Point, to: Point): string {
  const n = 40;
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = cordPoint(i / n, from, to);
    return `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join(" ");
}

/** しきゅうの かたち（まるみの ある だえん）。bump は みぎしたの かべが そとへ ぽこっと でる ながさ */
export function wombPath(rx: number, ry: number, bump: number): string {
  const n = 120;
  const round = (v: number) => Math.sign(v) * Math.abs(v) ** 0.86;
  return (
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      const d = a > Math.PI ? a - 2 * Math.PI : a;
      const out = bump * Math.exp(-(((d - 0.28) / 0.16) ** 2));
      return `${i === 0 ? "M" : "L"} ${(round(Math.cos(a)) * rx + out).toFixed(1)} ${(round(Math.sin(a)) * ry).toFixed(1)}`;
    }).join(" ") + " Z"
  );
}
