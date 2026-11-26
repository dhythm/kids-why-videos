import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RoomBg } from "../components/Backgrounds";
import { Caption } from "../components/Caption";
import { Face } from "../components/Characters";
import { Arrow, cam, Pill, Sound } from "../components/Things";
import { TankBack, TankFront, Water } from "../components/Water";
import { ip, pop } from "../lib/anim";
import { cue, TL } from "../timeline";
import { TANK, TANK_TOP } from "./shared";

const D = TL.durations[2];
const A = cue("s03_a");
const B = cue("s03_b");
const C = cue("s03_c");
const SHOW = A.at + 75; // かたまりを みつける
const DOWN = B.at + 10; // したへ おして みる
const UP = B.at + 80; // うえへ おして みる
const R = 125;

/** みずの なかの おみずの かたまり */
export const S03WaterInWater: React.FC = () => {
  const f = useCurrentFrame();
  const y =
    620 +
    ip(f, [DOWN, DOWN + 28], [0, 150]) +
    ip(f, [UP, UP + 34], [0, -260]) +
    ip(f, [C.at - 20, C.at + 10], [0, 110]) +
    Math.sin(f * 0.05) * 3;
  const x = 960 + Math.sin(f * 0.035) * 6;
  const show = pop(f, SHOW, 22);
  const zoom = ip(f, [A.at + 40, A.at + 110], [1, 1.12]);
  const eq = pop(f, C.at + 30);
  const len = 150 * ip(f, [C.at + 10, C.at + 40], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g transform={cam(zoom, 960, 640)}>
          <RoomBg wall="#eef6ff" stripe="#e2efff" />
          <TankBack box={TANK} top={TANK_TOP} />
          <Water id="w3" box={TANK} frame={f}>
            <g transform={`translate(${x} ${y}) scale(${show})`}>
              <circle r={R} fill="#bdeaff" opacity={0.45} />
              <circle
                r={R}
                fill="none"
                stroke="#ffffff"
                strokeWidth={9}
                strokeDasharray="26 20"
                strokeDashoffset={f * 0.8}
                strokeLinecap="round"
              />
              <g transform="translate(0 10)">
                <Face
                  r={R * 0.8}
                  frame={f}
                  mood={f > DOWN && f < UP + 40 ? "wow" : "smile"}
                />
              </g>
            </g>
          </Water>
          <TankFront box={TANK} top={TANK_TOP} />
          {/* おして みる */}
          <Arrow
            x1={x}
            y1={y - R - 150}
            x2={x}
            y2={y - R - 30}
            opacity={ip(
              f,
              [DOWN - 6, DOWN, DOWN + 28, DOWN + 40],
              [0, 1, 1, 0],
            )}
          />
          <Arrow
            x1={x}
            y1={y + R + 150}
            x2={x}
            y2={y + R + 30}
            opacity={ip(f, [UP - 6, UP, UP + 34, UP + 46], [0, 1, 1, 0])}
          />
          <Pill
            text="ぴたっ"
            x={x + 290}
            y={y}
            s={pop(f, DOWN + 40) * ip(f, [UP - 10, UP], [1, 0])}
            size={64}
            color="#fff3a8"
            frame={f}
          />
          <Pill
            text="ぴたっ"
            x={x + 290}
            y={y}
            s={pop(f, UP + 46) * ip(f, [C.at - 20, C.at - 10], [1, 0])}
            size={64}
            color="#fff3a8"
            frame={f}
          />
          {/* おもさ と うく ちからが おなじ */}
          <Arrow
            x1={x - 240}
            y1={y - len / 2}
            x2={x - 240}
            y2={y + len / 2 + 1}
            color="#ff7b54"
            opacity={len > 70 ? 1 : 0}
          />
          <Arrow
            x1={x + 240}
            y1={y + len / 2}
            x2={x + 240}
            y2={y - len / 2 - 1}
            color="#3a86ff"
            opacity={len > 70 ? 1 : 0}
          />
          <Pill
            text="おもさ"
            x={x - 250}
            y={y - 150}
            s={eq}
            size={50}
            color="#ffd3bd"
            frame={0}
          />
          <Pill
            text="うく ちから"
            x={x + 250}
            y={y - 150}
            s={eq}
            size={50}
            color="#bfd8ff"
            frame={0}
          />
          <Pill
            text="おなじ！"
            x={x}
            y={y + R + 80}
            s={pop(f, C.at + 60)}
            size={66}
            color="#fff3a8"
            frame={f}
          />
        </g>
      </svg>
      <Caption
        text="みずの なかの おみず"
        start={A.at + 60}
        end={A.end + 10}
        position="top"
      />
      <Caption
        text="うかない しずまない"
        start={B.at + 4}
        end={B.end + 10}
        position="top"
      />
      <Caption
        text="おもくも かるくも ない"
        start={C.at + 6}
        end={D}
        position="top"
        color="#ffe14d"
      />
      <Sound name="twinkle" at={SHOW} volume={0.45} />
      <Sound name="whoosh" at={DOWN} volume={0.35} />
      <Sound name="whoosh" at={UP} volume={0.35} />
      <Sound name="ding" at={C.at + 60} volume={0.45} />
    </AbsoluteFill>
  );
};
