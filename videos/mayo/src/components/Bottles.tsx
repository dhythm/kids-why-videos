import React from "react";
import { Face } from "./Characters";
import { INK } from "./Things";

export type Kind = "mayo" | "pet" | "glass";
type Mood = "smile" | "wow" | "sleep";

/** いれものの たかさ（s = 1 の とき）。まんなかが (0, 0) */
export const BOTTLE_H = 410;

type Spec = {
  body: string;
  bodyFill: string;
  bodyOpacity: number;
  cap: string;
  capDark: string;
  capW: number;
  capH: number;
  neckY: number; // くちの たかさ
  shine: string;
};

// かたちは ぜんぶ「そこ y = 205、ふたの うえ y = -205」に そろえる
const SPECS: Record<Kind, Spec> = {
  mayo: {
    body: "M -34 -140 C -40 -100 -96 -50 -96 30 C -96 110 -92 160 -72 192 Q -62 205 -40 205 L 40 205 Q 62 205 72 192 C 92 160 96 110 96 30 C 96 -50 40 -100 34 -140 Z",
    bodyFill: "#fff9e2",
    bodyOpacity: 0.9,
    cap: "#ee4540",
    capDark: "#c22f2f",
    capW: 84,
    capH: 66,
    neckY: -140,
    shine: "M -70 -10 C -74 50 -72 110 -60 160",
  },
  pet: {
    body: "M -28 -160 C -30 -128 -76 -112 -76 -70 L -76 180 Q -76 205 -50 205 L 50 205 Q 76 205 76 180 L 76 -70 C 76 -112 30 -128 28 -160 Z",
    bodyFill: "#e2f6ff",
    bodyOpacity: 0.4,
    cap: "#ff9f1c",
    capDark: "#e07f00",
    capW: 70,
    capH: 46,
    neckY: -160,
    shine: "M -56 -60 L -56 150",
  },
  glass: {
    body: "M -32 -150 L -32 -100 C -32 -70 -84 -62 -84 -20 L -84 182 Q -84 205 -62 205 L 62 205 Q 84 205 84 182 L 84 -20 C 84 -62 32 -70 32 -100 L 32 -150 Z",
    bodyFill: "#b5ecd2",
    bodyOpacity: 0.55,
    cap: "#f2c14e",
    capDark: "#c99a2b",
    capW: 84,
    capH: 56,
    neckY: -150,
    shine: "M -62 -10 L -62 150",
  },
};

/** ふた だけ（まんなかが (0, 0)） */
export const Cap: React.FC<{
  kind: Kind;
  x: number;
  y: number;
  s?: number;
  rot?: number;
}> = ({ kind, x, y, s = 1, rot = 0 }) => {
  const sp = SPECS[kind];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect
        x={-sp.capW / 2}
        y={-sp.capH / 2}
        width={sp.capW}
        height={sp.capH}
        rx={12}
        fill={sp.cap}
        stroke={INK}
        strokeWidth={6}
      />
      {[-0.28, 0, 0.28].map((k) => (
        <path
          key={k}
          d={`M ${k * sp.capW} ${-sp.capH / 2 + 12} L ${k * sp.capW} ${sp.capH / 2 - 10}`}
          stroke={sp.capDark}
          strokeWidth={5}
          strokeLinecap="round"
        />
      ))}
      <path
        d={`M ${-sp.capW / 2 + 12} ${-sp.capH / 2 + 10} L ${sp.capW / 2 - 12} ${-sp.capH / 2 + 10}`}
        stroke="#ffffff"
        strokeWidth={5}
        strokeLinecap="round"
        opacity={0.6}
      />
    </g>
  );
};

/**
 * いれもの。water = なかの みずの りょう（0..1）、waterOpacity で なかの みずを けせる。
 * glow = いれもの そのものを ひからせる（0..1）
 */
