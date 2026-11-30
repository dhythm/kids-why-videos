import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Faucet, Hand, RoomBg, Towel } from "../components/Dry";
import { Kid } from "../components/Kid";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S01_DURATION = DURATIONS[0];

const WASH = 30; // てを あらって ふいたのに
const OUCH = 223; // カサカサ・ぴりぴり
const ASK = 397; // どうして？

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const toAsk = ip(f, [ASK - 10, ASK + 10], [0, 1]);
  const flow = ip(f, [WASH, WASH + 10], [0, 1]) * ip(f, [WASH + 80, WASH + 90], [1, 0]);
  // タオルが きて ごしごし → かえる
  const towelIn = ip(f, [WASH + 90, WASH + 115], [0, 1]) * ip(f, [OUCH - 30, OUCH - 8], [1, 0]);
  const rub = Math.sin(f * 0.5) * 40 * ip(f, [WASH + 110, WASH + 120], [0, 1]);
  const wet = ip(f, [WASH + 15, WASH + 50], [0, 1]) * ip(f, [WASH + 115, WASH + 165], [1, 0]);
  const dry = ip(f, [OUCH, OUCH + 40], [0, 1]);
  const crack = ip(f, [OUCH + 50, OUCH + 80], [0, 1]);
  const shake = f > OUCH + 80 && f < OUCH + 110 ? Math.sin(f * 2.1) * 8 : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toAsk}>
          <RoomBg frame={f} />
          <Faucet x={820} y={170} s={0.9} frame={f} flow={flow} warm={0.3} />
          <Hand x={820 + shake} y={680} s={1.15} frame={f} wet={wet} dry={dry} crack={crack} />
          {towelIn > 0 ? <Towel x={1700 - towelIn * 880 + rub} y={560} s={0.8} rot={-12} /> : null}
          <Kid
            x={1450}
            y={640}
            s={0.95 * pop(f, OUCH + 10)}
            frame={f}
            mood={f > OUCH + 75 ? "ouch" : "wow"}
            shirt="#8ecae6"
          />
          <Sfx text="ジャー" x={420} y={500} start={WASH + 5} end={WASH + 90} size={100} color="#7fc8ff" />
          <Sfx text="ふきふき" x={420} y={500} start={WASH + 110} end={OUCH - 10} size={100} color="#ffb3c7" />
          <Sfx text="ぴりぴり" x={420} y={520} start={OUCH + 80} end={ASK - 10} size={120} color="#ff8f8f" />
          <Sfx text="カサカサ" x={400} y={300} start={OUCH + 30} end={ASK - 10} size={90} color="#ffffff" rotate={6} />
        </g>
        <g opacity={toAsk}>
          <DotsBg color="#e3f4ff" dot="#cfe9fa" />
          <Hand x={960} y={650} s={1.35 * pop(f, ASK)} rot={Math.sin(f * 0.08) * 4} frame={f} dry={1} crack={1} />
          <Sfx text="？" x={1500} y={480} start={ASK + 25} end={S01_DURATION} size={240} color="#ff8fa3" />
          <Sfx text="？" x={420} y={520} start={ASK + 35} end={S01_DURATION} size={170} color="#7fc8ff" rotate={10} />
        </g>
      </svg>
      <Caption text="ちゃんと ふいたのに…" start={WASH + 100} end={OUCH - 10} position="top" size={96} />
      <Caption text="いたい！" start={OUCH + 80} end={ASK - 12} position="top" size={120} color="#ffb3b3" />
      <Caption text="どうして かわくの？" start={ASK + 20} end={S01_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
