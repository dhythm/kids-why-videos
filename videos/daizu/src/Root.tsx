import { Composition } from "remotion";
import { DaizuVideo, TOTAL_FRAMES } from "./DaizuVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="Daizu" component={DaizuVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
