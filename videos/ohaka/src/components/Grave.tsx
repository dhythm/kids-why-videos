import React from "react";
import { FONT } from "./Caption";
import { INK } from "./Characters";
import { clamp01 } from "../lib/anim";

const STONE = "#c9cfd6";
const STONE_DARK = "#aab3bd";
const STONE_LIGHT = "#e3e7ec";

/** おはなの たば（つぼから のびる）。grow 0..1 */
export const Flowers: React.FC<{ x: number; y: number; grow: number; frame: number; flip?: boolean }> = ({ x, y, grow, frame, flip = false }) => {
  if (grow <= 0) {
    return null;
  }
  const g = clamp01(grow);
  const heads = [
    { dx: -30, h: 120, c: "#ff8fb1" },
    { dx: 0, h: 150, c: "#ffe14d" },
    { dx: 30, h: 118, c: "#b48cff" },
    { dx: -14, h: 96, c: "#ffffff" },
    { dx: 16, h: 100, c: "#ff9e5e" },
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      {heads.map((hd, i) => {
        const sway = Math.sin(frame * 0.05 + i) * 3;
        const top = -hd.h * g;
        return (
          <g key={i}>
            <path d={`M 0 0 Q ${hd.dx * 0.5} ${top * 0.5} ${hd.dx + sway} ${top}`} stroke="#3f9a52" strokeWidth={6} fill="none" />
            <ellipse cx={hd.dx * 0.4} cy={top * 0.45} rx={14 * g} ry={6 * g} fill="#5cbf6a" stroke={INK} strokeWidth={3} transform={`rotate(${hd.dx > 0 ? -30 : 30} ${hd.dx * 0.4} ${top * 0.45})`} />
            <g transform={`translate(${hd.dx + sway} ${top}) scale(${g})`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx={0} cy={-13} rx={10} ry={14} fill={hd.c} stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />
              ))}
              <circle r={8} fill={hd.c === "#ffe14d" ? "#ff9e5e" : "#ffe14d"} stroke={INK} strokeWidth={3} />
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** おせんこうの けむり（ゆらゆら）。amount 0..1 */
export const Smoke: React.FC<{ x: number; y: number; amount: number; frame: number }> = ({ x, y, amount, frame }) => {
  if (amount <= 0) {
    return null;
  }
  return (
    <g transform={`translate(${x} ${y})`} opacity={amount}>
      {[0, 1, 2].map((i) => {
        const t = ((frame + i * 40) % 120) / 120;
        const yy = -t * 260;
        const xx = Math.sin(t * 6 + i) * 30;
        return (
          <path
            key={i}
            d={`M ${xx - 10} ${yy} q 20 -24 0 -48 q -20 -24 0 -48`}
            stroke="#ffffff"
            strokeWidth={10 - t * 4}
            fill="none"
            strokeLinecap="round"
            opacity={(1 - t) * 0.8}
          />
        );
      })}
    </g>
  );
};

/**
 * おはか（まんなか = じめんの たかさの まんなか）。
 * flowers / wet / incense: おまいりの すすみぐあい（0..1）。cutaway: したの へや（おこつを しまう ところ）を みせる
 */
export const Grave: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  name?: string;
  flowers?: number;
  wet?: number;
  incense?: number;
  cutaway?: number;
  glowName?: number; // なまえを ひからせる
}> = ({ x, y, s = 1, frame, name = "山田家", flowers = 0, wet = 0, incense = 0, cutaway = 0, glowName = 0 }) => {
  const chars = Array.from(name);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* したの へや（だんめん） */}
      {cutaway > 0 ? (
        <g opacity={cutaway}>
          <rect x={-300} y={0} width={600} height={260} fill="#c79a6b" stroke={INK} strokeWidth={5} />
          {[[-240, 40], [180, 60], [-120, 200], [240, 190], [40, 230]].map(([cx, cy], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={14} ry={9} fill="#a97f55" />
          ))}
          <rect x={-170} y={30} width={340} height={190} rx={10} fill="#8d96a3" stroke={INK} strokeWidth={5} />
          <rect x={-150} y={50} width={300} height={150} rx={6} fill="#5d6675" />
          {/* やさしい ひかり */}
          <ellipse cx={0} cy={140} rx={140} ry={60} fill="#ffe9a8" opacity={0.35 + Math.sin(frame * 0.08) * 0.08} />
          {/* おこつを しまう つぼ */}
          <g transform="translate(0 196)">
            <path d="M -46 0 L -50 -84 Q 0 -98 50 -84 L 46 0 Z" fill="#fbfbf7" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <ellipse cx={0} cy={-88} rx={54} ry={14} fill="#ffffff" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={-104} r={10} fill="#ffffff" stroke={INK} strokeWidth={4} />
            <path d="M -40 -40 Q 0 -30 40 -40" stroke="#d9c79a" strokeWidth={5} fill="none" />
          </g>
        </g>
      ) : null}
      {/* だいいし（2だん） */}
      <rect x={-250} y={-70} width={500} height={70} rx={8} fill={STONE_DARK} stroke={INK} strokeWidth={5} />
      <rect x={-200} y={-140} width={400} height={74} rx={8} fill={STONE} stroke={INK} strokeWidth={5} />
      {/* はなたて */}
      {[-1, 1].map((d) => (
        <rect key={d} x={d * 165 - 24} y={-210} width={48} height={74} rx={6} fill={STONE_DARK} stroke={INK} strokeWidth={5} />
      ))}
      <Flowers x={-165} y={-206} grow={flowers} frame={frame} />
      <Flowers x={165} y={-206} grow={flowers} frame={frame + 30} flip />
      {/* たてに ながい いし（さおいし） */}
      <rect x={-105} y={-540} width={210} height={400} rx={10} fill={STONE} stroke={INK} strokeWidth={5} />
      <path d="M -88 -520 L -88 -160" stroke={STONE_LIGHT} strokeWidth={12} strokeLinecap="round" />
      {/* なまえ（たてがき） */}
      <g>
        {glowName > 0 ? <rect x={-60} y={-500} width={120} height={60 + chars.length * 84} rx={20} fill="#fff6b0" opacity={glowName * (0.75 + Math.sin(frame * 0.15) * 0.2)} /> : null}
        {chars.map((ch, i) => (
          <text
            key={i}
            x={0}
            y={-440 + i * 84}
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ fontFamily: FONT, fontWeight: 800, fontSize: 74 }}
            fill="#5d6675"
          >
            {ch}
          </text>
        ))}
      </g>
      {/* みずで ぬれて ぴかぴか */}
      {wet > 0 ? (
        <g opacity={wet}>
          <rect x={-105} y={-540} width={210} height={400} rx={10} fill="#9fd8ff" opacity={0.25} />
          {[[-60, -480], [70, -300], [-40, -220], [50, -440]].map(([sx, sy], i) => (
            <g key={i} transform={`translate(${sx} ${sy}) scale(${0.7 + 0.3 * Math.sin(frame * 0.2 + i)})`}>
              <path d="M 0 -18 Q 4 -4 18 0 Q 4 4 0 18 Q -4 4 -18 0 Q -4 -4 0 -18 Z" fill="#ffffff" />
            </g>
          ))}
        </g>
      ) : null}
      {/* せんこうたて */}
      <rect x={-60} y={-112} width={120} height={36} rx={10} fill={STONE_DARK} stroke={INK} strokeWidth={5} />
      {incense > 0 ? (
        <g>
          {[-24, 0, 24].map((sx) => (
            <g key={sx}>
              <path d={`M ${sx} -110 L ${sx * 1.3} ${-110 - 70 * incense}`} stroke="#5f8f4e" strokeWidth={6} strokeLinecap="round" />
              <circle cx={sx * 1.3} cy={-110 - 70 * incense} r={5} fill="#ff7a3d" />
            </g>
          ))}
          <Smoke x={0} y={-184} amount={incense} frame={frame} />
        </g>
      ) : null}
    </g>
  );
};

