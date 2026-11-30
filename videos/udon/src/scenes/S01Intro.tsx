import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg, KitchenBg } from "../components/Backgrounds";
import { Kid } from "../components/Kid";
import { Ball } from "../components/Soak";
import { Bowl, Clock } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { soupLeft, swell } from "../lib/noodle";

export const S01_DURATION = DURATIONS[0];

const READY = 30; // あつあつの うどん
const PLAY = 140; // あそびに いく
const BACK = 246; // あれれ？
const ASK = 457; // どうして のびちゃうの？

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const toAsk = ip(f, [ASK - 10, ASK + 10], [0, 1]);
  const minutes = ip(f, [PLAY + 10, BACK - 6], [0, 15]);
  const playing = f > PLAY && f < BACK;
  // ボールは こどもの ひだりで ぽんぽん はねる
  const bounce = Math.abs(Math.sin((f - PLAY) * 0.13));
  const kidX = ip(f, [PLAY, PLAY + 25, BACK - 25, BACK], [420, 300, 300, 420]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toAsk}>
          <KitchenBg tableY={830} />
          <Kid
            x={kidX}
            y={660}
            s={1.0}
            frame={f}
            mood={f > BACK ? "wow" : playing || f > READY + 40 ? "happy" : "smile"}
            armUp={f < PLAY ? ip(f, [READY + 30, READY + 50], [0, 0.7]) : playing ? 0.35 + bounce * 0.3 : 0.1}
          />
          {playing ? <Ball x={110} y={780 - bounce * 260} s={0.8} spin={f * 6} /> : null}
          <Bowl
            x={1100}
            y={830}
            s={1.1}
            frame={f}
            noodleThick={22 * swell(minutes)}
            level={soupLeft(minutes)}
            steam={1 - minutes / 15}
          />
          <Clock x={1640} y={360} s={pop(f, PLAY + 10) * (f < BACK + 120 ? 1 : 0)} minutes={minutes * 4} />
          <Sfx text="あつあつ" x={1100} y={420} start={READY + 10} end={PLAY} size={100} color="#fff4d6" />
          <Sfx text="あれれ？" x={800} y={470} start={BACK + 5} end={ASK - 5} size={120} color="#ff8fa3" rotate={6} />
        </g>
        <g opacity={toAsk}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Bowl x={960} y={720} s={1.3 * pop(f, ASK)} frame={f} noodleThick={22 * swell(15)} level={soupLeft(15)} steam={0} />
          <Sfx text="？" x={1500} y={430} start={ASK + 30} end={S01_DURATION} size={240} color="#ff8fa3" />
          <Sfx text="？" x={420} y={430} start={ASK + 40} end={S01_DURATION} size={170} color="#7fc8ff" rotate={10} />
        </g>
      </svg>
      <Caption text="あつあつ うどん" start={READY + 5} end={PLAY - 5} position="top" size={110} color="#fff4d6" />
      <Caption text="つゆが へってる！" start={BACK + 60} end={ASK - 12} position="top" size={100} />
      <Caption text="どうして のびちゃうの？" start={ASK + 15} end={S01_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
