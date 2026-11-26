/**
 * うく・しずむの けいさん（アルキメデスの げんり）。
 * したむきが プラス。y は ものの まんなかの たかさ。
 * density は みずを 1 と した ときの おもさ（1 より ちいさいと うく）。
 */

export type Body = {
  h: number; // たての おおきさ
  density: number;
  y0: number;
  v0?: number;
  release?: number; // この フレームまでは y0 で とまっている
};
export type Pool = { surface: number; floor: number };

const G = 0.9; // px / frame²
const STEPS = 4;
const DRAG_AIR = 0.004;
const DRAG_WATER = 0.07;
const BOUNCE = 0.2;

/** どれくらい みずに つかっているか（0..1） */
export function submergedFraction(
  y: number,
  h: number,
  surface: number,
): number {
  return Math.min(1, Math.max(0, (y + h / 2 - surface) / h));
}

/** フレームごとの たかさ（ながさ frames + 1） */
export function simulate(body: Body, pool: Pool, frames: number): number[] {
  const release = body.release ?? 0;
  const bottom = pool.floor - body.h / 2;
  let y = Math.min(body.y0, bottom);
  let v = body.v0 ?? 0;
  const out: number[] = [y];
  const dt = 1 / STEPS;
  for (let f = 1; f <= frames; f++) {
    if (f > release) {
      for (let i = 0; i < STEPS; i++) {
        const s = submergedFraction(y, body.h, pool.surface);
        // おもさ（した）− うく ちから（うえ）
        v += G * (1 - s / body.density) * dt;
        v *= 1 - (DRAG_AIR + DRAG_WATER * s) * dt;
        y += v * dt;
        if (y > bottom) {
          y = bottom;
          v = Math.abs(v) < 0.6 ? 0 : -v * BOUNCE;
        }
      }
    }
    out.push(y);
  }
  return out;
}

/** したの はしが すいめんに とどく さいしょの フレーム（とどかなければ -1） */
export function hitFrame(ys: number[], h: number, surface: number): number {
  return ys.findIndex((y) => y + h / 2 >= surface);
}
