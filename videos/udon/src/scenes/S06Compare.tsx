import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Arrow, Pill } from "../components/Things";
import { CrossSection } from "../components/Soak";
import { Bowl } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { BOILED, soakFront, soupLeft, swell } from "../lib/noodle";

export const S06_DURATION = DURATIONS[5];

const FRESH = 20; // できたては つるつる もちもち
const LATER = 208; // じかんが たつと ぶよぶよ
const THIN = 390; // ほそい めんは もっと はやい

export const S06Compare: React.FC = () => {
  const f = useCurrentFrame();
  const toThin = ip(f, [THIN - 10, THIN + 10], [0, 1]);
  const thinMin = ip(f, [THIN + 40, S06_DURATION - 30], [0, 4]);
  // ほそい めんは まんなかまでが ちかいので、おなじ じかんでも ずっと おくまで しみる
  const thinFront = soakFront(thinMin, BOILED, 3);
  const thickFront = soakFront(thinMin, BOILED, 0.5);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toThin}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Bowl x={520} y={640} s={0.95 * pop(f, FRESH + 5)} frame={f} />
          <Arrow x1={880} y1={560} x2={880 + 180 * pop(f, LATER + 10)} y2={560} />
          <Bowl x={1400} y={640} s={0.95 * pop(f, LATER + 25)} frame={f} noodleThick={22 * swell(15)} level={soupLeft(15)} steam={0} topping={false} />
          <Pill text="できたて" x={520} y={900} s={pop(f, FRESH + 15)} size={56} color="#ffffff" frame={f} />
          <Pill text="じかんが たつと" x={1400} y={900} s={pop(f, LATER + 40)} size={56} color="#e6d6c0" frame={f} />
          <Sfx text="つるつる" x={960} y={420} start={FRESH + 40} end={LATER} size={96} color="#fff4d6" />
          <Sfx text="ぶよぶよ" x={1400} y={420} start={LATER + 60} end={THIN - 5} size={104} color="#d9b48a" rotate={6} />
        </g>
        <g opacity={toThin}>
          <DotsBg color="#fdf0e4" dot="#f6e0c8" />
          <CrossSection x={560} y={600} r={130} front={thinFront} frame={f} fat={1 + (thinFront - BOILED) * 0.6} grains={pop(f, THIN + 2)} />
          <CrossSection x={1300} y={590} r={265} front={thickFront} frame={f} fat={1 + (thickFront - BOILED) * 0.6} grains={pop(f, THIN + 8)} />
          <Pill text="ほそい めん" x={560} y={990} s={pop(f, THIN + 20)} size={56} color="#fff3a8" frame={f} />
          <Pill text="ふとい めん" x={1300} y={990} s={pop(f, THIN + 35)} size={56} color="#ffffff" frame={f} />
          <Sfx text="もう まんなか！" x={560} y={330} start={THIN + 130} end={S06_DURATION} size={76} color="#ff8f8f" />
        </g>
      </svg>
      <Caption text="くらべて みよう" start={FRESH + 10} end={LATER - 10} position="top" size={96} />
      <Caption text="ぶよぶよ・つゆも すくない" start={LATER + 15} end={THIN - 12} position="top" size={88} />
      <Caption text="ほそい めんは もっと はやい" start={THIN + 15} end={S06_DURATION} position="top" size={88} color="#ffe14d" />
    </AbsoluteFill>
  );
};
