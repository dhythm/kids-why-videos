import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { Carrot, Cloud, Flower, Grass, RainFall, Tree } from "../components/Ame";
import { Sparkle } from "../components/Kid";
import { INK } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { RAIN_CLOUD, WATER } from "../lib/rain";

export const S04_DURATION = DURATIONS[3];

const LAND = at("s04_a"); // じめんに おちた あめは？
const SEEP = at("s04_b"); // つちに じわーっと しみこむ
const DRINK = at("s04_c"); // ねっこが ごくごく のむ
const GROW = at("s04_d"); // おはなも やさいも おおきく なる

const GY = 600; // じめんの たかさ
const TREE_X = 330;
const GRASS_X = 700;
const FLOWER_X = 1060;
const CARROT_X = 1460;

// ねっこ（ねもとから の ずれ）: [x1, y1, x2, y2]
const ROOTS: [number, number, number, number][] = [
  [0, 0, -120, 190],
  [0, 0, 20, 250],
  [0, 0, 140, 170],
];
const rootsOf = (x: number, k: number) =>
  ROOTS.map(([x1, y1, x2, y2]) => [x + x1, GY + y1, x + x2 * k, GY + y2 * k] as const);
const ALL_ROOTS = [
  ...rootsOf(TREE_X, 1.25),
  ...rootsOf(GRASS_X, 0.55),
  ...rootsOf(FLOWER_X, 0.8),
];

