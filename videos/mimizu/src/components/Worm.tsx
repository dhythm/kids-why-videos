import React from "react";
import { mix } from "../lib/color";
import { BodyParams, rings, wormBody } from "../lib/worm";

const INK = "#2b2b4a";

export type WormMood = "happy" | "smile" | "oops" | "munch" | "sleepy";

/* ---------- ミミズの かお（め は「にっこり とじた め」に して、リアルに しない） ---------- */
const WormFace: React.FC<{ r: number; frame: number; mood: WormMood }> = ({ r, frame, mood }) => {
  const sw = Math.max(3, r * 0.1);
  const ex = r * 0.38;
  const ey = -r * 0.1;
  const er = r * 0.21;
  const munch = mood === "munch" ? (Math.sin(frame * 0.5) + 1) / 2 : 0;
  return (
    <g>
      {[-1, 1].map((d) => (
        <ellipse key={d} cx={d * r * 0.55} cy={r * 0.2} rx={r * 0.2} ry={r * 0.13} fill="#ff7f9f" opacity={0.7} />
      ))}
      {mood === "oops"
        ? [-1, 1].map((d) => (
            <path
              key={d}
              d={`M ${d * (ex + er)} ${ey - er} L ${d * (ex - er)} ${ey} L ${d * (ex + er)} ${ey + er}`}
              stroke={INK}
              strokeWidth={sw}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))
        : mood === "sleepy"
          ? [-1, 1].map((d) => (
              <path key={d} d={`M ${d * ex - er} ${ey} L ${d * ex + er} ${ey}`} stroke={INK} strokeWidth={sw} strokeLinecap="round" />
            ))
          : [-1, 1].map((d) => (
              <path
                key={d}
                d={`M ${d * ex - er} ${ey + er * 0.4} Q ${d * ex} ${ey - er * 1.3} ${d * ex + er} ${ey + er * 0.4}`}
                stroke={INK}
                strokeWidth={sw}
                fill="none"
                strokeLinecap="round"
              />
            ))}
      {mood === "oops" ? (
        <path
          d={`M ${-r * 0.22} ${r * 0.34} q ${r * 0.11} ${-r * 0.1} ${r * 0.22} 0 q ${r * 0.11} ${r * 0.1} ${r * 0.22} 0`}
          transform={`translate(${-r * 0.11} 0)`}
          stroke={INK}
          strokeWidth={sw * 0.9}
          fill="none"
          strokeLinecap="round"
        />
      ) : mood === "munch" ? (
        <ellipse cx={0} cy={r * 0.3} rx={r * 0.13} ry={r * (0.04 + 0.12 * munch)} fill="#c2445f" stroke={INK} strokeWidth={sw * 0.8} />
      ) : mood === "happy" ? (
        <path
          d={`M ${-r * 0.18} ${r * 0.2} Q 0 ${r * 0.55} ${r * 0.18} ${r * 0.2} Z`}
          fill="#c2445f"
          stroke={INK}
          strokeWidth={sw * 0.8}
          strokeLinejoin="round"
        />
      ) : (
        <path
          d={`M ${-r * 0.15} ${r * 0.22} Q 0 ${r * 0.42} ${r * 0.15} ${r * 0.22}`}
          stroke={INK}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

/**
 * かわいい ミミズ。(x, y) が あたまの いち。あたまは みぎむき（flip で ひだりむき）。
 * からだの かたちは lib/worm.ts の wormBody で きまる。
 */
export const Worm: React.FC<
  Partial<BodyParams> & {
    x: number;
    y: number;
    s?: number;
    frame: number;
    mood?: WormMood;
    rotate?: number;
    flip?: boolean;
    color?: string;
    band?: number; // おび（0..1 で ひかる つよさ。-1 で えがかない）
    moist?: number; // しっとり（1）〜 かわいた（0）
    hairs?: number; // ちいさな け の みえかた（0..1）
    ringGlow?: number; // わっかが じゅんに ひかる なみ（-1 で なし、0.. で いち）
    face?: boolean;
  }
> = ({
  x,
  y,
  s = 1,
  frame,
  mood = "happy",
  rotate = 0,
  flip = false,
  color = "#ff9bb3",
  band = 0,
  moist = 1,
  hairs = 0,
  ringGlow = -1,
  face = true,
  segments = 12,
  gap = 20,
  radius = 34,
  squeeze = 0.12,
  phase,
  wiggle = 14,
  wave = 0.45,
}) => {
  const ph = phase ?? frame * 0.12;
  const pts = wormBody({ segments, gap, radius, squeeze, phase: ph, wiggle, wave });
  const rs = rings(pts);
  const skin = mix("#d8b4a0", color, moist);
  const dark = mix(skin, "#c2445f", 0.35);
  const head = pts[pts.length - 1];
  const headR = head.r * 1.5;
  const bandIdx = [pts.length - 4, pts.length - 5, pts.length - 6];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${flip ? -s : s} ${s})`}>
      {/* ちいさな け（からだの した） */}
      {hairs > 0
        ? rs.map((q, i) => (
            <g key={`h${i}`} opacity={hairs}>
              {[-1, 1].map((d) => (
                <path
                  key={d}
                  d={`M ${q.x - Math.sin(q.angle) * q.r * 0.9 * d} ${q.y + Math.cos(q.angle) * q.r * 0.9 * d} l ${-Math.sin(q.angle) * q.r * 0.45 * d - 6} ${Math.cos(q.angle) * q.r * 0.45 * d}`}
                  stroke={INK}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
              ))}
            </g>
          ))
        : null}
      {/* ふちどり */}
      {pts.map((p, i) => (
        <circle key={`o${i}`} cx={p.x} cy={p.y} r={p.r + 5} fill={INK} />
      ))}
      <circle cx={head.x} cy={head.y} r={headR + 5} fill={INK} />
      {/* からだ */}
      {pts.map((p, i) => (
        <circle key={`b${i}`} cx={p.x} cy={p.y} r={p.r} fill={skin} />
      ))}
      <circle cx={head.x} cy={head.y} r={headR} fill={skin} />
      {/* おび */}
      {band >= 0
        ? bandIdx.map((i) => (
            <circle key={`band${i}`} cx={pts[i].x} cy={pts[i].y} r={pts[i].r * 1.12} fill={mix(dark, "#ff5c8a", band)} />
          ))
        : null}
      {band > 0 ? (
        <circle
          cx={pts[bandIdx[1]].x}
          cy={pts[bandIdx[1]].y}
          r={pts[bandIdx[1]].r * 1.9}
          fill="none"
          stroke="#ffe14d"
          strokeWidth={8}
          opacity={band * (0.6 + 0.4 * Math.sin(frame * 0.3))}
        />
      ) : null}
      {/* わっかの すじ */}
      {rs.map((q, i) => {
        const nx = -Math.sin(q.angle);
        const ny = Math.cos(q.angle);
        const glow = ringGlow >= 0 ? Math.max(0, 1 - Math.abs(i - ringGlow) / 1.5) : 0;
        return (
          <path
            key={`r${i}`}
            d={`M ${q.x + nx * q.r * 0.85} ${q.y + ny * q.r * 0.85} Q ${q.x + Math.cos(q.angle) * q.r * 0.25} ${q.y + Math.sin(q.angle) * q.r * 0.25} ${q.x - nx * q.r * 0.85} ${q.y - ny * q.r * 0.85}`}
            stroke={glow > 0 ? "#ffe14d" : dark}
            strokeWidth={glow > 0 ? 6 + glow * 6 : 3.5}
            fill="none"
            strokeLinecap="round"
            opacity={glow > 0 ? 1 : 0.55}
          />
        );
      })}
      {/* つやつや */}
      {pts.slice(1).map((p, i) => (
        <ellipse
          key={`g${i}`}
          cx={p.x + Math.sin(p.angle) * p.r * 0.45}
          cy={p.y - Math.cos(p.angle) * p.r * 0.45}
          rx={p.gap * 0.32}
          ry={p.r * 0.14}
          transform={`rotate(${(p.angle * 180) / Math.PI} ${p.x} ${p.y})`}
          fill="#ffffff"
          opacity={0.25 + 0.4 * moist}
        />
      ))}
      {/* しっとりの つぶ */}
      {moist > 0.6
        ? [3, 8, 12].map((i) =>
            pts[i] ? (
              <circle
                key={`m${i}`}
                cx={pts[i].x + 4}
                cy={pts[i].y - pts[i].r * 0.6}
                r={4 + 2 * Math.sin(frame * 0.2 + i)}
                fill="#ffffff"
                opacity={(moist - 0.6) * 2}
              />
            ) : null,
          )
        : null}
      {face ? (
        <g transform={`translate(${head.x + headR * 0.1} ${head.y}) scale(${flip ? -1 : 1} 1)`}>
          <WormFace r={headR} frame={frame} mood={mood} />
        </g>
      ) : null}
    </g>
  );
};
