import React from "react";
import { AbsoluteFill } from "remotion";
import { Girl, LittleMom } from "./components/Cast";
import { Adult } from "./components/People";

/** キャラクターの いちらん（かくにん用） */
export const CharacterSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#eaf6ff" }}>
    <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
      <Girl x={260} y={760} frame={10} mood="smile" />
      <Girl x={600} y={760} frame={10} mood="happy" pray />
      <Adult who="mom" x={980} y={700} frame={10} reach={1} />
      <Adult who="grandpa" x={1380} y={700} frame={10} mood="happy" wave={1} />
      <LittleMom x={1720} y={760} s={0.8} frame={10} mood="happy" />
    </svg>
  </AbsoluteFill>
);
