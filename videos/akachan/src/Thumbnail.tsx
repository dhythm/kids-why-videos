import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { Girl } from "./components/Girl";
import { Sparkle } from "./components/Kid";
import { Womb, WombBaby } from "./components/Womb";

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
      <rect width={1920} height={1080} fill="#ffdbe4" />
      <Womb x={1260} y={760} s={0.66} frame={30}>
        <WombBaby x={90} y={10} s={1.6} week={34} frame={0} />
      </Womb>
      <Girl x={420} y={830} s={1.15} frame={0} mood="wow" armUp={0.4} />
      <Sparkle x={720} y={560} s={1.4} />
      <Title text="あかちゃんは おなかの なかで" y={140} color="#ff5c8a" size={124} />
      <Title text="どうやって おおきく なるの？" y={330} color="#2f6fed" size={128} />
    </svg>
  </AbsoluteFill>
);
