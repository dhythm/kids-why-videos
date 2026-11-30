import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { SideFinger, SkinWall } from "../components/Dry";
import { Drop, Pill } from "../components/Things";
import { ip, pop } from "../lib/anim";
import { crackDepth, WATER } from "../lib/dry";
import { DURATIONS } from "../lib/durations";

export const S06_DURATION = DURATIONS[5];

const STIFF = 20; // かたく なって のびない
const BEND = 187; // まげると ぴりっ → あかぎれ
const DEEP = 384; // なかまで とどくから いたい

const MOISTURE = 0.25;

export const S06Crack: React.FC = () => {
  const f = useCurrentFrame();
  const toFinger = ip(f, [BEND - 12, BEND + 6], [0, 1]);
  const toDeep = ip(f, [DEEP - 12, DEEP + 6], [0, 1]);
  const flake = ip(f, [STIFF + 20, STIFF + 90], [0, 1]);
  const bend = ip(f, [BEND + 15, BEND + 60], [0, 1]);
  const crack = ip(f, [BEND + 65, BEND + 80], [0, 1]) * crackDepth(MOISTURE, bend);
  const deep = ip(f, [DEEP + 10, DEEP + 50], [0, 1]);
  const dropY = ip(f, [DEEP + 70, DEEP + 110], [220, 520]);
  const sting = f > DEEP + 110;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toFinger}>
          <DotsBg color="#f4efe8" dot="#e9e0d4" />
          <SkinWall x={410} y={400} w={1100} frame={f} oil={0.1} moisture={MOISTURE} flake={flake} />
          <Sfx text="カチカチ" x={1650} y={330} start={STIFF + 70} end={BEND - 12} size={96} color="#ffffff" />
        </g>
        <g opacity={toFinger * (1 - toDeep)}>
          <DotsBg color="#fff1f0" dot="#ffe0de" />
          <SideFinger x={980} y={540} s={1.2} bend={bend} crack={crack} dry={1} />
          <Sfx text="ぴりっ" x={560} y={380} start={BEND + 70} end={DEEP - 12} size={130} color="#ff8f8f" />
          <Pill text="あかぎれ" x={560} y={820} s={pop(f, BEND + 110)} size={64} color="#ffd0d0" frame={f} />
        </g>
        <g opacity={toDeep}>
          <DotsBg color="#fff1f0" dot="#ffe0de" />
          <SkinWall x={410} y={330} w={1100} frame={f} oil={0.1} moisture={MOISTURE} flake={1} crack={deep} />
          <Drop x={960} y={dropY} s={f > DEEP + 60 && f < DEEP + 112 ? 1.1 : 0} color={WATER} />
          <Pill text="やわらかい ところ" x={960} y={930} s={pop(f, DEEP + 40)} size={52} color="#ffc6cf" frame={f} />
          <Sfx text="しみる〜" x={1650} y={290} start={DEEP + 112} end={S06_DURATION} size={110} color="#ff8f8f" />
          {sting
            ? [0, 1, 2].map((i) => (
                <path
                  key={i}
                  transform={`translate(${880 + i * 80} ${560}) rotate(${-20 + i * 20}) scale(${0.8 + 0.25 * Math.sin(f * 0.5 + i)})`}
                  d="M 0 -40 L 14 -6 L -2 -6 L 10 40 L -16 0 L 0 0 Z"
                  fill="#ffe14d"
                  stroke="#2b2b4a"
                  strokeWidth={4}
                />
              ))
            : null}
        </g>
      </svg>
      <Caption text="かたく なる" start={STIFF + 30} end={BEND - 12} position="top" size={104} />
      <Caption text="まげると われる" start={BEND + 30} end={DEEP - 12} position="top" size={100} color="#ffb3b3" />
      <Caption text="なかまで とどくと いたい" start={DEEP + 20} end={S06_DURATION} position="top" size={90} color="#ffe14d" />
    </AbsoluteFill>
  );
};
