import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Finger, FrontNose, Mote } from "../components/Hanakuso";
import { Arrow, Cross } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S07_DURATION = DURATIONS[6];

const PICK = at("s07_a"); // ゆびで ほじるのは やめよう
const HURT = at("s07_b"); // きずついて はなぢが でる ことも
const GERM = at("s07_c"); // ゆびの ばいきんも はいっちゃう

const NX = 860;
const NY = 560;
const NS = 2.1;
// ばいきんの はじめの ばしょ（ゆびさき）と、はいって いく はなの あな
const GERM_FROM: [number, number][] = [
  [520, 420],
  [600, 400],
  [562, 350],
];
const NOSE2: [number, number, number] = [1330, 600, 2.0];

export const S07Dont: React.FC = () => {
  const f = useCurrentFrame();
  const toGerm = ip(f, [GERM - 12, GERM + 8], [0, 1]);
  const pull = ip(f, [HURT - 5, HURT + 15], [0, 1]);
  const picking = 1 - pull;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toGerm}>
          <DotsBg color="#eef0ff" dot="#dfe3fb" />
          <Finger
            x={NX + 50 * NS + Math.sin(f * 0.5) * 12 * picking + pull * 60}
            y={NY + 36 * NS + Math.cos(f * 0.5) * 10 * picking + pull * 330}
            s={0.6 * NS}
            rot={-4}
          />
          <FrontNose
            x={NX + Math.sin(f * 0.5) * 4 * picking}
            y={NY}
            s={NS}
            frame={f}
            red={ip(f, [HURT + 10, HURT + 40], [0, 0.8])}
            bleed={ip(f, [HURT + 50, HURT + 85], [0, 1])}
          />
          <Cross x={1520} y={540} s={pop(f, PICK + 45) * 1.5} />
          <Sfx text="ほじほじ" x={400} y={470} start={PICK + 15} end={HURT - 15} size={110} color="#ffffff" />
          <Sfx text="いたっ" x={400} y={470} start={HURT + 20} end={GERM - 12} size={130} color="#ff8f8f" />
        </g>
        <g opacity={toGerm}>
          <DotsBg color="#fff0f0" dot="#ffe0e0" />
          <Finger x={560} y={430} s={1.9} />
          <FrontNose
            x={NOSE2[0]}
            y={NOSE2[1]}
            s={NOSE2[2]}
            frame={f}
            red={ip(f, [GERM + 80, GERM + 110], [0, 0.6])}
          />
          <Arrow x1={770} y1={470} x2={770 + 260 * pop(f, GERM + 25)} y2={470 + 60 * pop(f, GERM + 25)} />
          {GERM_FROM.map(([gx, gy], i) => {
            const hop = ip(f, [GERM + 40 + i * 14, GERM + 72 + i * 14], [0, 1]);
            const tx = NOSE2[0] + (i % 2 ? 52 : -52) * NOSE2[2];
            const ty = NOSE2[1] + 84 * NOSE2[2];
            return (
              <Mote
                key={i}
                kind="germ"
                x={gx + (tx - gx) * hop}
                y={gy + (ty - gy) * hop - Math.sin(hop * Math.PI) * 230 + Math.sin(f * 0.3 + i * 2) * 8 * (1 - hop)}
                s={1.5 - hop * 0.7}
                rot={hop * 360}
                opacity={pop(f, GERM + 5 + i * 5) * ip(hop, [0.88, 1], [1, 0])}
              />
            );
          })}
          <Sfx text="ぴょーん" x={960} y={840} start={GERM + 50} end={S07_DURATION} size={100} color="#d9c7ff" />
        </g>
      </svg>
      <Caption text="ほじらない" start={PICK + 15} end={HURT - 12} position="top" size={120} />
      <Caption text="はなぢが でる ことも" start={HURT + 15} end={GERM - 14} position="top" size={96} color="#ffb3b3" />
      <Caption text="ゆびの ばいきん" start={GERM + 15} end={S07_DURATION} position="top" size={104} color="#e4d6ff" />
    </AbsoluteFill>
  );
};
