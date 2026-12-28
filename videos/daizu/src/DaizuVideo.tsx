import { AbsoluteFill, Easing, getInputProps, interpolate, useCurrentFrame } from "remotion";
import timeline from "./timeline.json";
import { CAPTIONS, TITLE } from "./captions";
import { FeltFilter, FeltText } from "./components/FeltText";
import { Soundtrack } from "./components/Soundtrack";
import { Stage3D } from "./components/Stage3D";
import { captionTimes, letterPose } from "./lib/caption";

const FPS = timeline.fps;
export const TOTAL_FRAMES = Math.round(timeline.duration * FPS);
const useTime = () => (Math.floor(useCurrentFrame() / 2) * 2) / FPS;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const line = (id: string) => timeline.lines.find((l) => l.id === id)!;
const shot = (id: string) => timeline.shots.find((s) => s.id === id)!;

const Title: React.FC = () => {
  const t = useTime();
  const s = shot("title");
  if (t < s.start || t >= s.start + s.duration) return null;
  const from = line(TITLE.line).start;
  return (
    <>
      {TITLE.rows.map((text, r) => (
        <FeltText key={text} text={text} x={960} y={100 + r * 150} size={r === 0 ? 136 : 145} colors={r === 0 ? ["#e8483f", "#f0782c"] : ["#3b7fd0", "#3f9a57", "#c65a9e"]}
          pose={(i) => letterPose(t, { from: from + TITLE.rowAfter[r] - 0.25, to: s.start + s.duration, stagger: 0.075 }, i)} />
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
        return <FeltText key={`${c.line}${c.text}`} text={c.text} x={c.x} y={c.y} size={c.size} colors={c.colors} tilt={c.tilt} pose={(i) => letterPose(t, { from, to, stagger: 0.05 }, i)} />;
      })}
    </>
  );
};

/** まめの かたち（よこに ながい まる） */
const beanPath = (r: number) => `M${960 - r * 1.15} 560a${r * 1.15} ${r} 0 1 0 ${r * 2.3} 0a${r * 1.15} ${r} 0 1 0 ${-r * 2.3} 0Z`;

/** まめの かたちに ひらいて はじまり、とじて おわる */
const Iris: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [4, 28], [0, 1400], { ...clamp, easing: Easing.in(Easing.quad) });
  const close = interpolate(f, [TOTAL_FRAMES - 32, TOTAL_FRAMES - 8], [1400, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const r = Math.min(open, close);
  if (r >= 1400) return null;
  return (
    <>
      <path d={`M0 0H1920V1080H0Z${beanPath(r)}`} fill="#c98a45" fillRule="evenodd" />
      {r > 1 && <path d={beanPath(r)} fill="none" stroke="#fff6e8" strokeWidth={18} strokeLinejoin="round" />}
    </>
  );
};

/** ばめんの つなぎめを すこし やわらかく */
const Dips: React.FC = () => {
  const f = useCurrentFrame();
  const dip = (id: string, w: number) => { const c = Math.round(shot(id).start * FPS); return interpolate(f, [c - w, c - 1, c, c + w], [0, 1, 1, 0], clamp); };
  return (
    <>
      <AbsoluteFill style={{ background: "#fff4d8", opacity: Math.max(...["soak", "steam", "room", "eat", "rest", "recap", "goodbye"].map((id) => dip(id, 7))) }} />
    </>
  );
};

export const DaizuVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#c98a45" }}>
    <Stage3D />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 62%, rgba(60,50,70,0.2) 100%)" }} />
    <Dips />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <FeltFilter />
      <Title />
      <Words />
      <Iris />
    </svg>
    {getInputProps().still ? null : <Soundtrack />}
  </AbsoluteFill>
);
