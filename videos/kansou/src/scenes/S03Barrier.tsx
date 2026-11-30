import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { AirPuff, Hand, SkinWall } from "../components/Dry";
import { Arrow, Pill } from "../components/Things";
import { ip, pop } from "../lib/anim";
import { waterEscape } from "../lib/dry";
import { DURATIONS } from "../lib/durations";

export const S03_DURATION = DURATIONS[2];

const ZOOM = 20; // ひふの うえに バリア
const BRICK = 150; // レンガ と あぶら
const PULL = 361; // カラカラの くうきが すいとる

export const S03Barrier: React.FC = () => {
  const f = useCurrentFrame();
  const toWall = ip(f, [ZOOM + 70, ZOOM + 95], [0, 1]);
  const zoom = ip(f, [ZOOM + 20, ZOOM + 95], [1, 5]);
  const oil = ip(f, [BRICK + 60, BRICK + 130], [0, 1]);
  const dryness = ip(f, [PULL, PULL + 30], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#eaf6ff" dot="#d6ecfb" />
        <g opacity={1 - toWall}>
          <g transform={`translate(960 560) scale(${zoom}) translate(-960 -560)`}>
            <Hand x={960} y={640} s={1.1} frame={f} />
            <circle cx={960} cy={560} r={40} fill="none" stroke="#3a86ff" strokeWidth={8 / zoom} />
          </g>
        </g>
        <g opacity={toWall}>
          <SkinWall x={410} y={400} w={1100} frame={f} oil={oil} moisture={1} escape={f > PULL ? waterEscape(oil, dryness) : 0} s={pop(f, ZOOM + 80, 24)} />
          <Pill text="バリア" x={250} y={505} s={pop(f, BRICK + 10)} size={52} color="#fff4ea" frame={f} />
          <Pill text="あぶら" x={1700} y={440} s={pop(f, BRICK + 100)} size={52} color="#ffe680" frame={f} />
          <Arrow x1={1600} y1={440} x2={1530} y2={440} color="#ff9f1c" width={14} />
          <Pill text="みず" x={1700} y={740} s={pop(f, BRICK + 150)} size={52} color="#d6ecff" frame={f} />
          <AirPuff x={1660} y={230} s={0.7 * pop(f, PULL)} frame={f} suck={dryness} color="#fff7e6" />
          <Sfx text="ちゅー" x={1260} y={345} start={PULL + 40} end={S03_DURATION} size={100} color="#7fc8ff" />
        </g>
      </svg>
      <Caption text="ひふの バリア" start={ZOOM + 15} end={BRICK + 150} position="top" size={104} />
      <Caption text="みずを すいとる" start={PULL + 20} end={S03_DURATION} position="top" size={100} color="#bfe3ff" />
    </AbsoluteFill>
  );
};
