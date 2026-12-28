import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { GardenBg, Lens } from "../components/Garden";
import { Girl } from "../components/Girl";
import { Worm } from "../components/Worm";
import { pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { crawlStep } from "../lib/worm";

export const S03_DURATION = DURATIONS[2];

const A = atOf("s03_a"); // どうやって すすむの？
const B = atOf("s03_b"); // ちぢめて のばす
const C = atOf("s03_c"); // ちいさな け
const GROUND = 760;
const PERIOD = 50;

export const S03Move: React.FC = () => {
  const f = useCurrentFrame();
  const t = Math.min(Math.max(0, f - B), C - B);
  const crawling = f > B && f < C;
  const x = 820 + crawlStep(t, PERIOD, 70);
  const phase = crawling ? (t / PERIOD) * Math.PI * 2 : f * 0.1;
  const lens = f > C ? pop(f, C + 5, 22) : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <GardenBg groundY={GROUND} />
        <Girl x={260} y={600} s={0.9} frame={f} mood={f < B ? "wow" : "happy"} armUp={f > B ? 0.25 : 0} />
        <Worm x={x} y={GROUND - 26} s={1.15} frame={f} phase={phase} squeeze={crawling ? 0.38 : 0.1} wiggle={crawling ? 3 : 10} mood="happy" />
        <Sfx text="？" x={430} y={300} start={A} end={B} size={170} color="#7fc8ff" />
        {[0, 1, 2].map((k) => (
          <React.Fragment key={k}>
            <Sfx text="ぎゅっ" x={x - 40} y={560} start={B + 8 + k * 2 * PERIOD} end={B + 8 + k * 2 * PERIOD + 40} size={88} color="#ff8fb1" />
            <Sfx text="ぐーん" x={x + 60} y={560} start={B + 8 + PERIOD + k * 2 * PERIOD} end={B + 8 + PERIOD + k * 2 * PERIOD + 40} size={88} color="#7fc8ff" rotate={6} />
          </React.Fragment>
        ))}
        {lens > 0 ? (
          <Lens x={1420} y={470} r={260} s={lens} id="s03-lens">
            <rect x={-300} y={120} width={600} height={200} fill="#a8744f" />
            <rect x={-300} y={110} width={600} height={20} fill="#7cc864" />
            <Worm x={420} y={40} s={3.2} frame={f} face={false} hairs={1} squeeze={0.05} wiggle={0} segments={12} />
          </Lens>
        ) : null}
        <Sfx text="ふんばり！" x={1000} y={420} start={C + 50} end={S03_DURATION} size={90} color="#ffe14d" />
      </svg>
      <Caption text="ちぢめて、のばす" start={B + 25} end={C - 10} position="top" size={104} />
      <Caption text="ちいさな け で すべらない" start={C + 20} end={S03_DURATION} position="bottom" size={88} color="#ffe14d" />
    </AbsoluteFill>
  );
};
