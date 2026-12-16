import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { RoomBg } from "../components/Backgrounds";
import { Baby, Swaddle } from "../components/Baby";
import { Sparkle } from "../components/Kid";
import { Mom } from "../components/Mom";
import { Womb, WombBaby } from "../components/Womb";

export const S08_DURATION = DURATIONS[7];

const A = atOf("s08_a"); // いよいよ おそとへ
const B = atOf("s08_b"); // いきを する
const C = atOf("s08_c"); // おへそに なる
const OUT = A + 52; // 「おそとへ」
const CRY = A + 68; // 「おぎゃあ」
const HELLO = A + 117; // 「はじめまして」

export const S08Birth: React.FC = () => {
  const f = useCurrentFrame();
  const flash = ip(f, [OUT - 4, OUT + 8, OUT + 12, OUT + 26], [0, 1, 1, 0]);
  const toB = ip(f, [B - 14, B], [0, 1]);
  const toC = ip(f, [C - 14, C], [0, 1]);
  const crying = f >= CRY && f < HELLO - 4;
  const cry = crying ? 0.6 + 0.4 * Math.abs(Math.sin(f * 0.22)) : 0;
  const breath = Math.sin((f - B) * 0.11);
  const cordGo = ip(f, [C + 36, C + 66], [0, 1]);
  const navel = f > C + 70;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        {f < OUT + 10 ? (
          <>
            <rect width={1920} height={1080} fill="#ffdbe4" />
            <Womb y={610} s={0.94} frame={f}>
              <WombBaby x={100} y={0} s={1.75} week={40} frame={f} mood="smile" />
            </Womb>
          </>
        ) : toB < 1 ? (
          <>
            <RoomBg />
            <Mom x={960} y={670} s={1.15} frame={f} belly={0.25} hold mood="happy">
              <Swaddle x={0} y={-116} s={0.72} frame={f} cry={cry} mood="happy" rotate={Math.sin(f * 0.1) * 3} />
            </Mom>
            {f > HELLO ? (
              <>
                <Sparkle x={620} y={380} s={1.8 * pop(f, HELLO)} />
                <Sparkle x={1330} y={300} s={1.4 * pop(f, HELLO + 8)} color="#ffffff" />
                <Sparkle x={1420} y={760} s={1.5 * pop(f, HELLO + 14)} />
              </>
            ) : null}
            <Sfx text="おぎゃあ！" x={1480} y={470} start={CRY} end={CRY + 30} size={130} />
            <Sfx text="おぎゃあ！" x={420} y={640} start={CRY + 24} end={HELLO - 4} size={130} rotate={8} />
          </>
        ) : null}
        {toB > 0 && toC < 1 ? (
          <g opacity={toB}>
            <DotsBg color="#eaf6ff" dot="#d6eeff" />
            <Swaddle x={960} y={690} s={1.35 * (1 + breath * 0.025)} frame={f} mood="smile" />
            {new Array(12).fill(0).map((_, i) => {
              const k = ((f - B + i * 11) % 60) / 60;
              const d = i % 2 === 0 ? -1 : 1;
              return (
                <path
                  key={i}
                  d={`M ${960 + d * (760 - k * 560)} ${430 + (i % 6) * 60 + (1 - k) * ((i % 6) - 2.5) * 40} q ${-d * 40} ${-18} ${-d * 80} 0`}
                  stroke="#7fd0ff"
                  strokeWidth={14}
                  fill="none"
                  strokeLinecap="round"
                  opacity={Math.sin(k * Math.PI)}
                />
              );
            })}
            <Sfx text="すー" x={380} y={380} start={B + 18} end={B + 60} size={110} color="#9fe0ff" />
            <Sfx text="はー" x={1540} y={380} start={B + 60} end={C - 6} size={110} color="#9fe0ff" />
          </g>
        ) : null}
        {toC > 0 ? (
          <g opacity={toC}>
            <DotsBg color="#fff0f4" dot="#ffe0e8" />
            <Baby
              x={960}
              y={620}
              s={1.65}
              frame={f}
              week={40}
              diaper
              navel={navel}
              mood="happy"
              cord={cordGo < 1 ? { x: 330 - cordGo * 310, y: 120 - cordGo * 46 } : undefined}
            />
            {navel ? (
              <g transform={`translate(1560 560) scale(${pop(f, C + 74)})`}>
                <circle r={210} fill="#ffdcc0" stroke="#2b2b4a" strokeWidth={10} />
                <path d="M -60 -6 Q 0 70 60 -6" stroke="#2b2b4a" strokeWidth={18} fill="none" strokeLinecap="round" />
                <path d="M -22 8 Q 0 30 22 8" stroke="#e09a86" strokeWidth={12} fill="none" strokeLinecap="round" />
              </g>
            ) : null}
          </g>
        ) : null}
        <rect width={1920} height={1080} fill="#fffbe6" opacity={flash} />
      </svg>
      <Caption text="はじめまして！" start={HELLO} end={B - 8} position="bottom" size={120} color="#ffe14d" />
      <Caption text="じぶんで いきを する" start={B + 45} end={C - 8} size={92} />
      <Caption text="おへそに なるよ" start={C + 105} end={S08_DURATION} size={110} color="#ffe14d" />
    </AbsoluteFill>
  );
};
