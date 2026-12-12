import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { CemeteryBg } from "../components/Backgrounds";
import { adultY, Girl, kidY } from "../components/Cast";
import { INK } from "../components/Characters";
import { Bucket, Grave, Ladle } from "../components/Grave";
import { Adult } from "../components/People";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S04_DURATION = DURATIONS[3];

const HIIJI = at("s04_a"); // ひいおじいちゃんの おはか
const CLEAN = at("s04_b"); // おはなを かざって、みずを かけて、きれいに
const PRAY = at("s04_c"); // おせんこうを たてたら、てを あわせる

const FLOWER = CLEAN; // 「おはなを かざって」
const WATER = CLEAN + 36; // 「みずを かけて」
const INCENSE = PRAY;
const HANDS = PRAY + 44; // 「てを あわせるよ」

/** ひいおじいちゃんの しゃしん（まるい わく） */
const Portrait: React.FC<{ x: number; y: number; s: number; frame: number }> = ({ x, y, s, frame }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id="s04-portrait">
          <circle r={150} />
        </clipPath>
      </defs>
      <circle r={166} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <g clipPath="url(#s04-portrait)">
        <rect x={-150} y={-150} width={300} height={300} fill="#fbe7c6" />
        <Adult who="grandpa" x={0} y={250} s={0.85} frame={frame} mood="happy" />
      </g>
    </g>
  );

export const S04Visit: React.FC = () => {
  const f = useCurrentFrame();
  const flowers = ip(f, [FLOWER + 6, FLOWER + 36], [0, 1]);
  const lift = ip(f, [WATER - 10, WATER + 6], [0, 1]) * ip(f, [WATER + 70, WATER + 86], [1, 0]);
  const wet = ip(f, [WATER + 14, WATER + 50], [0, 1]);
  const incense = ip(f, [INCENSE + 10, INCENSE + 30], [0, 1]);
  const pray = f > HANDS;
  const pouring = f > WATER + 8 && f < WATER + 70;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <CemeteryBg frame={f} />
        <Grave x={1260} y={930} frame={f} flowers={flowers} wet={wet} incense={incense} />
        <Bucket x={1640} y={960} s={0.9} ladle={lift <= 0} />
        <Adult who="mom" x={820} y={adultY(1, 930)} frame={f} lift={lift} pray={pray} mood={pray ? "happy" : "smile"} />
        {lift > 0 ? <Ladle x={1080} y={360 + (1 - lift) * 200} rot={190} /> : null}
        {pouring
          ? [0, 1, 2, 3, 4, 5].map((i) => {
              const t = ((f * 2 + i * 12) % 72) / 72;
              return <ellipse key={i} cx={1110 + Math.sin(i * 2.1) * 20} cy={380 + t * 380} rx={9} ry={15} fill="#7fc6f2" stroke={INK} strokeWidth={3} opacity={1 - t * 0.4} />;
            })
          : null}
        <Girl x={560} y={kidY(1, 930)} frame={f} pray={pray} mood={pray ? "happy" : f > FLOWER ? "smile" : "wow"} />
        <Portrait x={420} y={300} s={pop(f, HIIJI + 10) * ip(f, [CLEAN - 10, CLEAN], [1, 0])} frame={f} />
        <Sfx text="ぱしゃ" x={1520} y={420} start={WATER + 14} end={WATER + 60} size={100} color="#bfe9ff" />
        <Sfx text="ぴかぴか" x={1560} y={300} start={WATER + 60} end={PRAY - 4} size={100} color="#fff6b0" />
      </svg>
      <Caption text="ひいおじいちゃんの おはか" start={HIIJI + 20} end={CLEAN - 6} position="top" size={92} align="right" />
      <Caption text="おはな" start={FLOWER + 6} end={WATER - 2} position="top" size={110} color="#ff8fb1" />
      <Caption text="みず" start={WATER + 2} end={PRAY - 6} position="top" size={110} color="#bfe9ff" />
      <Caption text="おせんこう" start={PRAY + 2} end={HANDS - 2} position="top" size={110} color="#fff6b0" />
      <Caption text="てを あわせる" start={HANDS + 2} end={S04_DURATION} position="top" size={110} />
    </AbsoluteFill>
  );
};
