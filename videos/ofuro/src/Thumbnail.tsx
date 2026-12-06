import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { BathroomBg } from "./components/Backgrounds";
import { Tub, tubY } from "./components/Bath";
import { Sumo } from "./components/Characters";
import { Kid, Sparkle } from "./components/Kid";

const Title: React.FC<{ text: string; y: number; color: string; size: number }> = ({ text, y, color, size }) => (
  <text
    x={960}
    y={y}
    textAnchor="middle"
    dominantBaseline="middle"
    style={{ fontFamily: FONT, fontWeight: 800, fontSize: size }}
    fill={color}
    stroke="#ffffff"
    strokeWidth={34}
    paintOrder="stroke"
    strokeLinejoin="round"
  >
    {text}
  </text>
);

/** サムネイル（SVG で えがいた もの） */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
      <BathroomBg />
      <g transform="translate(960 1080) scale(0.9) translate(-960 -1080)">
        <Tub id="th" level={tubY(12)} frame={0} flow={1} puddle={1}>
          <Kid x={640} y={566} frame={0} pose="bath" mood="wow" />
          <Sumo x={1180} y={540} frame={0} pose="bath" mood="happy" />
        </Tub>
      </g>
      <Sparkle x={300} y={560} s={1.1} />
      <Title text="おすもうさんと おふろに はいると" y={150} color="#2f6fed" size={112} />
      <Title text="どうして おゆが あふれるの？" y={320} color="#e8457a" size={130} />
    </svg>
  </AbsoluteFill>
);
