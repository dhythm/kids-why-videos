import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { Landscape, Puddle, RisingVapor, SEA_Y, Sun } from "../components/Ame";
import { Kid } from "../components/Kid";
import { Arrow, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { puddleLeft } from "../lib/rain";

export const S06_DURATION = DURATIONS[5];

const ASK = at("s06_a"); // みずたまりの みずは どこへ？
const WARM = at("s06_b"); // おひさまに あたためられると、めに みえない つぶに
const RISE = at("s06_c"); // ふわーっと そらへ のぼる
const SAME = at("s06_d"); // うみの みずも かわの みずも おなじ

export const S06Up: React.FC = () => {
  const f = useCurrentFrame();
  const sun = pop(f, WARM + 5, 22);
  const evap = ip(f, [WARM + 50, SAME - 15], [0, 0.82], (t) => t);
  const left = puddleLeft(evap);
  const toSea = ip(f, [SAME - 12, SAME + 8], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toSea}>
          <rect width={1920} height={1080} fill="#d6e6f2" />
          <rect width={1920} height={1080} fill="#cdeaff" opacity={sun} />
          <ellipse cx={960} cy={1190} rx={1500} ry={420} fill="#9bd97c" />
          {/* ひかり */}
          {sun > 0
            ? [0, 1, 2].map((i) => (
                <path
                  key={i}
                  d={`M 1500 500 L ${700 + i * 220} 880 L ${860 + i * 220} 880 Z`}
                  fill="#fff3b0"
                  opacity={0.35 * Math.min(1, sun) * (0.8 + 0.2 * Math.sin(f * 0.1 + i))}
                />
              ))
            : null}
          <Puddle x={960} y={890} s={1.25 * Math.sqrt(left)} frame={f} />
          <RisingVapor
            frame={f}
            t0={WARM + 55}
            x0={960 - 260 * Math.sqrt(left)}
            x1={960 + 260 * Math.sqrt(left)}
            bottom={860}
            top={f > RISE ? 300 : 520}
            n={16}
            amount={ip(f, [WARM + 55, WARM + 110], [0.3, 1])}
          />
          <Sun x={1560} y={440} s={1.0 * sun} frame={f} />
          <Kid x={330} y={770} s={0.95} frame={f} raincoat mood={f > WARM + 60 ? "wow" : "smile"} armUp={ip(f, [RISE + 10, RISE + 30], [0, 0.6])} />
          <Arrow x1={960} y1={640} x2={960} y2={640 - 250 * pop(f, RISE + 15)} color="#4aa3e8" width={22} />
          <Sfx text="？" x={1250} y={600} start={ASK + 55} end={WARM - 10} size={220} color="#ff8fa3" />
          <Sfx text="ぽかぽか" x={1300} y={720} start={WARM + 30} end={WARM + 110} size={100} color="#ffd23f" rotate={6} />
          <Sfx text="ふわーっ" x={1280} y={560} start={RISE + 25} end={SAME - 14} size={130} color="#ffffff" />
          <Pill text="めに みえない つぶ" x={700} y={470} s={pop(f, WARM + 105) * (f < RISE - 8 ? 1 : 0)} size={50} color="#eaf6ff" frame={f} />
        </g>
        <g opacity={toSea}>
          <Landscape frame={f} />
          <Sun x={1620} y={420} s={0.9} frame={f} />
          <RisingVapor frame={f} t0={SAME - 60} x0={1380} x1={1880} bottom={SEA_Y} top={380} n={10} r={15} />
          <RisingVapor frame={f} t0={SAME - 40} x0={700} x1={1250} bottom={850} top={380} n={7} r={15} />
          <Pill text="かわ" x={860} y={980} s={pop(f, SAME + 55)} size={56} color="#d9f0ff" frame={f} />
          <Pill text="うみ" x={1640} y={1010} s={pop(f, SAME + 20)} size={56} color="#ffffff" frame={f} />
          <Arrow x1={1560} y1={760} x2={1560} y2={760 - 170 * pop(f, SAME + 25)} color="#4aa3e8" width={20} />
          <Arrow x1={980} y1={720} x2={980} y2={720 - 170 * pop(f, SAME + 60)} color="#4aa3e8" width={20} />
        </g>
      </svg>
      <Caption text="みずたまりは どこへ？" start={ASK + 12} end={WARM - 12} position="top" size={100} />
      <Caption text="ちいさな つぶに なる" start={WARM + 60} end={RISE - 12} position="top" size={100} color="#ffe14d" />
      <Caption text="そらへ のぼる" start={RISE + 15} end={SAME - 14} position="top" size={110} color="#bfe6ff" />
      <Caption text="うみも かわも おなじ" start={SAME + 15} end={S06_DURATION} position="top" size={100} />
    </AbsoluteFill>
  );
};
