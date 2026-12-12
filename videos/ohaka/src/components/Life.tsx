import React from "react";
import { INK } from "./Characters";
import { mix } from "../lib/color";

/** はな（まんなか = はなの ねもと）。wilt 0..1 で しおれて、いろが うすく なる */
export const Flower: React.FC<{ x: number; y: number; s?: number; frame: number; wilt?: number; color?: string }> = ({
  x,
  y,
  s = 1,
  frame,
  wilt = 0,
  color = "#ff8fb1",
}) => {
  const c = mix(color, "#d8c3b0", wilt);
  const sway = Math.sin(frame * 0.06) * 3 * (1 - wilt);
  const bend = wilt * 70; // くびが したを むく
  const headX = Math.sin((bend * Math.PI) / 180) * 70;
  const headY = -210 + (1 - Math.cos((bend * Math.PI) / 180)) * 70;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -60 0 Q 0 -20 60 0 Z" fill="#9b6b48" stroke={INK} strokeWidth={5} />
      <path d={`M 0 0 Q ${sway} -110 0 -140 Q ${headX * 0.3} -180 ${headX + sway} ${headY}`} stroke={mix("#3f9a52", "#a89a6a", wilt)} strokeWidth={9} fill="none" strokeLinecap="round" />
      {[-1, 1].map((d) => (
        <ellipse
          key={d}
          cx={d * 32}
          cy={-70 + wilt * 20}
          rx={32}
          ry={14}
          fill={mix("#5cbf6a", "#b8a878", wilt)}
          stroke={INK}
          strokeWidth={4}
          transform={`rotate(${d * (-25 + wilt * 60)} ${d * 32} ${-70 + wilt * 20})`}
        />
      ))}
      <g transform={`translate(${headX + sway} ${headY}) rotate(${bend})`}>
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx={0} cy={-26} rx={18} ry={26} fill={c} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />
        ))}
        <circle r={18} fill={mix("#ffe14d", "#cdb98a", wilt)} stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** てんとうむし */
