import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Air, Rain, Sun } from "../components/Garden";
import { Worm } from "../components/Worm";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { skinMoisture } from "../lib/worm";

export const S05_DURATION = DURATIONS[4];

const A = atOf("s05_a"); // ひふで いき
const B = atOf("s05_b"); // いつも しっとり。かわくと たいへん
const DRY = B + 105;
const REWET = B + 215;

export const S05Breath: React.FC = () => {
  const f = useCurrentFrame();
  const moist = skinMoisture(f - DRY, f - REWET);
  const breathe = 1 + 0.03 * Math.sin(f * 0.1);
  const sun = f > DRY - 10 ? pop(f, DRY - 10) * ip(f, [REWET - 10, REWET + 5], [1, 0]) : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#eaf6ff" dot="#d6eeff" />
        {sun > 0 ? <Sun x={1620} y={200} s={0.9 * sun} frame={f} hot /> : null}
        <Rain frame={f} amount={ip(f, [REWET - 10, REWET + 10, S05_DURATION - 20, S05_DURATION], [0, 0.7, 0.7, 0])} />
        {/* くうきの あわが ひふから はいる */}
        {f > A && f < B + 20
          ? new Array(12).fill(0).map((_, i) => {
              const k = ((f - A + i * 13) % 50) / 50;
              const bx = 560 + i * 70;
              const side = i % 2 === 0 ? -1 : 1;
              const by = 640 + side * (260 - 190 * k);
              return (
                <g key={i} opacity={Math.sin(k * Math.PI) * ip(f, [B, B + 20], [1, 0])}>
                  <Air x={bx} y={by} s={0.9 - k * 0.4} />
                </g>
              );
            })
          : null}
        <Worm x={1340} y={640} s={1.4 * breathe} frame={f} segments={14} moist={moist} mood={moist < 0.55 ? "oops" : "happy"} wiggle={8} />
        <Sfx text="すー はー" x={960} y={330} start={A + 20} end={B} size={96} color="#9fe0ff" />
        <Sfx text="からから…" x={900} y={330} start={DRY + 40} end={REWET} size={90} color="#ffb347" />
        <Sfx text="ふう〜" x={900} y={330} start={REWET + 25} end={S05_DURATION} size={100} color="#9fe0ff" />
      </svg>
      <Caption text="ひふで いきを する" start={A + 15} end={B - 8} position="top" size={100} />
      <Caption text="いつも しっとり" start={B + 10} end={DRY - 5} position="top" size={100} color="#9fe0ff" />
      <Caption text="かわくと たいへん" start={DRY + 5} end={REWET} position="top" size={100} color="#ffb347" />
    </AbsoluteFill>
  );
};
