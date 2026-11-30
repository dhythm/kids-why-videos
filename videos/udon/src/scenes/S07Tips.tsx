import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg, KitchenBg } from "../components/Backgrounds";
import { Kid, Sparkle } from "../components/Kid";
import { Heart, Pill } from "../components/Things";
import { DipCup, Zaru } from "../components/Soak";
import { Bowl, Chopsticks, NoodleLine, wavyPoints } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S07_DURATION = DURATIONS[6];

const FRESH = 20; // できたてを はやめに
const ZARU = 191; // ざるうどん
const BLOW = 410; // ふーふー

export const S07Tips: React.FC = () => {
  const f = useCurrentFrame();
  const toZaru = ip(f, [ZARU - 10, ZARU + 10], [0, 1]);
  const toBlow = ip(f, [BLOW - 10, BLOW + 10], [0, 1]);
  // ざるから 1ぽん とって、おちょこに つける
  const cyc = ((f - ZARU - 40) % 110) / 110;
  const lift = f > ZARU + 40 ? Math.sin(cyc * Math.PI) : 0;
  const tipX = ip(cyc, [0, 0.5, 1], [760, 1100, 1360]);
  const tipY = 760 - lift * 260 + (cyc > 0.8 ? (cyc - 0.8) * 400 : 0);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toZaru}>
          <KitchenBg tableY={840} wall="#fff3dc" />
          <Kid x={640} y={650} s={1.1} frame={f} mood="happy" armUp={ip(f, [FRESH + 40, FRESH + 60], [0, 0.8])} />
          <Bowl x={1220} y={840} s={1.1} frame={f} />
          <Heart x={920} y={360 + Math.sin(f * 0.1) * 10} s={pop(f, FRESH + 50)} />
          {f > FRESH + 60
            ? [0, 1, 2].map((i) => (
                <Sparkle key={i} x={1220 + (i - 1) * 260} y={480 + Math.sin(f * 0.2 + i) * 12} s={pop(f, FRESH + 60 + i * 6, 12)} />
              ))
            : null}
        </g>
        <g opacity={toZaru * (1 - toBlow)}>
          <DotsBg color="#eef8e4" dot="#dcf0c8" />
          <Zaru x={720} y={800} s={1.1 * pop(f, ZARU + 5)} frame={f} />
          <DipCup x={1420} y={830} s={1.1 * pop(f, ZARU + 20)} />
          {f > ZARU + 40 ? (
            <>
              <NoodleLine points={wavyPoints(tipX, tipY + 4, tipX + 10, tipY + 200, 8, f * 0.2, 16)} thickness={16} />
              <Chopsticks tipX={tipX} tipY={tipY} angle={30} />
            </>
          ) : null}
          <Pill text="ざるうどん" x={720} y={1000} s={pop(f, ZARU + 30)} size={52} color="#ffffff" frame={f} />
          <Pill text="つゆは べつ" x={1420} y={1000} s={pop(f, ZARU + 50)} size={52} color="#fff3a8" frame={f} />
          <Sfx text="ちょんちょん" x={1120} y={420} start={ZARU + 120} end={BLOW - 5} size={84} color="#ffe14d" />
        </g>
        <g opacity={toBlow}>
          <KitchenBg tableY={840} wall="#ffeef0" />
          <Kid x={700} y={650} s={1.15} frame={f} />
          <Bowl x={1220} y={840} s={1.1} frame={f} />
          {[0, 1, 2].map((i) => {
            const t = ((f - BLOW + i * 10) % 30) / 30;
            return f > BLOW + 10 ? (
              <path
                key={i}
                d={`M ${830 + t * 180} ${470 + (i - 1) * 40} q 40 -14 80 0`}
                stroke="#9fd3ff"
                strokeWidth={12}
                fill="none"
                strokeLinecap="round"
                opacity={1 - t}
              />
            ) : null;
          })}
          <Sfx text="ふーふー" x={1160} y={380} start={BLOW + 10} end={S07_DURATION} size={110} color="#9fd3ff" />
        </g>
      </svg>
      <Caption text="できたてを はやめに" start={FRESH + 10} end={ZARU - 12} position="top" size={96} color="#fff4d6" />
      <Caption text="たべる ぶんだけ つける" start={ZARU + 15} end={BLOW - 12} position="top" size={92} />
    </AbsoluteFill>
  );
};
