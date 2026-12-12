import { Composition, Still } from "remotion";
import { OhakaVideo, SCENES, TOTAL_DURATION } from "./OhakaVideo";
import { Thumbnail } from "./Thumbnail";
import { CharacterSheet } from "./CharacterSheet";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ohaka"
        component={OhakaVideo}
        durationInFrames={TOTAL_DURATION}
        fps={30}
        width={1920}
        height={1080}
      />
      {SCENES.map(({ C, d }, i) => (
        <Composition
          key={i}
          id={`Scene${String(i + 1).padStart(2, "0")}`}
          component={C}
          durationInFrames={d}
          fps={30}
          width={1920}
          height={1080}
        />
      ))}
      <Still id="Thumbnail" component={Thumbnail} width={1920} height={1080} />
      <Still id="Characters" component={CharacterSheet} width={1920} height={1080} />
    </>
  );
};
