import {
  AbsoluteFill,
  Easing,
  interpolate,
  OffthreadVideo,
  Sequence,
  staticFile,
  useCurrentFrame,
} from "remotion";
import timeline from "./timeline.json";
import { CAPTIONS, TITLE } from "./captions";
import { FeltFilter, FeltText } from "./components/FeltText";
import { Soundtrack } from "./components/Soundtrack";
import { captionTimes, letterPose, starPath } from "./lib/caption";

const FPS = timeline.fps;
const frameOf = (s: number) => Math.round(s * FPS);
export const TOTAL_FRAMES = frameOf(timeline.duration);

/** 人形と おなじ 2コマ打ち */
const useTime = () => (Math.floor(useCurrentFrame() / 2) * 2) / FPS;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Title: React.FC = () => {
  const t = useTime();
  const { from, to } = captionTimes({ line: TITLE.line, after: 0, hold: 0 }, timeline.lines);
  if (t < from || t > to + 1) return null;
  const colors = ["#e8483f", "#f08a24", "#3f9a57", "#3b7fd0", "#c65a9e"];
  return (
    <>
      {TITLE.rows.map((text, r) => (
        <FeltText
          key={text}
          text={text}
          x={960}
          y={130 + r * 178}
          size={r === 0 ? 168 : 160}
          colors={colors}
          pose={(i, at) => {
            const p = letterPose(t, { from: from + TITLE.rowAfter[r], to: 1e9, stagger: 0.07 }, i);
            const k = interpolate(t, [to - 0.05 + i * 0.03, to + 0.5 + i * 0.03], [0, 1], {
              ...clamp,
              easing: Easing.in(Easing.quad),
            });
            const swirl = Math.sin(k * Math.PI) * 90;
            return {
              scale: p.scale * (1 - k),
              rotate: p.rotate + k * 300,
              dx: (TITLE.star.x - at.x) * k + swirl,
              dy: p.dy + (TITLE.star.y - at.y) * k,
            };
          }}
        />
      ))}
    </>
  );
};

const Words: React.FC = () => {
  const t = useTime();
  return (
    <>
      {CAPTIONS.map((c) => {
        const { from, to } = captionTimes(c, timeline.lines);
        if (t < from || t > to + 0.3) return null;
        return (
          <FeltText
            key={c.line}
            text={c.text[0]}
            x={c.x}
            y={c.y}
            size={c.size}
            colors={c.colors}
            tilt={c.tilt}
            pose={(i) => letterPose(t, { from, to, stagger: 0.06 }, i)}
          />
        );
      })}
    </>
  );
};

/** ほしの かたちに ひらいて はじまり、ほしの かたちに とじて おわる */
const StarIris: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [4, 30], [0, 2300], { ...clamp, easing: Easing.in(Easing.quad) });
  const close = interpolate(f, [TOTAL_FRAMES - 34, TOTAL_FRAMES - 8], [2300, 0], {
    ...clamp,
    easing: Easing.out(Easing.quad),
  });
  const r = Math.min(open, close);
  if (r >= 2300) return null;
  return (
    <>
      <path d={`M0 0H1920V1080H0Z${starPath(960, 540, r)}`} fill="#142052" fillRule="evenodd" />
      {r > 1 && (
        <path d={starPath(960, 540, r)} fill="none" stroke="#ffe08a" strokeWidth={14} strokeLinejoin="round" />
      )}
    </>
  );
};

/** よるの しんしつは くらく、あさは しろく つなぐ */
const Dips: React.FC = () => {
  const f = useCurrentFrame();
  const at = (id: string) => frameOf(timeline.shots.find((s) => s.id === id)!.start);
  const dip = (c: number, w: number) => interpolate(f, [c - w, c - 1, c, c + w], [0, 1, 1, 0], clamp);
  return (
    <>
      <AbsoluteFill style={{ background: "#0c1536", opacity: dip(at("night"), 10) }} />
      <AbsoluteFill style={{ background: "#fff4d8", opacity: dip(at("morning"), 14) }} />
    </>
  );
};

export const SantaVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#142052" }}>
    {timeline.shots.map((s) => {
      const from = frameOf(s.start);
      return (
        <Sequence key={s.id} name={s.id} from={from} durationInFrames={frameOf(s.start + s.duration) - from}>
          <OffthreadVideo muted src={staticFile(`shots/${s.id}.mp4`)} />
        </Sequence>
      );
    })}
    <Dips />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <FeltFilter />
      <Title />
      <Words />
      <StarIris />
    </svg>
    <Soundtrack />
  </AbsoluteFill>
);
