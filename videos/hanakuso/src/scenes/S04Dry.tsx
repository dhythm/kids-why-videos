import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Booger, Broom, Wind } from "../components/Hanakuso";
import { Sparkle } from "../components/Kid";
import { INK, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { boogerColor, MEMBRANE, MUCUS } from "../lib/booger";
import { DURATIONS } from "../lib/durations";

export const S04_DURATION = DURATIONS[3];

const WIND = at("s04_a"); // いきの かぜが あたると
const DRY = at("s04_b"); // かわいて かたまる
const NAME = at("s04_c"); // これが はなくそ
const SWEEP = NAME + 60; // おそうじで でた ゴミ

export const S04Dry: React.FC = () => {
  const f = useCurrentFrame();
  const dry = ip(f, [DRY, DRY + 90], [0, 1]);
  const lift = ip(f, [NAME, NAME + 25], [0, 1]);
  const aside = ip(f, [SWEEP - 10, SWEEP + 12], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff8e6" dot="#ffedc4" />
        {/* はなの かべと ネバネバ */}
        <g opacity={1 - lift}>
          <rect x={-100} y={830} width={2120} height={400} fill={MEMBRANE} stroke={INK} strokeWidth={8} />
          <rect
            x={-100}
            y={800}
            width={2120}
            height={44}
            rx={22}
            fill={boogerColor(dry * 0.5)}
            stroke="#7fb86f"
            strokeWidth={5}
          />
        </g>
        <Wind x={960} y={500} frame={f} k={ip(f, [WIND + 50, WIND + 70], [0, 1]) * ip(f, [NAME - 15, NAME], [1, 0])} w={1500} />
        <Booger
          x={960 - aside * 300}
          y={700 - lift * 90}
          s={3.4}
          dry={dry}
          frame={f}
          rot={lift * Math.sin(f * 0.1) * 5}
        />
        <Pill
          text="はなみず"
          x={1500}
          y={700}
          s={pop(f, WIND + 15) * ip(f, [DRY + 20, DRY + 35], [1, 0])}
          size={56}
          color={MUCUS}
          frame={f}
        />
        <Sfx text="すー" x={360} y={420} start={WIND + 55} end={DRY - 10} size={130} color="#bfe4ff" />
        <Sfx text="カピカピ" x={1480} y={470} start={DRY + 50} end={NAME - 10} size={110} color="#eef3a6" />
        {f > NAME + 20
          ? [0, 1, 2].map((i) => (
              <Sparkle
                key={i}
                x={960 - aside * 300 + Math.cos(i * 2.1 + 3.6) * 330}
                y={600 + Math.sin(i * 2.1 + 3.6) * 240}
                s={pop(f, NAME + 20 + i * 5, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
              />
            ))
          : null}
        {/* おそうじで でた ゴミ */}
        <Broom x={1340 + Math.sin(f * 0.25) * 40} y={720} s={1.25 * pop(f, SWEEP)} rot={18 + Math.sin(f * 0.25) * 10} />
        <Pill text="おそうじの ゴミ" x={1330} y={970} s={pop(f, SWEEP + 15)} size={56} color="#fff3a8" frame={f} />
      </svg>
      <Caption text="いきの かぜ" start={WIND + 55} end={DRY - 10} position="top" size={110} />
      <Caption text="かわいて かたまる" start={DRY + 10} end={NAME - 12} position="top" size={100} color="#eef3a6" />
      <Caption text="これが はなくそ" start={NAME + 10} end={S04_DURATION} position="top" size={110} color="#ffe14d" />
    </AbsoluteFill>
  );
};
