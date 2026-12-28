import { Composition } from "remotion";
import { KadomatsuVideo, TOTAL_FRAMES } from "./KadomatsuVideo";
import timeline from "./timeline.json";

export const RemotionRoot: React.FC = () => (
  <Composition id="Kadomatsu" component={KadomatsuVideo} durationInFrames={TOTAL_FRAMES} fps={timeline.fps} width={1920} height={1080} />
);
