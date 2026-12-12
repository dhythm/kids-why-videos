import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Kid } from "../components/Kid";
import { Arrow, Dog, Flower, Ladybug } from "../components/Life";
import { Adult } from "../components/People";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S02_DURATION = DURATIONS[1];

const ALL = at("s02_a"); // はなも、むしも、どうぶつも、ひとも … いつか しぬ
const LONG = at("s02_b"); // ながーく いきて、おじいさん おばあさんに なってから
const STILL = at("s02_c"); // しぬと もう うごかない

// 「はなも」「むしも」「どうぶつも」「ひとも」が きこえる ころ
const W = [ALL, ALL + 28, ALL + 56, ALL + 82];

export const S02Life: React.FC = () => {
  const f = useCurrentFrame();
  const row1 = ip(f, [LONG - 14, LONG], [1, 0]);
  const row2 = ip(f, [LONG, LONG + 10], [0, 1]) * ip(f, [STILL - 14, STILL], [1, 0]);
  const row3 = ip(f, [STILL, STILL + 12], [0, 1]);
  const wilt = ip(f, [STILL + 20, STILL + 110], [0, 1]);
  const petals = ip(f, [STILL + 60, S02_DURATION], [0, 1], (t) => t);
  // そだつ じゅんばん（あかちゃん → こども → おとな → おじいさん）
  const G = [LONG, LONG + 30, LONG + 60, LONG + 95];
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff4e0" dot="#ffe9c4" />
        <rect y={900} width={1920} height={180} fill="#cfe9b8" />
        {row1 > 0 ? (
          <g opacity={row1}>
            <g transform={`translate(330 900) scale(${pop(f, W[0])}) translate(-330 -900)`}>
              <Flower x={330} y={900} s={1.5} frame={f} />
            </g>
            <g transform={`translate(760 780) scale(${pop(f, W[1])}) translate(-760 -780)`}>
              <Ladybug x={760} y={780} s={1.1} frame={f} />
            </g>
            <g transform={`translate(1180 800) scale(${pop(f, W[2])}) translate(-1180 -800)`}>
              <Dog x={1210} y={800} s={1.2} frame={f} />
            </g>
            <g transform={`translate(1620 900) scale(${pop(f, W[3])}) translate(-1620 -900)`}>
              <Adult who="grandpa" x={1620} y={900 - 230 * 0.85} s={0.85} frame={f} mood="happy" blinkOffset={47} />
            </g>
          </g>
        ) : null}
        {row2 > 0 ? (
          <g opacity={row2}>
            <g transform={`translate(260 900) scale(${pop(f, G[0])}) translate(-260 -900)`}>
              <Kid x={260} y={900 - 176 * 0.5} s={0.5} frame={f} hair="#4a2e22" shirt="#bfe9ff" pants="#bfe9ff" />
            </g>
            <g transform={`translate(700 900) scale(${pop(f, G[1])}) translate(-700 -900)`}>
              <Kid x={700} y={900 - 176 * 0.75} s={0.75} frame={f} shirt="#ffd166" />
            </g>
            <g transform={`translate(1160 900) scale(${pop(f, G[2])}) translate(-1160 -900)`}>
              <Adult who="mom" x={1160} y={900 - 230 * 0.85} s={0.85} frame={f} blinkOffset={11} />
            </g>
            <g transform={`translate(1640 900) scale(${pop(f, G[3])}) translate(-1640 -900)`}>
              <Adult who="grandpa" x={1640} y={900 - 230 * 0.85} s={0.85} frame={f} mood="happy" blinkOffset={47} />
            </g>
            {[0, 1, 2].map((i) =>
              f > G[i + 1] - 6 ? (
                <Arrow key={i} x1={[380, 830, 1300][i]} y1={640} x2={[540, 990, 1460][i]} y2={640} color="#ffb347" />
              ) : null,
            )}
          </g>
        ) : null}
        {row3 > 0 ? (
          <g opacity={row3}>
            <Flower x={960} y={900} s={2} frame={f} wilt={wilt} />
            {[0, 1, 2, 3].map((i) => {
              const t = Math.max(0, petals * 4 - i * 0.8);
              if (t <= 0) {
                return null;
              }
              const k = Math.min(1, t);
              return (
                <ellipse
                  key={i}
                  cx={1040 + i * 30 + Math.sin(k * 6 + i) * 40}
                  cy={560 + k * 330}
                  rx={16}
                  ry={24}
                  fill="#e7c9c4"
                  stroke="#2b2b4a"
                  strokeWidth={3}
                  transform={`rotate(${k * 200 + i * 40} ${1040 + i * 30 + Math.sin(k * 6 + i) * 40} ${560 + k * 330})`}
                />
              );
            })}
          </g>
        ) : null}
      </svg>
      <Caption text="いきものは みんな いつか しぬ" start={W[3] + 30} end={LONG - 8} position="top" size={92} />
      <Caption text="ながーく いきてから" start={LONG + 40} end={STILL - 8} position="top" size={100} />
      <Caption text="もう うごかない" start={STILL + 30} end={S02_DURATION} position="top" size={100} />
    </AbsoluteFill>
  );
};
