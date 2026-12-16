import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, FONT, Sfx } from "../components/Caption";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { Onigiri } from "../components/Goods";
import { Sparkle } from "../components/Kid";
import { Womb, WombBaby } from "../components/Womb";

export const S04_DURATION = DURATIONS[3];

const A = atOf("s04_a"); // ごはんは どうするの？
const B = atOf("s04_b"); // へその お
const C = atOf("s04_c"); // えいようと さんそ
const OK = C + 172; // 「だいじょうぶ」

const Legend: React.FC<{ x: number; y: number; s: number; color: string }> = ({ x, y, s, color }) => (
  <circle cx={x} cy={y} r={38 * s} fill={color} stroke="#2b2b4a" strokeWidth={6} />
);

export const S04Cord: React.FC = () => {
  const f = useCurrentFrame();
  const glow = ip(f, [B + 10, B + 26, C - 10, C], [0, 1, 1, 0]) * (0.7 + 0.3 * Math.sin(f * 0.25));
  const think = pop(f, A + 12) * ip(f, [B - 12, B], [1, 0]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <rect width={1920} height={1080} fill="#ffdbe4" />
        <Womb x={900} y={610} s={0.94} frame={f}>
          <WombBaby
            x={130}
            y={10 + Math.sin(f * 0.06) * 18}
            s={1.4}
            week={28}
            frame={f}
            mood={f < B ? "wow" : f > C ? "happy" : "smile"}
            rotate={Math.sin(f * 0.04) * 6}
            cordGlow={glow}
            cordFlow={f > C + 10 ? (f - C) / 110 : undefined}
          />
        </Womb>
        {think > 0 ? (
          <g transform={`translate(1600 330) scale(${think})`}>
            <circle cx={-250} cy={140} r={16} fill="#ffffff" stroke="#2b2b4a" strokeWidth={6} />
            <circle cx={-196} cy={104} r={26} fill="#ffffff" stroke="#2b2b4a" strokeWidth={6} />
            <ellipse rx={190} ry={130} fill="#ffffff" stroke="#2b2b4a" strokeWidth={7} />
            <Onigiri x={-46} y={0} s={1.25} />
            <text x={96} y={8} textAnchor="middle" dominantBaseline="middle" fontSize={130} fontWeight={800} fill="#ff5c8a" style={{ fontFamily: FONT }}>
              ?
            </text>
          </g>
        ) : null}
        {f > C ? (
          <g>
            <Legend x={1512} y={470} s={pop(f, C + 20)} color="#ffd23f" />
            <Legend x={1512} y={640} s={pop(f, C + 45)} color="#63c7ff" />
          </g>
        ) : null}
        <Sfx text="えいよう" x={1715} y={470} start={C + 22} end={S04_DURATION} size={72} color="#ffd23f" rotate={0} />
        <Sfx text="さんそ" x={1685} y={640} start={C + 47} end={S04_DURATION} size={72} color="#9fe0ff" rotate={0} />
        {f > OK ? (
          <>
            <Sparkle x={1360} y={330} s={1.6 * pop(f, OK)} />
            <Sparkle x={1330} y={880} s={1.2 * pop(f, OK + 8)} color="#ffffff" />
          </>
        ) : null}
      </svg>
      <Caption text="ごはんは どうするの？" start={A + 8} end={B - 8} size={92} />
      <Caption text="へその お" start={B + 100} end={C - 6} size={120} color="#ffe14d" />
      <Caption text="おかあさんから とどくよ" start={C + 70} end={S04_DURATION} size={92} />
    </AbsoluteFill>
  );
};
