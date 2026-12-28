import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { GardenBg, Leaf, Rain, Road, Sun } from "../components/Garden";
import { Girl } from "../components/Girl";
import { Worm } from "../components/Worm";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { crawlStep, skinMoisture } from "../lib/worm";

export const S08_DURATION = DURATIONS[7];

const A = atOf("s08_a"); // つちの なかが おみずで いっぱい
const B = atOf("s08_b"); // おでかけ しやすい
const C = atOf("s08_c"); // かわいた みちは にがて。つちに もどして あげよう
const GROUND = 420;
const ROAD_Y = 650;
const CARRY = C + 110; // そっと はこぶ
const CARRY_END = CARRY + 60;

export const S08Rain: React.FC = () => {
  const f = useCurrentFrame();
  const sunny = ip(f, [C - 12, C + 8], [0, 1]);
  // あめ: つちの なかから じめんへ でて くる
  const rise = ip(f, [A + 40, A + 150], [0, 1]);
  const surface = ip(f, [B - 10, B + 10], [0, 1]);
  const walk = crawlStep(Math.max(0, f - B), 50, 60);
  // はれ: みちの うえ → はっぱに のせて つちへ
  const carry = ip(f, [CARRY, CARRY_END], [0, 1]);
  const cx = 1250 + (430 - 1250) * carry;
  const cy = ROAD_Y - 24 - 260 * Math.sin(Math.PI * carry) + (ROAD_Y - 10 - ROAD_Y) * carry;
  const moist = skinMoisture(f - C, f - CARRY_END);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - sunny}>
          <GardenBg groundY={GROUND} sky="#c9d6e3" wet={ip(f, [A, A + 140], [0, 0.75])} />
          <Rain frame={f} amount={ip(f, [B, B + 30], [1, 0.35])} />
          <g opacity={1 - surface}>
            <Worm x={900} y={900 - (900 - GROUND + 40) * rise} s={1.0} frame={f} rotate={-85} mood={rise > 0.9 ? "happy" : "smile"} wiggle={6} />
          </g>
          <g opacity={surface}>
            <Worm x={760 + walk} y={GROUND - 26} s={1.0} frame={f} phase={((f - B) / 50) * Math.PI * 2} squeeze={0.32} wiggle={3} mood="happy" />
          </g>
          <Sfx text="ざあざあ" x={960} y={180} start={A} end={B - 20} size={96} color="#9fe0ff" />
          <Sfx text="おでかけ〜" x={900} y={250} start={B + 15} end={C - 15} size={90} color="#ff8fb1" />
        </g>
        <g opacity={sunny}>
          <GardenBg groundY={ROAD_Y} sky="#ffe9b8" />
          <Road x={830} y={ROAD_Y - 6} w={1100} h={240} />
          <Sun x={1180} y={170} s={0.85} frame={f} hot />
          <Girl x={1650} y={480} s={0.85} frame={f} mood={f > CARRY_END ? "happy" : "wow"} armUp={f > CARRY - 20 && f < CARRY_END + 10 ? 0.45 : 0.1} />
          {f > CARRY - 15 ? <Leaf x={cx} y={cy + 30} s={0.9 * pop(f, CARRY - 15)} color="#7cc864" /> : null}
          <Worm x={cx + 80} y={cy} s={0.85} frame={f} moist={moist} mood={moist < 0.6 ? "oops" : "happy"} wiggle={6} />
          <Sfx text="あちち…" x={1250} y={470} start={C + 40} end={CARRY - 5} size={84} color="#ffb347" />
          <Sfx text="そーっと" x={850} y={330} start={CARRY} end={CARRY_END + 20} size={90} color="#7cc864" />
          <Sfx text="ほっ" x={520} y={480} start={CARRY_END + 20} end={S08_DURATION} size={96} color="#ff8fb1" />
        </g>
      </svg>
      <Caption text="つちの なかが おみずで いっぱい" start={A + 30} end={B - 10} position="bottom" size={80} />
      <Caption text="しめった じめんが すき" start={B + 15} end={C - 12} position="bottom" size={92} color="#9fe0ff" />
      <Caption text="そっと つちに もどそう" start={CARRY} end={S08_DURATION} position="bottom" size={96} color="#ffe14d" />
    </AbsoluteFill>
  );
};
