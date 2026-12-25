import { Composition } from "remotion";
import { SantaVideo, TOTAL_FRAMES } from "./SantaVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Santa"
    component={SantaVideo}
    durationInFrames={TOTAL_FRAMES}
    fps={timeline.fps}
    width={1920}
    height={1080}
  />
);
