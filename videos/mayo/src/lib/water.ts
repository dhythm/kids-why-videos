/** すいめんの なみの けいさん */

export type Splash = { x: number; frame: number; amp: number };

const SPEED = 14; // なみが ひろがる はやさ（px / frame）
const LIFE = 45; // おさまる はやさ（frame）
const REACH = 520; // とおくほど よわく（px）

/** ぽちゃんで できる なみの たかさ（x の ところ、frame の とき） */
export function ripple(x: number, frame: number, s: Splash): number {
  const age = frame - s.frame;
  if (age < 0) {
    return 0;
  }
  const dist = Math.abs(x - s.x);
  const front = age * SPEED + 40;
  if (dist > front) {
    return 0;
  }
  const edge = Math.min(1, (front - dist) / 80);
  return (
    s.amp *
    Math.exp(-age / LIFE) *
    Math.exp(-dist / REACH) *
    edge *
    Math.cos(dist * 0.022 - age * 0.33)
  );
}

/** すいめんの たかさ（ゆるやかな ゆれ + ぽちゃんの なみ） */
export function surfaceY(
  x: number,
  frame: number,
  base: number,
  splashes: Splash[],
): number {
  let y =
    base +
    Math.sin(x * 0.008 + frame * 0.05) * 4 +
    Math.sin(x * 0.019 - frame * 0.08) * 2.5;
  for (const s of splashes) {
    y += ripple(x, frame, s);
  }
  return y;
}

/** すいめんの せん（x0 から x1） */
export function surfaceLine(
  x0: number,
  x1: number,
  base: number,
  frame: number,
  splashes: Splash[],
  step = 24,
): string {
  const pts: string[] = [];
  for (let x = x0; x < x1; x += step) {
    pts.push(`${x} ${surfaceY(x, frame, base, splashes).toFixed(1)}`);
  }
  pts.push(`${x1} ${surfaceY(x1, frame, base, splashes).toFixed(1)}`);
  return `M ${pts.join(" L ")}`;
}

/** すいめんから そこまでを とじた パス */
export function surfaceArea(
  x0: number,
  x1: number,
  base: number,
  bottom: number,
  frame: number,
  splashes: Splash[],
  step = 24,
): string {
  return `${surfaceLine(x0, x1, base, frame, splashes, step)} L ${x1} ${bottom} L ${x0} ${bottom} Z`;
}
