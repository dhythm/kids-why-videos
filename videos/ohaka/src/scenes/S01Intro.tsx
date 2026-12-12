import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { CemeteryBg } from "../components/Backgrounds";
import { adultY, Girl } from "../components/Cast";
import { Grave } from "../components/Grave";
import { Adult } from "../components/People";
import { at } from "../cue";
import { ip } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S01_DURATION = DURATIONS[0];

const GO = at("s01_a"); // おかあさんと おでかけ。いしが いっぱい
const HERE = at("s01_b"); // ここは おはか だよ
const WHAT = at("s01_c"); // おはかって なんだろう？
const LOOK = GO + 110; // 「いしが いっぱい」

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const walk = ip(f, [GO, GO + 100], [-520, 0]);
  const step = f < GO + 100 ? Math.abs(Math.sin(f * 0.3)) * -10 : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <CemeteryBg frame={f} />
        <Grave x={1420} y={930} s={0.78} frame={f} flowers={1} glowName={0} />
        <g transform={`translate(${walk} ${step})`}>
          <Adult who="mom" x={760} y={adultY(1, 930)} frame={f} reach={1} mood={f > HERE ? "happy" : "smile"} />
          <Girl x={560} y={930 - 176} frame={f} mood={f > LOOK && f < HERE ? "wow" : f > WHAT ? "wow" : "smile"} />
        </g>
        <Sfx text="？" x={420} y={330} start={LOOK} end={HERE - 4} size={180} color="#ffe14d" rotate={-10} />
        <Sfx text="？" x={360} y={300} start={WHAT + 20} end={S01_DURATION} size={200} color="#ff8fa3" rotate={-10} />
        <Sfx text="？" x={1760} y={420} start={WHAT + 34} end={S01_DURATION} size={150} color="#ffe14d" rotate={10} />
      </svg>
      <Caption text="おかあさんと おでかけ" start={GO + 10} end={LOOK - 4} position="top" size={96} />
      <Caption text="いしが いっぱい" start={LOOK + 4} end={HERE - 6} position="top" size={100} />
      <Caption text="ここは おはか" start={HERE + 4} end={WHAT - 4} position="top" size={110} color="#ffe14d" />
      <Caption text="おはかって なあに？" start={WHAT + 6} end={S01_DURATION} position="top" size={110} color="#ffe14d" />
    </AbsoluteFill>
  );
};
