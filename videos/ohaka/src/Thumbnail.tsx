import React from "react";
import { AbsoluteFill } from "remotion";
import { FONT } from "./components/Caption";
import { CemeteryBg } from "./components/Backgrounds";
import { Girl } from "./components/Cast";
import { Grave } from "./components/Grave";
import { Adult } from "./components/People";

/** サムネイル（SVG で えがいた もの。YouTube 用は thumbnail.jpg） */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill>
    <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
      <CemeteryBg frame={0} rows={false} />
      <Grave x={1400} y={1000} frame={0} flowers={1} incense={1} />
      <Adult who="mom" x={820} y={770} frame={0} mood="happy" reach={1} />
      <Girl x={580} y={824} frame={0} mood="wow" />
      <text
        x={960}
        y={220}
        textAnchor="middle"
        dominantBaseline="middle"
        style={{ fontFamily: FONT, fontWeight: 800, fontSize: 190 }}
        fill="#e8457a"
        stroke="#ffffff"
        strokeWidth={40}
        paintOrder="stroke"
        strokeLinejoin="round"
      >
        おはかって なあに？
      </text>
    </svg>
  </AbsoluteFill>
);
