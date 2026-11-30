import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { DotsBg } from "./components/Backgrounds";
import { Sparkle } from "./components/Kid";
import { Bowl, Chopsticks, Modo, Nobi, NoodleLine, wavyPoints } from "./components/Udon";

const Title: React.FC<{ text: string; y: number; color: string }> = ({ text, y, color }) => (
  <text
    x={960}
    y={y}
    textAnchor="middle"
    dominantBaseline="middle"
    style={{ fontFamily: FONT, fontWeight: 800, fontSize: 180 }}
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
      <DotsBg color="#ffe9b8" dot="#fff3d6" />
      <ellipse cx={960} cy={1180} rx={1300} ry={330} fill="#d9a066" />
      <Bowl x={1000} y={930} s={1.0} frame={0} />
      <NoodleLine points={wavyPoints(1000, 900, 1010, 700, 8, 0.5, 20)} thickness={22} />
      <Chopsticks tipX={1010} tipY={700} angle={60} />
      <Nobi x={380} y={780} s={0.9} frame={0} stretch={1.5} />
      <Modo x={1620} y={760} s={0.9} frame={0} hop={0.5} />
      <Sparkle x={660} y={600} s={1.2} />
      <Sparkle x={1400} y={560} s={1.0} color="#ffffff" />
      <Title text="うどんは" y={160} color="#e5484d" />
      <Title text="なんで のびるの？" y={380} color="#2f6fed" />
    </svg>
  </AbsoluteFill>
);
