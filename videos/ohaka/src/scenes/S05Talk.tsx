import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, FONT } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Girl } from "../components/Cast";
import { INK } from "../components/Characters";
import { Heart } from "../components/Life";
import { at } from "../cue";
import { pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S05_DURATION = DURATIONS[4];

const HEART = at("s05_a"); // こころの なかで おはなし
const SAY = at("s05_b"); // 「げんきだよ」「いつも ありがとう」
const SAY2 = SAY + 40;

/** ふきだし（こころの なかの ことば） */
const Bubble: React.FC<{ x: number; y: number; s: number; text: string; color: string }> = ({ x, y, s, text, color }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={0} rx={330} ry={120} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <text
        x={0}
        y={6}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontFamily: FONT, fontWeight: 800, fontSize: 92 }}
        fill={color}
        stroke={INK}
        strokeWidth={10}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        {text}
      </text>
    </g>
  );

export const S05Talk: React.FC = () => {
  const f = useCurrentFrame();
  const dots = [0, 1, 2].map((i) => pop(f, HEART + 30 + i * 10));
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#ffe9f1" dot="#ffd9e6" />
        <Girl x={520} y={600} s={1.4} frame={f} pray mood="happy" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={760 + i * 70} cy={330 - i * 50} r={(14 + i * 8) * dots[i]} fill="#ffffff" stroke={INK} strokeWidth={5} />
        ))}
        <Bubble x={1300} y={300} s={pop(f, SAY)} text="げんきだよ" color="#ffb347" />
        <Bubble x={1300} y={620} s={pop(f, SAY2)} text="ありがとう" color="#ff8fb1" />
        {[0, 1, 2, 3].map((i) => {
          const t = ((f - SAY2 - 10 + i * 25) % 100) / 100;
          return f > SAY2 + 10 ? <Heart key={i} x={1000 + i * 260} y={980 - t * 300} s={0.7} o={1 - t} /> : null;
        })}
      </svg>
      <Caption text="こころの なかで おはなし" start={HEART + 20} end={SAY - 6} position="top" size={96} />
    </AbsoluteFill>
  );
};
