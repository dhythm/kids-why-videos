import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import timeline from "./timeline.json";
import { CANDY, CAPTIONS, TITLE } from "./captions";
import { FeltFilter, FeltText } from "./components/FeltText";
import { Soundtrack } from "./components/Soundtrack";
import { Stage3D } from "./components/Stage3D";
import { captionTimes, letterPose, starPath } from "./lib/caption";

const FPS = timeline.fps;
export const TOTAL_FRAMES = Math.round(timeline.duration * FPS);
/** 人形と おなじ 2コマ打ち */
const useTime = () => (Math.floor(useCurrentFrame() / 2) * 2) / FPS;

const Title: React.FC = () => {
  const t = useTime();
  const { from } = captionTimes({ line: TITLE.line, after: 0, hold: 0 }, timeline.lines);
  const shot = timeline.shots.find((s) => s.id === "title")!;
  if (t < shot.start || t >= shot.start + shot.duration) return null;
  return TITLE.rows.map((text, r) => (
    <FeltText
      key={text}
      text={text}
      x={960}
      y={125 + r * 170}
      size={TITLE.sizes[r]}
      colors={CANDY}
      pose={(i) => letterPose(t, { from: from + TITLE.rowAt[r], to: 1e9, stagger: 0.05 }, i)}
    />
  ));
};

const Words: React.FC = () => {
  const t = useTime();
  return CAPTIONS.map((c) => {
    const { from, to } = captionTimes(c, timeline.lines);
    if (t < from || t > to + 0.3) return null;
    return <FeltText key={c.line} {...c} pose={(i) => letterPose(t, { from, to, stagger: 0.06 }, i)} />;
  });
};

/** ほしの かたちに ひらいて はじまり、とじて おわる。「なか」へも ほしで はいる */
const StarIris: React.FC = () => {
  const f = useCurrentFrame();
  const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  const open = (a: number) => interpolate(f, [a, a + 20], [0, 2300], { ...clamp, easing: Easing.in(Easing.quad) });
  const close = (b: number) => interpolate(f, [b - 16, b], [2300, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const at = (id: string) => Math.round(timeline.shots.find((s) => s.id === id)!.start * FPS);
  const cuts = [at("inside"), at("grow")].map((c) => (f < c ? close(c) : open(c)));
  const r = Math.min(open(4), close(TOTAL_FRAMES - 8), ...cuts);
  if (r >= 2300) return null;
  return (
    <>
      <path d={`M0 0H1920V1080H0Z${starPath(960, 540, r)}`} fill="#2f7fd0" fillRule="evenodd" />
      {r > 1 && <path d={starPath(960, 540, r)} fill="none" stroke="#ffe08a" strokeWidth={14} strokeLinejoin="round" />}
    </>
  );
};

export const TokageVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#2f7fd0" }}>
    <Stage3D />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <FeltFilter />
      <Title />
      <Words />
      <StarIris />
    </svg>
    <Soundtrack />
  </AbsoluteFill>
);
