import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Drop, Pill } from "../components/Things";
import { CrossSection } from "../components/Soak";
import { Lens, NoodleLine, Starch, wavyPoints } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { GRAIN_MAX } from "../lib/noodle";

export const S02_DURATION = DURATIONS[1];

const PEEK = 20; // なかを のぞこう
const GRAIN = 135; // でんぷんの つぶ
const DRINK = 311; // おみずを のむと ふくらむ

export const S02Inside: React.FC = () => {
  const f = useCurrentFrame();
  const toDrink = ip(f, [DRINK - 10, DRINK + 10], [0, 1]);
  const zoom = ip(f, [PEEK + 30, PEEK + 80], [0, 1]);
  const grow = ip(f, [DRINK + 50, DRINK + 150], [1, GRAIN_MAX]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toDrink}>
          <DotsBg color="#fdf0e4" dot="#f6e0c8" />
          {/* うどん 1ぽん と、その きりくち */}
          <NoodleLine points={wavyPoints(160, 860, 1760, 860, 16, f * 0.08, 30)} thickness={70} />
          <Lens id="s02lens" x={960} y={510} r={300} s={zoom}>
            <rect x={640} y={190} width={640} height={640} fill="#fff8e6" />
            <CrossSection x={960} y={510} r={262} front={0} frame={f} soupTint={false} grains={pop(f, GRAIN, 20)} />
          </Lens>
          <Pill text="でんぷんの つぶ" x={1540} y={300} s={pop(f, GRAIN + 60)} size={56} color="#fff4d6" frame={f} />
          <Sfx text="ぎゅうぎゅう" x={380} y={300} start={GRAIN + 30} end={DRINK - 5} size={88} color="#ffe14d" />
        </g>
        <g opacity={toDrink}>
          <DotsBg color="#e3f4ff" dot="#cfe9fa" />
          <Starch x={960} y={600} r={130 * grow} frame={f} mood={grow > 1.3 ? "happy" : "smile"} />
          {[0, 1, 2].map((i) => {
            const t = ((f - DRINK - 30 + i * 14) % 42) / 42;
            return f > DRINK + 30 && f < DRINK + 160 ? (
              <Drop key={i} x={960 + (i - 1) * 90} y={150 + t * 260} s={1.4 * (1 - t * 0.3)} color="#7fc8ff" />
            ) : null;
          })}
          <Sfx text="ごくごく" x={1460} y={420} start={DRINK + 40} end={DRINK + 170} size={100} color="#7fc8ff" />
          <Sfx text="ふっくら！" x={1460} y={760} start={DRINK + 150} end={S02_DURATION} size={110} color="#ffe14d" rotate={6} />
        </g>
      </svg>
      <Caption text="うどんの なかは？" start={PEEK + 10} end={GRAIN - 5} position="top" size={96} />
      <Caption text="おみずで ふくらむ" start={DRINK + 15} end={S02_DURATION} position="top" size={96} color="#ffe14d" />
    </AbsoluteFill>
  );
};
