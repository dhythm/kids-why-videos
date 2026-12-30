import { Composition } from "remotion";
import { JinjaOteraVideo, TOTAL_FRAMES } from "./JinjaOteraVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="JinjaOtera" component={JinjaOteraVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
