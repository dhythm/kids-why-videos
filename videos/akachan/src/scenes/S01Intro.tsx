import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { RoomBg } from "../components/Backgrounds";
import { Girl } from "../components/Girl";
import { Heart } from "../components/Baby";
import { Mom } from "../components/Mom";

export const S01_DURATION = DURATIONS[0];

const A = atOf("s01_a"); // まんまるの おなか
const B = atOf("s01_b"); // もしもーし
const C = atOf("s01_c"); // どうやって おおきく なるの？
const POKO = B + 63; // 「ぽこって」

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const ask = ip(f, [C - 12, C + 8], [0, 1]);
  const near = ip(f, [B - 30, B], [0, 1]);
  const bump = ip(f, [POKO, POKO + 7, POKO + 16, POKO + 24, POKO + 31, POKO + 42], [0, 1, 0, 0, 1, 0]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        {ask < 1 ? (
          <>
            <RoomBg />
            <Mom x={1060} y={640} s={0.95} frame={f} mood={f > POKO ? "happy" : "smile"} bump={bump} />
            <Girl
              x={470 + near * 260}
              y={770}
              s={1}
              frame={f}
              rotate={near * 6}
              mood={f > POKO + 40 ? "happy" : f > POKO ? "wow" : "smile"}
              armUp={f > POKO ? 0.5 + 0.1 * Math.sin(f * 0.3) : 0.1}
            />
            <Sfx text="もしもーし" x={560} y={330} start={B} end={POKO - 8} size={84} color="#ffffff" />
            <Sfx text="ぽこっ" x={1440} y={560} start={POKO} end={C - 8} size={130} />
          </>
        ) : null}
        {ask > 0 ? (
          <g opacity={ask}>
            <DotsBg color="#fff0f4" dot="#ffe0e8" />
            <Girl x={560} y={720} s={1.35} frame={f} mood="wow" armUp={0.2} />
            <g transform={`translate(1320 600) scale(${pop(f, C)})`}>
              <circle r={290} fill="#8fd3b6" stroke="#2b2b4a" strokeWidth={10} />
              <circle r={225} fill="#c9ecff" stroke="#e7748f" strokeWidth={8} />
              <g transform={`translate(0 130) scale(${1.1 + 0.12 * Math.sin(f * 0.25)})`}>
                <Heart />
              </g>
            </g>
            <Sfx text="？" x={1320} y={540} start={C + 8} end={S01_DURATION} size={230} color="#ffe14d" rotate={0} />
          </g>
        ) : null}
      </svg>
      <Caption text="なかに あかちゃん" start={A + 70} end={B - 12} position="bottom" size={92} />
      <Caption text="どうやって おおきく なるの？" start={C + 12} end={S01_DURATION} size={92} color="#ffe14d" />
    </AbsoluteFill>
  );
};
