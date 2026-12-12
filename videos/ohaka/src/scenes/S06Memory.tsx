import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption } from "../components/Caption";
import { CemeteryBg, MemoryBubble } from "../components/Backgrounds";
import { adultY, Girl, kidY, LittleMom } from "../components/Cast";
import { INK } from "../components/Characters";
import { Grave } from "../components/Grave";
import { Sparkle } from "../components/Kid";
import { Heart } from "../components/Life";
import { Adult } from "../components/People";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S06_DURATION = DURATIONS[5];

const KEEP = at("s06_a"); // もう あえなくても、おもいでは きえない
const MOM = at("s06_b"); // おかあさんは、ひいおじいちゃんと あそんだ ことを おぼえている
const ALL = at("s06_c"); // みんなで おもいだせる

export const S06Memory: React.FC = () => {
  const f = useCurrentFrame();
  const heart = pop(f, KEEP + 50, 24) * ip(f, [MOM - 10, MOM], [1, 0]);
  const bubble = ip(f, [MOM + 6, MOM + 24], [0, 1]);
  const swing = Math.sin(f * 0.1);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <CemeteryBg frame={f} warm={0} />
        <Grave x={1500} y={930} s={0.82} frame={f} flowers={1} incense={1} />
        <Adult who="mom" x={780} y={adultY(1, 930)} frame={f} reach={1} mood={f > MOM ? "happy" : "smile"} />
        <Girl x={570} y={kidY(1, 930)} frame={f} mood={f > ALL ? "happy" : "smile"} />
        {/* きえない ハート */}
        <Heart x={1100} y={420} s={heart * 2.2 * (1 + Math.sin(f * 0.12) * 0.05)} />
        {heart > 0.5
          ? [0, 1, 2, 3].map((i) => <Sparkle key={i} x={1100 + Math.cos(i * 1.6 + f * 0.03) * 220} y={400 + Math.sin(i * 1.6 + f * 0.03) * 150} s={0.8} />)
          : null}
        {/* おかあさんの おもいで */}
        {bubble > 0
          ? [0, 1, 2].map((i) => <circle key={i} cx={880 + i * 50} cy={330 - i * 40} r={(10 + i * 7) * bubble} fill="#ffffff" stroke={INK} strokeWidth={5} />)
          : null}
        <MemoryBubble id="s06-mem" x={1260} y={320} r={230} o={bubble}>
          <Adult who="grandpa" x={1340} y={440} s={0.62} frame={f} mood="happy" reach={1} />
          <LittleMom x={1170} y={450} s={0.55} frame={f} mood="happy" armUp={0.4 + swing * 0.2} />
          <circle cx={1130} cy={250 + Math.abs(swing) * -40} r={30} fill="#ff6b6b" stroke={INK} strokeWidth={5} />
          <path d={`M 1110 ${250 + Math.abs(swing) * -40} Q 1130 ${230 + Math.abs(swing) * -40} 1150 ${250 + Math.abs(swing) * -40}`} stroke="#ffffff" strokeWidth={5} fill="none" />
        </MemoryBubble>
        {f > ALL + 20
          ? [0, 1, 2].map((i) => {
              const t = ((f - ALL - 20 + i * 30) % 90) / 90;
              return <Heart key={i} x={560 + i * 140} y={300 - t * 200} s={0.6} o={1 - t} />;
            })
          : null}
      </svg>
      <Caption text="おもいでは きえない" start={KEEP + 30} end={MOM - 6} position="top" size={104} />
      <Caption text="ちいさい ころの おかあさん" start={MOM + 30} end={ALL - 6} position="bottom" size={80} />
      <Caption text="みんなで おもいだす" start={ALL + 20} end={S06_DURATION} position="bottom" size={100} />
    </AbsoluteFill>
  );
};
