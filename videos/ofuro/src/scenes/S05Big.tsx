import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Sumo } from "../components/Characters";
import { Kid } from "../components/Kid";
import { Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { SUMO } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S05_DURATION = DURATIONS[4];

const BIG = at("s05_a"); // とっても おおきい
const NINE = at("s05_b"); // こどもが 9にん あつまった くらい

const COUNT0 = NINE + 40;
const STEP = 9;

export const S05Big: React.FC = () => {
  const f = useCurrentFrame();
  const toGroup = ip(f, [NINE, NINE + 20], [0, 1]);
  const shown = Math.max(0, Math.min(SUMO, Math.floor((f - COUNT0) / STEP) + 1));
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff4e0" dot="#ffe8c2" />
        <ellipse cx={960} cy={1100} rx={1300} ry={200} fill="#f6d9a8" />
        <Sumo x={1340} y={700} s={0.92 * pop(f, BIG, 22)} frame={f} mood="happy" wave={ip(f, [BIG + 30, BIG + 45], [0, 1]) * ip(f, [NINE - 10, NINE], [1, 0])} />
        {/* さいしょは ひとり */}
        <g opacity={1 - toGroup}>
          <Kid x={480} y={790} s={0.95} frame={f} mood={f > BIG + 20 ? "wow" : "smile"} />
        </g>
        {/* こども 9にん（3×3） */}
        {new Array(SUMO).fill(0).map((_, i) => {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const s = pop(f, COUNT0 + i * STEP, 14);
          return (
            <g key={i}>
              <Kid x={250 + col * 220} y={420 + row * 230} s={0.42 * s} frame={f + i * 11} mood={i % 2 ? "happy" : "smile"} shirt={["#7cc8ff", "#ff9fc0", "#9be37a"][(i + row) % 3]} />
              {s > 0 ? <Pill text={String(i + 1)} x={250 + col * 220 + 70} y={420 + row * 230 - 90} s={s * 0.8} size={46} color="#ffe36b" frame={f} /> : null}
            </g>
          );
        })}
        <Sfx text="どーん" x={1720} y={300} start={BIG + 8} end={NINE - 10} size={130} color="#ffb14d" />
      </svg>
      <Caption text="とっても おおきい" start={BIG + 20} end={NINE - 6} position="top" size={110} />
      <Caption text={`こども ${shown}にんぶん${shown === SUMO ? " くらい" : ""}`} start={COUNT0} end={S05_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
