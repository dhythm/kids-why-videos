import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Booger, FrontNose, Mote } from "../components/Hanakuso";
import { Kid } from "../components/Kid";
import { INK, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { boogerCount } from "../lib/booger";
import { DURATIONS } from "../lib/durations";

export const S06_DURATION = DURATIONS[5];

const ASK = at("s06_a"); // どんな とき？
const DUSTY = at("s06_b"); // すなや ほこりが おおい ところ
const DRYAIR = at("s06_c"); // くうきが カラカラ

const CY = 610;
const LX = 540;
const RX = 1380;
// ゴミが おおい ところ / くうきが かわいた ところで できる はなくその かず
const N_DUSTY = boogerCount(1, 0.2, 5);
const N_DRY = boogerCount(0.6, 1, 5);

const Card: React.FC<{ x: number; s: number; color: string; children: React.ReactNode }> = ({ x, s, color, children }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${CY}) scale(${s})`}>
      <rect x={-330} y={-260} width={660} height={520} rx={60} fill={color} stroke={INK} strokeWidth={8} />
      {children}
    </g>
  );

const Boogers: React.FC<{ n: number; f: number; from: number }> = ({ n, f, from }) => (
  <>
    {new Array(n).fill(0).map((_, i) => (
      <Booger key={i} x={(i - (n - 1) / 2) * 110} y={196} s={0.62 * pop(f, from + i * 10)} rot={i * 50} frame={f} />
    ))}
  </>
);

export const S06When: React.FC = () => {
  const f = useCurrentFrame();
  const out = ip(f, [DUSTY - 12, DUSTY], [1, 0]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff6e0" dot="#ffe8bd" />
        {/* どんな とき？ */}
        <FrontNose x={960} y={600} s={2.0 * pop(f, ASK) * out} frame={f} booger={1} boogerL={1} />
        {[0, 1, 2, 3].map((i) => (
          <Booger
            key={i}
            x={960 + [-520, 500, -400, 430][i]}
            y={[470, 440, 800, 820][i] + Math.sin(f * 0.1 + i) * 10}
            s={(0.9 + (i % 2) * 0.3) * pop(f, ASK + 30 + i * 8) * out}
            rot={i * 70}
            frame={f}
          />
        ))}
        {/* 1. すな・ほこりが おおい ところ */}
        <Card x={LX} s={pop(f, DUSTY + 5)} color="#ffffff">
          <ellipse cx={0} cy={150} rx={300} ry={70} fill="#f1d9a6" />
          <Kid x={-120} y={-10} s={0.66} frame={f} armUp={0.5 + 0.5 * Math.sin(f * 0.2)} />
          {new Array(9).fill(0).map((_, i) => {
            const a = i * 0.7 + f * 0.05;
            return (
              <Mote
                key={i}
                kind={i % 2 ? "sand" : "dust"}
                x={110 + Math.cos(a) * (70 + (i % 3) * 40)}
                y={-20 + Math.sin(a * 1.3) * (60 + (i % 2) * 40)}
                s={0.5 + (i % 3) * 0.14}
                rot={f * 3 + i * 40}
                opacity={pop(f, DUSTY + 15 + i * 3)}
              />
            );
          })}
          <Boogers n={N_DUSTY} f={f} from={DUSTY + 55} />
        </Card>
        {/* 2. くうきが カラカラ */}
        <Card x={RX} s={pop(f, DRYAIR + 5)} color="#ffffff">
          <g transform="translate(-220 -160)">
            {new Array(8).fill(0).map((_, i) => (
              <rect key={i} x={-6} y={-78} width={12} height={26} rx={6} fill="#ff9f43" transform={`rotate(${i * 45 + f * 0.6})`} />
            ))}
            <circle r={42} fill="#ffcf3f" stroke={INK} strokeWidth={6} />
          </g>
          <FrontNose x={30} y={-40} s={1.05} crack={ip(f, [DRYAIR + 35, DRYAIR + 65], [0, 1])} />
          {[150, 215, 280].map((dx, i) => (
            <path
              key={dx}
              d={`M ${dx} -70 q 16 -14 0 -28 t 0 -28`}
              transform={`translate(0 ${-((f * 0.8 + i * 9) % 22)})`}
              stroke="#ff9f43"
              strokeWidth={9}
              fill="none"
              strokeLinecap="round"
            />
          ))}
          <Boogers n={N_DRY} f={f} from={DRYAIR + 65} />
        </Card>
        <Pill text="すな・ほこり" x={LX} y={950} s={pop(f, DUSTY + 25)} size={56} color="#ffe6c4" frame={f} />
        <Pill text="カラカラ" x={RX} y={950} s={pop(f, DRYAIR + 25)} size={56} color="#ffe0b0" frame={f} />
      </svg>
      <Caption text="どんな とき？" start={ASK + 10} end={DUSTY - 12} position="top" size={110} color="#ffe14d" />
      <Caption text="こんな とき" start={DUSTY + 10} end={S06_DURATION} position="top" size={100} />
    </AbsoluteFill>
  );
};
