import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { AirPuff, CreamTube, Hand, SkinWall } from "../components/Dry";
import { Kid, Sparkle } from "../components/Kid";
import { Arrow, Heart, Pill } from "../components/Things";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S08_DURATION = DURATIONS[7];

const DRY = 20; // くうきが カラカラ → みずが にげる
const CARE = 164; // ふいて クリーム
const BYE = 288; // おとなに おしえてね・またね！

export const S08Recap: React.FC = () => {
  const f = useCurrentFrame();
  const toBye = ip(f, [BYE - 10, BYE + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toBye}>
          <DotsBg color="#eef8e4" dot="#dcf0c8" />
          {/* 1. カラカラの くうき */}
          <AirPuff x={330} y={560} s={0.85 * pop(f, DRY)} frame={f} suck={1} color="#fff7e6" />
          <Pill text="カラカラ" x={330} y={850} s={pop(f, DRY + 20)} size={52} color="#ffe6cf" frame={f} />
          <Arrow x1={560} y1={560} x2={560 + 90 * pop(f, DRY + 50)} y2={560} />
          {/* 2. みずが にげる */}
          <SkinWall x={720} y={430} w={480} s={pop(f, DRY + 60)} frame={f} oil={0.1} moisture={0.5} escape={0.9} />
          <Pill text="みずが にげる" x={960} y={850} s={pop(f, DRY + 80)} size={48} color="#d6ecff" frame={f} />
          <Arrow x1={1260} y1={560} x2={1260 + 90 * pop(f, CARE - 10)} y2={560} />
          {/* 3. ふいて クリーム */}
          <Hand x={1590} y={620} s={0.7 * pop(f, CARE)} frame={f} cream={ip(f, [CARE + 40, CARE + 70], [0, 1])} />
          <CreamTube x={1760} y={300} s={0.5 * pop(f, CARE + 15)} rot={30} />
          <Pill text="ふいて クリーム" x={1590} y={850} s={pop(f, CARE + 30)} size={48} color="#ffffff" frame={f} />
        </g>
        <g opacity={toBye}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Kid x={1220} y={730} s={1.18} frame={f} shirt="#8ecae6" pants="#6d597a" hair="#3d2b1f" longHair mood={f > BYE ? "happy" : "smile"} />
          <Kid x={700} y={750} s={0.98} frame={f} mood={f > BYE ? "happy" : "smile"} armUp={ip(f, [BYE + 70, BYE + 90], [0, 1])} />
          <Heart x={960} y={520 + Math.sin(f * 0.1) * 10} s={pop(f, BYE + 40)} />
          <Hand x={1640} y={800} s={0.5 * pop(f, BYE + 30)} rot={10} frame={f} cream={1} />
          {f > BYE + 90
            ? [0, 1, 2, 3].map((i) => (
                <Sparkle
                  key={i}
                  x={700 + Math.cos(i * 1.6 + 2.6) * 330}
                  y={520 + Math.sin(i * 1.6 + 2.6) * 200}
                  s={pop(f, BYE + 90 + i * 5, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
                />
              ))
            : null}
        </g>
      </svg>
      <Caption text="くうきが カラカラ" start={DRY + 10} end={CARE - 12} position="top" size={100} />
      <Caption text="ふいて クリームで ふた" start={CARE + 15} end={BYE - 12} position="top" size={92} color="#ffe14d" />
      <Caption text="おとなに おしえてね" start={BYE + 5} end={BYE + 88} position="top" size={96} />
      <Caption text="またね！" start={BYE + 95} end={S08_DURATION} position="top" size={130} color="#ffe14d" />
    </AbsoluteFill>
  );
};
