import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Kid, Sparkle } from "../components/Kid";
import { Arrow, Drop, Pill } from "../components/Things";
import { Bowl, Starch } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { GRAIN_MAX, soupLeft, swell } from "../lib/noodle";

export const S09_DURATION = DURATIONS[8];

const WHY = 20; // つぶが つゆを のんで ふくらむから
const EAT = 181; // はやく たべようね
const BYE = 280; // ふとさを みてね・またね！

export const S09Recap: React.FC = () => {
  const f = useCurrentFrame();
  const toBye = ip(f, [EAT - 10, EAT + 10], [0, 1]);
  const grow = ip(f, [WHY + 60, WHY + 110], [1, GRAIN_MAX]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toBye}>
          <DotsBg color="#eef8e4" dot="#dcf0c8" />
          {/* 1. つぶ ＋ つゆ */}
          <Starch x={330} y={560} r={90 * pop(f, WHY)} frame={f} />
          <Drop x={500} y={420} s={1.6 * pop(f, WHY + 15)} color="#d08b4e" />
          <Arrow x1={620} y1={560} x2={620 + 90 * pop(f, WHY + 40)} y2={560} />
          {/* 2. ふくらんだ つぶ */}
          <Starch x={960} y={560} r={90 * grow * pop(f, WHY + 50)} frame={f} mood="happy" />
          <Arrow x1={1220} y1={560} x2={1220 + 90 * pop(f, WHY + 90)} y2={560} />
          {/* 3. のびた うどん */}
          <Bowl x={1600} y={620} s={0.6 * pop(f, WHY + 100)} frame={f} noodleThick={22 * swell(15)} level={soupLeft(15)} steam={0} topping={false} />
          <Pill text="でんぷんの つぶ" x={330} y={850} s={pop(f, WHY + 20)} size={46} color="#fff4d6" frame={f} />
          <Pill text="ごくごく ふくらむ" x={960} y={850} s={pop(f, WHY + 70)} size={46} color="#fff3a8" frame={f} />
          <Pill text="のびる" x={1600} y={850} s={pop(f, WHY + 110)} size={46} color="#e6d6c0" frame={f} />
        </g>
        <g opacity={toBye}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Kid x={620} y={670} s={1.15} frame={f} mood="happy" armUp={ip(f, [BYE + 110, BYE + 130], [0, 1])} />
          <Bowl x={1240} y={830} s={0.95} frame={f} />
          {f > BYE + 130
            ? [0, 1, 2, 3].map((i) => (
                <Sparkle
                  key={i}
                  x={620 + Math.cos(i * 1.6 + 2.6) * 330}
                  y={520 + Math.sin(i * 1.6 + 2.6) * 200}
                  s={pop(f, BYE + 130 + i * 5, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
                />
              ))
            : null}
        </g>
      </svg>
      <Caption text="つぶが つゆを のむから" start={WHY + 10} end={EAT - 12} position="top" size={96} />
      <Caption text="おいしい うちに たべよう" start={EAT + 15} end={BYE - 5} position="top" size={92} color="#ffe14d" />
      <Caption text="ふとさを みて みてね" start={BYE + 15} end={BYE + 125} position="top" size={92} />
      <Caption text="またね！" start={BYE + 135} end={S09_DURATION} position="top" size={130} color="#ffe14d" />
    </AbsoluteFill>
  );
};
