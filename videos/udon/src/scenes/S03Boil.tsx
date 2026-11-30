import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg, KitchenBg } from "../components/Backgrounds";
import { Arrow, Pill } from "../components/Things";
import { CrossSection, DryNoodles, Pot } from "../components/Soak";
import { Lens, NoodleLine, wavyPoints } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { BOILED } from "../lib/noodle";

export const S03_DURATION = DURATIONS[2];

const BOIL = 20; // ゆでると ふくらむ
const SOFT = 172; // かたい → もちもち
const FRESH = 325; // ゆでたては そとが ふっくら、まんなか しっかり

export const S03Boil: React.FC = () => {
  const f = useCurrentFrame();
  const toSoft = ip(f, [SOFT - 10, SOFT + 10], [0, 1]);
  const toFresh = ip(f, [FRESH - 10, FRESH + 10], [0, 1]);
  const dip = ip(f, [BOIL + 10, BOIL + 50], [0, 1]);
  const front = ip(f, [BOIL + 40, SOFT - 20], [0, BOILED]);
  const bounce = Math.sin(f * 0.18) * 30;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toSoft}>
          <KitchenBg tableY={880} wall="#eaf6ff" />
          <DryNoodles x={620} y={260 + dip * 300} s={0.8 * (1 - ip(f, [BOIL + 45, BOIL + 60], [0, 1]))} angle={-12} />
          <Pot x={620} y={720} s={1} frame={f} />
          <Lens id="s03lens" x={1400} y={560} r={280} s={pop(f, BOIL + 40)}>
            <rect x={1100} y={260} width={600} height={600} fill="#fff8e6" />
            <CrossSection x={1400} y={560} r={240} front={front} frame={f} soupTint={false} fat={1 + front * 0.25} />
          </Lens>
          <Sfx text="ぐつぐつ" x={300} y={430} start={BOIL + 60} end={SOFT - 5} size={96} color="#ffffff" />
        </g>
        <g opacity={toSoft * (1 - toFresh)}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <DryNoodles x={480} y={560} s={0.9 * pop(f, SOFT + 5)} angle={90} />
          <Pill text="かたい" x={480} y={860} s={pop(f, SOFT + 15)} size={56} color="#ffffff" frame={f} />
          <Arrow x1={800} y1={560} x2={800 + 260 * pop(f, SOFT + 40)} y2={560} />
          {f > SOFT + 55 ? (
            <NoodleLine points={wavyPoints(1180, 560 + bounce * 0.3, 1760, 560 - bounce * 0.3, 40 + bounce, f * 0.2, 30)} thickness={48} />
          ) : null}
          <Pill text="もちもち" x={1470} y={860} s={pop(f, SOFT + 70)} size={56} color="#fff3a8" frame={f} />
          <Sfx text="ぷるん" x={1470} y={360} start={SOFT + 80} end={FRESH - 5} size={100} color="#ffe14d" />
        </g>
        <g opacity={toFresh}>
          <DotsBg color="#fdf0e4" dot="#f6e0c8" />
          <CrossSection x={960} y={590} r={330} front={BOILED} frame={f} soupTint={false} fat={1.1} />
          <Pill text="そとがわ ふっくら" x={380} y={330} s={pop(f, FRESH + 40)} size={52} color="#fff3a8" frame={f} />
          <Arrow x1={560} y1={380} x2={560 + 110 * pop(f, FRESH + 50)} y2={380 + 70 * pop(f, FRESH + 50)} />
          <Pill text="まんなか しっかり" x={1560} y={900} s={pop(f, FRESH + 100)} size={52} color="#cdeeff" frame={f} />
          <Arrow x1={1340} y1={860} x2={1340 - 260 * pop(f, FRESH + 110)} y2={860 - 200 * pop(f, FRESH + 110)} />
        </g>
      </svg>
      <Caption text="ゆでると ふくらむ" start={BOIL + 10} end={SOFT - 10} position="top" size={96} />
      <Caption text="やわらかく もちもち" start={SOFT + 15} end={FRESH - 10} position="top" size={96} color="#ffe14d" />
      <Caption text="ゆでたての ひみつ" start={FRESH + 15} end={S03_DURATION} position="top" size={96} color="#fff4d6" />
    </AbsoluteFill>
  );
};
