import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg, KitchenBg } from "../components/Backgrounds";
import { Arrow, Drop } from "../components/Things";
import { CrossSection } from "../components/Soak";
import { Bowl, Clock, TSUYU } from "../components/Udon";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { BOILED, soakFront, soupLeft, swell } from "../lib/noodle";

export const S04_DURATION = DURATIONS[3];

const LEAVE = 20; // ほうって おくと
const DRINK = 169; // つゆを のみつづける
const SOGGY = 408; // ぶよぶよ

export const S04Soak: React.FC = () => {
  const f = useCurrentFrame();
  const toDrink = ip(f, [DRINK - 10, DRINK + 10], [0, 1]);
  const leaveMin = ip(f, [LEAVE + 40, DRINK - 10], [0, 6]);
  // だんめんの なかの じかん（ぷん）
  const soakMin = ip(f, [DRINK + 20, SOGGY - 10], [0, 18]);
  const front = soakFront(soakMin, BOILED);
  const fat = 1 + (swell(soakMin) - 1) * 0.55;
  const soggy = ip(f, [SOGGY, SOGGY + 30], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toDrink}>
          <KitchenBg tableY={850} />
          <Bowl x={860} y={850} s={1.3} frame={f} noodleThick={22 * swell(leaveMin)} level={soupLeft(leaveMin)} steam={1 - leaveMin / 10} />
          <Clock x={1560} y={440} s={pop(f, LEAVE + 30)} minutes={leaveMin * 6} />
          <Sfx text="じーっ" x={1560} y={700} start={LEAVE + 60} end={DRINK - 5} size={90} color="#fff4d6" />
        </g>
        <g opacity={toDrink}>
          <DotsBg color="#fdf0e4" dot="#f6e0c8" />
          {/* まわりは つゆ */}
          <rect x={0} y={150} width={1920} height={930} fill={TSUYU} opacity={0.18} />
          <CrossSection
            x={960}
            y={640}
            r={250}
            front={front}
            frame={f}
            fat={fat}
            wobble={soggy}
            mood={soggy > 0.5 ? "ouch" : undefined}
          />
          {/* つゆが なかへ はいって いく */}
          {f > DRINK + 20 && f < SOGGY
            ? [0, 1, 2, 3, 4, 5].map((i) => {
                const t = ((f - DRINK + i * 9) % 54) / 54;
                const a = (i / 6) * Math.PI * 2 + 0.4;
                const dist = 560 - t * 170;
                return (
                  <Drop
                    key={i}
                    x={960 + Math.cos(a) * dist * 1.25}
                    y={640 + Math.sin(a) * dist * 0.72}
                    s={1.5 * (1 - t * 0.4)}
                    color="#d08b4e"
                  />
                );
              })
            : null}
          {f > DRINK + 20 && f < SOGGY ? (
            <>
              <Arrow x1={240} y1={640} x2={240 + 150 * pop(f, DRINK + 30)} y2={640} color="#d08b4e" />
              <Arrow x1={1680} y1={640} x2={1680 - 150 * pop(f, DRINK + 30)} y2={640} color="#d08b4e" />
            </>
          ) : null}
          <Sfx text="ごくごく" x={1600} y={300} start={DRINK + 40} end={SOGGY - 5} size={100} color="#ffe14d" />
          <Sfx text="ぶよぶよ" x={1580} y={330} start={SOGGY + 20} end={S04_DURATION} size={110} color="#d9b48a" rotate={6} />
        </g>
      </svg>
      <Caption text="ほうって おくと…" start={LEAVE + 10} end={DRINK - 12} position="top" size={96} />
      <Caption text="まんなかまで ごくごく" start={DRINK + 15} end={SOGGY - 10} position="top" size={92} />
      <Caption text="もちもちが なくなる" start={SOGGY + 15} end={S04_DURATION} position="top" size={92} color="#ffe14d" />
    </AbsoluteFill>
  );
};
