import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { GardenBg } from "./components/Garden";
import { Girl } from "./components/Girl";
import { Sparkle } from "./components/Kid";
import { Worm } from "./components/Worm";

const Title: React.FC<{ text: string; y: number; color: string }> = ({ text, y, color }) => (
  <text
    x={960}
    y={y}
    textAnchor="middle"
    dominantBaseline="middle"
    style={{ fontFamily: FONT, fontWeight: 800, fontSize: 170 }}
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
      <GardenBg groundY={860} rainbow={0.6} />
      <Girl x={480} y={700} s={1.0} frame={0} mood="happy" armUp={0.6} />
      <Worm x={1500} y={820} s={1.6} frame={0} mood="happy" segments={16} />
      <Sparkle x={1000} y={640} s={1.2} />
      <Sparkle x={1720} y={600} s={1.0} color="#ffffff" />
      <Title text="ミミズって" y={160} color="#ff5c8a" />
      <Title text="どんな いきもの？" y={370} color="#2f6fed" />
    </svg>
  </AbsoluteFill>
);
