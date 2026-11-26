import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RoomBg } from "../components/Backgrounds";
import { Caption } from "../components/Caption";
import { Sparkle } from "../components/Kid";
import { cam, Sound } from "../components/Things";
import { TankBack, TankFront, Water } from "../components/Water";
import { ip, pop } from "../lib/anim";
import { cue, TL } from "../timeline";
import { floatY, restY, TANK, TANK_TOP, Trio, X } from "./shared";

const D = TL.durations[3];
const A = cue("s04_a");
const B = cue("s04_b");
const FADE = A.at + 50; // なかの みずが まわりに とけこむ

/** なかの おみずは かんけい なし → のこるのは いれもの */
export const S04Shell: React.FC = () => {
  const f = useCurrentFrame();
  const inner = ip(f, [FADE + 20, FADE + 80], [1, 0]);
  // なかの おみずは、さっきの「みずの かたまり」と おなじ → まわりに とけこむ
  const ghost = ip(
    f,
    [A.at + 8, A.at + 28, FADE + 30, FADE + 80],
    [0, 1, 1, 0],
  );
  const pulse =
    ip(f, [B.at, B.at + 20], [0, 1]) *
    (0.65 + 0.35 * Math.sin((f - B.at) * 0.22));
  const zoom = ip(f, [0, D], [1, 1.07], (t) => t);
  const centers = [
    { x: X.glass, y: restY(TANK) },
    { x: X.pet, y: restY(TANK) },
    { x: X.mayo, y: floatY(TANK) },
  ];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g transform={cam(zoom, 960, 620)}>
          <RoomBg wall="#eef6ff" stripe="#e2efff" />
          <TankBack box={TANK} top={TANK_TOP} />
          <Water id="w4" box={TANK} frame={f}>
            <Trio
              box={TANK}
              frame={f}
              waterOpacity={inner}
              ghost={ghost}
              glow={{ glass: pulse, pet: pulse, mayo: pulse }}
            />
            {centers.flatMap((c, k) =>
              [0, 1, 2, 3].map((i) => {
                const t0 = FADE + 40 + i * 12 + k * 4;
                const s = pop(f, t0, 12) * ip(f, [t0 + 22, t0 + 40], [1, 0]);
                return (
                  <Sparkle
                    key={`${k}-${i}`}
                    x={c.x + Math.cos(i * 1.7 + k) * 70}
                    y={c.y + Math.sin(i * 2.3 + k) * 110}
                    s={s * 1.1}
                    color="#ffffff"
                  />
                );
              }),
            )}
          </Water>
          <TankFront box={TANK} top={TANK_TOP} />
        </g>
      </svg>
      <Caption
        text="なかの おみずは かんけい なし"
        start={A.at + 30}
        end={A.end + 10}
        position="top"
        size={88}
      />
      <Caption
        text="きめるのは いれもの！"
        start={B.at + 4}
        end={D}
        position="top"
        color="#ffe14d"
      />
      <Sound name="pop" at={A.at + 8} />
      <Sound name="twinkle" at={FADE + 30} volume={0.5} />
      <Sound name="ding" at={B.at + 10} volume={0.45} />
    </AbsoluteFill>
  );
};
