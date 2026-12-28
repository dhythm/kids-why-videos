import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { atOf } from "../lib/script";
import { Heart } from "../components/Baby";
import { Girl } from "../components/Girl";
import { Mom } from "../components/Mom";
import { Womb, WombBaby } from "../components/Womb";

export const S06_DURATION = DURATIONS[5];

const A = atOf("s06_a"); // くるん、キック！
const B = atOf("s06_b"); // ちゅぱちゅぱ・しゃっくり
const C = atOf("s06_c"); // きこえる
const ROLL = A + 32; // 「くるん」
const KICK = A + 58; // 「キック」
const POKO = A + 128; // 「ぽこっと」
const HIC = B + 46; // 「しゃっくり」

const kickAt = (f: number, t: number) => ip(f, [t, t + 6, t + 14, t + 24], [0, 1, 1, 0]);

export const S06Move: React.FC = () => {
  const f = useCurrentFrame();
  const kick = Math.max(kickAt(f, KICK), kickAt(f, POKO));
  const out = ip(f, [C - 14, C + 6], [0, 1]); // そとから はなしかける
  const suck = f > B - 4 && f < HIC - 4 ? 1 : 0;
  const hp = (f - HIC) % 26;
  const hic = f >= HIC && f < HIC + 78 ? Math.max(0, Math.sin((Math.min(hp, 10) / 10) * Math.PI)) : 0;
  const mom = pop(f, KICK + 24) * ip(f, [B - 14, B - 2], [1, 0]);
  const shift = mom > 0 ? Math.min(1, mom) : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <rect width={1920} height={1080} fill="#ffdbe4" />
        <Womb x={960 - shift * 300 + out * 300} y={610} s={0.94 - shift * 0.06 - out * 0.06} frame={f} bump={kick}>
          <WombBaby
            x={100 + kick * 60}
            y={0 + Math.sin(f * 0.06) * 14 - hic * 34}
            s={1.5}
            week={30}
            frame={f}
            mood={f >= HIC && f < HIC + 78 && hic > 0.2 ? "wow" : "happy"}
            rotate={ip(f, [ROLL, ROLL + 24], [0, 360]) + Math.sin(f * 0.04) * 5}
            kick={kick}
            suck={suck}
          />
        </Womb>
        {mom > 0 ? (
          <g transform={`translate(1600 620) scale(${mom})`}>
            <clipPath id="s06-mom">
              <circle r={270} />
            </clipPath>
            <circle r={270} fill="#fff1dc" />
            <g clipPath="url(#s06-mom)">
              <Mom x={0} y={66} s={0.62} frame={f} mood={f > POKO ? "happy" : "smile"} bump={kickAt(f, POKO)} />
            </g>
            <circle r={270} fill="none" stroke="#2b2b4a" strokeWidth={10} />
          </g>
        ) : null}
        {out > 0 ? (
          <g transform={`translate(${-500 + out * 500} 0)`}>
            <Girl x={300} y={790} s={1.25} frame={f} mood="happy" armUp={0.25} rotate={5} />
            {[0, 1, 2].map((i) => {
              const k = ((f - C + i * 18) % 54) / 54;
              return (
                <g key={i} transform={`translate(${500 + k * 420} ${560 + Math.sin(k * 8 + i) * 34}) scale(${0.5 + k * 0.45})`} opacity={Math.sin(k * Math.PI)}>
                  <Heart color={["#ff7a94", "#ffb347", "#ff9ec4"][i]} />
                </g>
              );
            })}
          </g>
        ) : null}
        <Sfx text="くるん" x={1380 - shift * 300} y={330} start={ROLL} end={KICK} size={120} color="#9fe0ff" />
        <Sfx text="キック！" x={1620} y={420} start={KICK} end={KICK + 26} size={130} />
        <Sfx text="ぽこっ" x={1620} y={285} start={POKO} end={B - 6} size={120} />
        <Sfx text="ちゅぱ ちゅぱ" x={1560} y={420} start={B + 6} end={HIC - 4} size={96} color="#ff9ec4" />
        <Sfx text="ひっく" x={1580} y={420} start={HIC} end={HIC + 78} size={120} color="#9fe0ff" />
      </svg>
      <Caption text="うまれる れんしゅう" start={HIC + 34} end={C - 10} size={96} />
      <Caption text="みみも きこえる" start={C + 10} end={S06_DURATION} size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
