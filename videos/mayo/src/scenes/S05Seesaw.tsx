import React from "react";
import {
  AbsoluteFill,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { DotsBg } from "../components/Backgrounds";
import { Block, Bottle, Kind, Seesaw } from "../components/Bottles";
import { Caption, Sfx } from "../components/Caption";
import { Pill, Sound } from "../components/Things";
import { ip, pop } from "../lib/anim";
import { cue, TL } from "../timeline";

const D = TL.durations[4];
const A = cue("s05_a");
const B = cue("s05_b");
const C = cue("s05_c");
const E = cue("s05_d");

type Round = {
  kind: Kind;
  show: number; // いれものが でる
  drop: number; // かたまりを のせる
  out: number; // かたづける
  angle: number;
  word: string;
  color: string;
};
const ROUNDS: Round[] = [
  {
    kind: "glass",
    show: B.at - 10,
    drop: B.at + 26,
    out: C.at - 22,
    angle: 15,
    word: "おもい！",
    color: "#ff7b54",
  },
  {
    kind: "pet",
    show: C.at - 8,
    drop: C.at + 45,
    out: E.at - 22,
    angle: 7,
    word: "すこし おもい",
    color: "#ff9f1c",
  },
  {
    kind: "mayo",
    show: E.at - 8,
    drop: E.end - 62,
    out: D + 100,
    angle: -5,
    word: "かるい！",
    color: "#3a86ff",
  },
];
const WATER_IN = A.at + 40;
const EMPTY = 15; // おみずだけ のっている ときの かたむき

/** おなじ おおきさの おみずと くらべっこ */
export const S05Seesaw: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let angle =
    -EMPTY * spring({ frame: f - WATER_IN - 8, fps, config: { damping: 9 } });
  // みずだけ のると ひだりが さがる。あいてが のると つりあいが かわる
  for (const r of ROUNDS) {
    const on =
      spring({
        frame: f - r.drop - 8,
        fps,
        config: { damping: 7, mass: 1.2 },
      }) *
      (1 - ip(f, [r.out, r.out + 12], [0, 1]));
    angle += (r.angle + EMPTY) * on;
  }
  const cur = ROUNDS.find((r) => f >= r.show && f < r.out + 14);
  const blockY = (r: Round) =>
    ip(f, [r.drop - 14, r.drop + 4], [-420, 0], (t) => t * t);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#fff1d6" dot="#ffe3b0" />
        <rect x={0} y={900} width={1920} height={180} fill="#f6cf94" />
        <Seesaw
          cx={960}
          cy={720}
          angle={angle}
          left={
            <Block
              kind="water"
              y={ip(f, [WATER_IN - 14, WATER_IN + 4], [-420, 0], (t) => t * t)}
              s={f >= WATER_IN - 14 ? 1 : 0}
              frame={f}
              face="smile"
            />
          }
          right={
            cur && f >= cur.drop - 14 ? (
              <Block
                kind={cur.kind}
                y={blockY(cur)}
                s={ip(f, [cur.out, cur.out + 12], [1, 0])}
                frame={f}
              />
            ) : null
          }
        />
        <Pill
          text="おみず"
          x={500}
          y={960}
          s={pop(f, WATER_IN + 20)}
          size={56}
          color="#bfeaff"
          frame={f}
        />
        {/* くらべる あいて（どの いれものの かけらか） */}
        {ROUNDS.map((r) => {
          const s = pop(f, r.show) * ip(f, [r.out, r.out + 12], [1, 0]);
          const squish =
            r.kind === "mayo" && f < r.drop
              ? Math.sin((f - r.show) * 0.3) * 0.9
              : 0;
          return (
            <g key={r.kind}>
              <Bottle
                kind={r.kind}
                x={1640}
                y={380}
                s={0.62 * s}
                frame={f}
                water={0}
                squish={squish}
              />
              {r.kind === "mayo" ? (
                <Pill
                  text="ポリエチレン"
                  x={1640}
                  y={585}
                  s={pop(f, E.at + 70) * (f < r.out ? 1 : 0)}
                  size={54}
                  color="#fff3a8"
                  frame={f}
                />
              ) : null}
              <Sfx
                text={r.word}
                x={r.word.length > 5 ? 1300 : 1390}
                y={r.angle > 0 ? 430 : 300}
                start={r.drop + 22}
                end={Math.min(r.out, D)}
                size={r.word.length > 5 ? 84 : 110}
                color={r.color}
              />
            </g>
          );
        })}
        <Sfx
          text="ぷにぷに"
          x={1420}
          y={200}
          start={E.at + 10}
          end={E.at + 80}
          size={76}
          color="#ffffff"
        />
      </svg>
      <Caption
        text="おなじ おおきさで くらべっこ"
        start={A.at + 6}
        end={B.at - 14}
        position="top"
        size={88}
      />
      <Sound name="thud" at={WATER_IN + 2} volume={0.45} />
      {ROUNDS.map((r) => (
        <React.Fragment key={r.kind}>
          <Sound name="pop" at={r.show} />
          <Sound name="thud" at={r.drop + 2} volume={0.45} />
          <Sound
            name={r.kind === "mayo" ? "ding" : "plop"}
            at={r.drop + 22}
            volume={0.5}
          />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};
