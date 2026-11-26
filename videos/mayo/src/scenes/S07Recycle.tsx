import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { DotsBg } from "../components/Backgrounds";
import { Bottle, Cap, Flake } from "../components/Bottles";
import { Caption, Sfx } from "../components/Caption";
import { Arrow, Pill, Sound } from "../components/Things";
import { Box, TankBack, TankFront, Water } from "../components/Water";
import { ip, pop } from "../lib/anim";
import { hitFrame, simulate } from "../lib/buoyancy";
import { cue, TL } from "../timeline";
import { at, DENS } from "./shared";

const D = TL.durations[6];
const A = cue("s07_a");
const B = cue("s07_b");
const C = cue("s07_c");
const BOX: Box = { x0: 900, x1: 1700, surface: 480, floor: 890 };
const TOP = 370;
const TABLE = 905;
const BOTTLE = { x: 480, y: TABLE - 205 };
const OPEN = A.at + 55; // ふたを あける
const BURST = B.at + 55; // こまかく くだく
const ENTRY_Y = 300;

type Piece = {
  kind: "pet" | "cap";
  x: number;
  from: { x: number; y: number };
  enter: number;
  ys: number[];
  hit: number;
  h: number;
};
const PIECES: Piece[] = new Array(24).fill(0).map((_, i) => {
  const kind = i % 4 === 3 ? "cap" : "pet";
  const h = 40;
  const enter = BURST + 26 + i * 4;
  const floor = BOX.floor - random(`fl${i}`) * 34;
  const ys = simulate(
    {
      h,
      density: kind === "cap" ? DENS.mayo : DENS.pet,
      y0: ENTRY_Y,
      v0: 5,
      release: enter,
    },
    { surface: BOX.surface, floor },
    D,
  );
  return {
    kind,
    x: BOX.x0 + 60 + ((i * 7) % 24) * ((BOX.x1 - BOX.x0 - 120) / 23),
    from:
      kind === "cap"
        ? { x: BOTTLE.x + (random(`cx${i}`) - 0.5) * 60, y: 330 }
        : {
            x: BOTTLE.x + (random(`px${i}`) - 0.5) * 120,
            y: BOTTLE.y + (random(`py${i}`) - 0.5) * 300,
          },
    enter,
    ys,
    hit: hitFrame(ys, h, BOX.surface),
    h,
  };
});
const SPLASHES = PIECES.filter((_, i) => i % 2 === 0).map((p) => ({
  x: p.x,
  frame: p.hit,
  amp: 7,
}));

/** おまけ：リサイクルこうじょうの うく・しずむ */
export const S07Recycle: React.FC = () => {
  const f = useCurrentFrame();
  const capLift = ip(f, [OPEN, OPEN + 24], [0, 1]);
  const capY =
    BOTTLE.y -
    205 +
    23 -
    capLift * 180 +
    (capLift >= 1 ? Math.sin(f * 0.1) * 6 : 0);
  const shake = f > BURST - 24 && f < BURST ? Math.sin(f * 2.2) * 7 : 0;
  const whole = f < BURST ? 1 : 0;
  const labels = pop(f, C.at + 30);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#e6f8ee" dot="#d0f0de" />
        <rect
          x={0}
          y={TABLE}
          width={1920}
          height={1080 - TABLE}
          fill="#bfe5cf"
        />
        <TankBack box={BOX} top={TOP} />
        <Water id="w7" box={BOX} frame={f} splashes={SPLASHES}>
          {PIECES.map((p, i) => {
            if (f < p.enter) {
              return null;
            }
            const settle = ip(f, [p.hit, p.hit + 140], [1, 0.15]);
            return (
              <Flake
                key={i}
                kind={p.kind}
                x={p.x + Math.sin(f * 0.05 + i) * 5 * settle}
                y={at(p.ys, f)}
                rot={i * 47 + Math.sin(f * 0.07 + i * 1.3) * 40 * settle}
              />
            );
          })}
        </Water>
        <TankFront box={BOX} top={TOP} />
        {/* とんで いく かけら */}
        {PIECES.map((p, i) => {
          if (f < BURST || f >= p.enter) {
            return null;
          }
          const k = (f - BURST) / (p.enter - BURST);
          return (
            <Flake
              key={i}
              kind={p.kind}
              x={p.from.x + (p.x - p.from.x) * k}
              y={
                p.from.y +
                (ENTRY_Y - p.from.y) * k -
                Math.sin(k * Math.PI) * 190
              }
              rot={i * 47 + f * 9}
            />
          );
        })}
        {/* ペットボトル と ふた */}
        <Bottle
          kind="pet"
          x={BOTTLE.x + shake}
          y={BOTTLE.y}
          s={pop(f, 4) * whole}
          frame={f}
          water={0}
          cap={0}
        />
        <Cap
          kind="pet"
          x={BOTTLE.x + shake}
          y={capY}
          s={pop(f, 4) * whole}
          rot={capLift * 14}
        />
        <Pill
          text="ふた"
          x={BOTTLE.x + 190}
          y={capY}
          s={pop(f, OPEN + 24) * whole}
          size={56}
          color="#ffe0b0"
          frame={f}
        />
        <Sfx
          text="ガシャ！"
          x={BOTTLE.x}
          y={560}
          start={BURST}
          end={BURST + 40}
          size={130}
          color="#ff7b54"
        />
        {/* わけられた！ */}
        <Pill
          text="うく ふた"
          x={470}
          y={BOX.surface}
          s={labels}
          size={58}
          color="#ffe0b0"
          frame={f}
        />
        <Arrow
          x1={690}
          y1={BOX.surface}
          x2={860}
          y2={BOX.surface}
          color="#ff9f1c"
          opacity={labels >= 1 ? 1 : 0}
        />
        <Pill
          text="しずむ ボトル"
          x={440}
          y={830}
          s={pop(f, C.at + 5)}
          size={58}
          color="#dff4ff"
          frame={f}
        />
        <Arrow
          x1={720}
          y1={830}
          x2={860}
          y2={850}
          color="#4fb6f2"
          opacity={f > C.at + 23 ? 1 : 0}
        />
      </svg>
      <Caption
        text="ふたは みずに うく"
        start={A.at + 70}
        end={A.end + 10}
        position="top"
      />
      <Caption
        text="くだいて みずへ"
        start={B.at + 30}
        end={B.end + 20}
        position="top"
      />
      <Caption
        text="みずの ちからで わけられる！"
        start={C.end - 70}
        end={D}
        position="top"
        size={88}
        color="#ffe14d"
      />
      <Sound name="pop" at={OPEN} />
      <Sound name="crunch" at={BURST} volume={0.5} />
      {PIECES.filter((_, i) => i % 3 === 0).map((p) => (
        <Sound key={p.enter} name="plop" at={p.hit} volume={0.3} />
      ))}
      <Sound name="ding" at={C.end - 70} volume={0.45} />
    </AbsoluteFill>
  );
};
