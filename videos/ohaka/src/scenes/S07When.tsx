import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, FONT } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Girl } from "../components/Cast";
import { INK } from "../components/Characters";
import { Heart, Lantern, Momiji, Sakura, Sun } from "../components/Life";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S07_DURATION = DURATIONS[6];

const DAYS = at("s07_a"); // おぼんや、おひがんには かぞくで おまいり
const ANYTIME = at("s07_b"); // あいたいなって おもった ときも いい

const OBON = DAYS + 10;
const HIGAN = DAYS + 44;

const Card: React.FC<{ x: number; y: number; s: number; title: string; color: string; children: React.ReactNode }> = ({
  x,
  y,
  s,
  title,
  color,
  children,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-330} y={-300} width={660} height={600} rx={48} fill="#000" opacity={0.08} transform="translate(10 14)" />
      <rect x={-330} y={-300} width={660} height={600} rx={48} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <rect x={-330} y={170} width={660} height={130} rx={48} fill={color} stroke={INK} strokeWidth={6} />
      <text
        x={0}
        y={238}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontFamily: FONT, fontWeight: 800, fontSize: 84 }}
        fill="#ffffff"
        stroke={INK}
        strokeWidth={10}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        {title}
      </text>
      {children}
    </g>
  );

export const S07When: React.FC = () => {
  const f = useCurrentFrame();
  const cards = ip(f, [ANYTIME - 10, ANYTIME + 6], [1, 0]);
  const kid = ip(f, [ANYTIME, ANYTIME + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#eef7ff" dot="#dceeff" />
        <g opacity={cards}>
          <Card x={560} y={600} s={pop(f, OBON)} title="おぼん" color="#7fb6e6">
            <Sun x={160} y={-170} s={0.9} frame={f} />
            <Lantern x={-60} y={-20} s={1.1} frame={f} />
          </Card>
          <Card x={1360} y={600} s={pop(f, HIGAN)} title="おひがん" color="#ff9e7a">
            <Sakura x={-150} y={-160} s={1.4} rot={f * 0.6} />
            <Sakura x={-40} y={0} s={1} rot={-f * 0.5} />
            <Momiji x={140} y={-140} s={1.6} rot={Math.sin(f * 0.05) * 10} />
            <Momiji x={60} y={20} s={1.1} rot={20 + Math.sin(f * 0.06) * 10} color="#ffb347" />
          </Card>
        </g>
        {kid > 0 ? (
          <g opacity={kid}>
            <Girl x={760} y={640} s={1.25} frame={f} mood="smile" />
            <Heart x={1240} y={480} s={pop(f, ANYTIME + 20) * 2.4 * (1 + Math.sin(f * 0.15) * 0.06)} />
          </g>
        ) : null}
      </svg>
      <Caption text="かぞくで おまいり" start={HIGAN + 40} end={ANYTIME - 8} position="top" size={100} />
      <Caption text="あいたい ときも いいよ" start={ANYTIME + 20} end={S07_DURATION} position="top" size={100} />
    </AbsoluteFill>
  );
};
