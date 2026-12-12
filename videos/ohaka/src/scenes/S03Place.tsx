import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { CemeteryBg } from "../components/Backgrounds";
import { adultY, Girl, kidY } from "../components/Cast";
import { Grave } from "../components/Grave";
import { Heart } from "../components/Life";
import { Adult } from "../components/People";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S03_DURATION = DURATIONS[2];

const PLACE = at("s03_a"); // しんで しまった だいじな ひとの ための ばしょ
const NAME = at("s03_b"); // おうちの なまえ
const BONE = at("s03_c"); // したには おほねが だいじに しまって ある

export const S03Place: React.FC = () => {
  const f = useCurrentFrame();
  const down = ip(f, [BONE, BONE + 40], [0, 1]); // じめんの したを みせる
  const lift = -260 * down;
  const k = 1 - 0.25 * down;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g transform={`translate(0 ${lift})`}>
          <CemeteryBg frame={f} rows={false} />
          <rect y={930} width={1920} height={500} fill="#c79a6b" opacity={down} />
          <rect y={1080} width={1920} height={400} fill="#c79a6b" />
        </g>
        <g transform={`translate(0 ${lift}) translate(960 900) scale(${k}) translate(-960 -900)`}>
          <Grave x={960} y={900} frame={f} flowers={1} glowName={ip(f, [NAME + 10, NAME + 24], [0, 1]) * ip(f, [BONE - 10, BONE], [1, 0])} cutaway={down} />
          <Adult who="mom" x={420} y={adultY()} frame={f} reach={1} />
          <Girl x={260} y={kidY()} frame={f} mood={f > NAME + 10 && f < BONE ? "wow" : "smile"} />
        </g>
        <Heart x={960} y={330} s={pop(f, PLACE + 50) * (1 + Math.sin(f * 0.12) * 0.06) * 1.3} o={ip(f, [NAME - 10, NAME], [1, 0])} />
      </svg>
      <Caption text="だいじな ひとの ばしょ" start={PLACE + 30} end={NAME - 6} position="top" size={100} />
      <Caption text="おうちの なまえ" start={NAME + 14} end={BONE - 6} position="top" size={100} align="right" />
      <Caption text="おほねを だいじに しまう" start={BONE + 40} end={S03_DURATION} position="bottom" size={96} color="#fff6b0" />
    </AbsoluteFill>
  );
};
