import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import timeline from "./timeline.json";
import { CAPTIONS, TITLE } from "./captions";
import { FeltFilter, FeltText } from "./components/FeltText";
import { Soundtrack } from "./components/Soundtrack";
import { Stage3D } from "./components/Stage3D";
import { captionTimes, letterPose } from "./lib/caption";
import { cloudPath, hanaPath } from "./lib/hana";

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
        <FeltText key={text} text={text} x={960} y={115 + r * 165} size={r === 0 ? 165 : 160} colors={r === 0 ? ["#e8483f", "#f08a24", "#c65a9e"] : ["#3f9a57", "#3b7fd0", "#8a62c8"]}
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
        return <FeltText key={c.line + c.text} text={c.text} x={c.x} y={c.y} size={c.size} colors={c.colors} tilt={c.tilt} pose={(i) => letterPose(t, { from, to, stagger: 0.05 }, i)} />;
      })}
    </>
  );
};

/** ひまわりの かたちに ひらいて はじまり、とじて おわる */
const Iris: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [4, 28], [0, 2700], { ...clamp, easing: Easing.in(Easing.quad) });
  const close = interpolate(f, [TOTAL_FRAMES - 32, TOTAL_FRAMES - 8], [2700, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const r = Math.min(open, close);
  if (r >= 2700) return null;
  return (
    <>
      <path d={`M0 0H1920V1080H0Z${hanaPath(960, 560, r)}`} fill="#f5a623" fillRule="evenodd" />
      {r > 1 && <path d={hanaPath(960, 560, r)} fill="none" stroke="#fff6e8" strokeWidth={18} strokeLinejoin="round" />}
    </>
  );
};

/** もしもの ばめんは、もくもくの ふきだしの なかに みせる */
const Dream: React.FC = () => {
  const f = useCurrentFrame(), s = shot("moshimo"), t = f / FPS - s.start;
  if (t < 0 || t >= s.duration) return null;
  const k = interpolate(t, [0, 0.55, s.duration - 0.3, s.duration - 0.05], [0.02, 1, 1, 0.02], { ...clamp, easing: Easing.out(Easing.quad) });
  const b = 1 + 0.006 * Math.sin(Math.floor(f / 2) * 0.33), d = cloudPath(960, 540, 1580 * k * b, 800 * k * (2 - b));
  return (
    <g>
      <path d={`M-80 -80H2000V1160H-80Z${d}`} fill="#fffaf0" fillRule="evenodd" />
      <path d={d} fill="none" stroke="#bfe0f5" strokeWidth={16} strokeDasharray="34 22" strokeLinecap="round" />
    </g>
  );
};

/** ばめんの つなぎめを すこし やわらかく */
const Dips: React.FC = () => {
  const f = useCurrentFrame();
  const dip = (id: string, w: number) => { const c = Math.round(shot(id).start * FPS); return interpolate(f, [c - w, c - 1, c, c + w], [0, 1, 1, 0], clamp); };
  return (
    <>
      <AbsoluteFill style={{ background: "#fff4d8", opacity: Math.max(dip("seed", 7), dip("under", 6), dip("sprout", 5), dip("grow", 7), dip("bud", 7), dip("want", 7), dip("promise", 7), dip("recap", 7), dip("goodbye", 7)) }} />
    </>
  );
};

export const OhanaVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#f5a623" }}>
    <Stage3D />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 62%, rgba(60,50,70,0.2) 100%)" }} />
    <Dips />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <FeltFilter />
      <Dream />
      <Title />
      <Words />
      <Iris />
    </svg>
    <Soundtrack />
  </AbsoluteFill>
);