export const S04Soil: React.FC = () => {
  const f = useCurrentFrame();
  const seep = ip(f, [SEEP + 10, SEEP + 95], [0, 1]);
  const drink = ip(f, [DRINK + 30, DRINK + 60], [0, 1]);
  const grow = ip(f, [GROW + 5, GROW + 85], [0, 1]);
  const sway = Math.sin(f * 0.06) * 4;
  const rain = ip(f, [GROW - 20, GROW + 40], [1, 0.25]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <rect width={1920} height={GY} fill="#cfdeeb" />
        <rect width={1920} height={GY} fill="#dff2ff" opacity={grow} />
        <Cloud x={300} y={330} s={1.0} color={RAIN_CLOUD} opacity={0.9} />
        <Cloud x={1650} y={340} s={1.1} color={RAIN_CLOUD} opacity={0.9} />
        <RainFall frame={f} x0={80} x1={1840} top={300} ground={GY} n={22} amount={rain} s={0.9} />
        {/* つち */}
        <rect y={GY} width={1920} height={1080 - GY} fill="#b98a5e" />
        {new Array(22).fill(0).map((_, i) => (
          <ellipse
            key={i}
            cx={(i * 397 + 70) % 1920}
            cy={GY + 70 + ((i * 173) % 380)}
            rx={14 + (i % 3) * 8}
            ry={9 + (i % 2) * 5}
            fill="#a27448"
            opacity={0.7}
          />
        ))}
        {/* しみこむ みず */}
        {[150, 520, 880, 1250, 1640].map((x, i) => (
          <ellipse
            key={x}
            cx={x}
            cy={GY + 30 + seep * (150 + (i % 2) * 40)}
            rx={(150 + (i % 3) * 20) * Math.min(1, seep * 2.5)}
            ry={30 + seep * (150 + (i % 2) * 40)}
            fill="#8fd0ff"
            opacity={0.72 * Math.min(1, seep * 3)}
          />
        ))}
        {seep > 0
          ? new Array(14).fill(0).map((_, i) => {
              const ph = ((f - SEEP + i * 17) % 90) / 90;
              return (
                <circle
                  key={i}
                  cx={((i * 263 + 110) % 1800) + 60}
                  cy={GY + 20 + ph * 300 * Math.max(0.3, seep)}
                  r={9}
                  fill="#8fd0ff"
                  stroke={INK}
                  strokeWidth={3}
                  opacity={Math.sin(Math.PI * ph) * Math.min(1, seep * 4)}
                />
              );
            })
          : null}
        {/* ねっこ */}
        {ALL_ROOTS.map(([x1, y1, x2, y2], i) => (
          <g key={i}>
            <path
              d={`M ${x1} ${y1} Q ${x1 + (x2 - x1) * 0.2} ${y1 + (y2 - y1) * 0.7} ${x2} ${y2}`}
              stroke={INK}
              strokeWidth={22}
              fill="none"
              strokeLinecap="round"
            />
            <path
              d={`M ${x1} ${y1} Q ${x1 + (x2 - x1) * 0.2} ${y1 + (y2 - y1) * 0.7} ${x2} ${y2}`}
              stroke="#f1dcb8"
              strokeWidth={13}
              fill="none"
              strokeLinecap="round"
            />
            {/* ねっこを のぼる みず */}
            {drink > 0
              ? [0, 1, 2].map((k) => {
                  const u = ((f - DRINK + k * 14 + i * 5) % 42) / 42;
                  const a = 1 - u;
                  const qx = x1 + (x2 - x1) * 0.2;
                  const qy = y1 + (y2 - y1) * 0.7;
                  const px = (1 - a) * (1 - a) * x1 + 2 * (1 - a) * a * qx + a * a * x2;
                  const py = (1 - a) * (1 - a) * y1 + 2 * (1 - a) * a * qy + a * a * y2;
                  return <circle key={k} cx={px} cy={py} r={8} fill={WATER} stroke={INK} strokeWidth={3} opacity={drink * Math.sin(Math.PI * u)} />;
                })
              : null}
          </g>
        ))}
        {/* じめんの うえ */}
        <rect y={GY - 14} width={1920} height={30} rx={14} fill="#7fc96a" stroke={INK} strokeWidth={5} />
        <Tree x={TREE_X} y={GY - 6} s={1.0 + grow * 0.08} sway={sway * 0.5} />
        <Grass x={GRASS_X} y={GY - 6} s={1.2 + grow * 0.3} sway={sway} />
        <Grass x={1760} y={GY - 6} s={1.0 + grow * 0.2} sway={-sway} />
        <Flower x={FLOWER_X} y={GY - 6} s={1.15} grow={0.15 + grow * 0.85} sway={sway} />
        <Carrot x={CARROT_X} y={GY} s={1.2} grow={0.2 + grow * 0.8} sway={sway} />
        {grow > 0.6
          ? [0, 1, 2, 3].map((i) => (
              <Sparkle
                key={i}
                x={[FLOWER_X - 150, FLOWER_X + 160, CARROT_X - 150, CARROT_X + 170][i]}
                y={[380, 440, 470, 400][i]}
                s={pop(f, GROW + 55 + i * 6, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
              />
            ))
          : null}
        <Sfx text="？" x={1300} y={420} start={LAND + 40} end={SEEP - 12} size={200} color="#ff8fa3" />
        <Sfx text="じわーっ" x={1330} y={930} start={SEEP + 30} end={DRINK - 12} size={120} color="#bfe6ff" rotate={-4} />
        <Sfx text="ごくごく" x={760} y={940} start={DRINK + 55} end={GROW - 12} size={120} color="#ffe14d" />
        <Sfx text="ぐんぐん" x={1270} y={350} start={GROW + 40} end={S04_DURATION} size={90} color="#b8f0a0" rotate={6} />
      </svg>
      <Caption text="じめんに おちると…" start={LAND + 10} end={SEEP - 12} position="top" size={100} />
      <Caption text="つちに しみこむ" start={SEEP + 12} end={DRINK - 12} position="top" size={104} color="#bfe6ff" />
      <Caption text="ねっこが のむ" start={DRINK + 25} end={GROW - 12} position="top" size={104} color="#ffe14d" />
      <Caption text="おおきく なるよ" start={GROW + 15} end={S04_DURATION} position="top" size={104} color="#b8f0a0" />
    </AbsoluteFill>
  );
};
