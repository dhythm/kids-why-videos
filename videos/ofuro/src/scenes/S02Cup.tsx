import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { TableBg } from "../components/Backgrounds";
import { CUP, Cup, cupY, LevelMark, Stone } from "../components/Bath";
import { Arrow } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { CUP_WATER, SMALL_STONE, soak } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S02_DURATION = DURATIONS[1];

const PUT = at("s02_a"); // コップに いしを いれて みよう
const UP = at("s02_b"); // みずの たかさが あがった
const WHY = at("s02_c"); // おなじ ところに いられない → どいて うえへ

const DROP = PUT + 82; // ぽちゃん
const SINK = DROP + 34;
const STONE_R = 78;
const BOTTOM = CUP.bottomY - STONE_R - 4;

export const S02Cup: React.FC = () => {
  const f = useCurrentFrame();
  const before = cupY(CUP_WATER.water);
  // いしが みずに しずんだ ぶんだけ、みずが どく
  const stoneY = ip(f, [DROP, SINK], [150, BOTTOM], (t) => t * t);
  const under = ip(stoneY, [before - STONE_R, before + STONE_R], [0, 1], (t) => t);
  const level = cupY(soak(CUP_WATER, SMALL_STONE * under).level);
  const after = cupY(soak(CUP_WATER, SMALL_STONE).level);
  const why = ip(f, [WHY + 10, WHY + 30], [0, 1]);
  const pulse = 1 + Math.sin(f * 0.2) * 0.04;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <TableBg />
        <Cup id="s02" level={level} frame={f}>
          {/* いしが いる ところ（みずは ここに いられない） */}
          <ellipse cx={CUP.cx} cy={stoneY} rx={STONE_R * 1.25 * pulse} ry={STONE_R * 1.15 * pulse} fill="#ffe36b" opacity={0.55 * why} />
          <Stone x={ip(f, [DROP - 24, DROP], [1400, CUP.cx])} y={f < DROP ? ip(f, [DROP - 24, DROP], [330, 150]) + Math.sin(f * 0.1) * 8 : stoneY} size={STONE_R * pop(f, PUT + 20)} frame={f} mood={f > DROP && f < UP ? "wow" : "smile"} rot={f < SINK ? Math.sin(f * 0.3) * 6 : 0} />
        </Cup>
        <LevelMark y={before} label="まえ" opacity={ip(f, [PUT + 50, PUT + 64], [0, 1])} x0={CUP.cx - 280} x1={CUP.cx + 280} />
        {/* あがった ぶん */}
        <g opacity={ip(f, [UP, UP + 14], [0, 1])}>
          <Arrow x1={CUP.cx - 340} y1={before + 6} x2={CUP.cx - 340} y2={after - 4} color="#ff5d8f" width={16} />
        </g>
        {/* どいた みずが うえへ */}
        <g opacity={why}>
          {[-1, 1].map((d) => (
            <Arrow
              key={d}
              x1={CUP.cx + d * 110}
              y1={BOTTOM + 20}
              x2={CUP.cx + d * 190}
              y2={BOTTOM - 150 - 60 * ip(f, [WHY + 20, WHY + 60], [0, 1])}
              color="#2f8fe0"
              width={16}
            />
          ))}
        </g>
        <Sfx text="ぽちゃん" x={1400} y={380} start={SINK - 22} end={UP - 6} size={120} color="#bfe9ff" />
      </svg>
      <Caption text="いしを いれると…" start={PUT + 20} end={UP - 8} position="top" size={100} />
      <Caption text="みずが あがった！" start={UP + 10} end={WHY - 6} position="top" size={110} color="#ffe14d" />
      <Caption text="みずが どいた" start={WHY + 40} end={S02_DURATION} position="top" size={110} color="#bfe9ff" />
    </AbsoluteFill>
  );
};
