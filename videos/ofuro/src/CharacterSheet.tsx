import React from "react";
import { AbsoluteFill } from "remotion";
import { Kid } from "./components/Kid";
import { Sumo } from "./components/Characters";

/** キャラクターの いちらん（かくにん用） */
export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#eaf6ff" }}>
    <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
      <Kid x={300} y={700} frame={10} mood="smile" />
      <Sumo x={960} y={640} s={0.85} frame={10} mood="smile" wave={1} />
      <Kid x={1460} y={600} s={0.7} frame={10} mood="wow" pose="bath" />
      <Sumo x={1700} y={560} s={0.6} frame={10} mood="happy" pose="bath" />
    </svg>
  </AbsoluteFill>
);
