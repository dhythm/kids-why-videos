import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Cloud, RainFall, Shizuku, Tsubu } from "../components/Ame";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { floats, mergeRadius, RAIN_CLOUD } from "../lib/rain";

export const S03_DURATION = DURATIONS[2];

const STICK = at("s03_a"); // つぶと つぶが くっついて おおきく なる
const HEAVY = at("s03_b"); // おもく なって ういて いられない
const DROP = at("s03_c"); // ぽとん！ これが あめ

const R0 = 30;
const LIMIT = 55; // これより おおきい つぶは おちる
const C = { x: 960, y: 560 };
const START = [
  { x: 420, y: 420 },
  { x: 640, y: 720 },
  { x: 1480, y: 400 },
  { x: 1300, y: 760 },
  { x: 520, y: 880 },
  { x: 800, y: 380 },
  { x: 1560, y: 820 },
  { x: 1180, y: 380 },
];
const PAIR = [
  { x: 620, y: 560 },
  { x: 1320, y: 560 },
  { x: 760, y: 700 },
  { x: 1220, y: 660 },
];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const S03Fall: React.FC = () => {
  const f = useCurrentFrame();
  const p1 = ip(f, [STICK + 25, STICK + 62], [0, 1]);
  const p2 = ip(f, [STICK + 82, STICK + 118], [0, 1]);
  const stage = p2 >= 1 ? 8 : p1 >= 1 ? 2 : 1;
  const r = mergeRadius(R0, stage);
  const falling = !floats(r, LIMIT);
  const sink = falling ? ip(f, [HEAVY + 45, DROP - 5], [0, 330], (t) => t * t) : 0;
  const toOutside = ip(f, [DROP - 12, DROP + 6], [0, 1]);
  const squash = falling ? 1 + Math.sin(f * 0.25) * 0.03 : 1;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toOutside}>
          <DotsBg color="#e6eff8" dot="#f4f9ff" />
          {/* まわりで ういて いる ちいさな つぶ */}
          {new Array(18).fill(0).map((_, i) => (
            <Tsubu
              key={i}
              x={((i * 331 + 90) % 1800) + 60 + Math.sin(f * 0.04 + i) * 18}
              y={300 + ((i * 197) % 700) + Math.cos(f * 0.035 + i * 2) * 20}
              r={11 + (i % 3) * 3}
              opacity={0.55}
            />
          ))}
          {stage === 1
            ? START.map((s, i) => (
                <Tsubu
                  key={i}
                  x={lerp(s.x, PAIR[i >> 1].x + (i % 2 ? 22 : -22), p1) + Math.sin(f * 0.06 + i) * 10 * (1 - p1)}
                  y={lerp(s.y, PAIR[i >> 1].y, p1) + Math.cos(f * 0.05 + i * 2) * 12 * (1 - p1)}
                  r={R0 * pop(f, STICK - 10 + i * 2, 12)}
                  face
                  frame={f + i * 17}
                />
              ))
            : null}
          {stage === 2
            ? PAIR.map((q, i) => (
                <Tsubu
                  key={i}
                  x={lerp(q.x, C.x + (i % 2 ? 20 : -20), p2)}
                  y={lerp(q.y, C.y + (i > 1 ? 20 : -20), p2) + Math.sin(f * 0.07 + i) * 8 * (1 - p2)}
                  r={r * (1 + 0.25 * ip(f, [STICK + 62, STICK + 68, STICK + 76], [0, 1, 0]))}
                  face
                  frame={f + i * 17}
                />
              ))
            : null}
          {stage === 8 ? (
            <g transform={`translate(${C.x} ${C.y + sink}) scale(${1.9 / squash} ${1.9 * squash})`}>
              <Tsubu
                x={0}
                y={0}
                r={r * (1 + 0.25 * ip(f, [STICK + 118, STICK + 124, STICK + 134], [0, 1, 0]))}
                face
                frame={f}
                mood={f > HEAVY + 20 ? "wow" : "smile"}
              />
            </g>
          ) : null}
          <Sfx text="ぴたっ" x={1500} y={600} start={STICK + 60} end={STICK + 100} size={110} color="#bfe6ff" />
          <Sfx text="ぴたっ" x={420} y={620} start={STICK + 118} end={HEAVY - 10} size={130} color="#ffe14d" rotate={8} />
          <Sfx text="ずしっ" x={1420} y={520} start={HEAVY + 35} end={DROP - 14} size={150} color="#ffb14d" />
        </g>
        <g opacity={toOutside}>
          <rect width={1920} height={1080} fill="#cbd9e8" />
          <ellipse cx={960} cy={1160} rx={1500} ry={300} fill="#9fcf8a" />
          <RainFall frame={f} t0={DROP + 40} x0={520} x1={1400} top={680} ground={980} n={16} amount={ip(f, [DROP + 40, DROP + 90], [0.2, 1])} />
          <Shizuku
            x={960}
            y={ip(f, [DROP, DROP + 26], [640, 930], (t) => t * t)}
            s={0.9}
            frame={f}
            mood="wow"
            opacity={ip(f, [DROP + 26, DROP + 32], [1, 0])}
          />
          <Cloud x={960} y={540 + Math.sin(f * 0.06) * 6} s={2.0} color={RAIN_CLOUD} face frame={f} />
          <Sfx text="ぽとん！" x={1380} y={900} start={DROP + 24} end={DROP + 80} size={130} color="#bfe6ff" />
        </g>
      </svg>
      <Caption text="つぶが くっつく" start={STICK + 12} end={HEAVY - 12} position="top" size={104} />
      <Caption text="おもく なった" start={HEAVY + 15} end={DROP - 14} position="top" size={110} color="#ffb14d" />
      <Caption text="これが あめ" start={DROP + 50} end={S03_DURATION} position="top" size={120} color="#ffe14d" />
    </AbsoluteFill>
  );
};
