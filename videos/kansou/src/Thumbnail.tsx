import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { AirPuff, Hand, SnowBg } from "./components/Dry";
import { Sparkle } from "./components/Kid";

const Title: React.FC<{ text: string; y: number; color: string; size?: number }> = ({ text, y, color, size = 170 }) => (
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
      <SnowBg frame={40} />
      <Hand x={1380} y={780} s={1.1} rot={8} frame={0} dry={1} crack={1} />
      <AirPuff x={480} y={790} s={1.1} frame={0} suck={1} color="#fff7e6" />
      <Sparkle x={820} y={640} s={1.2} color="#ffffff" />
      <Title text="ふゆの てが" y={170} color="#2f6fed" />
      <Title text="カサカサ なのは なんで？" y={390} color="#e5484d" size={150} />
    </svg>
  </AbsoluteFill>
);
