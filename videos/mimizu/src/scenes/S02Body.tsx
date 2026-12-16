import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { BodyIcon, Mark, Sun } from "../components/Garden";
import { Worm } from "../components/Worm";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";

export const S02_DURATION = DURATIONS[1];

const A = atOf("s02_a"); // わっかが つながって いる
const B = atOf("s02_b"); // め も はな も ない。あかるさは ひふで
const C = atOf("s02_c"); // おびは おとなの しるし
const ICONS = ["eye", "nose", "hand", "foot"] as const;

export const S02Body: React.FC = () => {
  const f = useCurrentFrame();
  const glow = f > A + 15 && f < B - 10 ? ip(f, [A + 15, A + 135], [0, 22], (t) => t) : -1;
  const iconsOut = ip(f, [B + 125, B + 140], [1, 0]);
  const light = ip(f, [B + 130, B + 150], [0, 1]) * ip(f, [C - 15, C], [1, 0]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff0f5" dot="#ffe0ea" />
        {light > 0 ? (
          <g opacity={light}>
            {[-1, 0, 1].map((k) => (
              <path key={k} d={`M 1650 200 L ${900 + k * 260} 560 L ${1000 + k * 260} 700 Z`} fill="#ffe14d" opacity={0.28} />
            ))}
            <Sun x={1650} y={200} s={0.9 * pop(f, B + 130)} frame={f} />
          </g>
        ) : null}
        <Worm
          x={1360}
          y={650}
          s={1.5}
          frame={f}
          segments={16}
          gap={26}
          wiggle={8}
          ringGlow={glow}
          band={f > C ? ip(f, [C, C + 20], [0, 1]) : 0}
          mood={light > 0.5 ? "happy" : "smile"}
        />
        {f > B && f < B + 145
          ? ICONS.map((k, i) => (
              <g key={k} opacity={iconsOut}>
                <BodyIcon kind={k} x={480 + i * 320} y={270} s={1.25 * pop(f, B + 10 + i * 28)} />
                {f > B + 22 + i * 28 ? <Mark x={480 + i * 320} y={270} s={1.5 * pop(f, B + 22 + i * 28)} /> : null}
              </g>
            ))
          : null}
        <Sfx text="ぽかぽか" x={620} y={400} start={B + 150} end={C - 15} size={90} color="#ffd166" />
        <Sfx text="はちまき？" x={1150} y={440} start={C + 40} end={S02_DURATION} size={90} color="#ff8fb1" rotate={6} />
      </svg>
      <Caption text="わっかが いっぱい" start={A + 20} end={B - 10} position="top" size={100} />
      <Caption text="ひふで あかるさが わかる" start={B + 150} end={C - 12} position="bottom" size={88} color="#ffe14d" />
      <Caption text="おとなの しるし" start={C + 15} end={S02_DURATION} position="bottom" size={100} color="#ffe0ea" />
    </AbsoluteFill>
  );
};
