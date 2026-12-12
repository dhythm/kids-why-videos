import React from "react";
import { INK } from "./Characters";

/** やさしい みずたま もよう */
export const DotsBg: React.FC<{ color: string; dot: string }> = ({ color, dot }) => (
  <g>
    <rect width={1920} height={1080} fill={color} />
    {new Array(24).fill(0).map((_, i) => (
      <circle
        key={i}
        cx={(i % 8) * 260 + (Math.floor(i / 8) % 2) * 130 + 60}
        cy={Math.floor(i / 8) * 380 + 140}
        r={28}
        fill={dot}
      />
    ))}
  </g>
);

const Cloud: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#ffffff">
    <ellipse cx={0} cy={0} rx={90} ry={44} />
    <ellipse cx={-60} cy={10} rx={56} ry={34} />
    <ellipse cx={64} cy={12} rx={60} ry={32} />
    <ellipse cx={10} cy={-30} rx={56} ry={40} />
  </g>
);

const Tree: React.FC<{ x: number; y: number; s: number; color?: string }> = ({ x, y, s, color = "#7cc47f" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-90} width={28} height={90} rx={8} fill="#9b6b48" stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-150} r={80} fill={color} stroke={INK} strokeWidth={4} />
    <circle cx={-56} cy={-110} r={50} fill={color} stroke={INK} strokeWidth={4} />
    <circle cx={56} cy={-110} r={50} fill={color} stroke={INK} strokeWidth={4} />
    <path d="M -50 -110 Q 0 -80 50 -110" stroke={color} strokeWidth={30} fill="none" />
  </g>
);

/** とおくの ちいさい おはか */
const SmallGrave: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-30} width={140} height={30} rx={4} fill="#b5bec8" stroke={INK} strokeWidth={4} />
    <rect x={-40} y={-150} width={80} height={124} rx={5} fill="#d3d9df" stroke={INK} strokeWidth={4} />
  </g>
);

/**
 * はれた ひの おはか（ぼち）。あおい そら・くも・みどり・とおくの おはか。
 * groundY: てまえの じめんの たかさ。frame で くもが ゆっくり ながれる
 */
export const CemeteryBg: React.FC<{ frame: number; groundY?: number; rows?: boolean; warm?: number }> = ({
  frame,
  groundY = 900,
  rows = true,
  warm = 0,
}) => (
  <g>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={warm > 0.5 ? "#ffc9a8" : "#8fd3ff"} />
        <stop offset="1" stopColor={warm > 0.5 ? "#fff1d6" : "#e6f7ff"} />
      </linearGradient>
    </defs>
    <rect width={1920} height={1080} fill="url(#sky)" />
    <circle cx={1660} cy={170} r={80} fill="#fff3a6" />
    <circle cx={1660} cy={170} r={110} fill="#fff3a6" opacity={0.35} />
    <Cloud x={((frame * 0.4 + 300) % 2300) - 200} y={150} s={1} />
    <Cloud x={((frame * 0.25 + 1300) % 2300) - 200} y={260} s={0.7} />
    {/* とおくの おか */}
    <ellipse cx={400} cy={groundY - 160} rx={700} ry={200} fill="#b8e2a6" />
    <ellipse cx={1500} cy={groundY - 140} rx={800} ry={210} fill="#a8d995" />
    <Tree x={160} y={groundY - 150} s={1.1} />
    <Tree x={1780} y={groundY - 140} s={1.2} color="#6fbf73" />
    {rows
      ? [260, 470, 680, 1240, 1450, 1660].map((gx, i) => <SmallGrave key={gx} x={gx} y={groundY - 120 + (i % 2) * 8} s={0.75} />)
      : null}
    {/* てまえの じめん（じゃり みち） */}
    <rect y={groundY - 120} width={1920} height={1080 - groundY + 120} fill="#cfe9b8" />
    <rect y={groundY - 30} width={1920} height={1080 - groundY + 30} fill="#efe3c8" />
    {new Array(40).fill(0).map((_, i) => (
      <ellipse key={i} cx={(i * 211) % 1920} cy={groundY + 10 + ((i * 53) % (1080 - groundY))} rx={10} ry={5} fill="#d9c9a6" />
    ))}
  </g>
);

/** おもいでの まど（ふんわり セピア いろ の まる） */
export const MemoryBubble: React.FC<{ x: number; y: number; r: number; o: number; children: React.ReactNode; id: string }> = ({
  x,
  y,
  r,
  o,
  children,
  id,
}) =>
  o <= 0 ? null : (
    <g opacity={o}>
      <defs>
        <clipPath id={id}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <circle cx={x} cy={y} r={r + 14} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <g clipPath={`url(#${id})`}>
        <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill="#fbe7c6" />
        {children}
        <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill="#f0c88a" opacity={0.18} />
      </g>
    </g>
  );
