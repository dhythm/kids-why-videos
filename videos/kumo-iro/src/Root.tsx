import { Composition } from "remotion";
import { KumoVideo, TOTAL_FRAMES } from "./KumoVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="KumoIro" component={KumoVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
