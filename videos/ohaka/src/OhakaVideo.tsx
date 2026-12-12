import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { S01Intro, S01_DURATION } from "./scenes/S01Intro";
import { S02Life, S02_DURATION } from "./scenes/S02Life";
import { S03Place, S03_DURATION } from "./scenes/S03Place";
import { S04Visit, S04_DURATION } from "./scenes/S04Visit";
import { S05Talk, S05_DURATION } from "./scenes/S05Talk";
import { S06Memory, S06_DURATION } from "./scenes/S06Memory";
import { S07When, S07_DURATION } from "./scenes/S07When";
import { S08Recap, S08_DURATION } from "./scenes/S08Recap";
import { bgmVolume, buildCues, findOverlaps, NarrationLine, VoiceManifest, voicedLines } from "./lib/cues";
import narration from "./narration.json";
import manifest from "./voiceover-manifest.json";

const T = 20; // トランジションの ながさ（しずかな はなしなので ぜんぶ フェード）

export const SCENES = [
  { C: S01Intro, d: S01_DURATION },
  { C: S02Life, d: S02_DURATION },
  { C: S03Place, d: S03_DURATION },
  { C: S04Visit, d: S04_DURATION },
  { C: S05Talk, d: S05_DURATION },
  { C: S06Memory, d: S06_DURATION },
  { C: S07When, d: S07_DURATION },
  { C: S08Recap, d: S08_DURATION },
];

export const TOTAL_DURATION = SCENES.reduce((a, s) => a + s.d, 0) - T * (SCENES.length - 1);

const CUES = buildCues(
  voicedLines(narration as NarrationLine[], manifest as VoiceManifest),
  manifest as VoiceManifest,
  SCENES.map((s) => s.d),
  T,
  30,
);

// せりふが まえや つぎの せりふに かさなったら、かきだしを とめて しらせる
const MIN_GAP = 6;
const OVERLAPS = findOverlaps(CUES, MIN_GAP);
if (OVERLAPS.length > 0) {
  throw new Error(`ナレーションが かさなっています: ${OVERLAPS.map((o) => `${o.id}→${o.next}（あいだ ${o.gap}f）`).join(", ")}`);
}

const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile("bgm.mp3")} volume={(f) => bgmVolume(f, CUES, 0.45, 0.16)} />
    {CUES.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.frames + 2} layout="none">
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
        items.push(<TransitionSeries.Transition key={`t${i}`} presentation={fade()} timing={linearTiming({ durationInFrames: T })} />);
      }
      return items;
    })}
  </TransitionSeries>
);

export const OhakaVideo: React.FC = () => (
  <AbsoluteFill>
    <Scenes />
    <Soundtrack />
  </AbsoluteFill>
);
