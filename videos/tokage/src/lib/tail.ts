import { clamp, type P3 } from "./motion.ts";

/** トカゲの からだの ふとさ（u: 0=くび 1=しっぽの さき）。からだは まるく、しっぽは ほそく */
export const TAIL_AT = 0.46;
/** しっぽの きれる ところ（しっぽの つけねから すこし さき） */
export const BREAK_AT = 0.55;

export function bodyRadius(u: number): number {
  const k = clamp(u);
  if (k < TAIL_AT) {
    const v = k / TAIL_AT;
    return 0.15 + 0.07 * Math.sin(Math.PI * Math.min(1, v * 1.05)) - 0.03 * v;
  }
  const v = (k - TAIL_AT) / (1 - TAIL_AT);
  return 0.125 * (1 - v) ** 0.85 + 0.018;
}

/** あたらしい しっぽ: まえより みじかく（8わり）、さきが まるい */
export const NEW_LENGTH = 0.8;
export function newTailRadius(v: number, grown: number): number {
  const k = clamp(v);
  const base = bodyRadius(BREAK_AT);
  const tip = 0.045 * clamp(grown + 0.3);
  const r = base + (tip - base) * k ** 0.9;
  return r * Math.sqrt(clamp(1 - ((k - 0.86) / 0.14) ** 2 * (k > 0.86 ? 1 : 0), 0.0004, 1));
}

/** くねくね: +X が まえ。u が おおきい ほど うしろ。from より うしろだけ おおきく ゆれる */
export function spine(u: number, o: { length: number; amp: number; phase: number; tailAmp: number; lift: number; curl: number }): P3 {
  const v = clamp((u - TAIL_AT) / (1 - TAIL_AT));
  const side = Math.sin(o.phase - u * 7) * (o.amp * (0.25 + u) + o.tailAmp * v ** 1.4) + o.curl * v * v;
  return [-u * o.length, o.lift * v * v, side];
}

/** きれた しっぽの まがりかた（s: 0=きれくち 1=さき） */
export function wriggle(s: number, t: number, k: number): P3 {
  const a = Math.sin(t * 13 - s * 4.2) * 0.32 * k;
  const b = Math.sin(t * 8.5 + s * 3) * 0.2 * k;
  return [(s - 0.5) * 0.95, Math.abs(b) * (0.4 + Math.abs(s - 0.5) * 1.2), a * (0.35 + Math.abs(s - 0.5) * 1.6)];
}
