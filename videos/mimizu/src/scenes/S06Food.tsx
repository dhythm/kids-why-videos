import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { GardenBg, Leaf, Poop, Sprout } from "../components/Garden";
import { Worm } from "../components/Worm";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";

export const S06_DURATION = DURATIONS[5];

const A = atOf("s06_a"); // おちばを もぐもぐ
const B = atOf("s06_b"); // うんちを ぽろん → ふかふかの つち
const GROUND = 420;
const POOP_X = 700;

export const S06Food: React.FC = () => {
  const f = useCurrentFrame();
  const swap = ip(f, [B - 12, B + 8], [0, 1]);
  const bite = ip(f, [A + 25, B - 25], [0, 0.85], (t) => t);
  const poop = f > B + 40 ? pop(f, B + 40) : 0;
  const fluffy = ip(f, [B + 110, B + 160], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <GardenBg groundY={GROUND} />
        {/* ふかふかに なった つち */}
        {fluffy > 0
          ? new Array(26).fill(0).map((_, i) => (
              <circle
                key={i}
                cx={POOP_X + Math.cos(i * 2.4) * (60 + (i % 5) * 45)}
                cy={790 + Math.sin(i * 2.4) * (40 + (i % 4) * 35)}
                r={12 + (i % 3) * 4}
                fill="#d9a77a"
                opacity={fluffy * 0.9}
              />
            ))
          : null}
        <Leaf x={1220} y={GROUND - 12} s={1.0} rotate={-6} color="#e6a23c" />
        <Leaf x={420} y={GROUND - 14} s={0.8} rotate={8} color="#d9783a" />
        <Leaf x={960} y={GROUND - 20} s={1.1} rotate={4} color="#f0b04b" bite={bite} />
        <g opacity={1 - swap}>
          <Worm x={900} y={GROUND + 30} s={1.1} frame={f} rotate={-60} mood={f > A + 20 ? "munch" : "happy"} wiggle={6} />
        </g>
        <g opacity={swap}>
          <Worm x={1350} y={800} s={1.1} frame={f} mood="happy" />
        </g>
        {poop > 0 ? <Poop x={POOP_X} y={815} s={0.9 * poop} frame={f} sparkle={ip(f, [B + 100, B + 120], [0, 1])} /> : null}
        <Sprout x={POOP_X + 40} y={GROUND} s={1.3} grow={ip(f, [B + 150, B + 190], [0.001, 1])} />
        <Sfx text="もぐもぐ" x={560} y={370} start={A + 30} end={B - 15} size={96} color="#ffd166" />
        <Sfx text="ぽろん！" x={POOP_X} y={650} start={B + 42} end={B + 120} size={96} color="#ff8fb1" />
        <Sfx text="ふかふか" x={POOP_X + 340} y={620} start={B + 125} end={S06_DURATION} size={90} color="#ffe14d" />
      </svg>
      <Caption text="おちばを もぐもぐ" start={A + 15} end={B - 10} position="top" size={100} />
      <Caption text="うんちが ふかふかの つちに" start={B + 110} end={S06_DURATION} position="top" size={88} color="#ffe14d" />
    </AbsoluteFill>
  );
};
