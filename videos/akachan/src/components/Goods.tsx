import React from "react";
import { FONT } from "./Caption";
import { INK } from "./Baby";

type P = { x: number; y: number; s?: number; rotate?: number };
const at = ({ x, y, s = 1, rotate = 0 }: P) => `translate(${x} ${y}) rotate(${rotate}) scale(${s})`;

/** いちご（たかさ やく 100） */
export const Strawberry: React.FC<P & { line?: number }> = ({ line = 5, ...p }) => (
  <g transform={at(p)}>
    <path d="M 0 52 Q -52 14 -42 -22 Q -28 -44 0 -34 Q 28 -44 42 -22 Q 52 14 0 52 Z" fill="#ff4d5e" stroke={INK} strokeWidth={line} strokeLinejoin="round" />
    {[[-20, -8], [4, -12], [24, -6], [-12, 14], [12, 14], [0, 32]].map(([cx, cy]) => (
      <ellipse key={`${cx}${cy}`} cx={cx} cy={cy} rx={3} ry={5} fill="#ffe08a" />
    ))}
    <path d="M -32 -38 L -12 -36 L 0 -56 L 12 -36 L 32 -38 L 16 -22 L 0 -28 L -16 -22 Z" fill="#5cbf5a" stroke={INK} strokeWidth={line * 0.8} strokeLinejoin="round" />
  </g>
);

