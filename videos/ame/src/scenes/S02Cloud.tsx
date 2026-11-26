import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { ParkBg } from "../components/Backgrounds";
import { Cloud, Tsubu } from "../components/Ame";
import { Kid } from "../components/Kid";
import { INK, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S02_DURATION = DURATIONS[1];

const LOOK = at("s02_a"); // くもを よーく みて みよう
const TSUBU = at("s02_b"); // ちいさな みずの つぶが あつまって できて いる
const FLOAT = at("s02_c"); // かるいから ふわふわ ういて いる

const LENS = { x: 1370, y: 640, r: 285 };

export const S02Cloud: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = ip(f, [TSUBU - 5, TSUBU + 25], [0, 1]);
  const lens = pop(f, TSUBU + 18, 22);
  const cloudX = 1060 - zoom * 520;
  const cloudY = 570 + Math.sin(f * 0.05) * 10;
  const floaty = ip(f, [FLOAT, FLOAT + 30], [0.35, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <defs>
          <clipPath id="s02lens">
            <circle cx={LENS.x} cy={LENS.y} r={LENS.r - 6} />
          </clipPath>
        </defs>
        <ParkBg frame={f} />
        <g opacity={1 - zoom}>
          <Kid x={400} y={800} s={1.0} frame={f} mood="wow" armUp={ip(f, [LOOK + 30, LOOK + 50], [0, 0.55])} />
        </g>
        <rect width={1920} height={1080} fill="#ffffff" opacity={zoom * 0.45} />
        <Cloud x={cloudX} y={cloudY} s={2.0 - zoom * 0.35} face frame={f} />
        {/* むしめがねで おおきく みる */}
        {lens > 0 ? (
          <g opacity={Math.min(1, lens)}>
            <line
              x1={cloudX + 250}
              y1={cloudY + 20}
              x2={LENS.x - LENS.r + 10}
              y2={LENS.y - 30}
              stroke={INK}
              strokeWidth={6}
              strokeLinecap="round"
              strokeDasharray="2 16"
            />
            <circle cx={LENS.x} cy={LENS.y} r={LENS.r * lens} fill="#eef8ff" stroke={INK} strokeWidth={10} />
            <g clipPath="url(#s02lens)">
              {new Array(44).fill(0).map((_, i) => {
                const col = i % 8;
                const row = Math.floor(i / 8);
                const bx = LENS.x - 250 + col * 72 + (row % 2) * 36;
                const by = LENS.y - 215 + row * 86;
                return (
                  <Tsubu
                    key={i}
                    x={bx + Math.sin(f * 0.05 + i * 1.7) * 16 * floaty}
                    y={by + Math.cos(f * 0.045 + i * 2.3) * 22 * floaty}
                    r={(i % 3 === 0 ? 19 : 14) * pop(f, TSUBU + 30 + (i % 11) * 3, 12)}
                    face={i % 3 === 0}
                    frame={f + i * 13}
                  />
                );
              })}
            </g>
            <circle cx={LENS.x} cy={LENS.y} r={LENS.r * lens} fill="none" stroke={INK} strokeWidth={10} />
          </g>
        ) : null}
        <Pill text="みずの つぶ" x={LENS.x} y={990} s={pop(f, TSUBU + 75)} size={58} color="#d9f0ff" frame={f} />
        <Sfx text="ふわふわ" x={500} y={860} start={FLOAT + 45} end={S02_DURATION} size={110} color="#ffffff" />
      </svg>
      <Caption text="くもを みて みよう" start={LOOK + 10} end={TSUBU - 12} position="top" size={104} />
      <Caption text="ちいさな みずの つぶ" start={TSUBU + 35} end={FLOAT - 12} position="top" size={100} color="#bfe6ff" />
      <Caption text="かるいから うくよ" start={FLOAT + 15} end={S02_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
