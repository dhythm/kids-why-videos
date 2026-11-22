import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Booger, FrontNose } from "../components/Hanakuso";
import { INK } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S01_DURATION = DURATIONS[0];

const FOUND = at("s01_a"); // なにか あるよ
const NAME = at("s01_b"); // これは はなくそ
const ASK = at("s01_c"); // どうして できるの？

const NOSE_S = 2.3;

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const toName = ip(f, [NAME - 10, NAME + 15], [0, 1]);
  const toAsk = ip(f, [ASK - 10, ASK + 10], [0, 1]);
  const noseX = 960 - toName * 380;
  const lens = pop(f, NAME + 2, 20);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toAsk}>
          <DotsBg color="#e3f4ff" dot="#cfe9fa" />
          <FrontNose
            x={noseX}
            y={610 + Math.sin(f * 0.08) * 6}
            s={NOSE_S}
            frame={f}
            booger={pop(f, FOUND + 35)}
            rot={Math.sin(f * 0.08) * 2}
          />
          <Sfx text="ん？" x={1480} y={440} start={FOUND + 45} end={NAME - 10} size={200} color="#ffe14d" rotate={10} />
          {/* はなの あなを おおきく みる */}
          {lens > 0 ? (
            <g opacity={Math.min(1, lens)}>
              <line
                x1={noseX + 58 * NOSE_S + 40}
                y1={610 + 86 * NOSE_S - 20}
                x2={1130}
                y2={690}
                stroke={INK}
                strokeWidth={6}
                strokeLinecap="round"
                strokeDasharray="2 16"
              />
              <circle cx={1360} cy={620} r={260 * lens} fill="#ffffff" stroke={INK} strokeWidth={10} />
              <Booger x={1360} y={620} s={2.7 * lens} frame={f} rot={Math.sin(f * 0.1) * 4} />
            </g>
          ) : null}
        </g>
        <g opacity={toAsk}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Booger x={960} y={640} s={3.3 * pop(f, ASK)} frame={f} rot={Math.sin(f * 0.08) * 5} />
          <Sfx text="？" x={1500} y={480} start={ASK + 30} end={S01_DURATION} size={240} color="#ff8fa3" />
          <Sfx text="？" x={420} y={520} start={ASK + 40} end={S01_DURATION} size={170} color="#7fc8ff" rotate={10} />
        </g>
      </svg>
      <Caption text="あれれ？" start={FOUND + 10} end={NAME - 10} position="top" size={110} />
      <Caption text="はなくそ" start={NAME + 10} end={ASK - 12} position="top" size={130} color="#e4f2a6" />
      <Caption text="どうして できるの？" start={ASK + 25} end={S01_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
