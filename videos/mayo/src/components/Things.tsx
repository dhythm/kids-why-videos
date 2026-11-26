import React from "react";
import { Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { FONT } from "./Caption";

export const INK = "#2b2b4a";

/* ---------- ラベル・やじるし ---------- */

export const Pill: React.FC<{
  text: string;
  x: number;
  y: number;
  s: number;
  size?: number;
  color?: string;
  frame: number;
}> = ({ text, x, y, s, size = 60, color = "#ffffff", frame }) => {
  if (s <= 0) {
    return null;
  }
  const w = Array.from(text).length * size * 1.02 + size * 0.9;
  const h = size * 1.5;
  return (
    <g
      transform={`translate(${x} ${y + Math.sin(frame * 0.1 + x) * 5}) scale(${s})`}
    >
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={h / 2}
        fill={color}
        stroke={INK}
        strokeWidth={7}
      />
      <text
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontFamily: FONT, fontWeight: 800, fontSize: size }}
        fill={INK}
      >
        {text}
      </text>
    </g>
  );
};

/** ふとい やじるし（しろい ふちどり つき） */
export const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color?: string;
  width?: number;
  opacity?: number;
}> = ({ x1, y1, x2, y2, color = "#ff7b54", width = 22, opacity = 1 }) => {
  const len = Math.hypot(x2 - x1, y2 - y1);
  if (len < 6 || opacity <= 0) {
    return null;
  }
  const a = Math.atan2(y2 - y1, x2 - x1);
  const head = Math.min(width * 2.2, len * 0.6);
  const hx = (da: number) => x2 - Math.cos(a + da) * head;
  const hy = (da: number) => y2 - Math.sin(a + da) * head;
  const d = `M ${x1} ${y1} L ${x2} ${y2} M ${hx(0.6)} ${hy(0.6)} L ${x2} ${y2} L ${hx(-0.6)} ${hy(-0.6)}`;
  return (
    <g opacity={opacity}>
      <path
        d={d}
        stroke="#ffffff"
        strokeWidth={width + 14}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d={d}
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
};

/** カメラ（(cx, cy) を まんなかに して zoom ばい） */
export function cam(zoom: number, cx: number, cy: number): string {
  const z = Math.max(1, zoom);
  const clamp = (v: number, half: number, size: number) =>
    Math.min(size - half / z, Math.max(half / z, v));
  return camAt(z, clamp(cx, 960, 1920), clamp(cy, 540, 1080));
}

function camAt(zoom: number, cx: number, cy: number): string {
  return `translate(${960 - cx * zoom} ${540 - cy * zoom}) scale(${zoom})`;
}

/** こうかおん（public/sfx/<name>.mp3 を at フレームから ならす） */
export const Sound: React.FC<{ name: string; at: number; volume?: number }> = ({
  name,
  at,
  volume = 0.55,
}) =>
  at < 0 ? null : (
    <Sequence from={Math.round(at)} layout="none">
      <Audio src={staticFile(`sfx/${name}.mp3`)} volume={volume} />
    </Sequence>
  );
