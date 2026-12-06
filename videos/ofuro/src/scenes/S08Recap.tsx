import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { BathroomBg, DotsBg, TableBg } from "../components/Backgrounds";
import { CUP, Cup, cupY, Stone, Tub, tubY } from "../components/Bath";
import { INK, Sumo } from "../components/Characters";
import { Kid, Sparkle } from "../components/Kid";
import { Arrow } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { CUP_WATER, HOME_TUB, KID, SMALL_STONE, soak, SUMO } from "../lib/bath";
import { DURATIONS } from "../lib/durations";

export const S08_DURATION = DURATIONS[7];

const BODY = at("s08_a"); // からだが はいると どいて あがる
const BIG = at("s08_b"); // おすもうさんは おおきいから あふれる
const BYE = at("s08_c"); // おゆの たかさを みて みてね。またね！

const W = 600;
const H = 338;
const K = W / 1920;

/** えの まど（1920×1080 の えを ちいさく） */
const Panel: React.FC<{ id: string; x: number; y: number; s: number; children: React.ReactNode }> = ({ id, x, y, s, children }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={id}>
          <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} />
        </clipPath>
      </defs>
      <rect x={-W / 2 + 8} y={-H / 2 + 12} width={W} height={H} rx={28} fill="#000" opacity={0.12} />
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${-W / 2} ${-H / 2}) scale(${K})`}>{children}</g>
      </g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={28} fill="none" stroke={INK} strokeWidth={6} />
    </g>
  );

export const S08Recap: React.FC = () => {
  const f = useCurrentFrame();
  const y = 540 - 350 * ip(f, [BYE, BYE + 24], [0, 1]);
  const smallS = 1 - 0.3 * ip(f, [BYE, BYE + 24], [0, 1]);
  const kidUp = ip(f, [BODY + 40, BODY + 60], [0, 1]);
  const sumoUp = ip(f, [BIG + 70, BIG + 100], [0, 1]);
  const sumoNow = soak({ water: HOME_TUB.water, capacity: HOME_TUB.capacity }, SUMO * sumoUp);
  const flow = sumoUp > 0.4 ? 0.8 : 0;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#e9f7ff" dot="#d4efff" />
        <g transform={`translate(0 ${y - 540})`}>
          <g transform={`translate(960 540) scale(${smallS}) translate(-960 -540)`}>
            <Panel id="r1" x={320} y={540} s={pop(f, BODY - 10)}>
              <TableBg />
              <Cup id="r1c" level={cupY(soak(CUP_WATER, SMALL_STONE * kidUp).level)} frame={f}>
                <Stone x={CUP.cx} y={ip(kidUp, [0, 1], [200, CUP.bottomY - 82], (t) => t)} size={78} frame={f} />
              </Cup>
            </Panel>
            <Panel id="r2" x={960} y={540} s={pop(f, BODY + 10)}>
              <BathroomBg />
              <Tub id="r2t" level={tubY(soak(HOME_TUB, KID * kidUp).level)} frame={f}>
                <Kid x={900} y={ip(kidUp, [0, 1], [240, 628], (t) => t)} frame={f} pose="bath" mood="happy" />
              </Tub>
            </Panel>
            <Panel id="r3" x={1600} y={540} s={pop(f, BIG)}>
              <BathroomBg />
              <Tub id="r3t" level={tubY(sumoNow.level)} frame={f} flow={flow} puddle={sumoUp}>
                <Sumo x={1060} y={ip(sumoUp, [0, 1], [-200, 540], (t) => t)} frame={f} pose="bath" mood="happy" />
              </Tub>
            </Panel>
            <g opacity={ip(f, [BODY + 60, BODY + 70], [0, 1])}>
              <Arrow x1={624} y1={540} x2={656} y2={540} color="#ff5d8f" width={14} />
            </g>
            <g opacity={ip(f, [BIG, BIG + 10], [0, 1])}>
              <Arrow x1={1264} y1={540} x2={1296} y2={540} color="#ff5d8f" width={14} />
            </g>
          </g>
        </g>
        {f > BYE ? (
          <>
            <Kid x={720} y={830} s={0.75 * pop(f, BYE + 10)} frame={f} mood="happy" armUp={0.5 + Math.sin(f * 0.25) * 0.3} />
            <Sumo x={1230} y={760} s={0.58 * pop(f, BYE + 18)} frame={f} mood="happy" wave={1} />
            <Sparkle x={420} y={720} s={pop(f, BYE + 30)} />
            <Sparkle x={1560} y={640} s={0.8 * pop(f, BYE + 36)} color="#bfe9ff" />
          </>
        ) : null}
        <Sfx text="またね！" x={960} y={560} start={BYE + 70} end={S08_DURATION} size={130} color="#ffe14d" rotate={-4} />
      </svg>
      <Caption text="からだの ぶん あがる" start={BODY + 20} end={BIG - 6} position="top" size={100} />
      <Caption text="おおきいと あふれる" start={BIG + 20} end={BYE - 6} position="top" size={100} color="#bfe9ff" />
    </AbsoluteFill>
  );
};
