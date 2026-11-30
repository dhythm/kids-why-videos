import React from "react";
import { Mood } from "./Characters";
import { INK } from "./Things";
import { NOODLE, NOODLE_SHADE, NoodleLine, Starch, TSUYU } from "./Udon";
import { grainSize } from "../lib/noodle";
import { mix } from "../lib/color";

/** たんいの まるの なかに、六角に ならべた つぶの いち（まんなかから の きょり つき） */
function grainSpots(spacing: number): { x: number; y: number; depth: number }[] {
  const spots: { x: number; y: number; depth: number }[] = [];
  const rows = Math.ceil(1 / (spacing * 0.866)) + 1;
  for (let r = -rows; r <= rows; r++) {
    const y = r * spacing * 0.866;
    const off = (Math.abs(r) % 2) * spacing * 0.5;
    for (let x = -1 - off; x <= 1; x += spacing) {
      const px = x + off;
      const d = Math.hypot(px, y);
      if (d <= 0.82) {
        spots.push({ x: px, y, depth: 1 - d / 0.82 });
      }
    }
  }
  return spots;
}

const SPOTS = grainSpots(0.3);

/**
 * うどんの だんめん（きりくち）。front（0..1）まで つゆが しみこんで いて、
 * しみた ところの でんぷんの つぶは ふくらむ。fat は うどん ぜんたいの ふとり ぐあい。
 */
export const CrossSection: React.FC<{
  x: number;
  y: number;
  r: number;
  front: number;
  frame: number;
  fat?: number;
  soupTint?: boolean; // しみた ところを つゆいろに する
  grains?: number; // 0..1 つぶの みえかた（ぽよんと でる）
  mood?: Mood;
  wobble?: number; // ぶよぶよ ゆれる つよさ
}> = ({ x, y, r, front, frame, fat = 1, soupTint = true, grains = 1, mood, wobble = 0 }) => {
  const R = r * fat;
  const sx = 1 + Math.sin(frame * 0.25) * 0.04 * wobble;
  const sy = 1 - Math.sin(frame * 0.25) * 0.04 * wobble;
  const inner = Math.max(0, 1 - front);
  return (
    <g transform={`translate(${x} ${y}) scale(${sx} ${sy})`}>
      <circle r={R} fill={NOODLE} stroke={INK} strokeWidth={10} />
      {soupTint && front > 0 ? (
        <>
          <circle r={R - 5} fill={mix(NOODLE, TSUYU, 0.28)} />
          <circle r={Math.max(0, (R - 5) * inner)} fill={NOODLE} />
        </>
      ) : null}
      {grains > 0
        ? SPOTS.map((p, i) => {
            const g = grainSize(p.depth, front);
            const soaked = g > 1.3;
            return (
              <Starch
                key={i}
                x={p.x * R * 0.98}
                y={p.y * R * 0.98}
                r={R * 0.105 * g * grains}
                frame={frame}
                k={i}
                mood={mood ?? (soaked ? "happy" : "smile")}
              />
            );
          })
        : null}
      <circle r={R} fill="none" stroke={INK} strokeWidth={10} />
    </g>
  );
};

/* ---------- おなべ（ぐつぐつ） ---------- */
export const Pot: React.FC<{ x: number; y: number; s: number; frame: number; boil?: number }> = ({
  x,
  y,
  s,
  frame,
  boil = 1,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* ひ */}
      {[-90, -30, 30, 90].map((dx, i) => (
        <path
          key={i}
          d={`M ${dx - 24} 210 Q ${dx} ${150 - Math.sin(frame * 0.4 + i) * 16} ${dx + 24} 210 Z`}
          fill="#ff9f43"
          stroke="#e8590c"
          strokeWidth={4}
        />
      ))}
      <rect x={-300} y={-120} width={600} height={320} rx={50} fill="#9aa5b8" stroke={INK} strokeWidth={10} />
      <rect x={-360} y={-60} width={70} height={40} rx={18} fill="#6b7489" stroke={INK} strokeWidth={8} />
      <rect x={290} y={-60} width={70} height={40} rx={18} fill="#6b7489" stroke={INK} strokeWidth={8} />
      <ellipse cx={0} cy={-120} rx={300} ry={56} fill="#cfe9fa" stroke={INK} strokeWidth={10} />
      {/* あわ */}
      {new Array(9).fill(0).map((_, i) => {
        const t = ((frame * 1.3 + i * 23) % 40) / 40;
        return (
          <circle
            key={i}
            cx={-230 + i * 58}
            cy={-120 + Math.sin(i * 2.1) * 22}
            r={(8 + (i % 3) * 5) * (0.4 + t) * boil}
            fill="#ffffff"
            stroke="#9fc9e6"
            strokeWidth={3}
            opacity={(1 - t) * boil}
          />
        );
      })}
    </g>
  );

/* ---------- ざるうどん（つゆは べつの おちょこ） ---------- */
export const Zaru: React.FC<{ x: number; y: number; s: number; frame: number }> = ({ x, y, s, frame }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={40} rx={330} ry={90} fill="#c9a05a" stroke={INK} strokeWidth={9} />
      {new Array(9).fill(0).map((_, i) => (
        <line key={i} x1={-290 + i * 72} y1={-20} x2={-300 + i * 75} y2={110} stroke="#a57d3c" strokeWidth={5} opacity={0.7} />
      ))}
      <ellipse cx={0} cy={30} rx={300} ry={70} fill="none" stroke="#a57d3c" strokeWidth={6} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const pts: [number, number][] = Array.from({ length: 21 }, (_, k) => {
          const t = k / 20;
          return [-220 + t * 440, 10 + i * 9 + Math.sin(t * Math.PI * 4 + i * 1.7 + frame * 0.02) * 12];
        });
        return <NoodleLine key={i} points={pts} thickness={16} />;
      })}
    </g>
  );

/** つゆの おちょこ */
export const DipCup: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -110 -50 L -80 90 Q 0 110 80 90 L 110 -50 Z" fill="#3b5ba5" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -96 10 Q 0 30 96 10" stroke="#ffffff" strokeWidth={8} fill="none" opacity={0.7} />
      <ellipse cx={0} cy={-50} rx={110} ry={28} fill={TSUYU} stroke={INK} strokeWidth={8} />
    </g>
  );

/* ---------- ボール（あそぶ） ---------- */
export const Ball: React.FC<{ x: number; y: number; s: number; spin: number }> = ({ x, y, s, spin }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${spin})`}>
      <circle r={70} fill="#ff6b6b" stroke={INK} strokeWidth={8} />
      <path d="M -70 0 Q 0 -40 70 0" stroke="#ffffff" strokeWidth={14} fill="none" />
      <path d="M -60 36 Q 0 0 60 36" stroke="#ffe14d" strokeWidth={12} fill="none" />
    </g>
  );

/** かたい うどん（ゆでる まえ）。まっすぐな ぼう */
export const DryNoodles: React.FC<{ x: number; y: number; s: number; angle?: number }> = ({ x, y, s, angle = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${angle})`}>
      {[-36, -12, 12, 36].map((dx, i) => (
        <rect key={i} x={dx - 9} y={-200 + (i % 2) * 10} width={18} height={400} rx={6} fill={NOODLE_SHADE} stroke={INK} strokeWidth={6} />
      ))}
    </g>
  );
