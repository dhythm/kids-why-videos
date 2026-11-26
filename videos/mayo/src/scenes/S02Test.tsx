import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { RoomBg } from "../components/Backgrounds";
import { Bottle, Kind } from "../components/Bottles";
import { Sfx } from "../components/Caption";
import { Pill, Sound } from "../components/Things";
import {
  Bubbles,
  SplashFx,
  TankBack,
  TankFront,
  Water,
} from "../components/Water";
import { ip, pop } from "../lib/anim";
import { hitFrame, simulate } from "../lib/buoyancy";
import { cue, TL } from "../timeline";
import { at, DENS, H, MAYO_H, MAYO_TILT, S, TANK, TANK_TOP, X } from "./shared";

const D = TL.durations[1];
const A = cue("s02_a");
const B = cue("s02_b");
const C = cue("s02_c");
const Dd = cue("s02_d");
const E = cue("s02_e");
const F = cue("s02_f");
const G = cue("s02_g");
const HOLD = 172; // おとす まえの たかさ

type Run = {
  kind: Kind;
  appear: number;
  think: [number, number];
  release: number;
  ys: number[];
  hit: number;
  land: number; // そこに つく（うく ものは -1）
  result: number;
};

function makeRun(
  kind: Kind,
  appear: number,
  think: [number, number],
  release: number,
  result: number,
): Run {
  const h = kind === "mayo" ? MAYO_H : H;
  const ys = simulate({ h, density: DENS[kind], y0: HOLD, release }, TANK, D);
  const land =
    kind === "mayo" ? -1 : ys.findIndex((y) => y >= TANK.floor - h / 2 - 1);
  return {
    kind,
    appear,
    think,
    release,
    ys,
    hit: hitFrame(ys, h, TANK.surface),
    land,
    result,
  };
}

const RUNS: Run[] = [
  makeRun("glass", A.at + 55, [B.at, C.at - 45], C.at - 34, C.end - 22),
  makeRun("pet", Dd.at + 22, [Dd.end + 8, E.at - 42], E.at - 30, E.end - 22),
  makeRun("mayo", F.at + 22, [F.end + 8, G.at - 42], G.at - 34, G.at + 26),
];
const SPLASHES = RUNS.map((r) => ({ x: X[r.kind], frame: r.hit, amp: 26 }));
const TICKS = RUNS.flatMap((r) =>
  [0, 1, 2, 3]
    .map((i) => r.think[0] + 12 + i * 16)
    .filter((t) => t < r.think[1]),
);

export const S02Test: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <RoomBg />
        <TankBack box={TANK} top={TANK_TOP} />
        <Water id="w2" box={TANK} frame={f} splashes={SPLASHES}>
          {RUNS.map((r) => {
            const x = X[r.kind];
            const thinking = f >= r.think[0] && f < r.release;
            const wob = thinking ? Math.sin((f - r.think[0]) * 0.35) * 5 : 0;
            let rot = wob;
            if (r.kind === "pet" && f > r.hit) {
              rot =
                Math.sin((f - r.hit) * 0.09) *
                7 *
                ip(f, [r.hit, r.land], [1, 0]);
            }
            if (r.kind === "mayo" && f > r.hit) {
              rot =
                ip(f, [r.hit + 8, r.hit + 75], [0, MAYO_TILT]) +
                Math.sin(f * 0.05) * 2.5;
            }
            const isGlass = r.kind === "glass";
            return (
              <g key={r.kind}>
                <Bottle
                  kind={r.kind}
                  x={x}
                  y={
                    at(r.ys, f) +
                    (r.kind === "mayo" && f > r.hit + 80
                      ? Math.sin(f * 0.07) * 4
                      : 0)
                  }
                  rot={rot}
                  s={S * pop(f, r.appear)}
                  frame={f}
                  water={
                    isGlass
                      ? ip(f, [A.at + 105, A.end - 55], [0, 1], (t) => t)
                      : 1
                  }
                  cap={isGlass ? ip(f, [A.end - 34, A.end - 14], [0, 1]) : 1}
                  face={r.kind === "mayo" && f > r.result ? "smile" : undefined}
                />
                {r.kind !== "mayo" ? (
                  <Bubbles
                    id={`sink-${r.kind}`}
                    x={x}
                    y={at(r.ys, f) - 120}
                    start={r.hit + 4}
                    end={r.land}
                    frame={f}
                    surface={TANK.surface}
                    count={30}
                    every={isGlass ? 3 : 6}
                    spread={90}
                  />
                ) : null}
              </g>
            );
          })}
        </Water>
        {RUNS.map((r) => (
          <SplashFx
            key={r.kind}
            x={X[r.kind]}
            y={TANK.surface}
            start={r.hit}
            frame={f}
          />
        ))}
        <TankFront box={TANK} top={TANK_TOP} />
        {/* ガラスの びんに みずを そそぐ */}
        {f > A.at + 100 && f < A.end - 50 ? (
          <path
            d={`M ${X.glass} -20 L ${X.glass} ${HOLD - 120}`}
            stroke="#6cc7f7"
            strokeWidth={22}
            strokeLinecap="round"
            strokeDasharray="40 14"
            strokeDashoffset={-f * 14}
          />
        ) : null}
        {/* うく？ しずむ？ */}
        {RUNS.map((r) => {
          const x = X[r.kind];
          const on =
            pop(f, r.think[0], 14) * ip(f, [r.release - 8, r.release], [1, 0]);
          const beat = Math.sin((f - r.think[0]) * 0.2);
          return (
            <g key={r.kind}>
              <Pill
                text="うく？"
                x={x - 250}
                y={HOLD - 20}
                s={on * (1 + Math.max(0, beat) * 0.12)}
                size={62}
                color="#bfeaff"
                frame={f}
              />
              <Pill
                text="しずむ？"
                x={x + 270}
                y={HOLD - 20}
                s={on * (1 + Math.max(0, -beat) * 0.12)}
                size={62}
                color="#ffd3bd"
                frame={f}
              />
            </g>
          );
        })}
        {/* けっか */}
        {RUNS.map((r) => {
          const sunk = r.kind !== "mayo";
          return (
            <Pill
              key={r.kind}
              text={sunk ? "しずんだ" : "ういた！"}
              x={X[r.kind]}
              y={sunk ? 590 : 760}
              s={pop(f, r.result)}
              size={58}
              color={sunk ? "#ffd3bd" : "#fff3a8"}
              frame={f}
            />
          );
        })}
        <Sfx
          text="ぶくぶく"
          x={900}
          y={640}
          start={RUNS[0].hit + 6}
          end={RUNS[0].land + 20}
          size={90}
          color="#ffffff"
        />
        <Sfx text="ぷかっ" x={1450} y={250} start={G.at} end={D} size={120} />
      </svg>
      {RUNS.map((r) => (
        <React.Fragment key={r.kind}>
          <Sound name="pop" at={r.appear} />
          <Sound name="splash" at={r.hit} />
          {r.land > 0 ? <Sound name="thud" at={r.land} volume={0.5} /> : null}
          {r.kind !== "mayo" ? (
            <Sound name="bubbles" at={r.hit + 6} volume={0.35} />
          ) : null}
          <Sound
            name={r.kind === "mayo" ? "ding" : "plop"}
            at={r.result}
            volume={0.5}
          />
        </React.Fragment>
      ))}
      {TICKS.map((t) => (
        <Sound key={t} name="tick" at={t} volume={0.4} />
      ))}
      <Sound name="pour" at={A.at + 100} volume={0.4} />
    </AbsoluteFill>
  );
};