export const Ladybug: React.FC<{ x: number; y: number; s?: number; frame: number }> = ({ x, y, s = 1, frame }) => (
  <g transform={`translate(${x} ${y + Math.sin(frame * 0.2) * 4}) scale(${s})`}>
    {[-1, 1].map((d) =>
      [-30, 0, 30].map((ly) => (
        <path key={`${d}${ly}`} d={`M ${d * 50} ${ly} L ${d * 80} ${ly + 12}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      )),
    )}
    <circle cx={0} cy={-70} r={34} fill={INK} />
    {[-1, 1].map((d) => (
      <circle key={d} cx={d * 12} cy={-80} r={8} fill="#ffffff" />
    ))}
    <ellipse cx={0} cy={0} rx={70} ry={78} fill="#ff5d5d" stroke={INK} strokeWidth={5} />
    <path d="M 0 -78 L 0 78" stroke={INK} strokeWidth={5} />
    {[[-34, -30], [34, -30], [-30, 28], [30, 28], [0, -50]].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={12} fill={INK} />
    ))}
  </g>
);

/** いぬ（まんなか = おなか） */
export const Dog: React.FC<{ x: number; y: number; s?: number; frame: number }> = ({ x, y, s = 1, frame }) => {
  const wag = Math.sin(frame * 0.4) * 20;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M 90 -10 Q 140 -40 ${140 + wag * 0.5} -90`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d={`M 90 -10 Q 140 -40 ${140 + wag * 0.5} -90`} stroke="#e8b27e" strokeWidth={13} fill="none" strokeLinecap="round" />
      {[-60, -20, 30, 70].map((lx) => (
        <rect key={lx} x={lx - 14} y={10} width={28} height={70} rx={14} fill="#e8b27e" stroke={INK} strokeWidth={5} />
      ))}
      <ellipse cx={0} cy={0} rx={110} ry={62} fill="#e8b27e" stroke={INK} strokeWidth={5} />
      <g transform="translate(-100 -70)">
        {[-1, 1].map((d) => (
          <ellipse key={d} cx={d * 54} cy={-6} rx={24} ry={46} fill="#a86f45" stroke={INK} strokeWidth={5} transform={`rotate(${d * 18} ${d * 54} -6)`} />
        ))}
        <circle r={66} fill="#e8b27e" stroke={INK} strokeWidth={5} />
        {[-1, 1].map((d) => (
          <circle key={d} cx={d * 22} cy={-8} r={8} fill={INK} />
        ))}
        <ellipse cx={0} cy={18} rx={12} ry={9} fill={INK} />
        <path d="M -14 34 Q 0 44 14 34" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        {[-1, 1].map((d) => (
          <ellipse key={d} cx={d * 40} cy={18} rx={11} ry={7} fill="#ff9db0" opacity={0.6} />
        ))}
      </g>
    </g>
  );
};

/** ハート */
export const Heart: React.FC<{ x: number; y: number; s?: number; color?: string; o?: number }> = ({ x, y, s = 1, color = "#ff8fb1", o = 1 }) =>
  s <= 0 || o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path
        d="M 0 30 C -60 -10 -50 -60 -20 -60 C -6 -60 0 -48 0 -40 C 0 -48 6 -60 20 -60 C 50 -60 60 -10 0 30 Z"
        fill={color}
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <ellipse cx={-22} cy={-38} rx={8} ry={5} fill="#ffffff" opacity={0.7} transform="rotate(-30 -22 -38)" />
    </g>
  );

/** やじるし（ふとい まるい） */
export const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; color?: string; width?: number }> = ({
  x1,
  y1,
  x2,
  y2,
  color = "#ff8fb1",
  width = 14,
}) => {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = width * 2.2;
  const bx = x2 - Math.cos(a) * h;
  const by = y2 - Math.sin(a) * h;
  const px = -Math.sin(a) * h * 0.8;
  const py = Math.cos(a) * h * 0.8;
  return (
    <g>
      <path d={`M ${x1} ${y1} L ${bx} ${by}`} stroke={INK} strokeWidth={width + 8} strokeLinecap="round" />
      <path d={`M ${x2} ${y2} L ${bx + px} ${by + py} L ${bx - px} ${by - py} Z`} fill={INK} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${x1} ${y1} L ${bx} ${by}`} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path d={`M ${x2 - Math.cos(a) * 6} ${y2 - Math.sin(a) * 6} L ${bx + px * 0.75} ${by + py * 0.75} L ${bx - px * 0.75} ${by - py * 0.75} Z`} fill={color} />
    </g>
  );
};

/** ぼんちょうちん（おぼん） */
export const Lantern: React.FC<{ x: number; y: number; s?: number; frame: number }> = ({ x, y, s = 1, frame }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.05) * 4}) scale(${s})`}>
    <path d="M 0 -150 L 0 -110" stroke={INK} strokeWidth={6} />
    <rect x={-40} y={-112} width={80} height={22} rx={6} fill="#3a3a5a" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={78} ry={96} fill="#ffe6a8" stroke={INK} strokeWidth={5} />
    <ellipse cx={0} cy={0} rx={60} ry={70} fill="#fff6c9" opacity={0.6 + Math.sin(frame * 0.12) * 0.15} />
    {[-60, -30, 0, 30, 60].map((ly) => (
      <path key={ly} d={`M ${-Math.sqrt(1 - (ly / 96) ** 2) * 78} ${ly} L ${Math.sqrt(1 - (ly / 96) ** 2) * 78} ${ly}`} stroke="#e3b765" strokeWidth={3} />
    ))}
    <path d="M -24 -10 Q 0 -40 24 -10 Q 0 20 -24 -10 Z" fill="#7fb6e6" opacity={0.8} />
    <rect x={-40} y={90} width={80} height={22} rx={6} fill="#3a3a5a" stroke={INK} strokeWidth={4} />
    {[-24, -8, 8, 24].map((fx) => (
      <path key={fx} d={`M ${fx} 112 L ${fx} 160`} stroke="#ff8fb1" strokeWidth={5} strokeLinecap="round" />
    ))}
  </g>
);

/** さくらの はな（はる） */
export const Sakura: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 72, 144, 216, 288].map((a) => (
      <path key={a} d="M 0 0 Q -22 -30 -10 -50 L 0 -42 L 10 -50 Q 22 -30 0 0 Z" fill="#ffc4d6" stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${a})`} />
    ))}
    <circle r={9} fill="#ff8fb1" />
  </g>
);

/** もみじ（あき） */
export const Momiji: React.FC<{ x: number; y: number; s?: number; rot?: number; color?: string }> = ({ x, y, s = 1, rot = 0, color = "#ff7a3d" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M 0 0 L 0 34" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    <path
      d="M 0 0 L -44 -8 L -26 -20 L -46 -46 L -16 -38 L -12 -66 L 0 -46 L 12 -66 L 16 -38 L 46 -46 L 26 -20 L 44 -8 Z"
      fill={color}
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </g>
);

/** たいよう（なつ） */
export const Sun: React.FC<{ x: number; y: number; s?: number; frame: number }> = ({ x, y, s = 1, frame }) => (
  <g transform={`translate(${x} ${y}) rotate(${frame * 0.5}) scale(${s})`}>
    {new Array(10).fill(0).map((_, i) => (
      <path key={i} d="M 0 -62 L 0 -86" stroke="#ff9e3d" strokeWidth={10} strokeLinecap="round" transform={`rotate(${i * 36})`} />
    ))}
    <circle r={50} fill="#ffd23d" stroke={INK} strokeWidth={5} />
  </g>
);
