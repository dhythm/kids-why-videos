import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { DotsBg } from "./components/Backgrounds";
import { Cloud, Puddle, Shizuku, Sun, Umbrella } from "./components/Ame";
import { Sparkle } from "./components/Kid";
import { RAIN_CLOUD } from "./lib/rain";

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
      <DotsBg color="#d6ecfb" dot="#e6f4ff" />
      <ellipse cx={960} cy={1200} rx={1300} ry={330} fill="#b8e6a0" />
      <Cloud x={420} y={640} s={1.5} color={RAIN_CLOUD} face />
      <Shizuku x={300} y={900} s={0.6} face={false} />
      <Shizuku x={520} y={940} s={0.5} face={false} />
      <Puddle x={980} y={990} s={1.0} />
      <Shizuku x={980} y={800} s={1.7} mood="wow" />
      <Umbrella x={1530} y={800} s={0.95} rot={14} />
      <Sun x={1700} y={560} s={0.6} frame={0} />
      <Sparkle x={1280} y={640} s={1.1} />
      <Title text="あめは どうして ふるの？" y={170} color="#2f6fed" size={150} />
      <Title text="どこへ いくの？" y={380} color="#1f9d8f" size={165} />
    </svg>
  </AbsoluteFill>
);
