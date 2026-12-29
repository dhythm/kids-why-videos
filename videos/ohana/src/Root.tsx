import { Composition } from "remotion";
import { OhanaVideo, TOTAL_FRAMES } from "./OhanaVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="Ohana" component={OhanaVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
