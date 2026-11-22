import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Booger, FrontNose, Rosette, Shield, SideHead } from "../components/Hanakuso";
import { Sparkle } from "../components/Kid";
import { Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S05_DURATION = DURATIONS[4];

const ASK = at("s05_a"); // なんの ため？
const GUARD = at("s05_b"); // はなが まもって くれて いる
const PROOF = at("s05_c"); // がんばった しるし

export const S05Why: React.FC = () => {
  const f = useCurrentFrame();
  const toGuard = ip(f, [GUARD - 10, GUARD + 10], [0, 1]);
  const toProof = ip(f, [PROOF - 12, PROOF + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toGuard}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Booger x={960} y={640} s={3.2 * pop(f, ASK)} frame={f} rot={Math.sin(f * 0.08) * 5} />
          <Sfx text="？" x={1500} y={480} start={ASK + 20} end={GUARD} size={240} color="#ff8fa3" />
          <Sfx text="？" x={420} y={520} start={ASK + 30} end={GUARD} size={170} color="#7fc8ff" rotate={10} />
        </g>
        <g opacity={toGuard * (1 - toProof)}>
          <DotsBg color="#eafaf4" dot="#d5f1e6" />
          <SideHead x={900} y={640} frame={f} inside={1} motes={1} block={1} />
          {f > GUARD + 100
            ? [0, 1].map((i) => (
                <Sparkle
                  key={i}
                  x={[790, 960][i]}
                  y={[560, 760][i]}
                  s={pop(f, GUARD + 100 + i * 8, 12) * (0.7 + 0.15 * Math.sin(f * 0.3 + i))}
                  color="#ffffff"
                />
              ))
            : null}
          <Sfx text="ストップ！" x={330} y={430} start={GUARD + 45} end={PROOF - 12} size={100} color="#ffe14d" />
          <Shield x={1500} y={560 + Math.sin(f * 0.1) * 8} s={1.7 * pop(f, GUARD + 95)} />
          <Pill text="からだを まもる" x={1500} y={850} s={pop(f, GUARD + 110)} size={54} color="#d7f5e6" frame={f} />
        </g>
        <g opacity={toProof}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <FrontNose x={600} y={620 + Math.sin(f * 0.08) * 6} s={2.0} frame={f} rot={Math.sin(f * 0.08) * 3} />
          <Booger x={1220} y={660 + Math.sin(f * 0.12) * 10} s={2.5 * pop(f, PROOF + 5)} frame={f} face />
          <Rosette x={1520} y={470} s={1.15 * pop(f, PROOF + 35)} rot={Math.sin(f * 0.1) * 6} />
          {f > PROOF + 45
            ? [0, 1, 2, 3].map((i) => (
                <Sparkle
                  key={i}
                  x={1220 + Math.cos(i * 1.6 + 2.2) * 330}
                  y={640 + Math.sin(i * 1.6 + 2.2) * 250}
                  s={pop(f, PROOF + 45 + i * 5, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
                />
              ))
            : null}
        </g>
      </svg>
      <Caption text="なんの ため？" start={ASK + 10} end={GUARD - 12} position="top" size={110} color="#ffe14d" />
      <Caption text="はなが まもる" start={GUARD + 20} end={PROOF - 14} position="top" size={110} />
      <Caption text="がんばった しるし" start={PROOF + 15} end={S05_DURATION} position="top" size={100} color="#ffe14d" />
    </AbsoluteFill>
  );
};
