import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, FONT, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Drop, GardenBg, Poop, Sprout } from "../components/Garden";
import { Girl } from "../components/Girl";
import { Sparkle } from "../components/Kid";
import { Worm } from "../components/Worm";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";

export const S09_DURATION = DURATIONS[8];

const A = atOf("s09_a"); // ふりかえり
const B = atOf("s09_b"); // てを あらおう
const C = atOf("s09_c"); // さがして みてね。またね！
const BYE = C + 95;

const Card: React.FC<{ x: number; s: number; label: string; color: string; children: React.ReactNode }> = ({ x, s, label, color, children }) => (
  <g transform={`translate(${x} 580) scale(${s})`}>
    <rect x={-260} y={-280} width={520} height={560} rx={48} fill="#ffffff" stroke="#2b2b4a" strokeWidth={8} />
    {children}
    <text
      y={210}
      textAnchor="middle"
      dominantBaseline="middle"
      style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64 }}
      fill={color}
      stroke="#2b2b4a"
      strokeWidth={10}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {label}
    </text>
  </g>
);

export const S09Recap: React.FC = () => {
  const f = useCurrentFrame();
  const cards = ip(f, [B - 15, B], [1, 0]);
  const wash = ip(f, [B - 10, B + 5], [0, 1]) * ip(f, [C - 12, C + 5], [1, 0]);
  const bye = ip(f, [C - 10, C + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff6e0" dot="#ffe8bd" />
        {cards > 0 ? (
          <g opacity={cards}>
            <Card x={380} s={pop(f, A)} label="のびちぢみ" color="#ff9bb3">
              <Worm x={160} y={-20} s={0.9} frame={f} squeeze={0.35} phase={f * 0.13} wiggle={3} segments={11} />
            </Card>
            <Card x={960} s={pop(f, A + 70)} label="ひふで いき" color="#7fc8ff">
              <Worm x={150} y={-20} s={0.9} frame={f} segments={11} />
              <Drop x={-150} y={-160} s={0.9} />
              <Drop x={130} y={-170} s={0.7} />
            </Card>
            <Card x={1540} s={pop(f, A + 140)} label="ふかふか" color="#e0a060">
              <rect x={-220} y={-60} width={440} height={180} rx={24} fill="#a8744f" />
              <Poop x={-80} y={60} s={0.6} frame={f} sparkle={1} />
              <Sprout x={60} y={-60} s={1.2} grow={1} />
              <Worm x={180} y={50} s={0.55} frame={f} segments={10} />
            </Card>
          </g>
        ) : null}
        {wash > 0 ? (
          <g opacity={wash}>
            <Girl x={960} y={640} s={1.1} frame={f} mood="happy" armUp={0.15 + 0.08 * Math.sin(f * 0.6)} />
            {new Array(10).fill(0).map((_, i) => {
              const k = ((f + i * 9) % 60) / 60;
              const side = i % 2 === 0 ? -1 : 1;
              return (
                <circle
                  key={i}
                  cx={960 + side * (70 + (i % 3) * 30) + Math.sin(f * 0.1 + i) * 10}
                  cy={720 - k * 220}
                  r={14 + (i % 4) * 6}
                  fill="#e9f7ff"
                  stroke="#7fc8ff"
                  strokeWidth={4}
                  opacity={1 - k}
                />
              );
            })}
            <Sfx text="あわあわ" x={1350} y={420} start={B + 10} end={C - 10} size={96} color="#9fe0ff" />
          </g>
        ) : null}
        {bye > 0 ? (
          <g opacity={bye}>
            <GardenBg groundY={820} rainbow={1} />
            <Girl x={620} y={660} s={1.0} frame={f} mood="happy" armUp={0.7 + 0.25 * Math.sin(f * 0.25)} />
            <Worm x={1420} y={790} s={1.2} frame={f} mood="happy" rotate={Math.sin(f * 0.2) * 4} />
            {f > BYE ? <Sparkle x={1000} y={560} s={pop(f, BYE) * 1.2} /> : null}
            {f > BYE + 8 ? <Sparkle x={1640} y={520} s={pop(f, BYE + 8)} color="#ffffff" /> : null}
          </g>
        ) : null}
      </svg>
      <Caption text="てを あらおうね" start={B + 10} end={C - 12} position="top" size={100} />
      <Caption text="ミミズさんを さがしてね" start={C + 10} end={BYE - 5} position="top" size={92} color="#ffe0ea" />
      <Caption text="またね！" start={BYE} end={S09_DURATION} position="top" size={150} color="#ffe14d" />
    </AbsoluteFill>
  );
};
