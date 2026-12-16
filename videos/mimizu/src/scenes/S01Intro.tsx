import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { GardenBg, Rain } from "../components/Garden";
import { Girl } from "../components/Girl";
import { Sparkle } from "../components/Kid";
import { Worm } from "../components/Worm";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";

export const S01_DURATION = DURATIONS[0];

const A = atOf("s01_a"); // あめが やんだ おにわ
const B = atOf("s01_b"); // ミミズさんだ！
const C = atOf("s01_c"); // どんな いきもの？
const GROUND = 760;

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const toAsk = ip(f, [C - 10, C + 10], [0, 1]);
  const peek = ip(f, [A + 20, A + 110], [0, 1]);
  const out = ip(f, [B - 12, B + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <defs>
          <clipPath id="s01-above">
            <rect width={1920} height={GROUND + 8} />
          </clipPath>
        </defs>
        <g opacity={1 - toAsk}>
          <GardenBg groundY={GROUND} rainbow={ip(f, [A, A + 90], [0, 1])} />
          {/* みずたまり */}
          <ellipse cx={760} cy={GROUND + 40} rx={150} ry={30} fill="#8fd0ff" stroke="#2b2b4a" strokeWidth={4} opacity={0.9} />
          <ellipse cx={1650} cy={GROUND + 70} rx={110} ry={24} fill="#8fd0ff" stroke="#2b2b4a" strokeWidth={4} opacity={0.9} />
          <Rain frame={f} amount={ip(f, [0, 50], [0.8, 0])} />
          <Girl
            x={420}
            y={600}
            s={0.95}
            frame={f}
            raincoat
            mood={f > B + 30 ? "happy" : f > B - 40 ? "wow" : "smile"}
            armUp={f > B + 20 ? 0.6 + Math.sin(f * 0.2) * 0.1 : 0}
          />
          {/* つちの あなから ちらっと */}
          <ellipse cx={1180} cy={GROUND + 10} rx={50} ry={14} fill="#5a3722" />
          <g clipPath="url(#s01-above)" opacity={1 - out}>
            <Worm x={1185} y={GROUND + 150 - 260 * peek} s={1} frame={f} rotate={-80} mood="smile" wiggle={6} segments={12} />
          </g>
          <g opacity={out}>
            <Worm x={1420} y={GROUND - 30} s={1.15 * (0.7 + 0.3 * pop(f, B - 10))} frame={f} mood="happy" />
          </g>
          <Sfx text="にょろにょろ" x={1180} y={480} start={A + 40} end={B - 15} size={90} color="#ff9bb3" />
          {f > B + 10 ? <Sparkle x={1500} y={600} s={pop(f, B + 10) * 1.1} /> : null}
          {f > B + 20 ? <Sparkle x={1000} y={640} s={pop(f, B + 20) * 0.8} color="#ffffff" /> : null}
        </g>
        <g opacity={toAsk}>
          <DotsBg color="#fff0f5" dot="#ffe0ea" />
          <Worm x={1260} y={640} s={1.6 * pop(f, C)} frame={f} mood="smile" segments={14} />
          <Sfx text="？" x={1580} y={380} start={C + 30} end={S01_DURATION} size={240} color="#ff8fa3" />
          <Sfx text="？" x={360} y={420} start={C + 40} end={S01_DURATION} size={170} color="#7fc8ff" rotate={10} />
        </g>
      </svg>
      <Caption text="ミミズさん！" start={B + 20} end={C - 14} position="top" size={110} color="#ffe0ea" />
      <Caption text="ミミズって どんな いきもの？" start={C + 15} end={S01_DURATION} position="top" size={96} color="#ffe14d" />
    </AbsoluteFill>
  );
};
