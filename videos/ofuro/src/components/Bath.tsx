import React from "react";
import { Face, INK } from "./Characters";
import { FONT } from "./Caption";
import { CUP_WATER, HOME_TUB, levelY } from "../lib/bath";

export const WATER = "#6cc6ff";
export const WATER_TOP = "#d8f2ff";
const TUB_COLOR = "#ffffff";
const TUB_IN = "#dff3ff";

/** おふろの おおきさ（えの なかの いち）。かさは lib/bath.ts の「こども ひとりぶん = 1」 */
export const TUB = { cx: 960, rimY: 560, bottomY: 930, w: 1000, wall: 42 };

/** おふろの おゆの かさ → えの たかさ（y） */
export const tubY = (volume: number): number => levelY(volume, HOME_TUB.capacity, TUB.bottomY, TUB.rimY);

const wavy = (x0: number, x1: number, y: number, frame: number, amp: number): string => {
  const n = 12;
  let d = `M ${x0} ${y}`;
  for (let i = 1; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const yy = y + Math.sin(frame * 0.12 + i * 1.3) * amp;
    d += ` L ${x} ${yy}`;
  }
  return d;
};

/** ながれおちる みず（ふちから ゆかへ）。d = -1 ひだり、1 みぎ */
const Cascade: React.FC<{ x: number; top: number; floor: number; d: 1 | -1; flow: number; frame: number }> = ({ x, top, floor, d, flow, frame }) => {
  if (flow <= 0.01) {
    return null;
  }
  const w = 14 + 34 * flow;
  const out = 40 + 50 * flow;
  return (
    <g opacity={Math.min(1, flow * 1.6)}>
      <path
        d={`M ${x - d * 10} ${top + 4} Q ${x + d * out} ${top - 18 * flow} ${x + d * (out + 10)} ${top + 60} L ${x + d * (out + 14)} ${floor} L ${x + d * (out + 14 - w)} ${floor} L ${x + d * (out + 8 - w)} ${top + 70} Q ${x + d * (out - w)} ${top + 24} ${x - d * 10} ${top + 22} Z`}
        fill={WATER}
        stroke="#3a9fe0"
        strokeWidth={4}
        strokeLinejoin="round"
        opacity={0.9}
      />
      {[0, 1, 2, 3].map((i) => {
        const t = ((frame * 0.05 + i * 0.25) % 1 + 1) % 1;
        return (
          <circle
            key={i}
            cx={x + d * (out + 30 + t * 70 + i * 6)}
            cy={top + 10 + t * (floor - top - 20) - Math.sin(t * Math.PI) * 50}
            r={(7 + (i % 2) * 4) * flow}
            fill={WATER}
            stroke="#3a9fe0"
            strokeWidth={3}
          />
        );
      })}
    </g>
  );
};

/** ゆかの みずたまり */
export const FloorPuddle: React.FC<{ x: number; y: number; w: number; frame: number }> = ({ x, y, w, frame }) =>
  w <= 2 ? null : (
    <g>
      <ellipse cx={x} cy={y} rx={w} ry={w * 0.12 + 6} fill={WATER} stroke="#3a9fe0" strokeWidth={4} opacity={0.85} />
      <ellipse cx={x - w * 0.2} cy={y - 3} rx={w * 0.35} ry={4} fill="#ffffff" opacity={0.5 + Math.sin(frame * 0.1) * 0.1} />
    </g>
  );

/**
 * おふろ（よこから みた だんめん）。level は おゆの たかさ（y）。
 * children は おゆに はいる ひと（おゆの したに えがき、うえから すきとおった おゆを かさねる）
 */
