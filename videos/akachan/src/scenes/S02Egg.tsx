import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { Bean } from "../components/Baby";
import { Pencil } from "../components/Goods";
import { Sparkle } from "../components/Kid";
import { cellLayout } from "../lib/fetus";

export const S02_DURATION = DURATIONS[1];

const A = atOf("s02_a"); // ちいさな つぶ
const B = atOf("s02_b"); // ふえて いく
const PENCIL = A + 118; // 「えんぴつで」
const SPLITS = [B + 10, B + 46, B + 84, B + 108]; // ふたつ・よっつ・どんどん
const BEAN = B + 150; // 「あかちゃんの かたち」

export const S02Egg: React.FC = () => {
  const f = useCurrentFrame();
  const shrink = ip(f, [PENCIL - 14, PENCIL + 16], [0, 1]);
  const back = ip(f, [B - 16, B + 2], [0, 1]);
  const small = shrink * (1 - back);
  const n = SPLITS.filter((s) => f >= s).length;
  const last = n === 0 ? B : SPLITS[n - 1];
  const spread = n === 0 ? 1 : ip(f, [last, last + 16], [0.45, 1]);
  const morph = ip(f, [BEAN, BEAN + 22], [0, 1]);
  const s = (1 - small) * 1 + small * 0.045;
  const glow = 1 + 0.04 * Math.sin(f * 0.14);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#efe6ff" dot="#e2d4ff" />
        {small > 0 ? (
          <g opacity={small}>
            <rect x={380} y={270} width={1160} height={700} rx={30} fill="#ffffff" stroke="#2b2b4a" strokeWidth={6} />
            {[400, 520, 640, 760, 880].map((ly) => (
              <line key={ly} x1={430} x2={1490} y1={ly} y2={ly} stroke="#dbe8f5" strokeWidth={5} />
            ))}
            {f > PENCIL + 26 ? <circle cx={1160} cy={640} r={20} fill="#2b2b4a" /> : null}
            <Pencil x={1166 + ip(f, [PENCIL + 36, PENCIL + 60], [0, 46])} y={632 + ip(f, [PENCIL, PENCIL + 26], [-90, 0]) - ip(f, [PENCIL + 36, PENCIL + 60], [0, 34])} s={0.76} rotate={32} />
            <path d="M 800 800 L 800 690" stroke="#ff5c8a" strokeWidth={14} strokeLinecap="round" />
            <path d="M 774 716 L 800 684 L 826 716" stroke="#ff5c8a" strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ) : null}
        <g transform={`translate(${960 - small * 160} ${610 + small * 30}) scale(${s * glow * (f < B ? pop(f, A - 12) : 1)})`} opacity={1 - morph}>
          <circle r={270} fill="#fff6c9" opacity={0.75 * (1 - small)} />
          {cellLayout(n, 190).map((c, i) => (
            <g key={i}>
              <circle cx={c.x * spread} cy={c.y * spread} r={c.r} fill="#ffc2cf" stroke="#2b2b4a" strokeWidth={6} />
              <circle cx={c.x * spread} cy={c.y * spread} r={c.r * 0.36} fill="#ff8fa9" />
              <ellipse cx={c.x * spread - c.r * 0.4} cy={c.y * spread - c.r * 0.45} rx={c.r * 0.18} ry={c.r * 0.12} fill="#ffffff" opacity={0.8} />
            </g>
          ))}
        </g>
        {morph > 0 ? (
          <g opacity={morph}>
            <circle cx={960} cy={610} r={300} fill="#fff6c9" opacity={0.75} />
            <Bean x={950} y={620} s={1.4 * ip(f, [BEAN, BEAN + 26], [0.6, 1])} frame={f} />
            <Sparkle x={1330} y={420} s={1.4 * pop(f, BEAN + 20)} />
            <Sparkle x={610} y={790} s={1.1 * pop(f, BEAN + 28)} color="#ffffff" />
          </g>
        ) : null}
        <Sfx text="2" x={1400} y={600} start={SPLITS[0]} end={SPLITS[1] - 2} size={190} color="#ff9ec4" />
        <Sfx text="4" x={1400} y={600} start={SPLITS[1]} end={SPLITS[2] - 2} size={190} color="#ff9ec4" />
        <Sfx text="どんどん！" x={1480} y={600} start={SPLITS[2]} end={BEAN} size={120} color="#ff9ec4" />
      </svg>
      <Caption text="ちいさな つぶ" start={A + 30} end={PENCIL - 12} size={104} />
      <Caption text="てんより ちいさい" start={PENCIL + 30} end={B - 10} size={100} color="#ffe14d" />
      <Caption text="すこしずつ あかちゃんの かたち" start={BEAN + 5} end={S02_DURATION} size={88} />
    </AbsoluteFill>
  );
};