export const Bottle: React.FC<{
  kind: Kind;
  x: number;
  y: number;
  s?: number;
  rot?: number;
  frame: number;
  water?: number;
  waterOpacity?: number;
  cap?: number; // 0 = ふた なし、1 = ふた あり（とちゅうは うえから おりてくる）
  face?: Mood;
  glow?: number;
  squish?: number; // -1..1 よこに ぷにっと
  ghost?: number; // なかの おみずを「みずの かたまり」として みせる（0..1）
}> = ({
  kind,
  x,
  y,
  s = 1,
  rot = 0,
  frame,
  water = 1,
  waterOpacity = 1,
  cap = 1,
  face,
  glow = 0,
  squish = 0,
  ghost = 0,
}) => {
  if (s <= 0) {
    return null;
  }
  const sp = SPECS[kind];
  const clip = `bottle-${kind}`;
  const level = 205 - Math.min(1, Math.max(0, water)) * (205 - sp.neckY + 6);
  const wave = water >= 1 ? 0 : 5;
  const waterPath = `M -120 ${level} Q -60 ${level - wave * Math.sin(frame * 0.2)} 0 ${level} T 120 ${level} L 120 215 L -120 215 Z`;
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * (1 + squish * 0.1)} ${s * (1 - squish * 0.06)})`}
    >
      <defs>
        <clipPath id={clip}>
          <path d={sp.body} />
        </clipPath>
      </defs>
      {glow > 0 ? (
        <path
          d={sp.body}
          fill="none"
          stroke="#fff27a"
          strokeWidth={34}
          strokeLinejoin="round"
          opacity={glow * 0.85}
        />
      ) : null}
      {/* いれもの（マヨネーズは ミルクいろなので、みずの うえから ぬる） */}
      {kind === "mayo" ? null : (
        <path d={sp.body} fill={sp.bodyFill} opacity={sp.bodyOpacity} />
      )}
      {/* なかの みず */}
      {water > 0 && waterOpacity > 0 ? (
        <g clipPath={`url(#${clip})`} opacity={waterOpacity}>
          <path d={waterPath} fill="#3f9fee" opacity={0.8} />
          {water < 1 ? (
            <path
              d={`M -120 ${level} Q -60 ${level - wave * Math.sin(frame * 0.2)} 0 ${level} T 120 ${level}`}
              stroke="#ffffff"
              strokeWidth={5}
              fill="none"
              opacity={0.8}
            />
          ) : null}
        </g>
      ) : null}
      {kind === "mayo" ? (
        <path d={sp.body} fill={sp.bodyFill} opacity={sp.bodyOpacity} />
      ) : null}
      {ghost > 0 ? (
        <g opacity={ghost}>
          <path
            d={sp.body}
            transform="translate(0 14) scale(0.8 0.86)"
            fill="#bdeaff"
            fillOpacity={0.35}
            stroke="#ffffff"
            strokeWidth={9}
            strokeDasharray="24 18"
            strokeDashoffset={frame * 0.8}
            strokeLinecap="round"
          />
          <g transform={`translate(0 80) rotate(${-rot})`}>
            <Face r={62} frame={frame} mood="smile" />
          </g>
        </g>
      ) : null}
      {kind === "pet" ? (
        <g clipPath={`url(#${clip})`}>
          <rect
            x={-90}
            y={-50}
            width={180}
            height={96}
            fill="#39c07f"
            opacity={0.85}
          />
          <rect
            x={-90}
            y={-50}
            width={180}
            height={14}
            fill="#2aa368"
            opacity={0.85}
          />
          <circle cx={0} cy={4} r={22} fill="#ffffff" opacity={0.9} />
          {[96, 136, 170].map((yy) => (
            <path
              key={yy}
              d={`M -76 ${yy} L 76 ${yy}`}
              stroke={INK}
              strokeWidth={3}
              opacity={0.25}
            />
          ))}
        </g>
      ) : null}
      {kind === "glass" ? (
        <path
          d={sp.body}
          fill="none"
          stroke="#7fcfaa"
          strokeWidth={22}
          strokeLinejoin="round"
          clipPath={`url(#${clip})`}
          opacity={0.8}
        />
      ) : null}
      <path
        d={sp.body}
        fill="none"
        stroke={INK}
        strokeWidth={kind === "glass" ? 9 : 6}
        strokeLinejoin="round"
      />
      <path
        d={sp.shine}
        stroke="#ffffff"
        strokeWidth={12}
        strokeLinecap="round"
        fill="none"
        opacity={0.75}
      />
      {face ? (
        <g transform={`translate(0 70) rotate(${-rot})`}>
          <Face r={70} frame={frame} mood={face} />
        </g>
      ) : null}
      {/* くち と ふた */}
      {cap < 1 ? (
        <rect
          x={-24}
          y={sp.neckY - 22}
          width={48}
          height={26}
          rx={6}
          fill={sp.bodyFill}
          stroke={INK}
          strokeWidth={5}
        />
      ) : null}
      {cap > 0 ? (
        <g opacity={Math.min(1, cap * 3)}>
          <Cap kind={kind} x={0} y={-205 + sp.capH / 2 - (1 - cap) * 150} />
        </g>
      ) : null}
    </g>
  );
};