/** てをけ と ひしゃく */
export const Bucket: React.FC<{ x: number; y: number; s?: number; ladle?: boolean }> = ({ x, y, s = 1, ladle = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -60 -110 L -50 0 L 50 0 L 60 -110 Z" fill="#e2b77a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {[-70, -30].map((yy) => (
      <path key={yy} d={`M -58 ${yy} L 58 ${yy}`} stroke="#5a4636" strokeWidth={6} />
    ))}
    <path d="M -14 -110 L -14 -160 L 14 -160 L 14 -110" stroke="#c99a5e" strokeWidth={14} fill="none" />
    <ellipse cx={0} cy={-110} rx={60} ry={12} fill="#7fc6f2" stroke={INK} strokeWidth={5} />
    {ladle ? <Ladle x={30} y={-120} rot={-30} /> : null}
  </g>
);

/** ひしゃく（まんなか = カップ） */
export const Ladle: React.FC<{ x: number; y: number; rot?: number; pour?: number; frame?: number }> = ({ x, y, rot = 0, pour = 0, frame = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M 0 0 L 150 -110" stroke="#c99a5e" strokeWidth={10} strokeLinecap="round" />
    <path d="M -30 -24 L -30 16 Q 0 30 30 16 L 30 -24 Z" fill="#e2b77a" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {pour > 0 ? (
      <g opacity={pour}>
        {[0, 1, 2, 3].map((i) => {
          const t = ((frame * 2 + i * 15) % 60) / 60;
          return <ellipse key={i} cx={-34 - t * 20} cy={-10 + t * 160} rx={8} ry={14} fill="#7fc6f2" stroke={INK} strokeWidth={3} />;
        })}
      </g>
    ) : null}
  </g>
);
