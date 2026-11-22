import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Face } from "../components/Characters";
import {
  Booger,
  Finger,
  FrontNose,
  SKIN,
  Tissue,
  TissueBall,
  TrashBin,
  WashHands,
} from "../components/Hanakuso";
import { Sparkle } from "../components/Kid";
import { Cross, INK } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S08_DURATION = DURATIONS[7];

const BLOW = at("s08_a"); // ティッシュで やさしく
const ONE = at("s08_b"); // かたほう ずつ ふーん
const TOSS = at("s08_c"); // たべないで ティッシュに ぽい
const WASH = at("s08_d"); // てを あらおう

const WRAP = TOSS + 50; // ティッシュを まるめる
const THROW = TOSS + 62; // ぽい

export const S08Tissue: React.FC = () => {
  const f = useCurrentFrame();
  const toToss = ip(f, [TOSS - 12, TOSS + 8], [0, 1]);
  const toWash = ip(f, [WASH - 12, WASH + 8], [0, 1]);
  const puff = f > ONE + 30 && f < ONE + 75 ? Math.sin((f - ONE - 30) * 0.5) : 0;
  const wrap = ip(f, [WRAP, WRAP + 12], [0, 1]);
  const fly = ip(f, [THROW, THROW + 28], [0, 1], (t) => t);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toToss}>
          <DotsBg color="#eafaf4" dot="#d5f1e6" />
          <FrontNose x={960 + puff * 4} y={520} s={2.0} frame={f} booger={1} />
          <Tissue x={960 + puff * 4} y={770 + ip(f, [BLOW + 15, BLOW + 40], [420, 0])} s={2.4 * (1 + Math.abs(puff) * 0.05)} />
          {/* かたほうを おさえる ゆび */}
          <Finger x={ip(f, [ONE, ONE + 20], [-80, 748])} y={610} s={1.2} rot={90} />
          {puff !== 0
            ? [-1, 1].map((d) => (
                <path
                  key={d}
                  d={`M ${960 + d * 300} 760 q ${d * 40} 14 ${d * 56} 50 M ${960 + d * 310} 860 q ${d * 34} 6 ${d * 60} 34`}
                  stroke="#7fc8ff"
                  strokeWidth={14}
                  fill="none"
                  strokeLinecap="round"
                  opacity={0.5 + 0.5 * Math.abs(puff)}
                />
              ))
            : null}
          <Sfx text="やさしく" x={400} y={440} start={BLOW + 50} end={ONE - 10} size={110} color="#ffffff" />
          <Sfx text="ふーん" x={1520} y={480} start={ONE + 30} end={TOSS - 12} size={130} color="#bfe4ff" />
        </g>
        <g opacity={toToss * (1 - toWash)}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          {/* たべない */}
          <g opacity={ip(f, [WRAP - 8, WRAP + 4], [1, 0])}>
            <g transform={`translate(1000 440) scale(${pop(f, TOSS + 22)})`}>
              <circle r={110} fill={SKIN} stroke={INK} strokeWidth={7} />
              <Face r={110} frame={f} mood="wow" />
            </g>
            <Cross x={1000} y={440} s={pop(f, TOSS + 34) * 1.25} />
          </g>
          {/* ティッシュに のせて、まるめて、ぽい */}
          <Tissue x={600} y={700} s={2.0 * (1 - wrap)} rot={-6} />
          <Booger x={600} y={690} s={1.0 * pop(f, TOSS + 5) * (1 - wrap)} frame={f} />
          {fly < 1 ? (
            <TissueBall
              x={600 + (1400 - 600) * fly}
              y={700 + (640 - 700) * fly - Math.sin(fly * Math.PI) * 300}
              s={1.3 * wrap}
              rot={fly * 400}
            />
          ) : null}
          <TrashBin
            x={1400}
            y={740}
            s={1.3 * pop(f, TOSS + 10)}
            lid={ip(f, [WRAP - 5, WRAP + 10], [0, 1]) - ip(f, [THROW + 32, THROW + 44], [0, 1])}
          />
          <Sfx text="ぽい" x={1000} y={470} start={THROW + 8} end={WASH - 12} size={150} color="#ffffff" />
        </g>
        <g opacity={toWash}>
          <DotsBg color="#e3f4ff" dot="#cfe9fa" />
          <WashHands x={960} y={770} s={0.95} frame={f} />
          <Sfx text="ごしごし" x={420} y={560} start={WASH + 15} end={S08_DURATION} size={110} color="#ffffff" />
          {f > WASH + 50
            ? [0, 1, 2].map((i) => (
                <Sparkle
                  key={i}
                  x={1440 + (i % 2) * 150}
                  y={440 + i * 170}
                  s={pop(f, WASH + 50 + i * 6, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
                  color="#ffffff"
                />
              ))
            : null}
        </g>
      </svg>
      <Caption text="ティッシュで やさしく" start={BLOW + 15} end={ONE - 12} position="top" size={96} />
      <Caption text="かたほう ずつ" start={ONE + 10} end={TOSS - 14} position="top" size={110} color="#ffe14d" />
      <Caption text="ティッシュに ぽい" start={TOSS + 15} end={WASH - 14} position="top" size={104} />
      <Caption text="てを あらう" start={WASH + 12} end={S08_DURATION} position="top" size={110} color="#ffe14d" />
    </AbsoluteFill>
  );
};
