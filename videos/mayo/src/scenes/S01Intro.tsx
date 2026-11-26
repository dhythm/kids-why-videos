import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BathBg } from "../components/Backgrounds";
import { Bottle } from "../components/Bottles";
import { Caption, Sfx } from "../components/Caption";
import { Kid } from "../components/Kid";
import { Sound } from "../components/Things";
import {
  Bubbles,
  SplashFx,
  TubBack,
  TubFront,
  Water,
} from "../components/Water";
import { ip } from "../lib/anim";
import { simulate } from "../lib/buoyancy";
import { cue, TL } from "../timeline";
import { at, DENS, MAYO_H, MAYO_TILT, S, TUB } from "./shared";

const A = cue("s01_a");
const B = cue("s01_b");
const C = cue("s01_c");
const REL = B.at - 14; // てを はなす
const BX = 1060;
const YS = simulate(
  { h: MAYO_H, density: DENS.mayo, y0: 810, release: REL },
  TUB,
  TL.durations[0],
);
// すいめんに かおを だす しゅんかん
const EMERGE = YS.findIndex((y, f) => f > REL && y - MAYO_H / 2 < TUB.surface);

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const water = ip(f, [A.at + 20, A.end - 40], [0, 1], (t) => t);
  const capOn = ip(f, [A.end - 28, A.end - 10], [0, 1]);
  const held = f < REL;
  const rot = held
    ? -35 + Math.sin(f * 0.12) * 4
    : ip(f, [REL, REL + 55], [-35, MAYO_TILT]) + Math.sin(f * 0.05) * 2.5;
  const y = at(YS, f) + (held ? Math.sin(f * 0.1) * 5 : 0);
  const wow = f > B.at - 5;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <BathBg />
        <Kid x={520} y={548} s={1.05} frame={f} mood={wow ? "wow" : "smile"} />
        <TubBack box={TUB} />
        <Water
          id="w1"
          box={TUB}
          frame={f}
          splashes={[{ x: BX, frame: EMERGE, amp: 16 }]}
        >
          <Bottle
            kind="mayo"
            x={BX}
            y={y}
            rot={rot}
            s={S}
            frame={f}
            water={water}
            cap={capOn}
            face={f > REL + 30 ? "smile" : undefined}
          />
          <Bubbles
            id="fill"
            x={BX - 92}
            y={690}
            start={A.at + 20}
            end={A.end - 45}
            frame={f}
            surface={TUB.surface}
            count={60}
            every={3}
          />
        </Water>
        <SplashFx
          x={BX + 60}
          y={TUB.surface}
          start={EMERGE}
          frame={f}
          power={0.6}
        />
        <TubFront box={TUB} />
        <Sfx
          text="ごぼごぼ"
          x={850}
          y={340}
          start={A.at + 40}
          end={A.end - 30}
          size={90}
          color="#ffffff"
        />
        <Sfx
          text="ぷかぷか"
          x={1400}
          y={330}
          start={B.at + 20}
          end={C.at - 10}
          size={110}
        />
        {[0, 1, 2].map((i) => (
          <Sfx
            key={i}
            text="？"
            x={980 + i * 190}
            y={345 - (i % 2) * 50}
            start={C.at + 20 + i * 8}
            end={TL.durations[0]}
            size={170}
            color="#ff7b54"
            rotate={-14 + i * 14}
          />
        ))}
      </svg>
      <Caption
        text="どうして うくの？"
        start={C.at + 45}
        end={TL.durations[0]}
        position="top"
        size={104}
        color="#ffe14d"
      />
      <Sound name="bubbles" at={A.at + 20} volume={0.4} />
      <Sound name="pop" at={A.end - 14} />
      <Sound name="plop" at={EMERGE} />
      <Sound name="wonder" at={C.at + 20} volume={0.4} />
    </AbsoluteFill>
  );
};
