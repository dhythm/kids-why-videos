import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { Cloud, Fish, Landscape, RainFall, RisingVapor, SEA_Y, Shizuku, Sun, Tsubu, Vapor } from "../components/Ame";
import { Arrow, Pill } from "../components/Things";
import { at } from "../cue";
import { pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { cycleStage, loopPoint } from "../lib/rain";

export const S08_DURATION = DURATIONS[7];

const TRIP = at("s08_a"); // あめは かわから うみへ。うみから そらへ。そして また あめに
const TO_SEA = TRIP + 16;
const TO_SKY = TRIP + 56;
const TO_RAIN = TRIP + 102;
const AROUND = at("s08_b"); // ぐるぐる たびを して いる
const ONCE = at("s08_c"); // きょうの あめは むかし うみに いた みず かも

const CLOUD_AT = { x: 400, y: 345 };
// みずの たびの みち（4ぶんの1 ずつ: あめ → かわ → うみから そらへ → くも）
const LOOP = [
  { x: 400, y: 410 },
  { x: 470, y: 520 },
  { x: 640, y: 620 },
  { x: 1000, y: 830 },
  { x: 1560, y: 930 },
  { x: 1560, y: 620 },
  { x: 1440, y: 400 },
  { x: 900, y: 400 },
];

export const S08Cycle: React.FC = () => {
  const f = useCurrentFrame();
  const t =
    f < AROUND
      ? interpolate(f, [TRIP, TO_SEA, TO_SKY, TO_RAIN, TRIP + 160], [0, 0.25, 0.5, 0.75, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1 + (f - AROUND) / 110;
  const p = loopPoint(t, LOOP);
  const stage = cycleStage(t);
  const bob = Math.sin(f * 0.25) * 5;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <Landscape frame={f} />
        <Sun x={1700} y={420} s={0.8} frame={f} />
        <RisingVapor frame={f} t0={-200} x0={1420} x1={1700} bottom={SEA_Y} top={420} n={7} r={12} amount={0.9} />
        <RainFall frame={f} t0={-100} x0={270} x1={540} top={400} ground={480} n={6} s={0.8} />
        <Cloud x={CLOUD_AT.x} y={CLOUD_AT.y + Math.sin(f * 0.06) * 5} s={1.05} face frame={f} />
        {/* やじるし */}
        <Arrow x1={610} y1={545} x2={610 + 250 * pop(f, TO_SEA - 6)} y2={545 + 170 * pop(f, TO_SEA - 6)} color="#ff7b54" width={20} />
        <Arrow x1={1800} y1={840} x2={1800} y2={840 - 200 * pop(f, TO_SKY - 4)} color="#ff7b54" width={20} />
        <Arrow x1={1400} y1={335} x2={1400 - 760 * pop(f, TO_RAIN - 4)} y2={335} color="#ff7b54" width={20} />
        <Arrow x1={170} y1={420} x2={170} y2={420 + 130 * pop(f, TRIP + 150)} color="#ff7b54" width={20} />
        {/* たびを する みず */}
        {stage === "vapor" ? (
          <g>
            <Vapor x={p.x} y={p.y + bob} r={34} />
            <Vapor x={p.x - 46} y={p.y + 34 - bob} r={15} />
            <Vapor x={p.x + 44} y={p.y + 26 + bob} r={13} />
          </g>
        ) : stage === "cloud" ? (
          <Tsubu x={p.x} y={p.y + bob} r={36} face frame={f} />
        ) : (
          <Shizuku x={p.x} y={p.y - 30 + bob} s={0.7} frame={f} rot={stage === "river" ? Math.sin(f * 0.2) * 8 : 0} />
        )}
        <Fish x={1320 + Math.sin(f * 0.03) * 60} y={1010} s={0.6} rot={Math.sin(f * 0.1) * 6} />
        <Pill text="あめ" x={130} y={610} s={pop(f, TRIP + 4)} size={54} color="#d9f0ff" frame={f} />
        <Pill text="かわ" x={1060} y={720} s={pop(f, TO_SEA + 4)} size={54} color="#d9f0ff" frame={f} />
        <Pill text="うみ" x={1640} y={1015} s={pop(f, TO_SEA + 24)} size={54} color="#ffffff" frame={f} />
        <Pill text="そら" x={1490} y={420} s={pop(f, TO_SKY + 24)} size={54} color="#fff3b0" frame={f} />
        <Sfx text="ぐるぐる" x={1040} y={520} start={AROUND + 18} end={ONCE - 12} size={150} color="#ffe14d" />
        <Sfx text="むかしは うみ？" x={1100} y={520} start={ONCE + 45} end={S08_DURATION} size={96} color="#ffffff" rotate={-4} />
      </svg>
      <Caption text="かわ → うみ → そら" start={TO_SEA} end={AROUND - 12} position="top" size={100} />
      <Caption text="みずの たび" start={AROUND + 10} end={ONCE - 12} position="top" size={120} color="#ffe14d" />
      <Caption text="ぐるぐる まわる" start={ONCE + 12} end={S08_DURATION} position="top" size={104} color="#bfe6ff" />
    </AbsoluteFill>
  );
};
