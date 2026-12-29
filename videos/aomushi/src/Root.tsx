import { Composition } from "remotion";
import { AomushiVideo, TOTAL_FRAMES } from "./AomushiVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="Aomushi" component={AomushiVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
