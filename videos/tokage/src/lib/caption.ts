export type CaptionAt = { line: string; after: number; hold: number };
type LineTime = { id: string; start: number; duration: number };
type Span = { from: number; to: number; stagger: number };

const IN = 0.42;
const OUT = 0.25;

/** せりふの はじまり＋after から、おわり＋hold まで */
export function captionTimes(
  c: CaptionAt,
  lines: LineTime[],
): { from: number; to: number } {
  const l = lines.find((x) => x.id === c.line);
  if (!l) throw new Error(`せりふが ありません: ${c.line}`);
  return { from: l.start + c.after, to: l.start + l.duration + c.hold };
}

/** i ばんめの もじの おおきさと かたむき（ぽんっ と でて、すっと きえる） */
export function letterPose(
  t: number,
  c: Span,
  i: number,
): { scale: number; rotate: number; dy: number } {
  const start = c.from + i * c.stagger;
  if (t <= start || t >= c.to + OUT) return { scale: 0, rotate: 0, dy: 0 };
  const k = Math.min(1, (t - start) / IN);
  const u = k - 1;
  const back = 1 + 3.2 * u * u * u + 2.2 * u * u;
  const out = t > c.to ? 1 - (t - c.to) / OUT : 1;
  const wob = Math.sin(t * 5 + i * 1.7);
  return { scale: Math.max(0, back * out), rotate: 3 * wob, dy: 5 * Math.sin(t * 6 + i) };
}

/** まるみの ある 5つの とんがりの ほし（SVG の d） */
export function starPath(cx: number, cy: number, r: number): string {
  const p = Array.from({ length: 10 }, (_, i) => {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const q = i % 2 === 0 ? r : r * 0.56;
    return `${(cx + q * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}`;
  });
  return `M${p.join("L")}Z`;
}
