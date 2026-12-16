import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { RoomBg } from "../components/Backgrounds";
import { Baby, Heart, Swaddle } from "../components/Baby";
import { FONT } from "../components/Caption";
import { Girl } from "../components/Girl";
import { Sparkle } from "../components/Kid";
import { Mom } from "../components/Mom";

export const S09_DURATION = DURATIONS[8];

const A = atOf("s09_a"); // ふりかえり
const B = atOf("s09_b"); // じぶんの おへそ
const C = atOf("s09_c"); // うまれて きて くれて ありがとう
const THANKS = C + 76;
const BYE = C + 154;

const Card: React.FC<{ x: number; s: number; label: string; color: string; children: React.ReactNode }> = ({ x, s, label, color, children }) => (
  <g transform={`translate(${x} 560) scale(${s})`}>
    <rect x={-270} y={-310} width={540} height={620} rx={48} fill="#ffffff" stroke="#2b2b4a" strokeWidth={8} />
    {children}
    <text
      y={245}
      textAnchor="middle"
      dominantBaseline="middle"
      style={{ fontFamily: FONT, fontWeight: 800, fontSize: 68 }}
      fill={color}
      stroke="#2b2b4a"
      strokeWidth={11}
      paintOrder="stroke"
      strokeLinejoin="round"
    >
      {label}
    </text>
  </g>
);

export const S09Recap: React.FC = () => {
  const f = useCurrentFrame();
  const cards = ip(f, [B - 14, B - 2], [1, 0]);
  const belly = ip(f, [B - 12, B], [0, 1]) * ip(f, [C - 14, C - 2], [1, 0]);
  const bye = ip(f, [C - 12, C], [0, 1]);
  const look = pop(f, B + 22);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff0f4" dot="#ffe0e8" />
        {cards > 0 ? (
          <g opacity={cards}>
            <Card x={350} s={pop(f, A)} label="ちいさな つぶ" color="#ff9ec4">
              <circle cy={-50} r={130} fill="#fff6c9" />
              <circle cy={-50} r={34 + Math.sin(f * 0.15) * 3} fill="#ffc2cf" stroke="#2b2b4a" strokeWidth={6} />
              <circle cy={-50} r={12} fill="#ff8fa9" />
            </Card>
            <Card x={960} s={pop(f, A + 48)} label="へその お" color="#ffe14d">
              <Baby x={50} y={-60} s={0.95} frame={f} week={20} cord={{ x: -270, y: -60 }} cordFlow={f / 90} />
            </Card>
            <Card x={1570} s={pop(f, A + 112)} label="おおきく！" color="#9be28a">
              <Baby x={0} y={-70} s={1.08} frame={f} week={40} diaper navel />
            </Card>
          </g>
        ) : null}
        {belly > 0 ? (
          <g opacity={belly}>
            <Girl x={700} y={720} s={1.55} frame={f} mood={f > B + 50 ? "happy" : "smile"} armUp={0.05} />
            <circle cx={700} cy={760} r={26 + Math.sin(f * 0.2) * 4} fill="none" stroke="#ff5c8a" strokeWidth={9} />
            <g opacity={Math.min(1, look)}>
              <path d="M 740 750 L 1110 600" stroke="#ff5c8a" strokeWidth={9} strokeDasharray="4 22" strokeLinecap="round" />
            </g>
            <g transform={`translate(1350 600) scale(${look})`}>
              <circle r={240} fill="#ffdcc0" stroke="#2b2b4a" strokeWidth={10} />
              <path d="M -66 -8 Q 0 78 66 -8" stroke="#2b2b4a" strokeWidth={18} fill="none" strokeLinecap="round" />
              <path d="M -24 8 Q 0 32 24 8" stroke="#e09a86" strokeWidth={13} fill="none" strokeLinecap="round" />
            </g>
          </g>
        ) : null}
        {bye > 0 ? (
          <g opacity={bye}>
            <RoomBg />
            <Mom x={1460} y={660} s={0.95} frame={f} belly={0.2} hold mood="happy">
              <Swaddle x={0} y={-116} s={0.72} frame={f} mood="happy" rotate={Math.sin(f * 0.1) * 4} />
            </Mom>
            <Girl x={960} y={780} s={1.05} frame={f} mood="happy" armUp={f > BYE ? 0.75 + 0.2 * Math.sin(f * 0.3) : 0.2} />
            {f > THANKS
              ? new Array(9).fill(0).map((_, i) => {
                  const k = ((f - THANKS + i * 17) % 110) / 110;
                  return (
                    <g key={i} transform={`translate(${240 + i * 190 + Math.sin(k * 6 + i) * 24} ${1000 - k * 760}) scale(${0.5 + (i % 3) * 0.16})`} opacity={Math.sin(k * Math.PI) * ip(f, [THANKS, THANKS + 20], [0, 1])}>
                      <Heart color={["#ff7a94", "#ffb347", "#ff9ec4"][i % 3]} />
                    </g>
                  );
                })
              : null}
            {f > BYE ? <Sparkle x={1760} y={420} s={1.6 * pop(f, BYE)} /> : null}
          </g>
        ) : null}
      </svg>
      <Caption text="じぶんの おへそ" start={B + 8} end={C - 10} size={104} color="#ffe14d" />
      <Caption text="うまれて きて くれて ありがとう" start={THANKS} end={BYE - 4} position="bottom" size={84} color="#ffe0ea" />
      <Caption text="またね！" start={BYE} end={S09_DURATION} size={150} color="#ffe14d" />
    </AbsoluteFill>
  );
};
