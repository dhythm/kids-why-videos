import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RoomBg } from "../components/Backgrounds";
import { Bottle } from "../components/Bottles";
import { Caption } from "../components/Caption";
import { Arrow, cam, Pill, Sound } from "../components/Things";
import { SplashFx, TankBack, TankFront, Water } from "../components/Water";
import { ip, pop } from "../lib/anim";
import { hitFrame, simulate } from "../lib/buoyancy";
import { cue, TL } from "../timeline";
import { at, DENS, floatY, MAYO_H, S, TANK, TANK_TOP, Trio, X } from "./shared";

const D = TL.durations[5];
const A = cue("s06_a");
const B = cue("s06_b");
const C = cue("s06_c");
const E = cue("s06_d");
const HALF = Math.round((A.at + A.end) / 2);
// くうきが はいった からっぽの いれもの（よこむきで たかく うく）
const AIR_H = 190 * S;
const AIR_X = 940;
const AIR_IN = E.at - 22;
const AIR_YS = simulate(
  { h: AIR_H, density: DENS.air, y0: 250, release: AIR_IN + 14 },
  TANK,
  D,
);
const AIR_HIT = hitFrame(AIR_YS, AIR_H, TANK.surface);
const FY = floatY(TANK);
const TOP_Y = FY - MAYO_H / 2; // うかんだ いれものの てっぺん

/** こたえ：いれものが かるいから うく。でも ぎりぎり */
export const S06Answer: React.FC = () => {
  const f = useCurrentFrame();
  const keys = [B.at, B.at + 50, E.at - 40, E.at];
  const zoom = ip(f, keys, [1, 1.4, 1.4, 1.25]);
  const cx = ip(f, keys, [960, X.mayo - 60, X.mayo - 60, 1140]);
  const cy = ip(f, keys, [540, 470, 470, 470]);
  const down =
    ip(f, [A.at + 10, A.at + 30], [0, 1]) * ip(f, [B.at - 10, B.at], [1, 0]);
  const up =
    ip(f, [HALF, HALF + 20], [0, 1]) * ip(f, [C.at - 10, C.at], [1, 0]);
  const bob = (Math.sin(f * 0.2) + 1) * 12;
  const mark = pop(f, C.at + 36) * ip(f, [E.at - 40, E.at - 26], [1, 0]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g transform={cam(zoom, cx, cy)}>
          <RoomBg />
          <TankBack box={TANK} top={TANK_TOP} />
          <Water
            id="w6"
            box={TANK}
            frame={f}
            splashes={[{ x: AIR_X, frame: AIR_HIT, amp: 22 }]}
          >
            <Trio
              box={TANK}
              frame={f}
              glow={{
                mayo: ip(
                  f,
                  [B.at + 30, B.at + 60, C.at - 20, C.at],
                  [0, 0.8, 0.8, 0],
                ),
              }}
              mayoFace="smile"
            />
            <Bottle
              kind="mayo"
              x={AIR_X}
              y={at(AIR_YS, f)}
              rot={-90 + Math.sin(f * 0.06) * 3}
              s={S * pop(f, AIR_IN)}
              frame={f}
              water={0}
            />
          </Water>
          <SplashFx
            x={AIR_X}
            y={TANK.surface}
            start={AIR_HIT}
            frame={f}
            power={0.8}
          />
          <TankFront box={TANK} top={TANK_TOP} />
          {/* おもい → しずむ */}
          {[X.glass, X.pet].map((x) => (
            <Arrow
              key={x}
              x1={x + 150}
              y1={590 + bob}
              x2={x + 150}
              y2={750 + bob}
              color="#ff7b54"
              opacity={down}
            />
          ))}
          <Pill
            text="おもい"
            x={790}
            y={520}
            s={down}
            size={60}
            color="#ffd3bd"
            frame={f}
          />
          {/* かるい → うく */}
          <Arrow
            x1={X.mayo + 200}
            y1={740 - bob}
            x2={X.mayo + 200}
            y2={580 - bob}
            color="#3a86ff"
            opacity={up}
          />
          <Pill
            text="かるい"
            x={X.mayo + 130}
            y={820}
            s={up}
            size={60}
            color="#bfd8ff"
            frame={f}
          />
          {/* ぎりぎり：すいめんから でている ぶん */}
          <g opacity={Math.min(1, mark)}>
            <path
              d={`M ${X.mayo + 20} ${TOP_Y} L ${X.mayo + 250} ${TOP_Y} M ${X.mayo + 20} ${TANK.surface} L ${X.mayo + 250} ${TANK.surface}`}
              stroke="#ff7b54"
              strokeWidth={6}
              strokeDasharray="14 10"
              strokeLinecap="round"
            />
            <path
              d={`M ${X.mayo + 250} ${TOP_Y} L ${X.mayo + 250} ${TANK.surface}`}
              stroke="#ff7b54"
              strokeWidth={10}
              strokeLinecap="round"
            />
          </g>
          <Pill
            text="ちょこん"
            x={X.mayo + 150}
            y={TOP_Y - 60}
            s={mark}
            size={46}
            color="#fff3a8"
            frame={f}
          />
          <Pill
            text="くうき いり"
            x={AIR_X - 300}
            y={TANK.surface - 70}
            s={pop(f, AIR_HIT + 30)}
            size={46}
            color="#ffffff"
            frame={f}
          />
        </g>
      </svg>
      <Caption
        text="いれものが かるいから うく！"
        start={B.at + 40}
        end={C.at - 6}
        position="top"
        size={88}
        color="#ffe14d"
      />
      <Caption
        text="でも ぎりぎり"
        start={C.at + 4}
        end={E.at - 14}
        position="top"
      />
      <Caption
        text="くうき いりは たかく うく"
        start={E.at + 24}
        end={D}
        position="top"
        size={88}
      />
      <Sound name="whoosh" at={B.at} volume={0.3} />
      <Sound name="ding" at={B.at + 50} volume={0.45} />
      <Sound name="pop" at={C.at + 36} />
      <Sound name="pop" at={AIR_IN} />
      <Sound name="splash" at={AIR_HIT} volume={0.5} />
    </AbsoluteFill>
  );
};
