import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg, KitchenBg } from "../components/Backgrounds";
import { Arrow, Pill } from "../components/Things";
import { Bowl, Clock } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { soupLeft, swell } from "../lib/noodle";

export const S05_DURATION = DURATIONS[4];

const LESS = 20; // つゆが へる
const HOT = 184; // あついと はやい

/** あつさ heat の ときの、minutes ぷん ごの うどんの ようす（あついほど はやく すすむ） */
function state(minutes: number, heat: number) {
  const t = minutes * heat;
  return { thick: 22 * swell(t), level: soupLeft(t) };
}

export const S05Soup: React.FC = () => {
  const f = useCurrentFrame();
  const toHot = ip(f, [HOT - 10, HOT + 10], [0, 1]);
  const lessMin = ip(f, [LESS + 20, HOT - 20], [0, 15]);
  const hotMin = ip(f, [HOT + 50, S05_DURATION - 40], [0, 5]);
  const hot = state(hotMin, 3);
  const warm = state(hotMin, 1);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toHot}>
          <KitchenBg tableY={850} wall="#fff0e6" />
          <Bowl x={900} y={850} s={1.35} frame={f} noodleThick={22 * swell(lessMin)} level={soupLeft(lessMin)} steam={0.6} />
          <Arrow x1={1350} y1={560} x2={1350} y2={560 + 200 * pop(f, LESS + 40)} color="#d08b4e" width={22} />
          <Sfx text="へった！" x={1560} y={560} start={LESS + 70} end={HOT - 5} size={100} color="#ffe14d" rotate={6} />
        </g>
        <g opacity={toHot}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Bowl x={560} y={720} s={0.95 * pop(f, HOT + 5)} frame={f} noodleThick={hot.thick} level={hot.level} steam={1} />
          <Bowl x={1360} y={720} s={0.95 * pop(f, HOT + 20)} frame={f} noodleThick={warm.thick} level={warm.level} steam={0.25} />
          <Pill text="あつい" x={560} y={960} s={pop(f, HOT + 15)} size={56} color="#ffb3a8" frame={f} />
          <Pill text="ぬるい" x={1360} y={960} s={pop(f, HOT + 30)} size={56} color="#cdeeff" frame={f} />
          <Clock x={960} y={560} s={0.7 * pop(f, HOT + 40)} minutes={hotMin * 12} />
          <Sfx text="はやい！" x={560} y={400} start={HOT + 120} end={S05_DURATION} size={100} color="#ff8f8f" />
        </g>
      </svg>
      <Caption text="つゆが へる" start={LESS + 10} end={HOT - 12} position="top" size={100} />
      <Caption text="あついと はやい" start={HOT + 15} end={S05_DURATION} position="top" size={100} color="#ffe14d" />
    </AbsoluteFill>
  );
};
