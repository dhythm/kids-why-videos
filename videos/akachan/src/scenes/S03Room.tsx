import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { Baby } from "../components/Baby";
import { Onigiri, Stomach } from "../components/Goods";
import { Mom } from "../components/Mom";
import { Womb, WombBaby } from "../components/Womb";

export const S03_DURATION = DURATIONS[2];

const A = atOf("s03_a"); // しきゅう
const B = atOf("s03_b"); // いぶくろとは べつ
const C = atOf("s03_c"); // あたたかい おみず

export const S03Room: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = ip(f, [C - 24, C + 2], [0, 1]);
  const eat = ((f - B) % 64) / 64;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff0f4" dot="#ffe0e8" />
        {zoom < 1 ? (
          <g opacity={1 - zoom} transform={`translate(960 690) scale(${1 + zoom * 1.6}) translate(-960 -690)`}>
            <Mom
              x={960}
              y={790}
              s={1.35}
              frame={f}
              mood="smile"
              inside={
                <g transform="translate(0 10)">
                  <g transform={`scale(${pop(f, A + 10) * (1 + 0.03 * Math.sin(f * 0.15) * ip(f, [B - 10, B], [1, 0]))})`}>
                    <circle r={118} fill="#f78fa7" stroke="#2b2b4a" strokeWidth={5} />
                    <circle r={102} fill="#c9ecff" stroke="#e7748f" strokeWidth={4} />
                    <Baby x={0} y={-6} s={0.5} week={28} frame={f} mood="happy" rotate={Math.sin(f * 0.05) * 8} />
                  </g>
                </g>
              }
            >
              {f > B - 5 ? (
                <g opacity={ip(f, [B - 5, B + 10], [0, 1])}>
                  <Stomach x={6} y={-176} s={0.42} />
                  {f > B ? <Onigiri x={2} y={-246 + eat * 70} s={0.28 * (1 - eat * 0.4)} /> : null}
                </g>
              ) : null}
            </Mom>
            {/* ことばと せん */}
            <g opacity={ip(f, [A + 35, A + 48], [0, 1])}>
              <path d="M 1120 800 L 1330 800" stroke="#2b2b4a" strokeWidth={8} strokeLinecap="round" strokeDasharray="2 20" />
            </g>
            <Sfx text="しきゅう" x={1550} y={800} start={A + 38} end={C} size={110} color="#ff9ec4" rotate={0} />
            <Sfx text="あかちゃんの おへや" x={1550} y={930} start={A + 70} end={C} size={62} color="#ffffff" rotate={0} />
            <g opacity={ip(f, [B + 34, B + 46], [0, 1])}>
              <path d="M 900 546 L 660 546" stroke="#2b2b4a" strokeWidth={8} strokeLinecap="round" strokeDasharray="2 20" />
            </g>
            <Sfx text="いぶくろ" x={430} y={546} start={B + 36} end={C} size={110} color="#ffb066" rotate={0} />
          </g>
        ) : null}
        {zoom > 0 ? (
          <g opacity={zoom}>
            <rect width={1920} height={1080} fill="#ffdbe4" />
            <Womb y={610} s={0.94 * ip(f, [C - 24, C + 10], [0.6, 1])} frame={f}>
              <WombBaby x={90} y={10 + Math.sin(f * 0.06) * 30} s={1.35} week={28} frame={f} rotate={Math.sin(f * 0.04) * 10} />
            </Womb>
            <Sfx text="ぷかぷか" x={1640} y={360} start={C + 80} end={S03_DURATION} size={110} color="#9fe0ff" />
          </g>
        ) : null}
      </svg>
      <Caption text="あたたかい おみず" start={C + 10} end={S03_DURATION} size={96} color="#9fe0ff" />
    </AbsoluteFill>
  );
};
