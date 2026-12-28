import { Composition } from "remotion";
import { TOTAL_FRAMES, TokageVideo } from "./TokageVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="Tokage" component={TokageVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
