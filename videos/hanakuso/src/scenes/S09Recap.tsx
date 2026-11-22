import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Booger, NoseInside, Shield } from "../components/Hanakuso";
import { Kid, Sparkle } from "../components/Kid";
import { Arrow, Heart, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S09_DURATION = DURATIONS[8];

const CATCH = at("s09_a"); // つかまえた ゴミの かたまり
const DRY = CATCH + 62;
const PROOF = at("s09_b"); // まもって くれた しるし
const BYE = at("s09_c"); // ほじらないで ティッシュで やさしくね
const SEEYOU = BYE + 72; // またね！

export const S09Recap: React.FC = () => {
  const f = useCurrentFrame();
  const toBye = ip(f, [BYE - 10, BYE + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toBye}>
          <DotsBg color="#eef8e4" dot="#dcf0c8" />
          {/* 1. ゴミを つかまえる */}
          <NoseInside
            id="s09in"
            x={330}
            y={570}
            w={1000}
            h={840}
            s={0.5 * pop(f, CATCH)}
            frame={f}
            flowBig={f - CATCH - 5}
            flowSmall={f - CATCH - 5}
          />
          <Pill text="ゴミを つかまえる" x={330} y={880} s={pop(f, CATCH + 25)} size={44} color="#d9f0ff" frame={f} />
          <Arrow x1={610} y1={570} x2={610 + 70 * pop(f, DRY - 8)} y2={570} />
          {/* 2. かわいて はなくそ */}
          <Booger x={960} y={570} s={2.3 * pop(f, DRY)} dry={ip(f, [DRY + 8, DRY + 45], [0, 1])} frame={f} />
          <Pill text="かわいて はなくそ" x={960} y={880} s={pop(f, DRY + 15)} size={44} color="#eef3a6" frame={f} />
          <Arrow x1={1240} y1={570} x2={1240 + 70 * pop(f, PROOF - 8)} y2={570} />
          {/* 3. まもった しるし */}
          <Shield x={1590} y={560 + Math.sin(f * 0.1) * 8} s={1.5 * pop(f, PROOF + 5)} />
          <Pill text="まもった しるし" x={1590} y={880} s={pop(f, PROOF + 25)} size={46} color="#d7f5e6" frame={f} />
        </g>
        <g opacity={toBye}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Kid x={1220} y={648} s={1.32} frame={f} shirt="#8ecae6" pants="#6d597a" hair="#3d2b1f" longHair />
          <Kid x={700} y={690} s={1.05} frame={f} armUp={ip(f, [SEEYOU, SEEYOU + 18], [0, 1])} />
          <Heart x={960} y={520 + Math.sin(f * 0.1) * 10} s={pop(f, BYE + 40)} />
          <Booger
            x={1620}
            y={830 + Math.sin(f * 0.12) * 10}
            s={1.5 * pop(f, BYE + 30)}
            frame={f}
            face
            rot={Math.sin(f * 0.15) * 6}
          />
          {f > SEEYOU
            ? [0, 1, 2, 3].map((i) => (
                <Sparkle
                  key={i}
                  x={700 + Math.cos(i * 1.6 + 2.6) * 330}
                  y={520 + Math.sin(i * 1.6 + 2.6) * 200}
                  s={pop(f, SEEYOU + i * 5, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
                />
              ))
            : null}
        </g>
      </svg>
      <Caption text="ゴミの かたまり" start={CATCH + 10} end={PROOF - 12} position="top" size={104} />
      <Caption text="まもった しるし" start={PROOF + 15} end={BYE - 12} position="top" size={104} color="#ffe14d" />
      <Caption text="ティッシュで やさしく" start={BYE + 15} end={SEEYOU - 6} position="top" size={96} />
      <Caption text="またね！" start={SEEYOU + 4} end={S09_DURATION} position="top" size={130} color="#ffe14d" />
    </AbsoluteFill>
  );
};
