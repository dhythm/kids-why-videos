import React from "react";
import { Face, Mood } from "./Characters";
import { INK } from "./Things";
import {
  BLOOD,
  boogerColor,
  boogerScale,
  catcher,
  MEMBRANE,
  MUCUS,
  travel,
} from "../lib/booger";

export const SKIN = "#ffd9b8";
const NOSE_SKIN = "#ffc9a3";
const HAIR = "#6b4a3a";
const MUCUS_EDGE = "#7fb86f";

const DROP_D = "M 0 -34 Q 26 0 26 14 A 26 26 0 1 1 -26 14 Q -26 0 0 -34 Z";

/* ---------- くうきの なかの ちいさな ゴミ ---------- */
export type MoteKind = "dust" | "sand" | "pollen" | "germ";
export const MOTE_KINDS: MoteKind[] = ["dust", "sand", "pollen", "germ"];

const DUST_BLOBS: [number, number, number][] = [
  [-12, -6, 16],
  [10, -10, 14],
  [12, 10, 15],
  [-8, 12, 14],
  [0, 0, 16],
];
const POLLEN_D = `M ${new Array(20)
  .fill(0)
  .map((_, i) => {
    const r = i % 2 ? 17 : 27;
    const a = (i / 20) * Math.PI * 2;
    return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  })
  .join(" L ")} Z`;

export const Mote: React.FC<{
  kind: MoteKind;
  x: number;
  y: number;
  s?: number;
  rot?: number;
  opacity?: number;
}> = ({ kind, x, y, s = 1, rot = 0, opacity = 1 }) => {
  if (s <= 0 || opacity <= 0) {
    return null;
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
      {kind === "dust" ? (
        <>
          {DUST_BLOBS.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#c3c3cf" stroke={INK} strokeWidth={8} />
          ))}
          {DUST_BLOBS.map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill="#c3c3cf" />
          ))}
          <path d="M -10 -4 q 6 -8 12 0 M 2 10 q 6 -6 10 2" fill="none" stroke="#9c9cab" strokeWidth={3} strokeLinecap="round" />
        </>
      ) : kind === "sand" ? (
        <>
          <path
            d="M -22 -8 L -6 -24 L 18 -16 L 24 6 L 8 24 L -16 18 Z"
            fill="#e3b56c"
            stroke={INK}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          <path d="M -8 -10 L 6 -12 M 4 6 L 12 2" stroke="#c4914a" strokeWidth={3} strokeLinecap="round" />
        </>
      ) : kind === "pollen" ? (
        <>
          <path d={POLLEN_D} fill="#ffd84d" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <circle cx={-5} cy={-5} r={5} fill="#fff3b0" />
        </>
      ) : (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2 + 0.4;
            return (
              <line
                key={i}
                x1={Math.cos(a) * 20}
                y1={Math.sin(a) * 17}
                x2={Math.cos(a) * 32}
                y2={Math.sin(a) * 28}
                stroke={INK}
                strokeWidth={5}
                strokeLinecap="round"
              />
            );
          })}
          <ellipse rx={25} ry={21} fill="#b99cf5" stroke={INK} strokeWidth={4} />
          <circle cx={-8} cy={-4} r={3.5} fill={INK} />
          <circle cx={8} cy={-4} r={3.5} fill={INK} />
          <path d="M -8 7 Q 2 14 10 5" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <path d="M -14 -11 l 9 3 M 14 -11 l -9 3" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

/* ---------- はなくそ（dry: 0 = ネバネバの はなみず、1 = かわいた はなくそ） ---------- */
const BOOGER_D =
  "M -58 6 Q -66 -34 -30 -46 Q -8 -66 22 -48 Q 60 -44 60 -8 Q 72 28 36 42 Q 10 60 -22 46 Q -56 44 -58 6 Z";
const SPECKS: [number, number, number, string][] = [
  [-28, -14, 7, "#c3c3cf"],
  [14, -24, 6, "#e3b56c"],
  [30, 8, 7, "#b99cf5"],
  [-10, 22, 6, "#ffd84d"],
  [-36, 16, 5, "#e3b56c"],
  [6, 2, 5, "#c3c3cf"],
];

