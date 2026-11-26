import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import {
  linearTiming,
  TransitionPresentation,
  TransitionSeries,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { S01Intro } from "./scenes/S01Intro";
import { S02Test } from "./scenes/S02Test";
import { S03WaterInWater } from "./scenes/S03WaterInWater";
import { S04Shell } from "./scenes/S04Shell";
import { S05Seesaw } from "./scenes/S05Seesaw";
import { S06Answer } from "./scenes/S06Answer";
import { S07Recycle } from "./scenes/S07Recycle";
import { S08Recap } from "./scenes/S08Recap";
import { TRANSITION } from "./lib/config";
import { bgmVolume } from "./lib/script";
import { TL, VOICED } from "./timeline";

const COMPONENTS = [
  S01Intro,
  S02Test,
  S03WaterInWater,
  S04Shell,
  S05Seesaw,
  S06Answer,
  S07Recycle,
  S08Recap,
];

export const SCENES = COMPONENTS.map((C, i) => ({ C, d: TL.durations[i] }));
export const TOTAL_DURATION = TL.total;

const presentations = [
  wipe({ direction: "from-left" }),
  fade(),
  fade(),
  slide({ direction: "from-right" }),
  slide({ direction: "from-right" }),
  wipe({ direction: "from-top" }),
  fade(),
] as unknown as TransitionPresentation<Record<string, unknown>>[];

const SPANS = VOICED.map((l) => {
  const c = TL.cues[l.id];
  return { id: l.id, from: c.from, frames: c.end - c.at };
});

const Soundtrack: React.FC = () => (
  <>
    <Audio
      src={staticFile("bgm.mp3")}
      volume={(f) => bgmVolume(f, SPANS, 0.45, 0.16)}
    />
    {SPANS.map((c) => (
      <Sequence
        key={c.id}
        from={c.from}
        durationInFrames={c.frames + 2}
        layout="none"
      >
        <Audio src={staticFile(`voiceover/${c.id}.mp3`)} volume={1} />
      </Sequence>
    ))}
  </>
);

const Scenes: React.FC = () => (
  <TransitionSeries>
    {SCENES.flatMap(({ C, d }, i) => {
      const items = [
        <TransitionSeries.Sequence key={`s${i}`} durationInFrames={d}>
          <C />
        </TransitionSeries.Sequence>,
      ];
      if (i < SCENES.length - 1) {
        items.push(
          <TransitionSeries.Transition
            key={`t${i}`}
            presentation={presentations[i]}
            timing={linearTiming({ durationInFrames: TRANSITION })}
          />,
        );
      }
      return items;
    })}
  </TransitionSeries>
);

export const MayoVideo: React.FC = () => (
  <AbsoluteFill>
    <Scenes />
    <Soundtrack />
  </AbsoluteFill>
);