const BLOCK: Record<
  Kind | "water",
  { fill: string; opacity: number; edge: string }
> = {
  water: { fill: "#58bdf5", opacity: 0.85, edge: "#bfeaff" },
  glass: { fill: "#a9e6c9", opacity: 0.9, edge: "#e2fff1" },
  pet: { fill: "#d5f1ff", opacity: 0.85, edge: "#ffffff" },
  mayo: { fill: "#fff0c2", opacity: 0.95, edge: "#ffffff" },
};

/** おなじ おおきさの かたまり（そこの まんなかが (0, 0)） */
export const Block: React.FC<{
  kind: Kind | "water";
  x?: number;
  y?: number;
  s?: number;
  size?: number;
  frame: number;
  face?: Mood;
}> = ({ kind, x = 0, y = 0, s = 1, size = 170, frame, face }) => {
  if (s <= 0) {
    return null;
  }
  const b = BLOCK[kind];
  const wob = kind === "water" ? Math.sin(frame * 0.18) * 5 : 0;
  const d = `M ${-size / 2} ${-size + 22} Q ${-size / 2} ${-size} ${-size / 2 + 22} ${-size} Q 0 ${-size - wob} ${size / 2 - 22} ${-size} Q ${size / 2} ${-size} ${size / 2} ${-size + 22} L ${size / 2} -22 Q ${size / 2} 0 ${size / 2 - 22} 0 L ${-size / 2 + 22} 0 Q ${-size / 2} 0 ${-size / 2} -22 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} fill="#ffffff" />
      <path
        d={d}
        fill={b.fill}
        opacity={b.opacity}
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      <path
        d={`M ${-size / 2 + 26} ${-size + 40} L ${-size / 2 + 26} ${-size * 0.45}`}
        stroke={b.edge}
        strokeWidth={12}
        strokeLinecap="round"
        opacity={0.9}
      />
      {face ? (
        <g transform={`translate(0 ${-size / 2 + 4})`}>
          <Face r={size * 0.5} frame={frame} mood={face} />
        </g>
      ) : null}
    </g>
  );
};

/** くだいた かけら */
export const Flake: React.FC<{
  x: number;
  y: number;
  rot: number;
  kind: "pet" | "cap";
  s?: number;
}> = ({ x, y, rot, kind, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path
      d="M -22 -12 L 4 -20 L 24 -4 L 14 18 L -16 16 Z"
      fill={kind === "pet" ? "#dff4ff" : "#ff9f1c"}
      fillOpacity={kind === "pet" ? 0.8 : 1}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path
      d="M -10 -6 L 4 -10"
      stroke="#ffffff"
      strokeWidth={4}
      strokeLinecap="round"
      opacity={0.9}
    />
  </g>
);

/** シーソー（angle が プラスだと みぎが さがる） */
export const Seesaw: React.FC<{
  cx: number;
  cy: number;
  angle: number;
  left?: React.ReactNode;
  right?: React.ReactNode;
}> = ({ cx, cy, angle, left, right }) => (
  <g>
    <ellipse cx={cx} cy={cy + 176} rx={520} ry={22} fill="#000" opacity={0.1} />
    <path
      d={`M ${cx - 110} ${cy + 170} L ${cx} ${cy + 14} L ${cx + 110} ${cy + 170} Z`}
      fill="#ff8a5c"
      stroke={INK}
      strokeWidth={8}
      strokeLinejoin="round"
    />
    <g transform={`translate(${cx} ${cy}) rotate(${angle})`}>
      <g transform="translate(-400 -16)">{left}</g>
      <g transform="translate(400 -16)">{right}</g>
      <rect
        x={-540}
        y={-16}
        width={1080}
        height={32}
        rx={16}
        fill="#f0b877"
        stroke={INK}
        strokeWidth={8}
      />
      <path
        d="M -500 -4 L 500 -4"
        stroke="#ffd9a6"
        strokeWidth={6}
        strokeLinecap="round"
      />
    </g>
    <circle
      cx={cx}
      cy={cy}
      r={20}
      fill="#ffffff"
      stroke={INK}
      strokeWidth={8}
    />
  </g>
);