export const Booger: React.FC<{
  x: number;
  y: number;
  s?: number;
  dry?: number;
  frame?: number;
  rot?: number;
  face?: boolean;
  mood?: Mood;
  specks?: number; // つかまえた ゴミの つぶ（0..1）
}> = ({ x, y, s = 1, dry = 1, frame = 0, rot = 0, face = false, mood = "smile", specks = 1 }) => {
  if (s <= 0) {
    return null;
  }
  const d = Math.min(1, Math.max(0, dry));
  const wob = Math.sin(frame * 0.18) * 0.05 * (1 - d);
  const k = boogerScale(d);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * k * (1 + wob)} ${s * k * (1 - wob)})`}>
      <path d={BOOGER_D} fill={boogerColor(d)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {specks > 0
        ? SPECKS.map(([cx, cy, r, c], i) => (
            <circle key={i} cx={cx} cy={cy} r={r * specks} fill={c} stroke={INK} strokeWidth={2.5} opacity={face ? 0.55 : 1} />
          ))
        : null}
      <ellipse cx={-24} cy={-28} rx={16} ry={8} fill="#fff" opacity={0.7 * (1 - d * 0.8)} transform="rotate(-24 -24 -28)" />
      {d > 0 ? (
        <path
          d="M 34 -30 l -10 8 l 8 8 M -40 -2 l 10 6 l -6 10 M 14 34 l 4 -12"
          fill="none"
          stroke="#6d7636"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={d}
        />
      ) : null}
      {face ? (
        <g transform="translate(0 2)">
          <Face r={56} frame={frame} mood={mood} blinkOffset={Math.round(x)} />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- はなの トンネル（よこがおの なか） ---------- */
type P = [number, number];
const CH: P[] = [
  [-272, 52],
  [-250, -20],
  [-150, -12],
  [-20, -5],
  [40, 70],
  [62, 120],
  [62, 200],
  [62, 380],
];
const CH_D = `M ${CH[0]} Q ${CH[1]} ${CH[2]} Q ${CH[3]} ${CH[4]} Q ${CH[5]} ${CH[6]} L ${CH[7]}`;
const CH_CUTS = [0.22, 0.54, 0.74];

function quad(a: P, b: P, c: P, t: number): P {
  const u = 1 - t;
  return [
    u * u * a[0] + 2 * u * t * b[0] + t * t * c[0],
    u * u * a[1] + 2 * u * t * b[1] + t * t * c[1],
  ];
}

/** トンネルの うえの てん（t: 0 = はなの あな、1 = のどの おく） */
function channelPoint(t: number): P {
  const k = Math.min(1, Math.max(0, t));
  if (k < CH_CUTS[0]) {
    return quad(CH[0], CH[1], CH[2], k / CH_CUTS[0]);
  }
  if (k < CH_CUTS[1]) {
    return quad(CH[2], CH[3], CH[4], (k - CH_CUTS[0]) / (CH_CUTS[1] - CH_CUTS[0]));
  }
  if (k < CH_CUTS[2]) {
    return quad(CH[4], CH[5], CH[6], (k - CH_CUTS[1]) / (CH_CUTS[2] - CH_CUTS[1]));
  }
  const r = (k - CH_CUTS[2]) / (1 - CH_CUTS[2]);
  return [CH[6][0], CH[6][1] + (CH[7][1] - CH[6][1]) * r];
}

export type SideMood = "smile" | "wow";

/* ---------- よこがお（ひだりむき）。まんなか = あたまの まんなか ---------- */
export const SideHead: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  mood?: SideMood;
  inside?: number; // はなの トンネルを みせる（0..1）
  motes?: number; // すいこまれる ゴミ（0..1）
  block?: number; // はなの いりぐちで つかまえる（0 = おくまで はいる、1 = いりぐちで とまる）
  shirt?: string;
  hair?: string;
}> = ({
  x,
  y,
  s = 1,
  frame,
  mood = "smile",
  inside = 0,
  motes = 0,
  block = 0,
  shirt = "#ffd166",
  hair = "#5b3a29",
}) => {
  const blink = frame % 90 > 84 ? 0.15 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* からだ */}
      <rect x={-150} y={350} width={420} height={420} rx={110} fill={shirt} stroke={INK} strokeWidth={6} />
      {/* くび */}
      <rect x={-20} y={190} width={160} height={210} rx={40} fill={SKIN} stroke={INK} strokeWidth={6} />
      {/* あたま */}
      <circle r={240} fill={SKIN} stroke={INK} strokeWidth={6} />
      {/* はな */}
      <path d="M -228 -75 Q -250 -40 -300 10 Q -335 45 -300 68 Q -270 82 -226 74 Z" fill={SKIN} />
      <rect x={-247} y={-64} width={28} height={130} fill={SKIN} />
      <path
        d="M -228 -75 Q -250 -40 -300 10 Q -335 45 -300 68 Q -270 82 -226 74"
        fill="none"
        stroke={INK}
        strokeWidth={6}
        strokeLinecap="round"
      />
      {/* はなの トンネル */}
      {inside > 0 ? (
        <g opacity={inside}>
          <path d={CH_D} fill="none" stroke="#e58aa0" strokeWidth={62} strokeLinecap="round" />
          <path d={CH_D} fill="none" stroke="#fff0f3" strokeWidth={50} strokeLinecap="round" />
        </g>
      ) : null}
      {/* すいこまれる ゴミ */}
      {motes > 0
        ? new Array(10).fill(0).map((_, i) => {
            const u = (frame * 0.006 + i / 10) % 1;
            const raw = (u - 0.3) / 0.7;
            const stop = 1 - block * (0.93 - (i % 3) * 0.03);
            const t = raw < 0 ? raw : travel(raw, stop);
            const [px, py] = t < 0 ? [-272 + 330 * (t / 0.43), 52 - 130 * (t / 0.43)] : channelPoint(t);
            const stuck = raw > stop ? 1 : 0;
            return (
              <Mote
                key={i}
                kind={MOTE_KINDS[i % 4]}
                x={px + (t < 0 ? Math.sin(frame * 0.07 + i * 2.2) * 26 * Math.min(1, -t * 3) : 0)}
                y={py + Math.sin(frame * 0.2 + i * 2) * 5 * (1 - stuck)}
                s={0.55}
                rot={stuck ? i * 40 : frame * 2 + i * 50}
                opacity={motes * Math.min(1, u * 8, (1 - u) * 8)}
              />
            );
          })
        : null}
      {/* かみ・みみ */}
      <path
        d="M -212 -112 A 240 240 0 0 1 236 44 Q 170 10 150 -70 Q 60 -150 -80 -120 Q -150 -110 -212 -112 Z"
        fill={hair}
        opacity={inside > 0 ? 1 - inside * 0.35 : 1}
      />
      <ellipse cx={92} cy={20} rx={30} ry={44} fill={SKIN} stroke={INK} strokeWidth={6} opacity={1 - inside * 0.6} />
      {/* め */}
      <ellipse cx={-120} cy={-48} rx={16} ry={(mood === "wow" ? 27 : 22) * blink} fill={INK} />
      <circle cx={-125} cy={-57} r={6 * blink} fill="#fff" />
      <ellipse cx={-120} cy={52} rx={30} ry={17} fill="#ff8fa3" opacity={0.7} />
      {/* くち */}
      {mood === "wow" ? (
        <ellipse cx={-172} cy={128} rx={15} ry={20} fill="#7a3b2e" stroke={INK} strokeWidth={5} />
      ) : (
        <path d="M -200 118 Q -176 146 -146 126" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      )}
    </g>
  );
};

/* ---------- はなの なか（よこから きった ところ）。ひだり = いりぐち、みぎ = おく ---------- */
type Flyer = { kind: MoteKind; size: number; stop: number; lane: number; delay: number };
const FLYERS: Flyer[] = [
  { kind: "dust", size: 1, stop: 0.22, lane: -0.3, delay: 0 },
  { kind: "sand", size: 0.9, stop: 0.31, lane: 0.25, delay: 14 },
  { kind: "pollen", size: 0.8, stop: 0.25, lane: 0.55, delay: 28 },
  { kind: "dust", size: 0.9, stop: 0.33, lane: -0.55, delay: 40 },
  { kind: "germ", size: 0.4, stop: 0.55, lane: -1, delay: 0 },
  { kind: "pollen", size: 0.3, stop: 0.68, lane: 1, delay: 12 },
  { kind: "germ", size: 0.4, stop: 0.8, lane: 1, delay: 26 },
  { kind: "dust", size: 0.3, stop: 0.63, lane: -1, delay: 38 },
  { kind: "sand", size: 0.3, stop: 0.9, lane: -1, delay: 50 },
];
const FLY_FRAMES = 90; // いりぐちから おくまで すすむ じかん

export const NoseInside: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  s?: number;
  frame: number;
  hairs?: number; // はなげ（0..1）
  hairGlow?: number;
  mucusGlow?: number;
  flowBig?: number; // おおきな ゴミが とびはじめて からの フレーム（まえは マイナス）
  flowSmall?: number; // ちいさな ゴミが とびはじめて からの フレーム
  id: string;
}> = ({
  x,
  y,
  w = 1300,
  h = 600,
  s = 1,
  frame,
  hairs = 1,
  hairGlow = 0,
  mucusGlow = 0,
  flowBig = -1,
  flowSmall = -1,
  id,
}) => {
  if (s <= 0) {
    return null;
  }
  const ch = h * 0.27; // トンネルの はんぶんの たかさ
  const x0 = -w * 0.36; // いりぐち
  const mx = -w * 0.08; // ネバネバの はじまり
  const mt = 30; // ネバネバの あつさ
  const tx = (t: number) => -w / 2 + t * w;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <clipPath id={id}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={48} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#eaf7ff" />
        {/* はなの かべ（うえ・した） */}
        <rect x={x0} y={-h} width={w} height={h - ch} rx={70} fill={MEMBRANE} stroke={INK} strokeWidth={8} />
        <rect x={x0} y={ch} width={w} height={h} rx={70} fill={MEMBRANE} stroke={INK} strokeWidth={8} />
        <rect x={x0 + 40} y={-ch + 4} width={w} height={ch * 2 - 8} fill="#fff3f5" />
        {/* ネバネバの はなみず */}
        {[-1, 1].map((d) => (
          <g key={d}>
            {mucusGlow > 0 ? (
              <rect
                x={mx - 14}
                y={d < 0 ? -ch - 4 : ch - mt - 22}
                width={w}
                height={mt + 26}
                rx={24}
                fill="#fff59d"
                opacity={mucusGlow * (0.55 + 0.3 * Math.sin(frame * 0.3))}
              />
            ) : null}
            <rect
              x={mx}
              y={d < 0 ? -ch + 2 : ch - mt - 2}
              width={w}
              height={mt}
              rx={15}
              fill={MUCUS}
              stroke={MUCUS_EDGE}
              strokeWidth={5}
            />
            {[0.12, 0.34, 0.58, 0.8].map((k, i) => (
              <ellipse
                key={i}
                cx={mx + k * (w / 2 - mx) + 20}
                cy={d * (ch - mt - 2) + Math.sin(frame * 0.08 + i * 1.7 + d) * 3 * d}
                rx={46}
                ry={12}
                fill={MUCUS}
                stroke={MUCUS_EDGE}
                strokeWidth={4}
              />
            ))}
            <rect x={mx + 6} y={d < 0 ? -ch + 6 : ch - mt + 3} width={w} height={mt - 12} fill={MUCUS} />
            {[0.2, 0.5, 0.75].map((k, i) => (
              <ellipse
                key={i}
                cx={mx + k * (w / 2 - mx)}
                cy={d * (ch - mt / 2 - 2)}
                rx={18}
                ry={5}
                fill="#fff"
                opacity={0.7}
              />
            ))}
          </g>
        ))}
        {/* はなげ */}
        {hairs > 0
          ? [-1, 1].flatMap((d) =>
              [0, 1, 2, 3, 4].map((i) => {
                const hx = tx(0.18 + i * 0.04) + (d > 0 ? w * 0.02 : 0);
                const len = ch * (0.7 + (i % 2) * 0.22) * hairs;
                const sway = Math.sin(frame * 0.1 + i * 1.3 + d) * 10;
                const path = `M ${hx} ${d * ch} q ${22 + sway} ${-d * len * 0.55} ${8 + sway * 1.4} ${-d * len}`;
                return (
                  <g key={`${d}_${i}`}>
                    {hairGlow > 0 ? (
                      <path d={path} fill="none" stroke="#ffe14d" strokeWidth={22} strokeLinecap="round" opacity={hairGlow * 0.7} />
                    ) : null}
                    <path d={path} fill="none" stroke={HAIR} strokeWidth={8} strokeLinecap="round" />
                  </g>
                );
              }),
            )
          : null}
        {/* とんで くる ゴミ */}
        {FLYERS.map((m, i) => {
          const by = catcher(m.size);
          const flow = by === "hair" ? flowBig : flowSmall;
          const p = (flow - m.delay) / FLY_FRAMES - 0.04;
          if (flow < m.delay) {
            return null;
          }
          const t = travel(p, m.stop);
          const stuck = p >= m.stop;
          const k = by === "mucus" ? Math.min(1, Math.max(0, (t - 0.36) / (m.stop - 0.36))) : 0;
          const lane = by === "mucus" ? m.lane * 0.12 + (m.lane - m.lane * 0.12) * k * k : m.lane;
          const reach = by === "mucus" ? ch - mt - 6 : ch * 0.8;
          return (
            <Mote
              key={i}
              kind={m.kind}
              x={tx(t)}
              y={lane * reach + (stuck ? 0 : Math.sin(frame * 0.25 + i * 2) * 10)}
              s={by === "hair" ? 1.25 * (0.8 + m.size * 0.2) : 0.95}
              rot={stuck ? i * 37 + Math.sin(frame * 0.3 + i) * 5 : frame * 4 + i * 60}
              opacity={Math.min(1, (p + 0.04) * 12)}
            />
          );
        })}
      </g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={48} fill="none" stroke={INK} strokeWidth={10} />
    </g>
  );
};

/* ---------- まえから みた はな。まんなか = はなの まんなか ---------- */
export const FrontNose: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame?: number;
  red?: number; // あれて あかい（0..1）
  crack?: number; // かわいて ひび（0..1）
  bleed?: number; // ち（0..1）
  booger?: number; // みぎの あなの はなくそ（0..1）
  boogerL?: number; // ひだりの あなの はなくそ（0..1）
  rot?: number;
}> = ({ x, y, s = 1, frame = 0, red = 0, crack = 0, bleed = 0, booger = 0, boogerL = 0, rot = 0 }) => {
  if (s <= 0) {
    return null;
  }
  const drip = (frame % 50) / 50;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M -40 -130 Q -50 0 -110 50 Q -135 112 -62 112 Q -30 112 0 96 Q 30 112 62 112 Q 135 112 110 50 Q 50 0 40 -130 Z"
        fill={NOSE_SKIN}
        stroke={INK}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {red > 0 ? <ellipse cx={0} cy={62} rx={96} ry={48} fill="#ff6b6b" opacity={red * 0.55} /> : null}
      <ellipse cx={-52} cy={80} rx={26} ry={16} fill="#7a3b2e" />
      <ellipse cx={52} cy={80} rx={26} ry={16} fill="#7a3b2e" />
      <ellipse cx={-18} cy={-50} rx={10} ry={36} fill="#fff" opacity={0.45} />
      {[
        [58, booger],
        [-58, boogerL],
      ].map(([cx, k], i) =>
        k > 0 ? (
          <g key={i} transform={`translate(${cx} 86) scale(${0.3 * k})`}>
            <path d={BOOGER_D} fill={boogerColor(1)} stroke={INK} strokeWidth={14} strokeLinejoin="round" />
            <ellipse cx={-22} cy={-26} rx={16} ry={8} fill="#fff" opacity={0.4} />
          </g>
        ) : null,
      )}
      {crack > 0 ? (
        <g opacity={crack} stroke="#b0553f" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M -82 40 l 16 12 l -10 14 l 18 8" />
          <path d="M 84 34 l -18 14 l 12 12 l -14 10" />
          <path d="M -8 20 l 10 16 l -12 12" />
        </g>
      ) : null}
      {bleed > 0 ? (
        <g>
          <path
            d={`M 52 88 q 6 ${30 * bleed} 0 ${64 * bleed}`}
            fill="none"
            stroke={BLOOD}
            strokeWidth={16}
            strokeLinecap="round"
          />
          <path
            d={DROP_D}
            transform={`translate(52 ${104 + 64 * bleed + drip * 110}) scale(${bleed * 0.6})`}
            fill={BLOOD}
            stroke={INK}
            strokeWidth={5}
            opacity={1 - drip * 0.85}
          />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- ゆび（さきが うえ） ---------- */
export const Finger: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-27} y={0} width={54} height={300} rx={27} fill={SKIN} stroke={INK} strokeWidth={6} />
      <rect x={-15} y={8} width={30} height={34} rx={12} fill="#fff3ea" stroke="#e0a988" strokeWidth={3} />
      <path d="M -14 110 h 28 M -14 124 h 28" stroke="#e0a988" strokeWidth={4} strokeLinecap="round" />
    </g>
  );

/* ---------- ティッシュ ---------- */
export const Tissue: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M -110 -40 Q -60 -70 0 -50 Q 60 -72 112 -38 Q 96 20 120 70 Q 50 60 0 84 Q -56 58 -118 72 Q -96 14 -110 -40 Z"
        fill="#ffffff"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M -50 -20 q 20 30 0 60 M 40 -24 q -18 34 4 62" stroke="#cfd8e6" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );

/** まるめた ティッシュ */
export const TissueBall: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M -50 -10 Q -46 -52 -6 -50 Q 34 -62 48 -24 Q 66 12 34 40 Q 2 60 -30 44 Q -62 28 -50 -10 Z"
        fill="#ffffff"
        stroke={INK}
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path d="M -20 -24 q 16 12 2 30 M 14 -30 q -6 22 14 34 M -30 14 q 20 4 30 20" stroke="#cfd8e6" strokeWidth={5} fill="none" strokeLinecap="round" />
    </g>
  );

/* ---------- ごみばこ ---------- */
export const TrashBin: React.FC<{ x: number; y: number; s?: number; lid?: number }> = ({ x, y, s = 1, lid = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -110 -90 L 110 -90 L 86 150 Q 84 168 66 168 L -66 168 Q -84 168 -86 150 Z" fill="#8ecae6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -50 -40 L -40 120 M 0 -40 L 0 120 M 50 -40 L 40 120" stroke="#5fa8c9" strokeWidth={9} strokeLinecap="round" />
      <g transform={`rotate(${-lid * 62} 124 -104)`}>
        <rect x={-126} y={-120} width={252} height={34} rx={17} fill="#5fa8c9" stroke={INK} strokeWidth={7} />
        <rect x={-26} y={-142} width={52} height={26} rx={12} fill="#5fa8c9" stroke={INK} strokeWidth={7} />
      </g>
    </g>
  );

/* ---------- てあらい（あわあわの て） ---------- */
export const WashHands: React.FC<{ x: number; y: number; s?: number; frame: number }> = ({ x, y, s = 1, frame }) => {
  if (s <= 0) {
    return null;
  }
  const rub = Math.sin(frame * 0.35) * 26;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* じゃぐち と みず */}
      <path d="M -40 -420 h 150 q 50 0 50 50 v 40 h -60 v -30 h -140 Z" fill="#c7d0dc" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <rect x={96} y={-320} width={68} height={22} rx={8} fill="#9aa7b8" stroke={INK} strokeWidth={6} />
      <rect x={112} y={-296} width={36} height={190} rx={18} fill="#8fd3ff" opacity={0.85} />
      {[0, 1, 2].map((i) => (
        <ellipse key={i} cx={130} cy={-280 + ((frame * 9 + i * 60) % 170)} rx={6} ry={16} fill="#ffffff" opacity={0.8} />
      ))}
      {/* て（ひだり・みぎ） */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * (58 - rub * d * 0.5)} ${d * 8}) rotate(${d * 28})`}>
          <rect x={-58} y={90} width={116} height={190} rx={40} fill={d < 0 ? "#ffd166" : "#ffd166"} stroke={INK} strokeWidth={7} />
          <rect x={-66} y={-70} width={132} height={190} rx={58} fill={SKIN} stroke={INK} strokeWidth={7} />
          {[-36, -12, 12, 36].map((fx) => (
            <rect key={fx} x={fx - 13} y={-128} width={26} height={90} rx={13} fill={SKIN} stroke={INK} strokeWidth={6} />
          ))}
          <rect x={-58} y={-62} width={116} height={60} fill={SKIN} />
        </g>
      ))}
      {/* あわ */}
      {new Array(11).fill(0).map((_, i) => {
        const a = i * 2.3;
        const r = 60 + (i % 4) * 34;
        const pulse = 0.8 + 0.2 * Math.sin(frame * 0.2 + i);
        return (
          <g key={i} transform={`translate(${Math.cos(a) * r * 1.3} ${Math.sin(a) * r * 0.8 - 10 + Math.sin(frame * 0.12 + i) * 6})`}>
            <circle r={(20 + (i % 3) * 9) * pulse} fill="#ffffff" stroke="#8fd3ff" strokeWidth={5} opacity={0.95} />
            <circle cx={-6} cy={-7} r={5} fill="#d6f1ff" />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- たて（まもる） ---------- */
export const Shield: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 -120 L 100 -84 Q 104 44 0 122 Q -104 44 -100 -84 Z" fill="#6fd6a2" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M 0 -92 L 76 -66 Q 78 34 0 92 Z" fill="#8fe6b8" />
      <path d="M -42 4 L -10 38 L 48 -34" fill="none" stroke="#ffffff" strokeWidth={24} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );

/* ---------- がんばったで しょう（リボンの メダル） ---------- */
export const Rosette: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M -40 40 L -66 170 L -24 140 L 0 176 L 6 50 Z" fill="#ff8fa3" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 40 40 L 66 170 L 24 140 L 0 176 L -6 50 Z" fill="#ff6b8b" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {new Array(12).fill(0).map((_, i) => (
        <circle key={i} cx={Math.cos((i / 12) * Math.PI * 2) * 70} cy={Math.sin((i / 12) * Math.PI * 2) * 70} r={24} fill="#ffcf3f" stroke={INK} strokeWidth={6} />
      ))}
      <circle r={72} fill="#ffcf3f" />
      <circle r={56} fill="#fff6d6" stroke={INK} strokeWidth={5} />
      <path d="M 0 -38 L 11 -12 L 39 -11 L 17 7 L 24 35 L 0 19 L -24 35 L -17 7 L -39 -11 L -11 -12 Z" fill="#ff9f43" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  );