export const Tub: React.FC<{
  id: string;
  level: number;
  frame: number;
  flow?: number; // 0..1 ふちから あふれて いる いきおい
  puddle?: number; // 0..1 ゆかに たまった みず
  children?: React.ReactNode;
  band?: { from: number; to: number; color: string; opacity: number };
}> = ({ id, level, frame, flow = 0, puddle = 0, children, band }) => {
  const { cx, rimY, bottomY, w, wall } = TUB;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const r = 70;
  const inner = `M ${x0} ${rimY} L ${x0} ${bottomY - r} Q ${x0} ${bottomY} ${x0 + r} ${bottomY} L ${x1 - r} ${bottomY} Q ${x1} ${bottomY} ${x1} ${bottomY - r} L ${x1} ${rimY} Z`;
  const ox0 = x0 - wall;
  const ox1 = x1 + wall;
  const ob = bottomY + wall;
  const outer = `M ${ox0} ${rimY - 6} L ${ox0} ${ob - r - 20} Q ${ox0} ${ob} ${ox0 + r + 20} ${ob} L ${ox1 - r - 20} ${ob} Q ${ox1} ${ob} ${ox1} ${ob - r - 20} L ${ox1} ${rimY - 6} Z`;
  const surf = Math.max(level, rimY - 14 * flow);
  const amp = 5 + 8 * flow;
  const floor = ob + 30;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-in`}>
          <path d={inner} />
          {/* ふちより うえに もりあがる おゆ */}
          <rect x={x0} y={rimY - 40} width={w} height={40} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={floor} rx={w * 0.62} ry={22} fill="#000" opacity={0.08} />
      <path d={outer} fill={TUB_COLOR} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={inner} fill={TUB_IN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {children}
      <g clipPath={`url(#${id}-in)`}>
        <path d={`${wavy(x0 - 10, x1 + 10, surf, frame, amp)} L ${x1 + 10} ${bottomY + 10} L ${x0 - 10} ${bottomY + 10} Z`} fill={WATER} opacity={0.55} />
        {band ? (
          <rect x={x0} y={band.to} width={w} height={Math.max(0, band.from - band.to)} fill={band.color} opacity={band.opacity} />
        ) : null}
        <path d={wavy(x0 - 10, x1 + 10, surf, frame, amp)} stroke={WATER_TOP} strokeWidth={8} fill="none" strokeLinecap="round" />
        {/* あわ */}
        {[0, 1, 2, 3, 4].map((i) => {
          const t = ((frame * 0.012 + i * 0.2) % 1 + 1) % 1;
          return (
            <circle
              key={i}
              cx={x0 + 80 + ((i * 197) % (w - 160))}
              cy={bottomY - 30 - t * (bottomY - surf - 40)}
              r={7 + (i % 3) * 3}
              fill="none"
              stroke="#ffffff"
              strokeWidth={3}
              opacity={0.7 * (1 - t)}
            />
          );
        })}
      </g>
      {/* ふちの かど */}
      {[ox0 - 6, x1 - 6].map((rx) => (
        <rect key={rx} x={rx} y={rimY - 18} width={wall + 12} height={26} rx={13} fill={TUB_COLOR} stroke={INK} strokeWidth={5} />
      ))}
      <Cascade x={ox0} top={rimY - 10} floor={floor} d={-1} flow={flow} frame={frame} />
      <Cascade x={ox1} top={rimY - 10} floor={floor} d={1} flow={flow} frame={frame + 13} />
      <FloorPuddle x={ox0 - 70} y={floor} w={150 * puddle} frame={frame} />
      <FloorPuddle x={ox1 + 70} y={floor} w={150 * puddle} frame={frame + 20} />
    </g>
  );
};

/** おゆの たかさの しるし（てんせん + なふだ） */
export const LevelMark: React.FC<{ y: number; label?: string; color?: string; opacity?: number; x0?: number; x1?: number }> = ({
  y,
  label,
  color = "#ff5d8f",
  opacity = 1,
  x0 = TUB.cx - TUB.w / 2,
  x1 = TUB.cx + TUB.w / 2,
}) =>
  opacity <= 0 ? null : (
    <g opacity={opacity}>
      <path d={`M ${x0} ${y} L ${x1} ${y}`} stroke={color} strokeWidth={7} strokeDasharray="22 16" strokeLinecap="round" />
      {label ? (
        <g transform={`translate(${x1 + 34} ${y})`}>
          <rect x={0} y={-34} width={label.length * 52 + 40} height={68} rx={34} fill={color} stroke={INK} strokeWidth={5} />
          <text x={20} y={2} dominantBaseline="middle" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 48 }} fill="#ffffff">
            {label}
          </text>
        </g>
      ) : null}
    </g>
  );

/* ---------- コップ（よこから みた。すきとおって いる） ---------- */
export const CUP = { cx: 960, rimY: 330, bottomY: 900, w: 520 };

