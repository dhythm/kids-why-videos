import { Composition } from "remotion";
import { KabaVideo, TOTAL_FRAMES } from "./KabaVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="Kaba" component={KabaVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
