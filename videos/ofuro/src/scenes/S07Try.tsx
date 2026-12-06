import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { BathroomBg } from "../components/Backgrounds";
import { Steam, TUB, Tub, tubY } from "../components/Bath";
import { INK } from "../components/Characters";
import { Kid } from "../components/Kid";
import { Arrow } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { HOME_TUB, KID, soak } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S07_DURATION = DURATIONS[6];

const LOOK = at("s07_a"); // おゆの たかさを みて おいてね
const SOAK = at("s07_b"); // かたまで つかると あがる。たちあがると さがる

const DOWN0 = SOAK + 8;
const DOWN1 = DOWN0 + 26;
const STAND0 = SOAK + 78;
const STAND1 = STAND0 + 26;

// こどもが おゆに はいって いる ぶん（すわる 0.6 → かたまで 1 → たつ 0.2）
const SIT = 0.6;
const STAND = 0.2;
const NECK = { sit: 548, soak: 628, stand: 420 };
const KX = 720;

/** おふろの かべに はる おほしさまの シール */
const Star: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M 0 -34 L 10 -11 L 34 -10 L 15 6 L 21 31 L 0 18 L -21 31 L -15 6 L -34 -10 L -10 -11 Z"
      fill="#ffe36b"
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  );

export const S07Try: React.FC = () => {
  const f = useCurrentFrame();
  const body = ip(f, [DOWN0, DOWN1, STAND0, STAND1], [SIT, 1, 1, STAND]) * KID;
  const level = tubY(soak(HOME_TUB, body).level);
  const neck = ip(f, [DOWN0, DOWN1, STAND0, STAND1], [NECK.sit, NECK.soak, NECK.soak, NECK.stand]);
  const legs = f > STAND0 ? ip(f, [STAND0, STAND1], [0, 255]) : 0;
  const mark = tubY(soak(HOME_TUB, SIT * KID).level);
  const x0 = TUB.cx + 320;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <BathroomBg />
        <Steam x={1200} y={440} frame={f} />
        <Tub id="s07" level={level} frame={f}>
          <Star x={x0 + 120} y={mark} s={pop(f, LOOK + 70)} />
          <path d={`M ${x0} ${mark} L ${x0 + 90} ${mark}`} stroke="#ff5d8f" strokeWidth={6} opacity={ip(f, [LOOK + 70, LOOK + 80], [0, 1])} />
          <Kid x={KX} y={neck} frame={f} pose="bath" legs={legs} mood={f > DOWN1 && f < STAND0 ? "happy" : f > STAND1 ? "wow" : "smile"} />
        </Tub>
        <g opacity={ip(f, [DOWN1, DOWN1 + 10], [0, 1]) * ip(f, [STAND0, STAND0 + 6], [1, 0])}>
          <Arrow x1={x0 + 260} y1={mark + 4} x2={x0 + 260} y2={tubY(soak(HOME_TUB, KID).level) - 30} color="#ff5d8f" width={14} />
        </g>
        <g opacity={ip(f, [STAND1, STAND1 + 10], [0, 1])}>
          <Arrow x1={x0 + 260} y1={mark - 4} x2={x0 + 260} y2={tubY(soak(HOME_TUB, STAND * KID).level) + 30} color="#2f8fe0" width={14} />
        </g>
        <Sfx text="ちゃぷん" x={1360} y={380} start={DOWN1 - 4} end={STAND0 - 4} size={110} color="#bfe9ff" />
      </svg>
      <Caption text="おうちの ひとと ためそう" start={LOOK + 14} end={SOAK - 6} position="top" size={96} />
      <Caption text="つかると あがる" start={DOWN1} end={STAND0 - 2} position="top" size={110} color="#ffe14d" />
      <Caption text="たつと さがる" start={STAND1} end={S07_DURATION} position="top" size={110} color="#bfe9ff" align="right" />
    </AbsoluteFill>
  );
};