/** コップの みずの かさ → えの たかさ（y） */
export const cupY = (volume: number): number => levelY(volume, CUP_WATER.capacity, CUP.bottomY, CUP.rimY);

export const Cup: React.FC<{
  id: string;
  level: number;
  frame: number;
  flow?: number;
  puddle?: number;
  children?: React.ReactNode;
}> = ({ id, level, frame, flow = 0, puddle = 0, children }) => {
  const { cx, rimY, bottomY, w } = CUP;
  const tw = w / 2;
  const bw = tw - 36;
  const shape = `M ${cx - tw} ${rimY} L ${cx - bw} ${bottomY - 30} Q ${cx - bw} ${bottomY} ${cx - bw + 30} ${bottomY} L ${cx + bw - 30} ${bottomY} Q ${cx + bw} ${bottomY} ${cx + bw} ${bottomY - 30} L ${cx + tw} ${rimY} Z`;
  const surf = Math.max(level, rimY - 12 * flow);
  const amp = 3 + 5 * flow;
  const floor = bottomY + 26;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-in`}>
          <path d={shape} />
          <rect x={cx - tw} y={rimY - 30} width={w} height={30} />
        </clipPath>
      </defs>
      <ellipse cx={cx} cy={floor} rx={tw + 40} ry={18} fill="#000" opacity={0.08} />
      <path d={shape} fill="#f4fbff" opacity={0.7} />
      {children}
      <g clipPath={`url(#${id}-in)`}>
        <path d={`${wavy(cx - tw - 10, cx + tw + 10, surf, frame, amp)} L ${cx + tw + 10} ${bottomY + 10} L ${cx - tw - 10} ${bottomY + 10} Z`} fill={WATER} opacity={0.5} />
        <path d={wavy(cx - tw - 10, cx + tw + 10, surf, frame, amp)} stroke={WATER_TOP} strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
      <path d={shape.replace(" Z", "")} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
      <path d={`M ${cx - tw + 40} ${rimY + 40} L ${cx - bw + 34} ${bottomY - 80}`} stroke="#ffffff" strokeWidth={14} strokeLinecap="round" opacity={0.8} />
      <Cascade x={cx - tw} top={rimY - 8} floor={floor} d={-1} flow={flow} frame={frame} />
      <Cascade x={cx + tw} top={rimY - 8} floor={floor} d={1} flow={flow} frame={frame + 13} />
      <FloorPuddle x={cx - tw - 80} y={floor} w={130 * puddle} frame={frame} />
      <FloorPuddle x={cx + tw + 80} y={floor} w={130 * puddle} frame={frame + 20} />
    </g>
  );
};

/** いし（かおつき）。まんなか = いしの まんなか、size = はんけい くらい */
export const Stone: React.FC<{ x: number; y: number; size: number; frame: number; mood?: "smile" | "wow" | "happy"; rot?: number }> = ({
  x,
  y,
  size,
  frame,
  mood = "smile",
  rot = 0,
}) =>
  size <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${size / 100})`}>
      <path
        d="M -96 20 Q -104 -60 -30 -86 Q 40 -104 86 -56 Q 112 -18 98 34 Q 84 92 4 94 Q -88 96 -96 20 Z"
        fill="#b9b3c9"
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <path d="M -60 -50 Q -30 -70 0 -66" stroke="#dcd7e8" strokeWidth={12} fill="none" strokeLinecap="round" />
      <circle cx={56} cy={50} r={8} fill="#9b94b0" />
      <circle cx={-56} cy={60} r={6} fill="#9b94b0" />
      <g transform="translate(0 10)">
        <Face r={62} frame={frame} mood={mood} blinkOffset={x} />
      </g>
    </g>
  );

/** ゆげ */
export const Steam: React.FC<{ x: number; y: number; frame: number; s?: number }> = ({ x, y, frame, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 1, 2].map((i) => {
      const t = ((frame * 0.01 + i / 3) % 1 + 1) % 1;
      return (
        <path
          key={i}
          d={`M ${(i - 1) * 120} 0 q 30 -40 0 -80 q -30 -40 0 -80`}
          transform={`translate(0 ${-t * 120})`}
          stroke="#ffffff"
          strokeWidth={16}
          fill="none"
          strokeLinecap="round"
          opacity={0.7 * Math.sin(t * Math.PI)}
        />
      );
    })}
  </g>
);
