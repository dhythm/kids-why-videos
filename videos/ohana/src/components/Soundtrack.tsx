import { Audio } from "@remotion/media";
import { Sequence, staticFile } from "remotion";
import timeline from "../timeline.json";
import { bgmVolume } from "../lib/cues";

const FPS = timeline.fps;
const CUES = timeline.lines.map((l) => ({
  id: l.id,
  from: Math.round(l.start * FPS),
  frames: Math.ceil(l.duration * FPS),
}));

const BGM = 0.42;
const BGM_DUCKED = 0.2;

export const Soundtrack: React.FC = () => (
  <>
    <Audio src={staticFile("bgm.wav")} volume={(f) => bgmVolume(f, CUES, BGM, BGM_DUCKED, 8)} />
    <Audio src={staticFile("sfx.wav")} volume={0.68} />
    {CUES.map((c) => (
      <Sequence key={c.id} from={c.from} durationInFrames={c.frames + 4} layout="none">
        <Audio src={staticFile(`voiceover/${c.id}.mp3`)} />
      </Sequence>
    ))}
  </>
);
