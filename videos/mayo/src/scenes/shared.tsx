import React from "react";
import { Bottle, BOTTLE_H, Kind } from "../components/Bottles";
import { Box } from "../components/Water";
import { simulate } from "../lib/buoyancy";

/** じっけんの すいそう */
export const TANK: Box = { x0: 330, x1: 1590, surface: 440, floor: 900 };
export const TANK_TOP = 330;
/** おふろ */
export const TUB: Box = { x0: 340, x1: 1580, surface: 590, floor: 950 };

export const S = 0.8; // いれものの おおきさ
export const H = BOTTLE_H * S;
/**
 * みずを 1 と した おもさ。みずを いっぱいに いれた いれもの ぜんたいの あたい
 * ではなく、うごきが わかりやすい ように おおげさに している（README を みてね）。
 */
export const DENS = { glass: 2.4, pet: 1.45, mayo: 0.8, air: 0.12 };
export const X: Record<Kind, number> = { glass: 620, pet: 960, mayo: 1300 };
/** うかんだ マヨネーズの いれものの かたむき と、その ときの たての おおきさ */
export const MAYO_TILT = 55;
export const MAYO_H = 312;

export function at(ys: number[], f: number): number {
  return ys[Math.max(0, Math.min(ys.length - 1, Math.round(f)))];
}

export function restY(box: Box): number {
  return box.floor - H / 2;
}

export function floatY(box: Box): number {
  const ys = simulate(
    { h: MAYO_H, density: DENS.mayo, y0: box.surface + 120 },
    box,
    600,
  );
  return ys[ys.length - 1];
}

/** じっけんの あとの 3つ（ガラスと ペットボトルは そこ、マヨネーズは すいめん） */
export const Trio: React.FC<{
  box: Box;
  frame: number;
  waterOpacity?: number;
  glow?: Partial<Record<Kind, number>>;
  mayoFace?: "smile" | "wow";
  ghost?: number;
}> = ({ box, frame, waterOpacity = 1, glow = {}, mayoFace, ghost = 0 }) => (
  <g>
    <Bottle
      kind="glass"
      x={X.glass}
      y={restY(box)}
      s={S}
      frame={frame}
      waterOpacity={waterOpacity}
      glow={glow.glass ?? 0}
      ghost={ghost}
    />
    <Bottle
      kind="pet"
      x={X.pet}
      y={restY(box)}
      s={S}
      frame={frame}
      waterOpacity={waterOpacity}
      glow={glow.pet ?? 0}
      ghost={ghost}
    />
    <Bottle
      kind="mayo"
      x={X.mayo}
      y={floatY(box) + Math.sin(frame * 0.07) * 4}
      rot={MAYO_TILT + Math.sin(frame * 0.05) * 2.5}
      s={S}
      frame={frame}
      waterOpacity={waterOpacity}
      glow={glow.mayo ?? 0}
      ghost={ghost}
      face={mayoFace}
    />
  </g>
);
