import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { Baby, Bean, Hand } from "../components/Baby";
import { Pea, Strawberry } from "../components/Goods";
import { Sparkle } from "../components/Kid";
import { fingerGrow } from "../lib/fetus";

export const S05_DURATION = DURATIONS[4];

const A = atOf("s05_a"); // とくん とくん
const B = atOf("s05_b"); // ゆび
const C = atOf("s05_c"); // いちごくらい
const COUNT = [3.9, 4.35, 4.85, 5.4, 6.0].map((t) => B + Math.round(t * 30)); // いち、に、さん、し、ご（音声の 実測）
const GROW = [46, 54, 62, 70, 78].map((t) => B + t); // にょきにょき

/** どきどき（2かい つづけて うつ） */
function beat(f: number): number {
  const p = f % 30;
  return Math.max(0, 1 - Math.abs(p - 4) / 5) + 0.6 * Math.max(0, 1 - Math.abs(p - 13) / 5);
}

export const S05Body: React.FC = () => {
  const f = useCurrentFrame();
  const sA = ip(f, [B - 14, B - 2], [1, 0]);
  const sB = ip(f, [B - 12, B], [0, 1]) * ip(f, [C - 14, C - 2], [1, 0]);
  const sC = ip(f, [C - 12, C], [0, 1]);
  const h = beat(f - A);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#e6f7f1" dot="#d2efe4" />
        {sA > 0 ? (
          <g opacity={sA}>
            <circle cx={820} cy={620} r={300 + h * 26} fill="#ffd6df" opacity={0.8} />
            <Bean x={810} y={630} s={1.55} frame={f} heart={0.35 + h * 0.65} />
            <Pea x={1440} y={720} s={1.5 * pop(f, A + 52)} />
            <Sfx text="とくん" x={1230} y={380} start={A} end={A + 32} size={120} color="#ff7a94" />
            <Sfx text="とくん" x={420} y={420} start={A + 14} end={A + 44} size={120} color="#ff7a94" rotate={8} />
            <Sfx text="まめつぶ" x={1440} y={960} start={A + 56} end={B - 4} size={84} color="#b6f08a" rotate={0} />
          </g>
        ) : null}
        {sB > 0 ? (
          <g opacity={sB}>
            <circle cx={960} cy={640} r={350} fill="#fff6c9" opacity={0.9} />
            <Hand x={960} y={700} s={1.45} grow={fingerGrow(f, GROW, 22)} frame={f} />
            <Sfx text="にょきにょき" x={420} y={520} start={GROW[0]} end={COUNT[0] - 6} size={96} color="#ff9ec4" />
            {COUNT.map((c, i) => {
              const a = ([-62, -26, -4, 17, 40][i] * Math.PI) / 180;
              const d = [366, 436, 456, 436, 378][i];
              return <Sfx key={c} text={String(i + 1)} x={960 + Math.sin(a) * d} y={700 - Math.cos(a) * d} start={c} end={C - 8} size={88} rotate={0} />;
            })}
          </g>
        ) : null}
        {sC > 0 ? (
          <g opacity={sC}>
            <Strawberry x={560} y={640} line={1.8} s={4.4 * pop(f, C - 14)} />
            <Baby x={1280} y={610} s={1.5 * pop(f, C - 2)} week={11} frame={f} mood="happy" rotate={Math.sin(f * 0.06) * 5} />
            <Sparkle x={1620} y={400} s={1.5 * pop(f, C + 70)} />
            <Sparkle x={960} y={820} s={1.1 * pop(f, C + 78)} color="#ffffff" />
          </g>
        ) : null}
      </svg>
      <Caption text="しんぞうが うごいてる" start={A + 108} end={B - 8} size={96} color="#ffc2cf" />
      <Caption text="いちごくらい" start={C + 8} end={S05_DURATION} size={110} color="#ffe14d" />
    </AbsoluteFill>
  );
};
