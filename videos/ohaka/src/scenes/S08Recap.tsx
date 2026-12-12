import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { CemeteryBg } from "../components/Backgrounds";
import { adultY, Girl, kidY } from "../components/Cast";
import { Grave } from "../components/Grave";
import { Sparkle } from "../components/Kid";
import { Heart } from "../components/Life";
import { Adult } from "../components/People";
import { at } from "../cue";
import { ip } from "../lib/anim";
import { DURATIONS } from "../lib/durations";

export const S08_DURATION = DURATIONS[7];

const SUM = at("s08_a"); // おもいだして おはなし する ばしょ
const TRY = at("s08_b"); // てを あわせて みてね。またね！
const BYE = TRY + 76; // 「またね！」

export const S08Recap: React.FC = () => {
  const f = useCurrentFrame();
  const pray = f > SUM + 20 && f < BYE - 6;
  const bye = f >= BYE - 6;
  const wave = ip(f, [BYE - 6, BYE + 6], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <CemeteryBg frame={f} warm={1} />
        <Grave x={1300} y={930} s={0.95} frame={f} flowers={1} incense={1} wet={0.4} />
        <Adult who="mom" x={800} y={adultY(1, 930)} frame={f} pray={pray} wave={wave} mood={bye ? "happy" : pray ? "happy" : "smile"} />
        <Girl x={560} y={kidY(1, 930)} frame={f} pray={pray} armUp={bye ? 0.6 + Math.sin(f * 0.3) * 0.25 : 0} mood={bye ? "happy" : pray ? "happy" : "smile"} />
        {f > SUM + 30
          ? [0, 1, 2].map((i) => {
              const t = ((f - SUM - 30 + i * 30) % 90) / 90;
              return <Heart key={i} x={1000 + i * 120} y={420 - t * 220} s={0.55} o={1 - t} />;
            })
          : null}
        {bye ? [0, 1, 2, 3].map((i) => <Sparkle key={i} x={300 + i * 440} y={260 + (i % 2) * 80} s={0.9 + Math.sin(f * 0.2 + i) * 0.2} />) : null}
        <Sfx text="またね！" x={380} y={240} start={BYE} end={S08_DURATION} size={170} color="#ffe14d" rotate={-6} />
      </svg>
      <Caption text="おもいだして おはなし する ばしょ" start={SUM + 16} end={TRY - 6} position="top" size={88} />
      <Caption text="てを あわせて みてね" start={TRY + 10} end={BYE - 4} position="top" size={100} />
    </AbsoluteFill>
  );
};
