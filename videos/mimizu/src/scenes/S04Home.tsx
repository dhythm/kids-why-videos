import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { Drop, GardenBg, Sun, Tunnel } from "../components/Garden";
import { Worm } from "../components/Worm";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";

export const S04_DURATION = DURATIONS[3];

const A = atOf("s04_a"); // おうちは つちの なか
const B = atOf("s04_b"); // トンネルを ほって
const C = atOf("s04_c"); // まぶしいのは にがて
const GROUND = 300;
const X0 = 200;
const X1 = 1450;

const tunnelY = (x: number) => 640 + 60 * Math.sin(x / 170);
const tunnelPath = (() => {
  const pts: string[] = [];
  for (let x = X0; x <= X1; x += 25) {
    pts.push(`${pts.length === 0 ? "M" : "L"} ${x} ${tunnelY(x).toFixed(1)}`);
  }
  return pts.join(" ");
})();

export const S04Home: React.FC = () => {
  const f = useCurrentFrame();
  const headX = ip(f, [B, C - 10], [520, X1], (t) => t);
  const slope = (Math.atan((60 / 170) * Math.cos(headX / 170)) * 180) / Math.PI;
  // C から: そとへ でようと して まぶしくて もどる
  const up = ip(f, [C, C + 40], [0, 1]);
  const down = ip(f, [C + 75, C + 125], [0, 1]);
  const wx = headX + 110 * up - 60 * down;
  const wy = tunnelY(headX) + (GROUND + 70 - tunnelY(headX)) * up + (780 - GROUND - 70) * down;
  const rot = slope + (-80 - slope) * up + (110 - 30) * down;
  const sun = f > C + 20 ? pop(f, C + 20) : 0;
  const mood = f > C + 35 && f < C + 95 ? "oops" : f > B && f < C ? "munch" : "happy";
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <GardenBg groundY={GROUND} />
        <Tunnel d={tunnelPath} progress={ip(f, [B, C - 10], [(520 - X0) / (X1 - X0), 1], (t) => t)} />
        {/* おうちの まえの へや */}
        <ellipse cx={420} cy={tunnelY(420)} rx={190} ry={90} fill="#6e4429" />
        {sun > 0 ? <Sun x={1600} y={150} s={0.8 * sun} frame={f} /> : null}
        {sun > 0 ? (
          <path d={`M 1600 150 L 1450 ${GROUND} L 1700 ${GROUND} Z`} fill="#ffe14d" opacity={0.35 * sun * ip(f, [C + 100, C + 130], [1, 0.3])} />
        ) : null}
        {f > C + 110
          ? [
              [1330, 690],
              [1560, 760],
              [1240, 800],
            ].map(([x, y], i) => <Drop key={i} x={x} y={y + Math.sin(f * 0.1 + i) * 6} s={pop(f, C + 110 + i * 8)} />)
          : null}
        <Worm x={wx} y={wy} s={1.0} frame={f} rotate={rot} mood={mood} />
        <Sfx text="もぐもぐ" x={headX} y={tunnelY(headX) - 110} start={B + 10} end={B + 100} size={80} color="#ffd166" />
        <Sfx text="まぶしい〜" x={1350} y={230} start={C + 38} end={C + 100} size={84} color="#ffe14d" />
        <Sfx text="しっとり" x={1150} y={760} start={C + 125} end={S04_DURATION} size={84} color="#9fe0ff" />
      </svg>
      <Caption text="つちの なかの おうち" start={A + 10} end={B - 8} position="top" size={96} />
      <Caption text="つちを たべて トンネルを ほる" start={B + 20} end={C - 8} position="top" size={84} color="#ffe14d" />
      <Caption text="くらくて しっとりが すき" start={C + 110} end={S04_DURATION} position="bottom" size={92} color="#9fe0ff" />
    </AbsoluteFill>
  );
};
