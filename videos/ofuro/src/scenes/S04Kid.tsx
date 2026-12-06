import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { BathroomBg } from "../components/Backgrounds";
import { LevelMark, Steam, TUB, Tub, tubY } from "../components/Bath";
import { Kid, Sparkle } from "../components/Kid";
import { Arrow, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { getOut, HOME_TUB, KID, soak } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S04_DURATION = DURATIONS[3];

const IN = at("s04_a"); // きみが はいると すこし あがる
const SHARE = at("s04_b"); // はいった ぶんだけ どいて うえに
const OUT = at("s04_c"); // でると もとに もどる

const JUMP = IN + 70;
const LAND = JUMP + 18;
const LEAVE = OUT + 20;
const GONE = LEAVE + 30;
const SEAT = 628;

export const S04Kid: React.FC = () => {
  const f = useCurrentFrame();
  const p = ip(f, [JUMP, LAND], [0, 1], (t) => t * t) * ip(f, [LEAVE, GONE], [1, 0]);
  const now = soak(HOME_TUB, KID * p);
  const before = tubY(HOME_TUB.water);
  const after = tubY(soak(HOME_TUB, KID).level);
  const back = tubY(getOut(HOME_TUB, KID).water); // あふれて いないので もとと おなじ
  const kidY = f < LEAVE ? ip(f, [JUMP, LAND], [-420, SEAT], (t) => t * t) : ip(f, [LEAVE, GONE], [SEAT, -400]);
  const share = ip(f, [SHARE + 10, SHARE + 26], [0, 1]) * ip(f, [LEAVE - 10, LEAVE], [1, 0]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <BathroomBg />
        <Steam x={1300} y={480} frame={f} />
        <Tub id="s04" level={tubY(now.level)} frame={f} band={{ from: before, to: after, color: "#ffe36b", opacity: 0.75 * share }}>
          <Kid x={900} y={kidY} s={1} frame={f} pose="bath" mood={f > LAND && f < LAND + 40 ? "wow" : "happy"} armUp={0} />
        </Tub>
        <LevelMark y={before} label="まえ" opacity={ip(f, [IN + 30, IN + 44], [0, 1])} />
        <g opacity={share}>
          <Arrow x1={TUB.cx - 380} y1={before + 4} x2={TUB.cx - 380} y2={after - 20} color="#ff5d8f" width={14} />
          <Pill text="きみの ぶん" x={TUB.cx - 380} y={after - 90} s={pop(f, SHARE + 16)} size={52} color="#ffe36b" frame={f} />
        </g>
        <Sfx text="ざぶん" x={1320} y={380} start={LAND - 2} end={LAND + 50} size={120} color="#bfe9ff" />
        {f > GONE ? (
          <>
            <Sparkle x={TUB.cx + 420} y={back - 70} s={pop(f, GONE + 4)} />
            <Sparkle x={TUB.cx - 420} y={back - 90} s={0.7 * pop(f, GONE + 10)} color="#bfe9ff" />
          </>
        ) : null}
      </svg>
      <Caption text="すこし あがる" start={LAND + 20} end={SHARE + 6} position="top" size={110} />
      <Caption text="からだの ぶん どいた" start={SHARE + 30} end={OUT - 6} position="top" size={100} color="#ffe14d" />
      <Caption text="でると もどる" start={GONE} end={S04_DURATION} position="top" size={110} color="#bfe9ff" />
    </AbsoluteFill>
  );
};
