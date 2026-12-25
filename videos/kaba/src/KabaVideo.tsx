import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import envelope from "./envelope.json";
import { wordStarts } from "./lib/words";
import timeline from "./timeline.json";
import { CALL, CAPTIONS, SIDES, TITLE } from "./captions";
import { FeltFilter, FeltText } from "./components/FeltText";
import { Soundtrack } from "./components/Soundtrack";
import { Stage3D } from "./components/Stage3D";
import { captionTimes, letterPose } from "./lib/caption";
import { splatPath, swirlPath } from "./lib/splat";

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
        <FeltText key={text} text={text} x={960} y={118 + r * 158} size={r === 0 ? 142 : 128} colors={r === 0 ? ["#e8483f", "#f0782c"] : ["#3b7fd0", "#3f9a57", "#c65a9e"]}
          pose={(i) => letterPose(t, { from: from + TITLE.rowAfter[r] - 0.25, to: s.start + s.duration, stagger: 0.075 }, i)} />
      ))}
    </>
  );
};

const Words: React.FC = () => {
  const t = useTime();
  const d2 = line("d02"), call = line(CALL.line);
  const c0 = call.start + call.duration + CALL.after;
  return (
    <>
      {CAPTIONS.map((c) => {
        const { from, to } = captionTimes(c, timeline.lines);
        if (t < from || t > to + 0.3) return null;
        return <FeltText key={c.line} text={c.text} x={c.x} y={c.y} size={c.size} colors={c.colors} tilt={c.tilt} pose={(i) => letterPose(t, { from, to, stagger: 0.05 }, i)} />;
      })}
      {SIDES.map((text, i) => {
        const w = wordStarts(envelope.d02, SIDES.length, d2.duration, FPS);
        const from = d2.start + w[i] - 0.05, to = d2.start + (w[i + 1] ?? d2.duration + 0.2) - 0.2;
        if (t < from || t > to + 0.3) return null;
        return <FeltText key={i} text={text} x={i % 2 === 0 ? 1590 : 330} y={900} size={190} colors={i % 2 === 0 ? ["#e8483f"] : ["#3b7fd0"]} pose={(k) => letterPose(t, { from, to, stagger: 0.03 }, k)} />;
      })}
      {t >= c0 && t <= c0 + 1.5 && <FeltText text={CALL.text} x={400} y={300} size={180} colors={["#5a78b8", "#6a62a8"]} tilt={-10} pose={(i) => letterPose(t, { from: c0, to: c0 + 1.15, stagger: 0.07 }, i)} />}
    </>
  );
};

/** カメラの レンズに べちゃっ！ さいごは がめん いっぱい → タイトルへ */
const SPLATS = [
  { at: 0.75, x: 250, y: 820, r: 95 }, { at: 1.15, x: 1690, y: 420, r: 125 }, { at: 1.6, x: 1240, y: 930, r: 85 }, { at: 2.0, x: 210, y: 380, r: 105 },
  { at: 2.45, x: 1640, y: 850, r: 120 }, { at: 2.9, x: 620, y: 930, r: 90 }, { at: 3.2, x: 1330, y: 330, r: 100 },
].map((p) => ({ ...p, at: (p.at * shot("spin").duration) / 5.25 }));
const Lens: React.FC = () => {
  const t = useTime();
  const s = shot("spin"), cut = s.start + s.duration;
  if (t < s.start || t > cut + 0.75) return null;
  const big = interpolate(t, [cut - 0.42, cut - 0.04], [0, 1750], { ...clamp, easing: Easing.in(Easing.quad) });
  const slide = interpolate(t, [cut + 0.08, cut + 0.7], [0, 1700], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <g filter="url(#mud)">
      {t < cut && SPLATS.map((p, i) => {
        const k = letterPose(t, { from: s.start + p.at, to: 1e9, stagger: 0 }, 0).scale;
        if (k <= 0.01) return null;
        const drip = Math.max(0, t - s.start - p.at - 0.3) * 26;
        return (
          <g key={i}>
            <path d={splatPath(p.x, p.y + drip * 0.4, p.r * k, i + 2)} fill="#8a5a35" />
            {[0.7, 2.4, 4.3].map((a, j) => (
              <circle key={j} cx={p.x + Math.cos(a + i) * p.r * 1.75 * k} cy={p.y + Math.sin(a + i) * p.r * 1.6 * k} r={p.r * (0.2 - j * 0.04) * k} fill="#8a5a35" />
            ))}
            <rect x={p.x - p.r * 0.16} y={p.y} width={p.r * 0.32} height={p.r * 0.9 + drip * 2} rx={p.r * 0.16} fill="#8a5a35" opacity={k > 0.9 ? 1 : 0} />
            <ellipse cx={p.x - p.r * 0.3} cy={p.y - p.r * 0.35 + drip * 0.4} rx={p.r * 0.24 * k} ry={p.r * 0.13 * k} fill="#c08a58" transform={`rotate(-30 ${p.x - p.r * 0.3} ${p.y - p.r * 0.35})`} />
          </g>
        );
      })}
      {big > 0 && <path d={splatPath(960, 540 + slide, big, 9)} fill="#8a5a35" />}
    </g>
  );
};

/** くるくる うんちの かたちに ひらいて はじまり、とじて おわる */
const Iris: React.FC = () => {
  const f = useCurrentFrame();
  const open = interpolate(f, [4, 28], [0, 2700], { ...clamp, easing: Easing.in(Easing.quad) });
  const close = interpolate(f, [TOTAL_FRAMES - 32, TOTAL_FRAMES - 8], [2700, 0], { ...clamp, easing: Easing.out(Easing.quad) });
  const r = Math.min(open, close);
  if (r >= 2700) return null;
  return (
    <>
      <path d={`M0 0H1920V1080H0Z${swirlPath(960, 560, r)}`} fill="#f7c65a" fillRule="evenodd" />
      {r > 1 && <path d={swirlPath(960, 560, r)} fill="none" stroke="#8a5a35" strokeWidth={18} strokeLinejoin="round" />}
    </>
  );
};

/** ばめんの つなぎめを すこし やわらかく（くらい ところへの とびこみ） */
const Dips: React.FC = () => {
  const f = useCurrentFrame();
  const dip = (id: string, w: number) => { const c = Math.round(shot(id).start * FPS); return interpolate(f, [c - w, c - 1, c, c + w], [0, 1, 1, 0], clamp); };
  return (
    <>
      <AbsoluteFill style={{ background: "#2b93b5", opacity: dip("fish", 8) }} />
      <AbsoluteFill style={{ background: "#fff4d8", opacity: Math.max(dip("name", 7), dip("toilet", 7), dip("goodbye", 7)) }} />
    </>
  );
};

export const KabaVideo: React.FC = () => (
  <AbsoluteFill style={{ background: "#f7c65a" }}>
    <Stage3D />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, transparent 62%, rgba(70,40,20,0.22) 100%)" }} />
    <Dips />
    <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: "absolute" }}>
      <FeltFilter />
      <defs>
        <filter id="mud" x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.3" numOctaves={2} seed={7} result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale={9} result="d" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 0 0.03  0.8 0 0 0 -0.28" result="s" />
          <feComposite in="s" in2="d" operator="in" result="g" />
          <feMerge><feMergeNode in="d" /><feMergeNode in="g" /></feMerge>
        </filter>
      </defs>
      <Lens />
      <Title />
      <Words />
      <Iris />
    </svg>
    <Soundtrack />
  </AbsoluteFill>
);
