import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg, ParkBg } from "../components/Backgrounds";
import { Mote, MOTE_KINDS, SideHead } from "../components/Hanakuso";
import { Kid } from "../components/Kid";
import { Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S02_DURATION = DURATIONS[1];

const AIR = at("s02_a"); // くうきの なかの ちいさな ゴミ
const KINDS = at("s02_b"); // ほこり・すな・かふん・ばいきん
const BREATHE = at("s02_c"); // いきを すうと はなに はいる

const XS = [330, 750, 1170, 1590];
const NAMES = ["ほこり", "すな", "かふん", "ばいきん"];
const NAME_AT = [5, 25, 45, 80];
const NAME_COLORS = ["#e6e6ee", "#ffe6c4", "#fff3a8", "#e4d6ff"];

export const S02Dust: React.FC = () => {
  const f = useCurrentFrame();
  const toKinds = ip(f, [KINDS - 12, KINDS + 8], [0, 1]);
  const toNose = ip(f, [BREATHE - 12, BREATHE + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toNose}>
          <ParkBg frame={f} />
          <g opacity={1 - toKinds}>
            <Kid x={1480} y={730} s={1.15} frame={f} />
          </g>
          {/* ふわふわ とぶ ゴミ */}
          {new Array(16).fill(0).map((_, i) => (
            <Mote
              key={i}
              kind={MOTE_KINDS[i % 4]}
              x={((i * 263 + f * 0.8 * (1 + (i % 3) * 0.3)) % 2000) - 40}
              y={330 + ((i * 137) % 560) + Math.sin(f * 0.05 + i) * 30}
              s={0.55 + (i % 3) * 0.12}
              rot={f * (1 + (i % 3)) + i * 40}
              opacity={ip(f, [AIR + 35 + i * 3, AIR + 60 + i * 3], [0, 1]) * (1 - toKinds * 0.8)}
            />
          ))}
          <Sfx text="ふわふわ" x={520} y={900} start={AIR + 70} end={KINDS - 12} size={100} color="#ffffff" />
          {/* ゴミの なかま */}
          <rect width={1920} height={1080} fill="#ffffff" opacity={toKinds * 0.6} />
          {MOTE_KINDS.map((kind, i) => (
            <g key={kind}>
              <Mote
                kind={kind}
                x={XS[i]}
                y={560 + Math.sin(f * 0.1 + i * 1.5) * 12}
                s={3.4 * pop(f, KINDS + NAME_AT[i])}
                rot={Math.sin(f * 0.07 + i) * 8}
              />
              <Pill text={NAMES[i]} x={XS[i]} y={800} s={pop(f, KINDS + NAME_AT[i] + 8)} size={58} color={NAME_COLORS[i]} frame={f} />
            </g>
          ))}
        </g>
        <g opacity={toNose}>
          <DotsBg color="#eafaf4" dot="#d5f1e6" />
          <SideHead
            x={1040}
            y={640}
            frame={f}
            mood={f < BREATHE + 70 ? "smile" : "wow"}
            inside={ip(f, [BREATHE + 10, BREATHE + 30], [0, 1])}
            motes={ip(f, [BREATHE + 5, BREATHE + 25], [0, 1])}
          />
          <Sfx text="すーっ" x={400} y={470} start={BREATHE + 35} end={S02_DURATION} size={120} color="#bfe4ff" />
        </g>
      </svg>
      <Caption text="ちいさな ゴミ" start={AIR + 15} end={KINDS - 12} position="top" size={110} />
      <Caption text="ゴミ いろいろ" start={KINDS + 10} end={BREATHE - 12} position="top" size={104} />
      <Caption text="はなに はいる" start={BREATHE + 20} end={S02_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
