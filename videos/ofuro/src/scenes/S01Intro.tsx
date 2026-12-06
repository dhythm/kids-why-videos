import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { BathroomBg } from "../components/Backgrounds";
import { Steam, Tub, tubY } from "../components/Bath";
import { Sumo } from "../components/Characters";
import { Kid } from "../components/Kid";
import { at } from "../cue";
import { clamp01, ip } from "../lib/anim";
import { HOME_TUB, KID, soak, SUMO } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S01_DURATION = DURATIONS[0];

const TOGETHER = at("s01_a"); // おすもうさんと いっしょに
const ZABUN = at("s01_b"); // ざぶーん！ あふれちゃった
const WHY = at("s01_c"); // どうして？

const JUMP = ZABUN; // おすもうさんが とびこむ
const LAND = JUMP + 16;

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const walk = ip(f, [TOGETHER + 10, TOGETHER + 80], [2250, 1620]);
  const p = ip(f, [JUMP, LAND], [0, 1], (t) => t * t); // おすもうさんが おゆに はいった わりあい
  const tub = { water: HOME_TUB.water + KID, capacity: HOME_TUB.capacity };
  const now = soak(tub, SUMO * p);
  const total = soak(tub, SUMO);
  const flow = now.spilled > 0 ? ip(f, [LAND - 4, LAND + 6, LAND + 60, LAND + 110], [0, 1, 0.6, 0]) : 0;
  const puddle = clamp01(now.spilled / total.spilled) * ip(f, [LAND, LAND + 60], [0.3, 1]);
  const shake = f > LAND && f < LAND + 20 ? Math.sin(f * 2.1) * (LAND + 20 - f) * 0.6 : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <BathroomBg />
        <Steam x={700} y={460} frame={f} />
        <g transform={`translate(${shake} 0)`}>
          <Tub id="s01" level={tubY(now.level)} frame={f} flow={flow} puddle={puddle}>
            <Kid x={640} y={Math.min(628, tubY(now.level) + 6)} s={1} frame={f} pose="bath" mood={f > LAND ? (f > WHY ? "wow" : "happy") : "smile"} />
            {f >= JUMP ? (
              <Sumo x={1180} y={ip(f, [JUMP, LAND], [-300, 540], (t) => t * t)} frame={f} pose="bath" mood={f > WHY ? "oops" : "happy"} />
            ) : null}
          </Tub>
        </g>
        {f < JUMP ? (
          <g transform={`translate(0 ${ip(f, [JUMP - 14, JUMP], [0, -260], (t) => t * t)})`}>
            <Sumo x={walk} y={826 + Math.abs(Math.sin(f * 0.25)) * -10} s={0.62} frame={f} wave={ip(f, [TOGETHER + 70, TOGETHER + 85], [0, 1])} />
          </g>
        ) : null}
        <Sfx text="ざぶーん！" x={1250} y={300} start={LAND - 2} end={LAND + 70} size={150} color="#bfe9ff" />
        <Sfx text="ざばーっ" x={260} y={760} start={LAND + 14} end={WHY - 10} size={120} color="#ffffff" rotate={-12} />
        <Sfx text="？" x={1700} y={300} start={WHY + 20} end={S01_DURATION} size={220} color="#ff8fa3" rotate={10} />
        <Sfx text="？" x={240} y={300} start={WHY + 30} end={S01_DURATION} size={170} color="#ffe14d" rotate={-10} />
      </svg>
      <Caption text="おすもうさんと おふろ" start={TOGETHER + 20} end={JUMP - 6} position="top" size={100} />
      <Caption text="あふれた！" start={LAND + 30} end={WHY - 8} position="top" size={120} color="#bfe9ff" />
      <Caption text="どうして あふれるの？" start={WHY + 10} end={S01_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
