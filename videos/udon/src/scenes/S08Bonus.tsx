import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Fist, Lens, Net, NoodleLine, wavyPoints } from "../components/Udon";
import { ip } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { pullStrand, springBack } from "../lib/noodle";

export const S08_DURATION = DURATIONS[7];

const PULL = 20; // ひっぱると びよーん
const NET = 210; // なかの あみの おかげ

const BASE = 560;
const Y = 840;

/** ひっぱって、はなして、また ひっぱる */
function pullAt(f: number): number {
  const cycle = 130;
  const k = Math.max(0, f - PULL - 10) % cycle;
  return k < 70 ? ip(k, [0, 60], [0, 1]) : springBack(k - 70, 0.15);
}

export const S08Bonus: React.FC = () => {
  const f = useCurrentFrame();
  const pull = pullAt(f);
  const s = pullStrand(pull, BASE, 64);
  const half = s.length / 2;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#e3f4ff" dot="#cfe9fa" />
        <NoodleLine points={wavyPoints(960 - half, Y, 960 + half, Y, 6, f * 0.2, 30)} thickness={s.thickness} />
        <Fist x={960 - half - 40} y={Y} s={1} />
        <Fist x={960 + half + 40} y={Y} s={1} flip />
        {f > NET ? (
          <Lens id="s08lens" x={960} y={490} r={210} s={ip(f, [NET, NET + 20], [0, 1])}>
            <rect x={700} y={240} width={520} height={500} fill="#fff8e6" />
            <Net x={960} y={490} cols={5} rows={3} gap={62} knead={1} frame={f} stretchX={1 + pull * 0.55} nodeR={24} />
          </Lens>
        ) : null}
        <Sfx text="びよーん" x={1560} y={560} start={PULL + 30} end={NET - 5} size={110} color="#ffe14d" />
        <Sfx text="もちもち" x={1560} y={560} start={NET + 60} end={S08_DURATION} size={100} color="#ff8fa3" rotate={6} />
      </svg>
      <Caption text="おまけ：ひっぱると のびる" start={PULL + 10} end={NET - 10} position="top" size={88} color="#ffe14d" />
      <Caption text="なかの あみの おかげ" start={NET + 15} end={S08_DURATION} position="top" size={92} />
    </AbsoluteFill>
  );
};
