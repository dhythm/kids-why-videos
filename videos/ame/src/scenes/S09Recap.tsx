import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Cloud, Landscape, Rainbow, RainFall, RisingVapor, Shizuku, Sun } from "../components/Ame";
import { Kid, Sparkle } from "../components/Kid";
import { Arrow, Heart, INK, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { RAIN_CLOUD } from "../lib/rain";

export const S09_DURATION = DURATIONS[8];

const RAIN = at("s09_a"); // くもの つぶが おおきく なって おちて きた もの
const AFTER = at("s09_b"); // ふった あとは つちや かわや うみへ
const SKY = AFTER + 96; // そして また そらへ
const BYE = at("s09_c"); // こんど あめが ふったら…
const SEEYOU = BYE + 98; // またね！

const PANEL_W = 540;
const PANEL_H = 420;
const PY = 560;

const Panel: React.FC<{ id: string; x: number; s: number; fill: string; children: React.ReactNode }> = ({
  id,
  x,
  s,
  fill,
  children,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${PY}) scale(${s})`}>
      <defs>
        <clipPath id={id}>
          <rect x={-PANEL_W / 2} y={-PANEL_H / 2} width={PANEL_W} height={PANEL_H} rx={50} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={-PANEL_W / 2} y={-PANEL_H / 2} width={PANEL_W} height={PANEL_H} fill={fill} />
        {children}
      </g>
      <rect x={-PANEL_W / 2} y={-PANEL_H / 2} width={PANEL_W} height={PANEL_H} rx={50} fill="none" stroke={INK} strokeWidth={8} />
    </g>
  );

export const S09Recap: React.FC = () => {
  const f = useCurrentFrame();
  const toBye = ip(f, [BYE - 10, BYE + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toBye}>
          <DotsBg color="#e3f4ff" dot="#cfe9fa" />
          {/* 1. つぶが おちて あめ */}
          <Panel id="s09p1" x={330} s={pop(f, RAIN)} fill="#cbd9e8">
            <rect x={-300} y={170} width={600} height={60} fill="#9fcf8a" />
            <RainFall frame={f} t0={RAIN + 10} x0={-190} x1={190} top={-60} ground={175} n={9} s={0.9} />
            <Cloud x={0} y={-100} s={1.05} color={RAIN_CLOUD} face frame={f} />
          </Panel>
          <Pill text="つぶが おちて あめ" x={330} y={870} s={pop(f, RAIN + 30)} size={42} color="#d9f0ff" frame={f} />
          <Arrow x1={625} y1={PY} x2={625 + 50 * pop(f, AFTER + 10)} y2={PY} />
          {/* 2. つち・かわ・うみへ */}
          <Panel id="s09p2" x={960} s={pop(f, AFTER + 18)} fill="#cdeaff">
            <g transform="translate(-345 -290) scale(0.38)">
              <Landscape frame={f} river={ip(f, [AFTER + 40, AFTER + 90], [0, 1])} />
            </g>
          </Panel>
          <Pill text="つち・かわ・うみへ" x={960} y={870} s={pop(f, AFTER + 45)} size={42} color="#d7f5e6" frame={f} />
          <Arrow x1={1255} y1={PY} x2={1255 + 50 * pop(f, SKY - 8)} y2={PY} />
          {/* 3. また そらへ */}
          <Panel id="s09p3" x={1590} s={pop(f, SKY)} fill="#cdeaff">
            <rect x={-300} y={130} width={600} height={100} fill="#5bb8ff" />
            <RisingVapor frame={f} t0={SKY} x0={-200} x1={120} bottom={130} top={-190} n={9} r={13} />
            <Sun x={150} y={-90} s={0.62} frame={f} />
          </Panel>
          <Pill text="また そらへ" x={1590} y={870} s={pop(f, SKY + 25)} size={46} color="#fff3b0" frame={f} />
        </g>
        <g opacity={toBye}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Rainbow x={960} y={960} r={600} p={ip(f, [BYE + 15, BYE + 75], [0, 1])} />
          <ellipse cx={960} cy={1150} rx={1400} ry={300} fill="#b8e6a0" />
          <Kid x={1220} y={688} s={1.3} frame={f} shirt="#8ecae6" pants="#6d597a" hair="#3d2b1f" longHair mood={f > SEEYOU ? "happy" : "smile"} />
          <Kid x={700} y={730} s={1.05} frame={f} mood={f > SEEYOU ? "happy" : "smile"} armUp={ip(f, [SEEYOU, SEEYOU + 18], [0, 1])} />
          <Heart x={960} y={560 + Math.sin(f * 0.1) * 10} s={pop(f, BYE + 50)} />
          <Shizuku
            x={1620}
            y={800 + Math.abs(Math.sin(f * 0.12)) * -40}
            s={1.1 * pop(f, BYE + 30)}
            frame={f}
            rot={Math.sin(f * 0.15) * 6}
          />
          <Cloud x={300} y={720 + Math.sin(f * 0.07) * 10} s={0.9 * pop(f, BYE + 38)} face frame={f} />
          {f > SEEYOU
            ? [0, 1, 2, 3].map((i) => (
                <Sparkle
                  key={i}
                  x={700 + Math.cos(i * 1.6 + 2.6) * 330}
                  y={560 + Math.sin(i * 1.6 + 2.6) * 200}
                  s={pop(f, SEEYOU + i * 5, 12) * (0.9 + 0.2 * Math.sin(f * 0.3 + i))}
                />
              ))
            : null}
        </g>
      </svg>
      <Caption text="くもの つぶが あめに" start={RAIN + 12} end={AFTER - 12} position="top" size={100} />
      <Caption text="そして また そらへ" start={AFTER + 20} end={BYE - 12} position="top" size={104} color="#ffe14d" />
      <Caption text="どこへ いくか みてね" start={BYE + 15} end={SEEYOU - 6} position="top" size={100} />
      <Caption text="またね！" start={SEEYOU + 4} end={S09_DURATION} position="top" size={130} color="#ffe14d" />
    </AbsoluteFill>
  );
};
