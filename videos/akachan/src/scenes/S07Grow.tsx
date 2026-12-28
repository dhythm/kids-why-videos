import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { Baby } from "../components/Baby";
import { Banana, Milk, Season, Strawberry, Watermelon } from "../components/Goods";
import { Mom } from "../components/Mom";

export const S07_DURATION = DURATIONS[6];

const A = atOf("s07_a"); // いちご → バナナ → すいか
const B = atOf("s07_b"); // おもさ
const C = atOf("s07_c"); // きせつが みっつ
const BANANA = A + 26;
const MELON = A + 78;
const FLOOR = 900;

export const S07Grow: React.FC = () => {
  const f = useCurrentFrame();
  const sA = ip(f, [B - 14, B - 2], [1, 0]);
  const sB = ip(f, [B - 12, B], [0, 1]) * ip(f, [C - 14, C - 2], [1, 0]);
  const sC = ip(f, [C - 12, C], [0, 1]);
  // てんびん: ぎゅうにゅうが のる たびに つりあう
  const milks = [B + 40, B + 56, B + 72];
  const tilt = milks.reduce((a, m) => a - ip(f, [m + 6, m + 20], [0, 1]) * (12 / 3), 12);
  const rad = (tilt * Math.PI) / 180;
  const pan = (d: 1 | -1) => ({ x: 960 + d * 400 * Math.cos(rad), y: 560 - d * 400 * Math.sin(rad) });
  const L = pan(-1);
  const R = pan(1);
  const seasons = [C + 62, C + 76, C + 90];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff6e0" dot="#ffe8bd" />
        {sA > 0 ? (
          <g opacity={sA}>
            <rect y={FLOOR} width={1920} height={180} fill="#ffd9a0" />
            <Strawberry x={130} y={FLOOR - 30} s={0.6 * pop(f, A)} />
            <Baby x={220} y={FLOOR - 32} s={0.17 * pop(f, A + 5)} week={11} frame={f} />
            <Banana x={480} y={FLOOR - 70} s={0.9 * pop(f, BANANA)} />
            <Baby x={760} y={FLOOR - 138} s={0.72 * pop(f, BANANA + 5)} week={20} frame={f} />
            <Watermelon x={1130} y={FLOOR - 200} s={pop(f, MELON)} />
            <Baby x={1620} y={FLOOR - 272} s={1.42 * pop(f, MELON + 6)} week={40} frame={f} />
          </g>
        ) : null}
        {sB > 0 ? (
          <g opacity={sB}>
            <path d="M 960 540 L 900 960 L 1020 960 Z" fill="#ffb347" stroke="#2b2b4a" strokeWidth={7} strokeLinejoin="round" />
            <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke="#2b2b4a" strokeWidth={34} strokeLinecap="round" />
            <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke="#ffd166" strokeWidth={20} strokeLinecap="round" />
            <circle cx={960} cy={560} r={26} fill="#ff6b6b" stroke="#2b2b4a" strokeWidth={6} />
            {[L, R].map((p, i) => (
              <g key={i}>
                <path d={`M ${p.x} ${p.y} L ${p.x - 190} ${p.y + 250} M ${p.x} ${p.y} L ${p.x + 190} ${p.y + 250}`} stroke="#2b2b4a" strokeWidth={6} />
                <path d={`M ${p.x - 220} ${p.y + 250} L ${p.x + 220} ${p.y + 250} Q ${p.x + 180} ${p.y + 310} ${p.x} ${p.y + 310} Q ${p.x - 180} ${p.y + 310} ${p.x - 220} ${p.y + 250} Z`} fill="#ffffff" stroke="#2b2b4a" strokeWidth={7} strokeLinejoin="round" />
              </g>
            ))}
            <Baby x={L.x} y={L.y + 80} s={0.9} frame={f} week={40} diaper />
            {milks.map((m, i) => (f > m ? <Milk key={m} x={R.x - 124 + i * 124} y={R.y + 146 - ip(f, [m, m + 8], [140, 0])} s={0.86} /> : null))}
          </g>
        ) : null}
        {sC > 0 ? (
          <g opacity={sC}>
            <Mom x={560} y={740} s={0.8} frame={f} belly={ip(f, [C + 20, C + 110], [0, 1])} mood="happy" />
            {(["spring", "summer", "autumn"] as const).map((k, i) => (
              <Season key={k} kind={k} x={1000 + i * 290} y={600} s={1.25 * pop(f, seasons[i] - 20)} rotate={Math.sin(f * 0.06 + i) * 6} />
            ))}
            {[0, 1].map((i) =>
              f > seasons[i] ? (
                <path
                  key={i}
                  d={`M ${1126 + i * 290} 586 L ${1144 + i * 290} 600 L ${1126 + i * 290} 614`}
                  stroke="#2b2b4a"
                  strokeWidth={10}
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null,
            )}
          </g>
        ) : null}
        <Sfx text="いちご" x={190} y={720} start={A + 4} end={B - 6} size={72} color="#ff9ba5" rotate={0} />
        <Sfx text="バナナ" x={600} y={540} start={BANANA + 4} end={B - 6} size={96} rotate={0} />
        <Sfx text="すいか" x={1180} y={420} start={MELON + 4} end={B - 6} size={120} color="#9be28a" rotate={0} />
      </svg>
      <Caption text="ぎゅうにゅうパック 3つぶん" start={B + 60} end={C - 8} size={92} />
      <Caption text="きせつが みっつ" start={C + 62} end={S07_DURATION} size={100} color="#ffe14d" />
    </AbsoluteFill>
  );
};
