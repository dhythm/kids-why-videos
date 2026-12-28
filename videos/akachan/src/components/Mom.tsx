import React from "react";
import { Face, Mood } from "./Characters";
import { INK, SKIN } from "./Baby";

/**
 * おかあさん。まんなか = おなか。s=1 で あたまの てっぺんから あしまで やく 800。
 * belly 0..1 は おなかの ふくらみ、bump 0..1 は ぽこっと でる ところ、hold は あかちゃんを だく うで
 */
export const Mom: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  belly?: number;
  bump?: number;
  hold?: boolean;
  mood?: Mood;
  inside?: React.ReactNode; // おなかの なかを すかして みせる
  children?: React.ReactNode; // うでの まえ・てまえに だく もの
}> = ({ x, y, s = 1, frame, belly = 1, bump = 0, hold = false, mood = "smile", inside, children }) => {
  const r = 96 + belly * 64;
  const tilt = Math.sin(frame * 0.05) * 1.5;
  const bob = Math.sin(frame * 0.09) * 2;
  const armD = (d: 1 | -1) =>
    hold
      ? `M ${d * 74} -226 Q ${d * 178} -120 ${d * 60} ${d > 0 ? -38 : -70}`
      : `M ${d * 74} -226 Q ${d * (r + 62)} -90 ${d * r * 0.72} ${d > 0 ? -44 : 64}`;
  const hand = (d: 1 | -1) => (hold ? { x: d * 56, y: d > 0 ? -36 : -68 } : { x: d * r * 0.72, y: d > 0 ? -44 : 64 });
  const arm = (d: 1 | -1) => (
    <g key={d} fill="none" strokeLinecap="round">
      <path d={armD(d)} stroke={INK} strokeWidth={52} />
      <path d={armD(d)} stroke="#8fd3b6" strokeWidth={41} />
      <circle cx={hand(d).x} cy={hand(d).y} r={24} fill={SKIN} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* あし */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={d * 44 - 19} y={180} width={38} height={150} rx={19} fill={SKIN} stroke={INK} strokeWidth={5} />
          <ellipse cx={d * 50} cy={326} rx={36} ry={18} fill="#ff8fa3" stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <g transform={`translate(0 ${bob})`}>
        {/* うしろの かみ */}
        <path d="M -98 -390 Q -128 -230 -70 -220 L 70 -220 Q 128 -230 98 -390 Z" fill="#6b4230" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* ワンピース */}
        <path
          d={`M -66 -262 Q -104 -250 -96 -170 Q ${-r - 4} -110 ${-r} 0 Q ${-r - 6} 130 -128 236 L 128 236 Q ${r + 6} 130 ${r} 0 Q ${r + 4} -110 96 -170 Q 104 -250 66 -262 Q 0 -240 -66 -262 Z`}
          fill="#8fd3b6"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path d="M -34 -262 Q 0 -222 34 -262 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* ぽこっ */}
        {bump > 0 ? <ellipse cx={r - 14 + bump * 18} cy={24} rx={36} ry={40} fill="#8fd3b6" stroke={INK} strokeWidth={6} /> : null}
        {/* おなか */}
        <circle r={r - 4} cy={10} fill={inside ? "#ffe3ea" : "#a9e2ca"} stroke={inside ? INK : "none"} strokeWidth={6} />
        {inside ?? <path d={`M ${-r * 0.6} -40 Q ${-r * 0.4} ${-r * 0.7} 0 ${-r * 0.74}`} stroke="#ffffff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.6} />}
        {!hold && !inside ? [arm(-1), arm(1)] : null}
        {/* あたま */}
        <g transform={`rotate(${tilt} 0 -270)`}>
          <circle cx={62} cy={-470} r={42} fill="#6b4230" stroke={INK} strokeWidth={5} />
          {[-1, 1].map((d) => (
            <circle key={d} cx={d * 93} cy={-350} r={16} fill={SKIN} stroke={INK} strokeWidth={5} />
          ))}
          <circle cy={-362} r={95} fill={SKIN} stroke={INK} strokeWidth={5} />
          <path
            d="M -97 -348 Q -106 -466 0 -462 Q 106 -466 97 -348 Q 84 -404 30 -424 Q -36 -396 -97 -348 Z"
            fill="#6b4230"
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <g transform="translate(0 -344)">
            <Face r={92} frame={frame} mood={mood} blinkOffset={40} />
          </g>
        </g>
        {children}
        {hold ? [arm(-1), arm(1)] : null}
      </g>
    </g>
  );
};
