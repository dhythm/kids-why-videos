import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { AirPuff, Faucet, SkinWall, Towel } from "../components/Dry";
import { Pill } from "../components/Things";
import { ip, pop } from "../lib/anim";
import { waterEscape } from "../lib/dry";
import { DURATIONS } from "../lib/durations";

export const S05_DURATION = DURATIONS[4];

const WASH = 20; // あらうと あぶらも ながれる
const WIPE = 178; // ふいても あぶらは もどらない
const ESCAPE = 371; // みずが にげて いく

const WALL_X = 410;
const WALL_Y = 330;
const WALL_W = 1100;

export const S05Wash: React.FC = () => {
  const f = useCurrentFrame();
  const flow = ip(f, [WASH, WASH + 10], [0, 1]) * ip(f, [WIPE - 20, WIPE - 5], [1, 0]);
  const soap = ip(f, [WASH + 20, WASH + 40], [0, 1]) * ip(f, [WIPE - 10, WIPE + 10], [1, 0]);
  const oil = ip(f, [WASH + 40, WASH + 140], [0.6, 0.1]);
  // タオルが ひだり → みぎへ とおった ところから かわく
  const towelX = ip(f, [WIPE + 20, WIPE + 110], [WALL_X - 200, WALL_X + WALL_W + 200]);
  const towelOn = f > WIPE + 15 && f < WIPE + 115;
  const wet = ip(f, [WASH + 10, WASH + 30], [0, 1]) * ip(f, [WIPE + 40, WIPE + 110], [1, 0]);
  const dryness = ip(f, [ESCAPE, ESCAPE + 30], [0, 1]);
  const moisture = ip(f, [ESCAPE + 20, ESCAPE + 160], [1, 0.3]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#eaf6ff" dot="#d6ecfb" />
        <SkinWall
          x={WALL_X}
          y={WALL_Y}
          w={WALL_W}
          frame={f}
          oil={oil}
          moisture={moisture}
          wet={wet}
          soap={soap}
          escape={f > ESCAPE ? waterEscape(oil, dryness) : 0}
        />
        <Faucet x={960} y={60} s={0.6} frame={f} flow={flow} warm={0.4} />
        {towelOn ? <Towel x={towelX} y={WALL_Y - 60} s={0.8} rot={Math.sin(f * 0.4) * 6} /> : null}
        <Pill text="あぶらは もどらない" x={960} y={180} s={pop(f, WIPE + 115) * ip(f, [ESCAPE - 15, ESCAPE], [1, 0])} size={56} color="#ffe680" frame={f} />
        <AirPuff x={1700} y={180} s={0.6 * pop(f, ESCAPE)} frame={f} suck={dryness} color="#fff7e6" />
      </svg>
      <Caption text="あぶらも ながれちゃう" start={WASH + 40} end={WIPE - 10} position="bottom" size={88} />
      <Caption text="ふいても もどらない" start={WIPE + 20} end={ESCAPE - 10} position="bottom" size={88} color="#ffe14d" />
      <Caption text="みずが にげる" start={ESCAPE + 30} end={S05_DURATION} position="bottom" size={96} color="#bfe3ff" />
    </AbsoluteFill>
  );
};
