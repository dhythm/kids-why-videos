import React from "react";
import { Face, Mood } from "./Characters";
import { INK } from "./Things";
import { CLOUD, fallY, WATER, WATER_DEEP } from "../lib/rain";

/* ---------- くも（もこもこ） ---------- */
const BLOBS: [number, number, number, number][] = [
  [0, 38, 176, 56],
  [-104, 8, 56, 56],
  [-50, -36, 68, 68],
  [28, -50, 82, 82],
  [106, 2, 60, 60],
];

export const Cloud: React.FC<{
  x: number;
  y: number;
  s?: number;
  color?: string;
  opacity?: number;
  face?: boolean;
  mood?: Mood;
  frame?: number;
}> = ({ x, y, s = 1, color = CLOUD, opacity = 1, face = false, mood = "smile", frame = 0 }) => {
  if (s <= 0 || opacity <= 0) {
    return null;
  }
  // ふわっと ふくらんだり ちぢんだり
  const puff = face ? 1 + Math.sin(frame * 0.09) * 0.015 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * puff} ${s / puff})`} opacity={opacity}>
      {BLOBS.map(([cx, cy, rx, ry], i) => (
        <ellipse key={`o${i}`} cx={cx} cy={cy} rx={rx + 6} ry={ry + 6} fill={INK} />
      ))}
      {BLOBS.map(([cx, cy, rx, ry], i) => (
        <ellipse key={`f${i}`} cx={cx} cy={cy} rx={rx} ry={ry} fill={color} />
      ))}
      {/* したの かげ と うえの ひかり */}
      <ellipse cx={0} cy={70} rx={130} ry={14} fill={INK} opacity={0.05} />
      <ellipse cx={-2} cy={-98} rx={34} ry={12} fill="#ffffff" opacity={0.55} transform="rotate(-12 -2 -98)" />
      <ellipse cx={-112} cy={-18} rx={16} ry={9} fill="#ffffff" opacity={0.45} transform="rotate(-30 -112 -18)" />
      {face ? (
        <g transform="translate(4 14)">
          <Face r={84} frame={frame} mood={mood} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- ちいさな みずの つぶ（ぷるぷるの たま） ---------- */
export const Tsubu: React.FC<{
  x: number;
  y: number;
  r: number;
  opacity?: number;
  face?: boolean;
  mood?: Mood;
  frame?: number;
}> = ({ x, y, r, opacity = 1, face = false, mood = "smile", frame = 0 }) =>
  r <= 0 || opacity <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <circle r={r} fill="#bfe6ff" stroke={INK} strokeWidth={Math.max(2.5, r * 0.09)} />
      <path d={`M ${-r * 0.8} ${r * 0.35} A ${r * 0.88} ${r * 0.88} 0 0 0 ${r * 0.8} ${r * 0.35} A ${r * 1.2} ${r * 1.2} 0 0 1 ${-r * 0.8} ${r * 0.35} Z`} fill="#8fcdf7" opacity={0.7} />
      <ellipse cx={-r * 0.4} cy={-r * 0.48} rx={r * 0.2} ry={r * 0.3} fill="#fff" opacity={0.9} transform={`rotate(35 ${-r * 0.4} ${-r * 0.48})`} />
      <circle cx={-r * 0.62} cy={-r * 0.1} r={r * 0.07} fill="#fff" opacity={0.9} />
      {face ? (
        <g transform={`translate(0 ${r * 0.1})`}>
          <Face r={r * 0.95} frame={frame} mood={mood} />
        </g>
      ) : null}
    </g>
  );

/* ---------- めに みえない つぶ（すいじょうき）: てんせんの まる ---------- */
export const Vapor: React.FC<{ x: number; y: number; r?: number; opacity?: number }> = ({
  x,
  y,
  r = 13,
  opacity = 1,
}) =>
  opacity <= 0 ? null : (
    <circle
      cx={x}
      cy={y}
      r={r}
      fill="rgba(255,255,255,0.45)"
      stroke="#4aa3e8"
      strokeWidth={Math.max(3, r * 0.22)}
      strokeDasharray={`${r * 0.35} ${r * 0.5}`}
      strokeLinecap="round"
      opacity={opacity}
    />
  );

/* ---------- あめの しずく（かお つき・ちいさな てと あし） ---------- */
const SHIZUKU = "M 0 -92 C 10 -56 66 -20 66 30 A 66 62 0 1 1 -66 30 C -66 -20 -10 -56 0 -92 Z";

export const Shizuku: React.FC<{
  x: number;
  y: number;
  s: number;
  frame?: number;
  face?: boolean;
  mood?: Mood;
  rot?: number;
  color?: string;
  opacity?: number;
}> = ({ x, y, s, frame = 0, face = true, mood = "smile", rot = 0, color = WATER, opacity = 1 }) => {
  if (s <= 0 || opacity <= 0) {
    return null;
  }
  const wave = Math.sin(frame * 0.2) * 12;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
      {face ? (
        <>
          {/* あし */}
          <ellipse cx={-26} cy={92} rx={19} ry={11} fill={WATER_DEEP} stroke={INK} strokeWidth={5} />
          <ellipse cx={26} cy={92} rx={19} ry={11} fill={WATER_DEEP} stroke={INK} strokeWidth={5} />
          {/* て */}
          <path d={`M -60 34 Q -86 ${30 - wave} -92 ${10 - wave}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={`M -60 34 Q -86 ${30 - wave} -92 ${10 - wave}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={`M 60 34 Q 86 ${30 + wave} 92 ${10 + wave}`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={`M 60 34 Q 86 ${30 + wave} 92 ${10 + wave}`} stroke={color} strokeWidth={9} fill="none" strokeLinecap="round" />
        </>
      ) : null}
      <path d={SHIZUKU} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* したの かげ と ひかり */}
      <path d="M -58 52 A 64 60 0 0 0 58 52 A 80 70 0 0 1 -58 52 Z" fill={WATER_DEEP} opacity={0.45} />
      <ellipse cx={-30} cy={-12} rx={10} ry={20} fill="#fff" opacity={0.8} transform="rotate(24 -30 -12)" />
      <circle cx={-44} cy={18} r={5} fill="#fff" opacity={0.8} />
      {face ? (
        <g transform="translate(0 34)">
          <Face r={62} frame={frame} mood={mood} />
        </g>
      ) : null}
    </g>
  );
};

/** ふちの ない ちいさな あめつぶ */
const MiniDrop: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M 0 -20 Q 12 0 12 7 A 12 12 0 1 1 -12 7 Q -12 0 0 -20 Z"
    fill={WATER}
    stroke={WATER_DEEP}
    strokeWidth={3}
    opacity={opacity}
  />
);

/**
 * くもから じめんへ ふる あめ。
 * t0 から ふりはじめ、n この つぶが かわりばんこに おちる。じめんでは ぴちゃっと はねる
 */
export const RainFall: React.FC<{
  frame: number;
  t0?: number;
  x0: number;
  x1: number;
  top: number;
  ground: number;
  n: number;
  amount?: number; // 0..1 ふる りょう
  s?: number;
}> = ({ frame, t0 = 0, x0, x1, top, ground, n, amount = 1, s = 1 }) => {
  const period = 78;
  const g = 0.3;
  const shown = Math.round(n * Math.min(1, Math.max(0, amount)));
  return (
    <g>
      {new Array(shown).fill(0).map((_, i) => {
        const offset = Math.round((i * period) / n + ((i * 37) % 11));
        const local = frame - t0 - offset;
        if (local < 0) {
          return null;
        }
        const t = local % period;
        const lap = Math.floor(local / period);
        const x = x0 + ((i * 197 + lap * 113) % 1000) * ((x1 - x0) / 1000);
        const y = fallY(t, top, ground, g);
        if (y >= ground) {
          const k = Math.min(1, (t - Math.sqrt((2 * (ground - top)) / g)) / 10);
          return (
            <ellipse
              key={i}
              cx={x}
              cy={ground}
              rx={10 + 26 * k}
              ry={3 + 7 * k}
              fill="none"
              stroke={WATER_DEEP}
              strokeWidth={4}
              opacity={1 - k}
            />
          );
        }
        return <MiniDrop key={i} x={x} y={y} s={s} />;
      })}
    </g>
  );
};

/* ---------- おひさま（さんかくの ひかりが ぴょこぴょこ） ---------- */
export const Sun: React.FC<{ x: number; y: number; s: number; frame: number }> = ({ x, y, s, frame }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g transform={`rotate(${frame * 0.4})`}>
        {new Array(12).fill(0).map((_, i) => {
          const len = 44 + (i % 2) * 16 + Math.sin(frame * 0.15 + i * 1.3) * 6;
          return (
            <path
              key={i}
              d={`M -17 -108 Q 0 ${-116 - len * 1.2} 0 ${-116 - len} Q 0 ${-116 - len * 1.2} 17 -108 Z`}
              fill="#ffb627"
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
              transform={`rotate(${i * 30})`}
            />
          );
        })}
      </g>
      <circle r={100} fill="#ffd23f" stroke={INK} strokeWidth={6} />
      <path d="M -78 44 A 90 90 0 0 0 78 44 A 110 100 0 0 1 -78 44 Z" fill="#ffb627" opacity={0.5} />
      <ellipse cx={-46} cy={-62} rx={22} ry={11} fill="#fff" opacity={0.6} transform="rotate(-35 -46 -62)" />
      <Face r={100} frame={frame} mood="happy" />
    </g>
  );

/* ---------- みずたまり ---------- */
export const Puddle: React.FC<{ x: number; y: number; s: number; frame?: number }> = ({ x, y, s, frame = 0 }) =>
  s <= 0.02 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse rx={260} ry={56} fill={WATER} stroke={INK} strokeWidth={6 / Math.max(0.3, s)} />
      <ellipse cx={-90 + Math.sin(frame * 0.06) * 12} cy={-14} rx={70} ry={10} fill="#fff" opacity={0.55} />
      <ellipse cx={110} cy={16} rx={40} ry={6} fill="#fff" opacity={0.4} />
    </g>
  );

/* ---------- かさ ---------- */
export const Umbrella: React.FC<{ x: number; y: number; s: number; color?: string; rot?: number }> = ({
  x,
  y,
  s,
  color = "#ff6b6b",
  rot = 0,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M 0 -150 L 0 190 Q 0 225 -28 225 Q -52 225 -52 198" stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
      <path
        d="M -230 0 A 230 190 0 0 1 230 0 Q 192 -34 153 0 Q 115 -34 77 0 Q 38 -34 0 0 Q -38 -34 -77 0 Q -115 -34 -153 0 Q -192 -34 -230 0 Z"
        fill={color}
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M 0 -190 Q -60 -100 -77 0 M 0 -190 Q 60 -100 77 0" stroke={INK} strokeWidth={4} fill="none" opacity={0.35} />
      <circle cy={-196} r={12} fill={INK} />
    </g>
  );

/* ---------- くさ・き・はな・にんじん（ねもとが げんてん） ---------- */
export const Grass: React.FC<{ x: number; y: number; s?: number; sway?: number }> = ({ x, y, s = 1, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-34, -16, 0, 16, 34].map((dx, i) => (
      <path
        key={i}
        d={`M ${dx - 9} 0 Q ${dx + sway * (1 + (i % 2))} ${-50 - (i % 3) * 18} ${dx * 1.5 + sway * 2} ${-84 - (i % 2) * 22} Q ${dx + 6} ${-40} ${dx + 9} 0 Z`}
        fill="#6fc35a"
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    ))}
  </g>
);

export const Tree: React.FC<{ x: number; y: number; s?: number; sway?: number }> = ({ x, y, s = 1, sway = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -22 0 L -16 -130 L 16 -130 L 22 0 Z" fill="#a9744f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <g transform={`rotate(${sway} 0 -130)`}>
      <circle cx={-52} cy={-160} r={62} fill="#57b36a" stroke={INK} strokeWidth={5} />
      <circle cx={52} cy={-160} r={62} fill="#57b36a" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-212} r={72} fill="#57b36a" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-165} r={60} fill="#57b36a" />
      <circle cx={-30} cy={-225} r={14} fill="#8fd49a" opacity={0.8} />
    </g>
  </g>
);

export const Flower: React.FC<{ x: number; y: number; s?: number; grow?: number; sway?: number; color?: string }> = ({
  x,
  y,
  s = 1,
  grow = 1,
  sway = 0,
  color = "#ff8fb1",
}) => {
  const h = 70 + 110 * grow;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M 0 0 Q ${sway} ${-h / 2} ${sway * 2} ${-h}`} stroke="#3f9d4f" strokeWidth={12} fill="none" strokeLinecap="round" />
      <path d={`M 0 ${-h * 0.35} q 44 -34 62 -4 q -32 22 -62 4 Z`} fill="#6fc35a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M 0 ${-h * 0.2} q -44 -34 -62 -4 q 32 22 62 4 Z`} fill="#6fc35a" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <g transform={`translate(${sway * 2} ${-h}) scale(${0.45 + 0.55 * grow})`}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <ellipse
            key={i}
            cx={0}
            cy={-34}
            rx={21}
            ry={30}
            fill={color}
            stroke={INK}
            strokeWidth={4}
            transform={`rotate(${i * 60})`}
          />
        ))}
        <circle r={22} fill="#ffd23f" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** にんじん（はっぱは つちの うえ、ねは つちの なか） */
