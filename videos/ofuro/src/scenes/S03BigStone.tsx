import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { TableBg } from "../components/Backgrounds";
import { CUP, Cup, cupY, LevelMark, Stone } from "../components/Bath";
import { at } from "../cue";
import { clamp01, ip, pop } from "../lib/anim";
import { BIG_STONE, CUP_WATER, soak } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S03_DURATION = DURATIONS[2];

const BIG = at("s03_a"); // おおきな いしを いれて みよう
const LOTS = at("s03_b"); // たくさん どかすから ぐーんと あがる
const OVER = at("s03_c"); // ふちを こえると… あふれちゃった！

const STONE_R = 165;
const BOTTOM = CUP.bottomY - STONE_R + 20;
const TOP = 330;
// いしは ゆっくり しずむ。ふちまで くるのが「ふちを こえると」の ところ、あふれるのが「あふれちゃった」
const IN0 = LOTS + 20;
const RIM = OVER + 20;
const IN1 = OVER + 60;
const GAP = (CUP_WATER.capacity - CUP_WATER.water) / BIG_STONE; // ふちまでの すきまが うまる わりあい

export const S03BigStone: React.FC = () => {
  const f = useCurrentFrame();
  const p = ip(f, [IN0, RIM, IN1], [0, GAP, 1], (t) => t);
  const before = cupY(CUP_WATER.water);
  const now = soak(CUP_WATER, BIG_STONE * p);
  const full = soak(CUP_WATER, BIG_STONE);
  const stoneY = ip(p, [0, 1], [before - STONE_R + 30, BOTTOM], (t) => t);
  const flow = now.spilled > 0 ? ip(f, [RIM, RIM + 10, IN1, IN1 + 40], [0, 1, 0.8, 0]) : 0;
  const puddle = clamp01(now.spilled / full.spilled);
  const y = f < IN0 ? ip(f, [IN0 - 30, IN0], [TOP, before - STONE_R + 30]) + Math.sin(f * 0.08) * 8 * (f < IN0 - 30 ? 1 : 0) : stoneY;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <TableBg />
        <Cup id="s03" level={cupY(now.level)} frame={f} flow={flow} puddle={puddle}>
          <Stone x={CUP.cx} y={y} size={STONE_R * pop(f, BIG + 16, 22)} frame={f} mood={f > RIM ? "wow" : "happy"} />
        </Cup>
        <LevelMark y={before} label="まえ" opacity={ip(f, [BIG + 40, BIG + 54], [0, 1])} x0={CUP.cx - 280} x1={CUP.cx + 280} />
        <LevelMark y={CUP.rimY} label="ふち" color="#ff9f43" opacity={ip(f, [OVER, OVER + 14], [0, 1]) * ip(f, [IN1 + 30, IN1 + 50], [1, 0])} x0={CUP.cx - 300} x1={CUP.cx + 300} />
        <Sfx text="ぐーん" x={1500} y={430} start={LOTS + 70} end={OVER - 6} size={130} color="#ffe14d" />
        <Sfx text="ざばっ" x={500} y={600} start={RIM + 8} end={S03_DURATION} size={130} color="#bfe9ff" rotate={-10} />
      </svg>
      <Caption text="おおきな いし" start={BIG + 20} end={LOTS + 60} position="top" size={84} align="left" />
      <Caption text="あふれた！" start={IN1 - 10} end={S03_DURATION} position="top" size={100} color="#bfe9ff" align="left" />
    </AbsoluteFill>
  );
};