/** バナナ（ながさ やく 300） */
export const Banana: React.FC<P> = (p) => (
  <g transform={at(p)}>
    <path
      d="M -128 -66 Q -138 -86 -118 -90 L -104 -86 Q -84 -6 16 14 Q 84 22 130 -10 Q 150 -12 146 10 Q 96 78 0 72 Q -112 52 -128 -66 Z"
      fill="#ffd93d"
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path d="M -108 -40 Q -78 36 20 46 Q 84 50 122 22" stroke="#e0ad1c" strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M -128 -66 Q -138 -86 -118 -90 L -104 -86 L -102 -70 Z" fill="#8a6a2f" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

/** すいか（ちょっけい やく 400） */
export const Watermelon: React.FC<P> = (p) => (
  <g transform={at(p)}>
    <circle r={200} fill="#5fbf5a" stroke={INK} strokeWidth={7} />
    {[-150, -92, 0, 92, 150].map((c) => (
      <path
        key={c}
        d={`M 0 -196 Q ${c * 1.5 - 18} -90 ${c * 1.02} -40 Q ${c * 1.5 + 14} 60 0 196`}
        stroke="#2c7a3f"
        strokeWidth={c === 0 ? 24 : 20}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}
    <circle r={200} fill="none" stroke={INK} strokeWidth={7} />
    <path d="M 0 -196 Q 4 -232 34 -236" stroke="#2c7a3f" strokeWidth={12} fill="none" strokeLinecap="round" />
    <path d="M -130 -90 Q -100 -140 -60 -156" stroke="#ffffff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.55} />
  </g>
);

/** ぎゅうにゅうパック（1L） */
export const Milk: React.FC<P> = (p) => (
  <g transform={at(p)}>
    <path d="M -60 -70 L -42 -120 L 42 -120 L 60 -70 Z" fill="#d7ecff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-44} y={-146} width={88} height={28} rx={5} fill="#ffffff" stroke={INK} strokeWidth={6} />
    <rect x={-60} y={-70} width={120} height={190} rx={8} fill="#ffffff" stroke={INK} strokeWidth={6} />
    <rect x={-57} y={46} width={114} height={46} fill="#6ec6ff" />
    <text y={-2} textAnchor="middle" dominantBaseline="middle" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32 }} fill="#2f6fed">
      ぎゅう
    </text>
    <text y={30} textAnchor="middle" dominantBaseline="middle" style={{ fontFamily: FONT, fontWeight: 800, fontSize: 32 }} fill="#2f6fed">
      にゅう
    </text>
  </g>
);

/** えんぴつ（さきが (0,0)） */
export const Pencil: React.FC<P> = (p) => (
  <g transform={at(p)}>
    <path d="M 0 0 L -34 -84 L 34 -84 Z" fill="#ffe2b8" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 0 0 L -11 -28 L 11 -28 Z" fill={INK} />
    <rect x={-34} y={-430} width={68} height={346} fill="#ffd23f" stroke={INK} strokeWidth={6} />
    <path d="M -10 -86 L -10 -428 M 12 -86 L 12 -428" stroke="#e0a800" strokeWidth={6} />
    <rect x={-34} y={-476} width={68} height={50} rx={14} fill="#ff8fa3" stroke={INK} strokeWidth={6} />
  </g>
);

/** えんどうまめ */
export const Pea: React.FC<P> = (p) => (
  <g transform={at(p)}>
    <circle r={100} fill="#8fd45f" stroke={INK} strokeWidth={6} />
    <path d="M -56 -40 Q -40 -70 -8 -76" stroke="#ffffff" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>
);

export const Onigiri: React.FC<P> = (p) => (
  <g transform={at(p)}>
    <path d="M 0 -62 Q 18 -62 30 -40 L 64 28 Q 74 56 44 58 L -44 58 Q -74 56 -64 28 L -30 -40 Q -18 -62 0 -62 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-26} y={10} width={52} height={48} fill="#2f3a3a" stroke={INK} strokeWidth={5} />
  </g>
);

/** いぶくろと たべものの とおりみち（たてに (0,-200) から） */
export const Stomach: React.FC<P> = (p) => (
  <g transform={at(p)}>
    <path d="M -10 -186 L -10 -70" stroke={INK} strokeWidth={40} strokeLinecap="round" />
    <path
      d="M -26 -80 Q 4 -70 24 -84 Q 92 -110 100 -30 Q 104 70 10 78 Q -50 82 -92 54 Q -100 36 -82 26 Q -30 40 -26 -10 Z"
      fill="#ffb066"
      stroke={INK}
      strokeWidth={7}
      strokeLinejoin="round"
    />
    <path d="M -10 -186 L -10 -66" stroke="#ffb066" strokeWidth={27} strokeLinecap="round" />
  </g>
);

const petals = (n: number, fill: string, rx: number, ry: number, off: number) =>
  Array.from({ length: n }, (_, i) => (
    <ellipse key={i} cy={-off} rx={rx} ry={ry} fill={fill} stroke={INK} strokeWidth={4} transform={`rotate(${(360 / n) * i})`} />
  ));

/** きせつの しるし（はる・なつ・あき） */
export const Season: React.FC<P & { kind: "spring" | "summer" | "autumn" }> = ({ kind, ...p }) => {
  // もみじ: ながさの ちがう 7まいの とがった は
  const tips = [60, 78, 88, 96, 88, 78, 60].map((r, i) => ({ r, a: -210 + i * 40 }));
  const polar = (r: number, deg: number) => `${r * Math.cos((deg * Math.PI) / 180)} ${r * Math.sin((deg * Math.PI) / 180)}`;
  const maple = tips.flatMap(({ r, a }) => [polar(r * 0.6, a - 12), polar(r, a), polar(r * 0.6, a + 12), polar(36, a + 20)]).join(" ");
  return (
    <g transform={at(p)}>
      {kind === "spring" ? (
        <>
          {petals(5, "#ffb3cf", 30, 40, 42)}
          <circle r={18} fill="#ffe14d" stroke={INK} strokeWidth={4} />
        </>
      ) : kind === "summer" ? (
        <>
          {petals(12, "#ffc93c", 15, 32, 58)}
          <circle r={42} fill="#8a5a2f" stroke={INK} strokeWidth={5} />
        </>
      ) : (
        <>
          <path d="M 0 30 L 0 112" stroke="#b5532c" strokeWidth={9} strokeLinecap="round" />
          <polygon points={maple} fill="#ff7a3d" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </>
      )}
    </g>
  );
};