export const Carrot: React.FC<{ x: number; y: number; s?: number; grow?: number; sway?: number }> = ({
  x,
  y,
  s = 1,
  grow = 1,
  sway = 0,
}) => {
  const len = 70 + 110 * grow;
  const w = 26 + 22 * grow;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d={`M ${-w} 4 Q ${-w} ${len * 0.5} 0 ${len} Q ${w} ${len * 0.5} ${w} 4 Q 0 -14 ${-w} 4 Z`}
        fill="#ff9248"
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      <path d={`M ${-w * 0.5} ${len * 0.3} h ${w * 0.6} M ${-w * 0.1} ${len * 0.55} h ${w * 0.5}`} stroke="#e0702a" strokeWidth={4} strokeLinecap="round" />
      {[-1, 0, 1].map((d) => (
        <path
          key={d}
          d={`M ${d * 8 - 8} 0 Q ${d * 34 + sway} ${-50 - 30 * grow} ${d * 42 + sway * 2} ${-78 - 50 * grow} Q ${d * 20 + 10} ${-40} ${d * 8 + 8} 0 Z`}
          fill="#57b36a"
          stroke={INK}
          strokeWidth={4}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
};

/* ---------- さかな ---------- */
export const Fish: React.FC<{ x: number; y: number; s: number; rot?: number; color?: string }> = ({
  x,
  y,
  s,
  rot = 0,
  color = "#ffb14d",
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M -52 0 L -86 -28 L -86 28 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <ellipse rx={58} ry={34} fill={color} stroke={INK} strokeWidth={5} />
      <circle cx={28} cy={-8} r={7} fill={INK} />
      <path d="M 2 -6 Q -12 6 2 16" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );

/* ---------- にじ ---------- */
export const Rainbow: React.FC<{ x: number; y: number; r: number; p: number }> = ({ x, y, r, p }) =>
  p <= 0 ? null : (
    <g fill="none" strokeLinecap="round">
      {["#ff6b6b", "#ffa94d", "#ffe066", "#69db7c", "#4dabf7", "#b197fc"].map((c, i) => {
        const rr = r - i * 34;
        return (
          <path
            key={c}
            d={`M ${x - rr} ${y} A ${rr} ${rr} 0 0 1 ${x + rr} ${y}`}
            stroke={c}
            strokeWidth={36}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - Math.min(1, p)}
          />
        );
      })}
    </g>
  );

/* ---------- やま・かわ・うみの けしき ---------- */
export const RIVER_PTS = [
  { x: 640, y: 650 },
  { x: 800, y: 800 },
  { x: 1000, y: 868 },
  { x: 1180, y: 905 },
  { x: 1350, y: 955 },
];
export const SEA_Y = 890;

const TRICKLES = [
  "M 290 500 Q 380 580 640 650",
  "M 400 475 Q 470 570 640 650",
  "M 520 530 Q 560 600 640 650",
];
const RIVER = "M 640 650 Q 760 810 1000 868 Q 1180 905 1350 955";

const dash = (p: number) => ({
  pathLength: 1,
  strokeDasharray: 1,
  strokeDashoffset: 1 - Math.min(1, Math.max(0, p)),
});

export const Landscape: React.FC<{
  frame: number;
  trickle?: number; // 0..1 ちいさな ながれ
  river?: number; // 0..1 かわ
  sky?: string;
}> = ({ frame, trickle = 1, river = 1, sky = "#cdeaff" }) => {
  const wave = (y: number, amp: number, ph: number) => {
    let d = `M 1080 ${y}`;
    for (let x = 1080; x <= 1920; x += 40) {
      d += ` L ${x} ${y + Math.sin(x * 0.022 + frame * 0.07 + ph) * amp}`;
    }
    return d;
  };
  return (
    <g>
      <rect width={1920} height={1080} fill={sky} />
      {/* うみ */}
      <path d={`${wave(SEA_Y, 9, 0)} L 1920 1080 L 1080 1080 Z`} fill={WATER} stroke={INK} strokeWidth={6} />
      <path d={wave(SEA_Y + 60, 6, 2)} stroke="#bfe6ff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
      <path d={wave(SEA_Y + 125, 6, 4)} stroke="#bfe6ff" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
      {/* やま と りく */}
      <path
        d="M -10 1090 L -10 640 Q 220 440 380 440 Q 540 440 760 640 Q 1000 835 1300 882 L 1430 1090 Z"
        fill="#9bd97c"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M -10 1090 L -10 860 Q 300 760 620 900 Q 800 990 900 1090 Z" fill="#86cc68" />
      <Tree x={110} y={760} s={0.62} sway={Math.sin(frame * 0.05) * 2} />
      <Tree x={230} y={900} s={0.8} sway={Math.sin(frame * 0.05 + 1) * 2} />
      <Tree x={520} y={880} s={0.66} sway={Math.sin(frame * 0.05 + 2) * 2} />
      {/* ちいさな ながれ */}
      {trickle > 0
        ? TRICKLES.map((d, i) => (
            <path key={i} d={d} stroke={WATER} strokeWidth={13} fill="none" strokeLinecap="round" {...dash(trickle * 1.2 - i * 0.1)} />
          ))
        : null}
      {/* かわ */}
      {river > 0 ? (
        <>
          <path d={RIVER} stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" {...dash(river)} />
          <path d={RIVER} stroke={WATER} strokeWidth={38} fill="none" strokeLinecap="round" {...dash(river)} />
          <path
            d={RIVER}
            stroke="#d6efff"
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
            strokeDasharray="26 44"
            strokeDashoffset={-frame * 3}
            opacity={river >= 1 ? 0.9 : 0}
          />
        </>
      ) : null}
    </g>
  );
};

/** うえへ のぼる やじるし つきの ゆらゆら（そらへ のぼる かんじ） */
export const RisingVapor: React.FC<{
  frame: number;
  t0: number;
  x0: number;
  x1: number;
  bottom: number;
  top: number;
  n: number;
  amount?: number;
  r?: number;
}> = ({ frame, t0, x0, x1, bottom, top, n, amount = 1, r = 13 }) => {
  const period = 150;
  const shown = Math.round(n * Math.min(1, Math.max(0, amount)));
  return (
    <g>
      {new Array(shown).fill(0).map((_, i) => {
        const local = frame - t0 - Math.round((i * period) / n);
        if (local < 0) {
          return null;
        }
        const ph = (local % period) / period;
        const lap = Math.floor(local / period);
        const x = x0 + ((i * 277 + lap * 131) % 1000) * ((x1 - x0) / 1000) + Math.sin(local * 0.06 + i) * 22;
        const y = bottom - (bottom - top) * ph;
        return <Vapor key={i} x={x} y={y} r={r} opacity={Math.sin(Math.PI * ph) * 0.95} />;
      })}
    </g>
  );
};
