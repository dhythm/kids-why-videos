import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BathBg } from "../components/Backgrounds";
import { Caption, Sfx } from "../components/Caption";
import { Kid, Sparkle } from "../components/Kid";
import { Sound } from "../components/Things";
import { Bubbles, TubBack, TubFront, Water } from "../components/Water";
import { ip, pop } from "../lib/anim";
import { cue, TL } from "../timeline";
import { restY, Trio, TUB, X } from "./shared";

const D = TL.durations[7];
const A = cue("s08_a");
const B = cue("s08_b");
const C = cue("s08_c");
const HALF = Math.round((B.at + B.end) / 2); // あわが のこらないように

/** ふりかえり と「ためして みてね」 */
export const S08Recap: React.FC = () => {
  const f = useCurrentFrame();
  const pulse =
    ip(f, [A.at + 60, A.at + 80, A.end, A.end + 20], [0, 1, 1, 0]) *
    (0.65 + 0.35 * Math.sin(f * 0.2));
  const bye = ip(f, [C.at - 10, C.at + 10], [0, 1]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <BathBg />
        <Kid
          x={520}
          y={548 - bye * 60}
          s={1.05}
          frame={f}
          mood={bye > 0.5 ? "wow" : "smile"}
          armUp={bye}
        />
        <TubBack box={TUB} />
        <Water id="w8" box={TUB} frame={f}>
          <Trio
            box={TUB}
            frame={f}
            glow={{ glass: pulse, pet: pulse, mayo: pulse }}
            mayoFace="smile"
          />
          <Bubbles
            id="tip"
            x={X.pet}
            y={restY(TUB) - 170}
            start={HALF}
            end={HALF + 60}
            frame={f}
            surface={TUB.surface}
            count={18}
            every={4}
            spread={50}
          />
        </Water>
        <TubFront box={TUB} />
        <Sfx
          text="あわを ぬこう"
          x={X.pet}
          y={350}
          start={HALF + 10}
          end={C.at - 10}
          size={76}
          color="#ffffff"
          rotate={-4}
        />
        {f > C.at
          ? [0, 1, 2, 3, 4, 5].map((i) => (
              <Sparkle
                key={i}
                x={300 + i * 270}
                y={290 + (i % 2) * 90}
                s={
                  pop(f, C.at + i * 4, 12) *
                  (1 + 0.25 * Math.sin(f * 0.3 + i)) *
                  1.4
                }
              />
            ))
          : null}
      </svg>
      <Caption
        text="きめるのは いれもの"
        start={A.at + 60}
        end={A.end + 10}
        position="top"
      />
      <Caption
        text="ためして みてね！"
        start={B.at + 40}
        end={C.at - 8}
        position="top"
        color="#ffe14d"
      />
      <Caption
        text="またね！"
        start={C.at}
        end={D}
        position="top"
        size={140}
        color="#ffe14d"
      />
      <Sound name="ding" at={A.at + 60} volume={0.4} />
      <Sound name="bubbles" at={HALF} volume={0.35} />
      <Sound name="twinkle" at={C.at} volume={0.5} />
    </AbsoluteFill>
  );
};
