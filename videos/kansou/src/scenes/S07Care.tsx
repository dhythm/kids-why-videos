import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { CreamTube, Faucet, Hand, Humidifier, RoomBg, SkinWall, Towel } from "../components/Dry";
import { Sparkle } from "../components/Kid";
import { Cross, Pill } from "../components/Things";
import { ip, pop } from "../lib/anim";
import { waterEscape } from "../lib/dry";
import { DURATIONS } from "../lib/durations";

export const S07_DURATION = DURATIONS[6];

const WATER_T = 20; // あつすぎない おゆ
const PAT = 201; // やさしく おさえて ふく
const CREAM = 338; // すぐ クリームで ふた
const MORE = 494; // てぶくろ・かしつ

const Ok: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <circle cx={x} cy={y} r={80 * s} fill="none" stroke="#2fbf71" strokeWidth={28} />
  );

export const S07Care: React.FC = () => {
  const f = useCurrentFrame();
  const toPat = ip(f, [PAT - 12, PAT + 6], [0, 1]);
  const toCream = ip(f, [CREAM - 12, CREAM + 6], [0, 1]);
  const toMore = ip(f, [MORE - 12, MORE + 6], [0, 1]);
  const flow = ip(f, [WATER_T + 5, WATER_T + 15], [0, 1]);
  // ぽんぽん と おさえる
  const patting = f > PAT + 10 && f < PAT + 95;
  const patY = patting ? -Math.abs(Math.sin((f - PAT) * 0.22)) * 70 : -90;
  const wet = ip(f, [PAT + 10, PAT + 95], [1, 0]);
  const squeeze = ip(f, [CREAM + 20, CREAM + 50], [0, 1]);
  const cream = ip(f, [CREAM + 50, CREAM + 100], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toPat}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Faucet x={600} y={300} s={0.7} frame={f} flow={flow} warm={1} />
          {[0, 1, 2].map((i) => {
            const p = ((f * 0.02 + i / 3) % 1);
            return (
              <path
                key={i}
                d={`M ${520 + i * 70} ${620 - p * 160} q 20 -30 0 -60 q -20 -30 0 -60`}
                stroke="#ffffff"
                strokeWidth={14}
                fill="none"
                strokeLinecap="round"
                opacity={flow * (1 - p)}
              />
            );
          })}
          <Hand x={600} y={830} s={0.7} frame={f} wet={flow} />
          <Cross x={600} y={720} s={pop(f, WATER_T + 70) * 1.3} />
          <Faucet x={1380} y={300} s={0.7} frame={f} flow={flow} warm={0.35} />
          <Hand x={1380} y={830} s={0.7} frame={f} wet={flow} />
          <Ok x={1380} y={720} s={pop(f, WATER_T + 100) * 1.3} />
          <Pill text="あつい" x={600} y={980} s={pop(f, WATER_T + 70)} size={52} color="#ffd0c4" frame={f} />
          <Pill text="ぬるめ" x={1380} y={980} s={pop(f, WATER_T + 100)} size={52} color="#d8f5e3" frame={f} />
        </g>
        <g opacity={toPat * (1 - toCream)}>
          <DotsBg color="#fff0f5" dot="#ffe0ea" />
          <Hand x={960} y={700} s={1.1} frame={f} wet={wet} dry={0.3} />
          <Towel x={960} y={420 + patY} s={0.9} />
          <Sfx text="ぽんぽん" x={1500} y={420} start={PAT + 15} end={CREAM - 12} size={110} color="#ffb3c7" />
          <Pill text="ゆびの あいだも" x={960} y={990} s={pop(f, PAT + 70)} size={52} color="#ffffff" frame={f} />
        </g>
        <g opacity={toCream * (1 - toMore)}>
          <DotsBg color="#eaf6ff" dot="#d6ecfb" />
          <Hand x={560} y={770} s={0.95} frame={f} cream={cream} dry={0.3 * (1 - cream)} />
          <CreamTube x={560} y={260} s={0.65 * pop(f, CREAM)} squeeze={squeeze * (1 - cream)} />
          <SkinWall
            x={1030}
            y={430}
            w={760}
            frame={f}
            oil={0.1}
            moisture={0.6}
            cream={ip(f, [CREAM + 60, CREAM + 100], [0, 1])}
            escape={waterEscape(0.1, 1) * (1 - ip(f, [CREAM + 60, CREAM + 100], [0, 1]))}
            s={pop(f, CREAM + 20)}
          />
          <Pill text="クリームで ふた" x={1410} y={320} s={pop(f, CREAM + 100)} size={52} color="#ffffff" frame={f} />
        </g>
        <g opacity={toMore}>
          <RoomBg frame={f} />
          <Hand x={560} y={700} s={0.9} frame={f} cream={1} mitten={ip(f, [MORE + 10, MORE + 40], [0, 1])} />
          <Pill text="そとでは てぶくろ" x={560} y={990} s={pop(f, MORE + 30)} size={50} color="#ffd6e0" frame={f} />
          <Humidifier x={1300} y={820} s={1.2 * pop(f, MORE + 70)} frame={f} />
          <Pill text="へやを しっとり" x={1300} y={990} s={pop(f, MORE + 85)} size={50} color="#d8f5e3" frame={f} />
          {f > MORE + 40
            ? [0, 1, 2].map((i) => (
                <Sparkle key={i} x={400 + i * 160} y={330 + (i % 2) * 60} s={pop(f, MORE + 40 + i * 5, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))} />
              ))
            : null}
        </g>
      </svg>
      <Caption text="あつすぎない おゆ" start={WATER_T + 30} end={PAT - 12} position="top" size={96} />
      <Caption text="やさしく おさえて ふく" start={PAT + 10} end={CREAM - 12} position="top" size={92} />
      <Caption text="すぐ クリーム" start={CREAM + 30} end={MORE - 12} position="top" size={100} color="#ffe14d" />
    </AbsoluteFill>
  );
};
