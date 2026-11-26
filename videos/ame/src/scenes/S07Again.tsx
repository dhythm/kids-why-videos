import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { Cloud, RainFall, Tsubu, Vapor } from "../components/Ame";
import { at } from "../cue";
import { ip } from "../lib/anim";
import { mix } from "../lib/color";
import { DURATIONS } from "../lib/durations";
import { CLOUD, RAIN_CLOUD } from "../lib/rain";

export const S07_DURATION = DURATIONS[6];

const COLD = at("s07_a"); // そらの たかい ところは さむい
const GATHER = at("s07_b"); // ひやされた つぶは あつまって また くもに
const RAIN = at("s07_c"); // また あめに なって ふって くる

const C = { x: 960, y: 610 };
const N = 26;

const Snow: React.FC<{ x: number; y: number; s: number; rot: number; opacity: number }> = ({ x, y, s, rot, opacity }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity} stroke="#ffffff" strokeWidth={7} strokeLinecap="round">
    {[0, 60, 120].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <line x1={-30} y1={0} x2={30} y2={0} />
        <path d="M 18 -9 L 26 0 L 18 9 M -18 -9 L -26 0 L -18 9" fill="none" />
      </g>
    ))}
  </g>
);

export const S07Again: React.FC = () => {
  const f = useCurrentFrame();
  const cloud = ip(f, [GATHER + 55, GATHER + 105], [0, 1]);
  const gray = ip(f, [RAIN - 5, RAIN + 45], [0, 1]);
  const cold = ip(f, [COLD + 10, COLD + 40], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id="s07sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#6c9fe6" />
            <stop offset="0.55" stopColor="#a9d2f8" />
            <stop offset="1" stopColor="#d9f0ff" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#s07sky)" />
        {/* さむい そら */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Snow
            key={i}
            x={160 + i * 270 + Math.sin(f * 0.04 + i) * 20}
            y={330 + (i % 3) * 60 + Math.cos(f * 0.05 + i * 2) * 14}
            s={0.8 + (i % 2) * 0.3}
            rot={f * 0.6 + i * 20}
            opacity={cold * 0.85 * (1 - gray * 0.6)}
          />
        ))}
        <RainFall frame={f} t0={RAIN + 30} x0={620} x1={1300} top={730} ground={1070} n={14} amount={ip(f, [RAIN + 30, RAIN + 70], [0.2, 1])} />
        <Cloud
          x={C.x}
          y={C.y + Math.sin(f * 0.06) * 6}
          s={2.1}
          color={mix(CLOUD, RAIN_CLOUD, gray)}
          opacity={cloud}
          face={cloud > 0.6}
          frame={f}
        />
        {/* のぼって きた つぶ → ひえて みずの つぶ → あつまる */}
        {new Array(N).fill(0).map((_, i) => {
          const rise = ip(f, [COLD - 20 + i * 3, COLD + 75 + i * 3], [0, 1], (t) => 1 - (1 - t) * (1 - t));
          const hoverX = 220 + ((i * 331) % 1480);
          const hoverY = 620 + ((i * 197) % 300);
          const tx = C.x + (((i * 97) % 520) - 260);
          const ty = C.y + (((i * 61) % 160) - 60);
          const cool = ip(f, [GATHER - 8 + i * 2, GATHER + 8 + i * 2], [0, 1]);
          const g = ip(f, [GATHER + 20 + i * 2, GATHER + 75 + i * 2], [0, 1]);
          const x = hoverX + (tx - hoverX) * g + Math.sin(f * 0.05 + i) * 16 * (1 - g);
          const y = 1130 + (hoverY - 1130) * rise + (ty - hoverY) * g + Math.cos(f * 0.045 + i * 2) * 12 * (1 - g);
          const o = 1 - cloud;
          return cool < 0.5 ? (
            <Vapor key={i} x={x} y={y} r={15} opacity={o} />
          ) : (
            <Tsubu key={i} x={x} y={y} r={15 + 4 * ip(f, [GATHER + i * 2, GATHER + 6 + i * 2, GATHER + 14 + i * 2], [0, 1, 0])} opacity={o * (1 - gray)} />
          );
        })}
        <Sfx text="ぶるぶる" x={420} y={520} start={COLD + 40} end={GATHER - 12} size={120} color="#eaf6ff" />
        <Sfx text="ひえひえ" x={1500} y={480} start={COLD + 55} end={GATHER - 12} size={100} color="#ffffff" rotate={8} />
        <Sfx text="もくもく" x={1570} y={900} start={GATHER + 70} end={RAIN - 10} size={120} color="#ffffff" rotate={6} />
        <Sfx text="ザーッ" x={380} y={900} start={RAIN + 55} end={S07_DURATION} size={130} color="#eaf6ff" />
      </svg>
      <Caption text="たかい そらは さむい" start={COLD + 12} end={GATHER - 12} position="top" size={100} />
      <Caption text="また くもに なる" start={GATHER + 40} end={RAIN - 12} position="top" size={104} color="#ffe14d" />
      <Caption text="また あめに！" start={RAIN + 20} end={S07_DURATION} position="top" size={110} color="#bfe6ff" />
    </AbsoluteFill>
  );
};
