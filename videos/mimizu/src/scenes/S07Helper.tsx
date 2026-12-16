import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { Air, Carrot, Drop, Flower, GardenBg, Sprout, Tunnel } from "../components/Garden";
import { Girl } from "../components/Girl";
import { Worm } from "../components/Worm";
import { ip } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";

export const S07_DURATION = DURATIONS[6];

const A = atOf("s07_a"); // くうきや おみずが とおる
const B = atOf("s07_b"); // おやさいや おはなが そだつ
const GROUND = 420;
const SHAFTS = [380, 900, 1380];
const shaftX = (x0: number, y: number) => x0 + 40 * Math.sin(y / 70);
const shaftPath = (x0: number) => {
  const pts: string[] = [];
  for (let y = GROUND; y <= 1060; y += 20) {
    pts.push(`${pts.length === 0 ? "M" : "L"} ${shaftX(x0, y).toFixed(1)} ${y}`);
  }
  return pts.join(" ");
};

export const S07Helper: React.FC = () => {
  const f = useCurrentFrame();
  const grow = (d: number) => ip(f, [B + 20 + d, B + 80 + d], [0.001, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <GardenBg groundY={GROUND} fluffy={ip(f, [A + 40, B], [0, 1])} />
        {SHAFTS.map((x0) => (
          <Tunnel key={x0} d={shaftPath(x0)} progress={1} width={60} />
        ))}
        <Tunnel d={`M ${SHAFTS[0]} 900 Q 640 980 ${SHAFTS[1]} 880 Q 1150 800 ${SHAFTS[2]} 960`} progress={1} width={60} />
        {/* くうきと みずが トンネルを とおって おりる */}
        {SHAFTS.flatMap((x0, si) =>
          [0, 1, 2].map((k) => {
            const y = GROUND + ((f * 3 + k * 200 + si * 90) % 620);
            const fade = Math.min(1, (y - GROUND) / 40, (1060 - y) / 40);
            return (
              <g key={`${si}-${k}`} opacity={fade * ip(f, [A, A + 15], [0, 1])}>
                {(k + si) % 2 === 0 ? <Air x={shaftX(x0, y)} y={y} s={0.8} /> : <Drop x={shaftX(x0, y)} y={y} s={0.8} />}
              </g>
            );
          }),
        )}
        <Carrot x={SHAFTS[0] + 120} y={GROUND} s={1.0} grow={grow(0)} />
        <Flower x={SHAFTS[1] + 130} y={GROUND} s={1.0} grow={grow(25)} frame={f} />
        <Flower x={SHAFTS[2] + 140} y={GROUND} s={0.9} grow={grow(50)} color="#b49cff" frame={f} />
        <Sprout x={200} y={GROUND} s={1} grow={grow(40)} />
        <Sprout x={1150} y={GROUND} s={0.9} grow={grow(60)} />
        <Worm x={1100} y={700} s={1.0} frame={f} mood="happy" />
        {f > B + 60 ? (
          <Girl x={1720} y={250} s={0.62} frame={f} mood="happy" armUp={0.5 + 0.2 * Math.sin(f * 0.2)} />
        ) : null}
        <Sfx text="すいすい" x={640} y={220} start={A + 20} end={B - 10} size={80} color="#9fe0ff" />
        <Sfx text="ありがとう！" x={1500} y={120} start={B + 150} end={S07_DURATION} size={72} color="#ff8fb1" rotate={4} />
      </svg>
      <Caption text="くうきと おみずが とおる" start={A + 15} end={B - 10} position="bottom" size={88} />
      <Caption text="はたけの おてつだいさん" start={B + 110} end={S07_DURATION} position="bottom" size={92} color="#ffe14d" />
    </AbsoluteFill>
  );
};