/* ---------- ほうき（おそうじ） ---------- */
export const Broom: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-9} y={-300} width={18} height={300} rx={9} fill="#c98b4a" stroke={INK} strokeWidth={6} />
      <path d="M -50 0 L 50 0 L 74 120 L -74 120 Z" fill="#ffd84d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-56} y={-14} width={112} height={30} rx={10} fill="#e5484d" stroke={INK} strokeWidth={6} />
      <path d="M -36 30 L -46 112 M -10 30 L -14 112 M 14 30 L 18 112 M 38 30 L 48 112" stroke="#d9a82a" strokeWidth={5} strokeLinecap="round" />
    </g>
  );

/** まる（これで いいよ） */
export const Maru: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) =>
  s <= 0 ? null : <circle cx={x} cy={y} r={90 * s} fill="none" stroke="#2fbf71" strokeWidth={30 * s} />;

/** かぜの すじ（ひだりから みぎへ）。まんなか = すじの まんなか */
export const Wind: React.FC<{ x: number; y: number; frame: number; k: number; w?: number; color?: string }> = ({
  x,
  y,
  frame,
  k,
  w = 900,
  color = "#9fd3ff",
}) =>
  k <= 0 ? null : (
    <g transform={`translate(${x} ${y})`} opacity={k}>
      {[0, 1, 2, 3].map((i) => {
        const u = ((frame * 0.014 + i * 0.27) % 1) * 1.4 - 0.2;
        const len = 220 + (i % 2) * 90;
        const px = -w / 2 + u * w;
        const py = (i - 1.5) * 62;
        return (
          <path
            key={i}
            d={`M ${px} ${py} q ${len * 0.25} -22 ${len * 0.5} 0 t ${len * 0.5} 0`}
            fill="none"
            stroke={color}
            strokeWidth={14}
            strokeLinecap="round"
            opacity={Math.min(1, u * 5, (1.2 - u) * 5)}
          />
        );
      })}
    </g>
  );
