import React from "react";
import { Baby, INK } from "./Baby";
import { toLocal, wombPath, type Point } from "../lib/fetus";

/** たいばんの まんなか（Womb の なかの 座標） */
export const PLACENTA: Point = { x: -330, y: -190 };

/**
 * しきゅう（あかちゃんの おへや）の だんめん。まんなか = (0,0)、おおきさは だいたい 1100 x 860。
 * bump は みぎの かべが ぽこっと でる ぐあい 0..1
 */
export const Womb: React.FC<{
  x?: number;
  y?: number;
  s?: number;
  frame: number;
  bump?: number;
  bubbles?: boolean;
  children?: React.ReactNode;
}> = ({ x = 960, y = 580, s = 1, frame, bump = 0, bubbles = true, children }) => {
  const shape = (p: number) => wombPath(540 + p, 420 + p, bump * 70);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={shape(44)} fill="#f78fa7" stroke={INK} strokeWidth={8} />
      <path d={shape(22)} fill="#ffb3c2" />
      <path d={shape(0)} fill="#c9ecff" stroke="#e7748f" strokeWidth={6} />
      <path d="M -440 -120 C -400 -290 -200 -370 -20 -376" stroke="#ffffff" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* たいばん */}
      <g transform={`translate(${PLACENTA.x} ${PLACENTA.y}) rotate(-48)`}>
        <path
          d="M -190 -50 Q -180 -110 -90 -96 Q 0 -124 90 -96 Q 180 -110 190 -50 Q 190 10 110 14 Q 60 40 0 26 Q -60 40 -110 14 Q -190 10 -190 -50 Z"
          fill="#d9536f"
          stroke={INK}
          strokeWidth={7}
          strokeLinejoin="round"
        />
        {[-120, -60, 0, 60, 120].map((vx, i) => (
          <path key={vx} d={`M ${vx} ${-70 + (i % 2) * 8} Q ${vx * 0.6} -30 0 10`} stroke="#ff9bb0" strokeWidth={8} fill="none" strokeLinecap="round" />
        ))}
      </g>
      {bubbles
        ? new Array(12).fill(0).map((_, i) => {
            const k = ((frame * (0.6 + (i % 4) * 0.12) + i * 43) % 260) / 260;
            const bx = -380 + ((i * 157) % 760);
            return (
              <circle
                key={i}
                cx={bx + Math.sin(frame * 0.05 + i) * 14}
                cy={300 - k * 560}
                r={8 + (i % 3) * 6}
                fill="#ffffff"
                opacity={Math.sin(k * Math.PI) * 0.55}
              />
            );
          })
        : null}
      {children}
    </g>
  );
};

type BabyProps = React.ComponentProps<typeof Baby>;

/** おへやの なかの あかちゃん。たいばんから おへそまで へその おが つながる（x, y は Womb の なかの 座標） */
export const WombBaby: React.FC<Omit<BabyProps, "cord">> = (p) => (
  <Baby {...p} cord={toLocal({ x: PLACENTA.x + 24, y: PLACENTA.y + 20 }, { x: p.x, y: p.y, rotate: p.rotate ?? 0, s: p.s ?? 1 })} />
);
