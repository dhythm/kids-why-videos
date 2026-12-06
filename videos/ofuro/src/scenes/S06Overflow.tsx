import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, FONT, Sfx } from "../components/Caption";
import { BathroomBg } from "../components/Backgrounds";
import { LevelMark, Steam, TUB, Tub, tubY } from "../components/Bath";
import { INK, Sumo } from "../components/Characters";
import { Arrow } from "../components/Things";
import { at } from "../cue";
import { clamp01, ip } from "../lib/anim";
import { getOut, HOME_TUB, soak, SUMO } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S06_DURATION = DURATIONS[5];

const IN = at("s06_a"); // おゆが たくさん どいて ぐーんと あがる
const OVER = at("s06_b"); // ふちを こえて ざばーっ！
const GONE = at("s06_c"); // あふれた おゆは もどって こない

const ARRIVE = IN + 26;
const SIT0 = IN + 40;
const RIM = OVER - 8; // ふちまで きた
const SIT1 = OVER + 30;
const UP0 = GONE + 14;
const UP1 = UP0 + 36;
const GAP = (HOME_TUB.capacity - HOME_TUB.water) / SUMO; // ふちまでの すきまが うまる わりあい
const TOUCH = tubY(HOME_TUB.water) - 380; // おなかが おゆに ついた ところ
const SEAT = 540;

/** よこの めもり（こども ひとりぶん = 1こ） */
const Gauge: React.FC<{ filled: number; frame: number; opacity: number }> = ({ filled, frame, opacity }) => {
  const unit = tubY(0) - tubY(1);
  const base = tubY(HOME_TUB.water);
  const gapUnits = HOME_TUB.capacity - HOME_TUB.water;
  return (
    <g opacity={opacity}>
      <path d={`M 110 ${TUB.rimY} L ${TUB.cx - TUB.w / 2 - 60} ${TUB.rimY}`} stroke="#ff9f43" strokeWidth={6} strokeDasharray="14 12" />
      <text x={90} y={TUB.rimY + 6} textAnchor="end" dominantBaseline="middle" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40 }} fill="#ff9f43" stroke="#ffffff" strokeWidth={8} paintOrder="stroke">
        ふち
      </text>
      {new Array(SUMO).fill(0).map((_, i) => {
        const s = clamp01((filled - i) * 2);
        if (s <= 0) {
          return null;
        }
        const over = i >= gapUnits;
        const y = base - unit * (i + 1);
        return (
          <g key={i} transform={`translate(185 ${y + unit / 2}) scale(${s})`}>
            <rect x={-75} y={-unit / 2 + 2} width={150} height={unit - 4} rx={10} fill={over ? "#ff8fb1" : "#6cc6ff"} stroke={INK} strokeWidth={4} />
            <text y={2} textAnchor="middle" dominantBaseline="middle" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 26 }} fill="#ffffff" stroke={INK} strokeWidth={4} paintOrder="stroke">
              {i + 1}
            </text>
          </g>
        );
      })}
      {filled > gapUnits + 0.5 ? (
        <text x={275} y={base - unit * (gapUnits + 3)} dominantBaseline="middle" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40 }} fill="#ff5d8f" stroke="#ffffff" strokeWidth={8} paintOrder="stroke" transform={`rotate(${Math.sin(frame * 0.2) * 3} 275 ${base - unit * (gapUnits + 3)})`}>
          あふれる
        </text>
      ) : null}
    </g>
  );
};

export const S06Overflow: React.FC = () => {
  const f = useCurrentFrame();
  const pIn = ip(f, [SIT0, RIM, SIT1], [0, GAP, 1], (t) => t);
  const pOut = ip(f, [UP0, UP1], [1, 0]);
  const entering = f < UP0;
  const left = getOut(HOME_TUB, SUMO); // あふれた あとの おゆ
  const now = entering ? soak(HOME_TUB, SUMO * pIn) : soak(left, SUMO * pOut);
  const full = soak(HOME_TUB, SUMO);
  const flow = entering && now.spilled > 0 ? ip(f, [RIM, RIM + 8, SIT1, SIT1 + 50], [0, 1, 0.9, 0]) : 0;
  const puddle = entering ? clamp01(now.spilled / full.spilled) : 1;
  const sumoY = f < SIT0 ? ip(f, [IN, ARRIVE], [-520, TOUCH], (t) => t * t) : entering ? TOUCH + (SEAT - TOUCH) * pIn : ip(f, [UP0, UP1], [SEAT, -560]);
  const before = tubY(HOME_TUB.water);
  const lower = tubY(left.water);
  const lowShow = ip(f, [UP1, UP1 + 14], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <BathroomBg />
        <Steam x={1500} y={430} frame={f} />
        <Tub id="s06" level={tubY(now.level)} frame={f} flow={flow} puddle={puddle}>
          <Sumo x={1060} y={sumoY} frame={f} pose="bath" mood={f > RIM && f < GONE ? "wow" : f >= GONE ? "oops" : "happy"} />
        </Tub>
        <LevelMark y={before} label="まえ" opacity={ip(f, [IN + 10, IN + 24], [0, 1])} />
        <Gauge filled={SUMO * (entering ? pIn : 1)} frame={f} opacity={ip(f, [SIT0, SIT0 + 10], [0, 1]) * ip(f, [GONE - 10, GONE], [1, 0])} />
        <g opacity={lowShow}>
          <Arrow x1={TUB.cx + 380} y1={before + 6} x2={TUB.cx + 380} y2={lower - 10} color="#ff5d8f" width={16} />
        </g>
        <Sfx text="ぐーん" x={1600} y={400} start={SIT0 + 50} end={RIM} size={120} color="#ffe14d" />
        <Sfx text="ざばーっ！" x={1560} y={400} start={RIM + 6} end={GONE - 10} size={140} color="#bfe9ff" />
      </svg>
      <Caption text="ぐーんと あがる" start={SIT0 + 20} end={RIM - 4} position="top" size={96} align="left" />
      <Caption text="ふちを こえた！" start={RIM + 10} end={GONE - 6} position="top" size={96} color="#bfe9ff" align="left" />
      <Caption text="もどって こない" start={UP1} end={S06_DURATION} position="top" size={110} color="#ffe14d" />
    </AbsoluteFill>
  );
};
