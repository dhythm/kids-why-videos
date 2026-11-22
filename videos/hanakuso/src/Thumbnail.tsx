import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { DotsBg } from "./components/Backgrounds";
import { Booger, FrontNose, Mote } from "./components/Hanakuso";
import { Sparkle } from "./components/Kid";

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
      <DotsBg color="#dff3c8" dot="#eaf8d8" />
      <ellipse cx={960} cy={1180} rx={1300} ry={330} fill="#fff6e0" />
      <FrontNose x={640} y={770} s={2.0} booger={1} />
      <Booger x={1300} y={790} s={2.6} face mood="smile" />
      <Mote kind="dust" x={1010} y={640} s={1.5} rot={-10} />
      <Mote kind="pollen" x={1650} y={620} s={1.5} />
      <Mote kind="germ" x={260} y={640} s={1.6} rot={8} />
      <Mote kind="sand" x={1000} y={930} s={1.4} rot={20} />
      <Sparkle x={1560} y={900} s={1.1} />
      <Sparkle x={330} y={900} s={1.0} color="#ffffff" />
      <Title text="はなくそは" y={170} color="#7a8a2e" size={180} />
      <Title text="どうして できるの？" y={390} color="#2f6fed" size={165} />
    </svg>
  </AbsoluteFill>
);
