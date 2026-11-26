import React from "react";
import { AbsoluteFill } from "remotion";
import { BathBg } from "./components/Backgrounds";
import { FONT } from "./components/Caption";
import { Kid } from "./components/Kid";
import { INK } from "./components/Things";
import { TubBack, TubFront, Water } from "./components/Water";
import { Trio, TUB } from "./scenes/shared";

const Title: React.FC<{
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
}> = ({ text, x, y, size, color }) => (
  <g>
    <text
      x={x + 8}
      y={y + 10}
      textAnchor="middle"
      style={{ fontFamily: FONT, fontWeight: 800, fontSize: size }}
      fill={INK}
      stroke={INK}
      strokeWidth={size * 0.2}
      strokeLinejoin="round"
    >
      {text}
    </text>
    <text
      x={x}
      y={y}
      textAnchor="middle"
      style={{ fontFamily: FONT, fontWeight: 800, fontSize: size }}
      fill={color}
      stroke="#ffffff"
      strokeWidth={size * 0.16}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {text}
    </text>
  </g>
);

/** サムネイル（remotion still で かきだす） */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
      <BathBg />
      <Kid x={500} y={560} s={1.1} frame={10} mood="wow" />
      <TubBack box={TUB} />
      <Water id="wt" box={TUB} frame={10}>
        <Trio box={TUB} frame={10} mayoFace="smile" glow={{ mayo: 0.9 }} />
      </Water>
      <TubFront box={TUB} />
      <Title
        text="みずが パンパン なのに"
        x={1130}
        y={150}
        size={108}
        color="#4f8fff"
      />
      <Title
        text="なんで うくの？"
        x={1220}
        y={320}
        size={138}
        color="#ff7b54"
      />
    </svg>
  </AbsoluteFill>
);
