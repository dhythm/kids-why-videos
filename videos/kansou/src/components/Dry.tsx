import React from "react";
import { Face, Mood } from "./Characters";
import { INK } from "./Things";
import { mix } from "../lib/color";
import { CRACK, mortarFill, OIL, SKIN, WATER } from "../lib/dry";

const DRY_SKIN = "#f1d2bd";

/* ---------- ゆき・へや の はいけい ---------- */

/** ゆきが ふる そと */
export const SnowBg: React.FC<{ frame: number; sky?: string }> = ({
  frame,
  sky = "#cfe6ff",
}) => (
  <g>
    <rect width={1920} height={1080} fill={sky} />
    {new Array(46).fill(0).map((_, i) => {
      const x = (i * 263 + 40) % 1960;
      const speed = 1.1 + (i % 5) * 0.35;
      const y = ((i * 149 + frame * speed) % 1180) - 60;
      const sway = Math.sin(frame * 0.03 + i) * 22;
      return (
        <circle
          key={i}
          cx={x + sway}
          cy={y}
          r={6 + (i % 4) * 3}
          fill="#ffffff"
          opacity={0.9}
        />
      );
    })}
    <ellipse cx={960} cy={1150} rx={1400} ry={260} fill="#ffffff" />
    <ellipse cx={300} cy={1130} rx={700} ry={200} fill="#f2f8ff" />
  </g>
);

/** へや（かべ と ゆか）。まどの そとは ゆき */
export const RoomBg: React.FC<{ frame: number; wall?: string }> = ({
  frame,
  wall = "#fff1dc",
}) => (
  <g>
    <rect width={1920} height={1080} fill={wall} />
    <rect y={860} width={1920} height={220} fill="#e8c9a0" />
    <rect y={850} width={1920} height={14} fill="#d2ad80" />
    {/* まど */}
    <rect x={1460} y={130} width={340} height={300} rx={24} fill="#cfe6ff" stroke={INK} strokeWidth={8} />
    {new Array(8).fill(0).map((_, i) => (
      <circle
        key={i}
        cx={1480 + ((i * 97) % 300) + Math.sin(frame * 0.04 + i) * 8}
        cy={150 + ((i * 61 + frame * 1.2) % 260)}
        r={7 + (i % 3) * 2}
        fill="#fff"
      />
    ))}
    <line x1={1630} y1={130} x2={1630} y2={430} stroke={INK} strokeWidth={8} />
    <line x1={1460} y1={280} x2={1800} y2={280} stroke={INK} strokeWidth={8} />
  </g>
);

/* ---------- て ---------- */

type FingerSpec = { x: number; y: number; w: number; len: number; rot: number };
const FINGERS: FingerSpec[] = [
  { x: -92, y: -110, w: 56, len: 150, rot: -8 },
  { x: -30, y: -125, w: 58, len: 175, rot: -2 },
  { x: 34, y: -120, w: 58, len: 165, rot: 3 },
  { x: 92, y: -100, w: 52, len: 125, rot: 9 },
];
const THUMB: FingerSpec = { x: -140, y: 30, w: 60, len: 130, rot: -58 };

function fingerRect(f: FingerSpec, k: string, fill: string, stroke?: string) {
  return (
    <rect
      key={k}
      x={-f.w / 2}
      y={-f.len}
      width={f.w}
      height={f.len + 40}
      rx={f.w / 2}
      transform={`translate(${f.x} ${f.y}) rotate(${f.rot})`}
      fill={fill}
      stroke={stroke}
      strokeWidth={stroke ? 14 : 0}
    />
  );
}

/** ゆびさきの ほうへ t（0..1）すすんだ ところ */
function fingerPoint(f: FingerSpec, t: number): [number, number] {
  const a = (f.rot * Math.PI) / 180;
  const d = f.len * t;
  return [f.x + Math.sin(a) * d, f.y - Math.cos(a) * d];
}

/**
 * ひらいた て（てのひら）。まんなか = てのひら。
 * dry: カサカサ、crack: あかぎれ、wet: みずの しずく、cream: クリーム、mitten: てぶくろ
 */
export const Hand: React.FC<{
  x: number;
  y: number;
  s?: number;
  rot?: number;
  frame: number;
  dry?: number;
  crack?: number;
  wet?: number;
  cream?: number;
  mitten?: number;
}> = ({ x, y, s = 1, rot = 0, frame, dry = 0, crack = 0, wet = 0, cream = 0, mitten = 0 }) => {
  if (s <= 0) {
    return null;
  }
  const skin = mix(SKIN, DRY_SKIN, dry);
  const all = [...FINGERS, THUMB];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {/* りんかく（ふとい せん）→ なかみ の じゅんで かさねて、ひとつの かたちに */}
      <g>
        {all.map((f, i) => fingerRect(f, `o${i}`, INK, INK))}
        <rect x={-130} y={-140} width={260} height={290} rx={110} fill={INK} stroke={INK} strokeWidth={14} />
        <rect x={-80} y={120} width={160} height={140} rx={30} fill={INK} stroke={INK} strokeWidth={14} />
      </g>
      <g>
        {all.map((f, i) => fingerRect(f, `f${i}`, skin))}
        <rect x={-130} y={-140} width={260} height={290} rx={110} fill={skin} />
        <rect x={-80} y={120} width={160} height={150} rx={30} fill={skin} />
      </g>
      {/* てのひらの しわ */}
      <path d="M -95 -10 Q -10 30 90 -40" stroke="#e0a988" strokeWidth={6} fill="none" strokeLinecap="round" />
      <path d="M -60 70 Q 0 40 60 80" stroke="#e0a988" strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* ゆびの ふし */}
      {FINGERS.map((f, i) => {
        const [jx, jy] = fingerPoint(f, 0.55);
        return (
          <path
            key={i}
            d={`M ${jx - 14} ${jy} Q ${jx} ${jy + 6} ${jx + 14} ${jy}`}
            transform={`rotate(${f.rot} ${jx} ${jy})`}
            stroke="#e0a988"
            strokeWidth={5}
            fill="none"
            strokeLinecap="round"
          />
        );
      })}
      {/* カサカサ（しろい こな と こまかい すじ） */}
      {dry > 0
        ? new Array(18).fill(0).map((_, i) => {
            const px = ((i * 71) % 220) - 110;
            const py = ((i * 113) % 300) - 160;
            return (
              <g key={i} opacity={dry * 0.9}>
                <path
                  d={`M ${px - 12} ${py} l 8 -5 l 8 5 l 8 -5`}
                  stroke="#ffffff"
                  strokeWidth={4}
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
            );
          })
        : null}
      {/* あかぎれ（ゆびの ふしの よこ に あかい われめ） */}
      {crack > 0
        ? [0, 1, 2].map((i) => {
            const f = FINGERS[i];
            const [jx, jy] = fingerPoint(f, 0.42 + i * 0.08);
            const l = 26 * Math.min(1, crack * 1.4);
            return (
              <path
                key={i}
                d={`M ${jx - l} ${jy - 4} L ${jx - l / 3} ${jy + 4} L ${jx + l / 3} ${jy - 5} L ${jx + l} ${jy + 3}`}
                transform={`rotate(${f.rot} ${jx} ${jy})`}
                stroke={CRACK}
                strokeWidth={6 + crack * 3}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })
        : null}
      {/* みずの しずく */}
      {wet > 0
        ? new Array(9).fill(0).map((_, i) => {
            const px = ((i * 89) % 230) - 115;
            const py = ((i * 131) % 330) - 200;
            return (
              <g key={i} opacity={Math.min(1, wet * 9 - i)} transform={`translate(${px} ${py})`}>
                <path d="M 0 -16 Q 13 0 13 7 A 13 13 0 1 1 -13 7 Q -13 0 0 -16 Z" fill={WATER} stroke={INK} strokeWidth={3} />
              </g>
            );
          })
        : null}
      {/* クリーム（しろい つや） */}
      {cream > 0 ? (
        <g opacity={Math.min(1, cream)}>
          <rect x={-115} y={-120} width={230} height={250} rx={100} fill="#ffffff" opacity={0.45} />
          <path d="M -70 -80 Q -40 -110 -10 -90" stroke="#ffffff" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d="M 30 40 Q 60 20 80 40" stroke="#ffffff" strokeWidth={12} fill="none" strokeLinecap="round" />
          {FINGERS.map((f, i) => {
            const [tx, ty] = fingerPoint(f, 0.8);
            return <circle key={i} cx={tx - 10} cy={ty} r={8} fill="#ffffff" opacity={0.9} />;
          })}
        </g>
      ) : null}
      {/* てぶくろ（ミトン） */}
      {mitten > 0 ? (
        <g transform={`translate(0 ${(1 - mitten) * 500})`} opacity={Math.min(1, mitten * 1.5)}>
          <path
            d="M -150 270 L -150 -60 Q -150 -300 0 -300 Q 150 -300 150 -60 L 150 270 Z"
            fill="#ff7b9c"
            stroke={INK}
            strokeWidth={12}
            strokeLinejoin="round"
          />
          <ellipse cx={-185} cy={30} rx={60} ry={95} transform="rotate(-30 -185 30)" fill="#ff7b9c" stroke={INK} strokeWidth={12} />
          <rect x={-165} y={200} width={330} height={90} rx={30} fill="#ffffff" stroke={INK} strokeWidth={12} />
          {[-80, 0, 80].map((dx) => (
            <circle key={dx} cx={dx} cy={-110} r={20} fill="#ffffff" />
          ))}
          <path d="M -90 0 L 90 0" stroke="#ffffff" strokeWidth={14} strokeLinecap="round" strokeDasharray="1 34" />
        </g>
      ) : null}
      {/* ちょっと ゆれる キラキラ（クリーム の あと） */}
      {cream > 0.95
        ? [0, 1].map((i) => (
            <path
              key={i}
              transform={`translate(${-150 + i * 290} ${-220 + i * 60}) scale(${0.8 + 0.3 * Math.sin(frame * 0.3 + i)})`}
              d="M 0 -30 L 9 -9 L 30 0 L 9 9 L 0 30 L -9 9 L -30 0 L -9 -9 Z"
              fill="#ffe14d"
            />
          ))
        : null}
    </g>
  );
};

/* ---------- ゆび（よこから、ふしで まがる） ---------- */

/**
 * ゆびを よこから みた ところ。まんなか = ふし。
 * bend: まげぐあい（0..1）、crack: あかぎれの ふかさ（0..1）、dry: カサカサ
 */
export const SideFinger: React.FC<{
  x: number;
  y: number;
  s?: number;
  bend: number;
  crack: number;
  dry: number;
}> = ({ x, y, s = 1, bend, crack, dry }) => {
  const skin = mix(SKIN, DRY_SKIN, dry);
  const ang = bend * 55; // さきが したへ まがる
  const open = crack * 42;
  const depth = crack * 95;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* てのこう がわ（ねもと） */}
      <rect x={-520} y={-75} width={560} height={150} rx={60} fill={skin} stroke={INK} strokeWidth={10} />
      {/* ゆびさき がわ */}
      <g transform={`rotate(${ang} 0 0)`}>
        <rect x={-40} y={-72} width={400} height={144} rx={72} fill={skin} stroke={INK} strokeWidth={10} />
        <path d="M 300 -60 Q 345 -40 345 0" stroke="#ffffff" strokeWidth={10} fill="none" opacity={0.7} strokeLinecap="round" />
        <rect x={250} y={-72} width={90} height={30} rx={14} fill="#ffe9e0" stroke={INK} strokeWidth={6} />
      </g>
      {/* ふしの つなぎめ（まるく） */}
      <circle cx={0} cy={0} r={72} fill={skin} />
      {/* ふしの しわ */}
      {[-24, 0, 24].map((dx) => (
        <path key={dx} d={`M ${dx - 10} -62 Q ${dx} -48 ${dx + 10} -62`} stroke="#d9a07f" strokeWidth={5} fill="none" strokeLinecap="round" />
      ))}
      {/* カサカサ */}
      {new Array(10).fill(0).map((_, i) => (
        <path
          key={i}
          d={`M ${-440 + i * 80} ${-30 + (i % 3) * 25} l 10 -6 l 10 6`}
          stroke="#ffffff"
          strokeWidth={4}
          fill="none"
          opacity={dry}
          strokeLinecap="round"
        />
      ))}
      {/* あかぎれ: ふしの うえが ひっぱられて ぱっくり */}
      {crack > 0 ? (
        <g>
          <path
            d={`M ${-open} -74 L 0 ${-74 + depth} L ${open} -74 Z`}
            fill="#ff8a8a"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path d={`M ${-open * 0.4} ${-74 + depth * 0.5} L 0 ${-74 + depth}`} stroke={CRACK} strokeWidth={6} strokeLinecap="round" />
        </g>
      ) : null}
      {/* ひっぱられる やじるし */}
      {bend > 0.2 && crack <= 0 ? (
        <g opacity={Math.min(1, (bend - 0.2) * 3)} stroke="#3a86ff" strokeWidth={10} strokeLinecap="round" fill="none">
          <path d="M -40 -110 L -110 -110 M -90 -128 L -110 -110 L -90 -92" />
          <path d="M 40 -110 L 110 -110 M 90 -128 L 110 -110 L 90 -92" />
        </g>
      ) : null}
    </g>
  );
};

/* ---------- ひふの だんめん（レンガの バリア） ---------- */

type Brick = { x: number; y: number; w: number; h: number };
type Gap = { x: number; y: number; w: number; h: number; lane: boolean };

const ROWS = 3;
const COLS = 7;
const BRICK_H = 52;
const GAP = 14;

function layout(w: number): { bricks: Brick[]; gaps: Gap[] } {
  const bw = (w - GAP * (COLS + 1)) / COLS;
  const bricks: Brick[] = [];
  const gaps: Gap[] = [];
  for (let r = 0; r < ROWS; r++) {
    const y = GAP + r * (BRICK_H + GAP);
    const off = r % 2 === 1 ? bw / 2 + GAP / 2 : 0;
    let x = GAP - off;
    for (let c = 0; c <= COLS; c++) {
      const bx = Math.max(GAP, x);
      const bx2 = Math.min(w - GAP, x + bw);
      if (bx2 - bx > 10) {
        bricks.push({ x: bx, y, w: bx2 - bx, h: BRICK_H });
        if (bx2 < w - GAP - 1) {
          gaps.push({ x: bx2, y, w: GAP, h: BRICK_H, lane: r === 0 });
        }
      }
      x += bw + GAP;
    }
    if (r < ROWS - 1) {
      for (let c = 0; c < COLS; c++) {
        gaps.push({ x: GAP + c * (bw + GAP) - GAP / 2, y: y + BRICK_H, w: bw + GAP * 2, h: GAP, lane: false });
      }
    }
  }
  return { bricks, gaps };
}

/**
 * ひふの だんめん。x, y = バリアの ひだりうえ。
 * oil: すきまの あぶら（0..1）、moisture: なかの みず（0..1）、escape: みずが にげる いきおい（0..1）
 * wet: そとの みず、cream: クリームの ふた、soap: あわ、flake: バリアが めくれる、crack: われめ
 */
export const SkinWall: React.FC<{
  x: number;
  y: number;
  w?: number;
  s?: number;
  frame: number;
  oil: number;
  moisture: number;
  escape?: number;
  wet?: number;
  cream?: number;
  soap?: number;
  flake?: number;
  crack?: number;
}> = ({ x, y, w = 1100, s = 1, frame, oil, moisture, escape = 0, wet = 0, cream = 0, soap = 0, flake = 0, crack = 0 }) => {
  if (s <= 0) {
    return null;
  }
  const { bricks, gaps } = layout(w);
  const fill = mortarFill(gaps.length, oil);
  const barrierH = GAP + ROWS * (BRICK_H + GAP);
  const lowerH = 240;
  const lanes = gaps.map((g, i) => ({ g, i })).filter(({ g }) => g.lane);
  const brickColor = mix("#fff4ea", "#f3e3d3", flake);
  const nDrops = 14;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* したの やわらかい ところ（みずが たくさん） */}
      <rect x={0} y={barrierH} width={w} height={lowerH} rx={0} fill="#ffc6cf" />
      {new Array(nDrops).fill(0).map((_, i) => {
        const dx = ((i * 157) % (w - 80)) + 40;
        const dy = barrierH + 50 + ((i * 89) % (lowerH - 90));
        const vis = Math.min(1, Math.max(0, moisture * nDrops - i));
        const bob = Math.sin(frame * 0.08 + i) * 6;
        return vis > 0 ? (
          <g key={i} transform={`translate(${dx} ${dy + bob}) scale(${0.6 + vis * 0.4})`} opacity={vis}>
            <path d="M 0 -22 Q 17 0 17 9 A 17 17 0 1 1 -17 9 Q -17 0 0 -22 Z" fill={WATER} stroke={INK} strokeWidth={4} />
            <ellipse cx={-5} cy={6} rx={4} ry={6} fill="#fff" opacity={0.7} />
          </g>
        ) : null;
      })}
      {/* バリアの すきま（あぶらが ないと あく） */}
      <rect x={0} y={0} width={w} height={barrierH} fill="#b9a594" />
      {gaps.map((g, i) => (
        <rect key={i} x={g.x} y={g.y - (g.lane ? GAP : 0)} width={g.w} height={g.h + (g.lane ? GAP * 2 : 0)} fill={OIL} opacity={fill[i]} />
      ))}
      <rect x={0} y={0} width={w} height={GAP} fill={OIL} opacity={Math.min(1, oil * 1.3)} />
      {/* レンガ */}
      {bricks.map((b, i) => {
        const lift = flake * (i % 3 === 0 ? 1 : 0.3) * (b.y < GAP + 1 ? 1 : 0.2);
        return (
          <rect
            key={i}
            x={b.x}
            y={b.y - lift * 16}
            width={b.w}
            height={b.h}
            rx={12}
            fill={brickColor}
            stroke={INK}
            strokeWidth={5}
            transform={`rotate(${lift * (i % 2 ? 6 : -6)} ${b.x + b.w / 2} ${b.y + b.h})`}
          />
        );
      })}
      {/* われめ（あかぎれ） */}
      {crack > 0 ? (
        <g>
          <path
            d={`M ${w / 2 - crack * 90} -4 L ${w / 2 - crack * 14} ${crack * (barrierH + 120)} L ${w / 2 + crack * 14} ${crack * (barrierH + 120)} L ${w / 2 + crack * 90} -4 Z`}
            fill="#ffe7ef"
            stroke={INK}
            strokeWidth={6}
            strokeLinejoin="round"
          />
          <path
            d={`M ${w / 2 - crack * 14} ${crack * (barrierH + 120)} L ${w / 2 + crack * 14} ${crack * (barrierH + 120)}`}
            stroke={CRACK}
            strokeWidth={10}
            strokeLinecap="round"
          />
        </g>
      ) : null}
      {/* にげて いく みず（あいた すきまから うえへ） */}
      {lanes.map(({ g, i }, k) => {
        const on = escape > (k + 0.5) / lanes.length;
        const open = fill[i] < 0.5 || k === 0; // バリアが あっても すこしは にげる
        if (!on || !open) {
          return null;
        }
        const range = barrierH + 260;
        const phase = ((frame * (2.2 + escape * 2.5) + k * 53) % range) / range;
        const dy = barrierH + 30 - phase * range;
        return (
          <g key={`e${k}`} transform={`translate(${g.x + g.w / 2} ${dy}) scale(0.7)`} opacity={phase < 0.85 ? 1 : (1 - phase) / 0.15}>
            <path d="M 0 -22 Q 17 0 17 9 A 17 17 0 1 1 -17 9 Q -17 0 0 -22 Z" fill={WATER} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      {/* そとの みず（あらった あと） */}
      {wet > 0 ? (
        <g opacity={Math.min(1, wet)}>
          <rect x={0} y={-30} width={w} height={34} rx={14} fill={WATER} opacity={0.55} />
          {new Array(8).fill(0).map((_, i) => (
            <circle key={i} cx={60 + i * ((w - 120) / 7)} cy={-24 + Math.sin(frame * 0.1 + i) * 4} r={18} fill={WATER} stroke={INK} strokeWidth={4} />
          ))}
        </g>
      ) : null}
      {/* クリームの ふた */}
      {cream > 0 ? (
        <g>
          <rect x={0} y={-48 * cream} width={w * Math.min(1, cream * 1.4)} height={48 * cream + 6} rx={22} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <path d={`M 40 ${-32 * cream} L ${Math.min(w - 40, 40 + 300 * cream)} ${-32 * cream}`} stroke="#e9f4ff" strokeWidth={10} strokeLinecap="round" />
        </g>
      ) : null}
      {/* あわ（せっけん）: あぶらを つれて うえへ */}
      {soap > 0
        ? new Array(10).fill(0).map((_, i) => {
            const bx = 50 + ((i * 113) % (w - 100));
            const rise = ((frame * 1.6 + i * 37) % 220) / 220;
            return (
              <g key={`b${i}`} opacity={soap * (1 - rise)} transform={`translate(${bx + Math.sin(frame * 0.07 + i) * 14} ${-20 - rise * 200})`}>
                <circle r={26 + (i % 3) * 8} fill="#ffffff" fillOpacity={0.55} stroke="#9ad0ff" strokeWidth={5} />
                <circle r={9} cx={6} cy={4} fill={OIL} />
              </g>
            );
          })
        : null}
      {/* りんかく */}
      <rect x={0} y={0} width={w} height={barrierH + lowerH} fill="none" stroke={INK} strokeWidth={8} />
    </g>
  );
};

/* ---------- くうきの くもさん ---------- */

export const AirPuff: React.FC<{
  x: number;
  y: number;
  s: number;
  frame: number;
  mood?: Mood;
  color?: string;
  suck?: number; // 0..1 みずを すいとる
}> = ({ x, y, s, frame, mood = "smile", color = "#e9f6ff", suck = 0 }) => {
  if (s <= 0) {
    return null;
  }
  const breathe = 1 + Math.sin(frame * 0.12) * 0.03 + suck * Math.max(0, Math.sin(frame * 0.25)) * 0.05;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * breathe})`}>
      <g fill={color} stroke={INK} strokeWidth={8}>
        <ellipse cx={0} cy={30} rx={170} ry={70} />
        <circle cx={-90} cy={0} r={70} />
        <circle cx={0} cy={-40} r={90} />
        <circle cx={95} cy={0} r={65} />
      </g>
      <g fill={color}>
        <ellipse cx={0} cy={30} rx={160} ry={62} />
        <circle cx={-90} cy={0} r={62} />
        <circle cx={0} cy={-40} r={82} />
        <circle cx={95} cy={0} r={57} />
      </g>
      <g transform="translate(0 0)">
        <Face r={80} frame={frame} mood={suck > 0.5 ? "wow" : mood} />
      </g>
    </g>
  );
};

/* ---------- コップ（くうきが もてる みずの りょう） ---------- */

export const Cup: React.FC<{
  x: number;
  y: number; // そこの たかさ
  w: number;
  cap: number; // コップの たかさ（px）
  water: number; // みずの たかさ（px）
  color: string;
  s?: number;
  frame: number;
}> = ({ x, y, w, cap, water, color, s = 1, frame }) => {
  if (s <= 0) {
    return null;
  }
  const wv = Math.min(water, cap);
  const wave = Math.sin(frame * 0.12) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-cap} width={w} height={cap} rx={20} fill={color} opacity={0.35} />
      {wv > 0 ? (
        <path
          d={`M ${-w / 2 + 8} ${-wv + wave} Q 0 ${-wv - wave} ${w / 2 - 8} ${-wv + wave} L ${w / 2 - 8} -8 Q ${w / 2 - 8} -8 ${w / 2 - 20} -8 L ${-w / 2 + 20} -8 Q ${-w / 2 + 8} -8 ${-w / 2 + 8} -20 Z`}
          fill={WATER}
        />
      ) : null}
      <rect x={-w / 2} y={-cap} width={w} height={cap} rx={20} fill="none" stroke={INK} strokeWidth={9} />
      <path d={`M ${-w / 2 + 26} ${-cap + 30} L ${-w / 2 + 26} -30`} stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

/* ---------- おんどけい ---------- */

export const Thermo: React.FC<{ x: number; y: number; s: number; level: number }> = ({ x, y, s, level }) => {
  if (s <= 0) {
    return null;
  }
  const color = mix("#5ab4ff", "#ff6b4a", level);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-22} y={-170} width={44} height={180} rx={22} fill="#ffffff" stroke={INK} strokeWidth={7} />
      <rect x={-10} y={-150 + (1 - level) * 120} width={20} height={150 - (1 - level) * 120 + 10} rx={10} fill={color} />
      <circle cx={0} cy={30} r={38} fill={color} stroke={INK} strokeWidth={7} />
    </g>
  );
};

/* ---------- だんぼう（エアコン） ---------- */

export const Heater: React.FC<{ x: number; y: number; s: number; frame: number; on: number }> = ({ x, y, s, frame, on }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-210} y={-70} width={420} height={140} rx={34} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <rect x={-170} y={30} width={340} height={18} rx={9} fill="#d7e3ee" />
      <circle cx={160} cy={-30} r={10} fill={on > 0.5 ? "#ff6b4a" : "#9aa"} />
      {[0, 1, 2].map((i) => {
        const p = ((frame * 0.02 + i / 3) % 1);
        return (
          <path
            key={i}
            d={`M ${-120 + i * 120} ${90 + p * 160} q 20 30 0 60 q -20 30 0 60`}
            stroke="#ff9a5a"
            strokeWidth={12}
            fill="none"
            strokeLinecap="round"
            opacity={on * (1 - p)}
          />
        );
      })}
    </g>
  );

/* ---------- かしつき ---------- */

export const Humidifier: React.FC<{ x: number; y: number; s: number; frame: number }> = ({ x, y, s, frame }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1, 2, 3].map((i) => {
        const p = (frame * 0.012 + i / 4) % 1;
        return (
          <circle key={i} cx={Math.sin(p * 6 + i) * 30} cy={-150 - p * 260} r={30 + p * 50} fill="#ffffff" opacity={0.9 * (1 - p)} stroke="#cfe6ff" strokeWidth={4} />
        );
      })}
      <rect x={-90} y={-150} width={180} height={200} rx={60} fill="#9ee3c8" stroke={INK} strokeWidth={8} />
      <rect x={-30} y={-170} width={60} height={30} rx={12} fill="#ffffff" stroke={INK} strokeWidth={7} />
      <path d="M 0 -100 Q 30 -60 30 -40 A 30 30 0 1 1 -30 -40 Q -30 -60 0 -100 Z" fill={WATER} stroke={INK} strokeWidth={5} />
    </g>
  );

/* ---------- じゃぐち と みず ---------- */

export const Faucet: React.FC<{ x: number; y: number; s: number; frame: number; flow: number; warm?: number }> = ({
  x,
  y,
  s,
  frame,
  flow,
  warm = 0,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {flow > 0 ? (
        <g opacity={flow}>
          <rect x={-26} y={40} width={52} height={360} rx={26} fill={mix(WATER, "#ffb38a", warm)} opacity={0.75} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={-8} y={60 + ((frame * 9 + i * 90) % 340)} width={16} height={40} rx={8} fill="#ffffff" opacity={0.7} />
          ))}
        </g>
      ) : null}
      <rect x={-300} y={-60} width={330} height={70} rx={30} fill="#c9d6e3" stroke={INK} strokeWidth={8} />
      <rect x={-50} y={-60} width={100} height={110} rx={30} fill="#c9d6e3" stroke={INK} strokeWidth={8} />
      <rect x={-140} y={-130} width={60} height={80} rx={14} fill="#c9d6e3" stroke={INK} strokeWidth={8} />
      <rect x={-190} y={-150} width={160} height={40} rx={20} fill={mix("#7fc8ff", "#ff8a6a", warm)} stroke={INK} strokeWidth={8} />
    </g>
  );

/* ---------- タオル ---------- */

export const Towel: React.FC<{ x: number; y: number; s: number; rot?: number }> = ({ x, y, s, rot = 0 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-170} y={-120} width={340} height={240} rx={40} fill="#ffb3c7" stroke={INK} strokeWidth={9} />
      {[-60, 0, 60].map((dy) => (
        <path key={dy} d={`M -140 ${dy} L 140 ${dy}`} stroke="#ffffff" strokeWidth={10} strokeLinecap="round" opacity={0.75} />
      ))}
      {new Array(10).fill(0).map((_, i) => (
        <line key={i} x1={-150 + i * 33} y1={120} x2={-150 + i * 33} y2={140} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
  );

/* ---------- クリーム の チューブ ---------- */

export const CreamTube: React.FC<{ x: number; y: number; s: number; rot?: number; squeeze?: number }> = ({
  x,
  y,
  s,
  rot = 0,
  squeeze = 0,
}) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d={`M -70 -200 L 70 -200 L ${60 - squeeze * 25} 80 L ${-60 + squeeze * 25} 80 Z`}
        fill="#8ecae6"
        stroke={INK}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <rect x={-80} y={-220} width={160} height={34} rx={10} fill="#5aa9d6" stroke={INK} strokeWidth={8} />
      <rect x={-34} y={80} width={68} height={40} rx={8} fill="#ffffff" stroke={INK} strokeWidth={8} />
      <rect x={-24} y={118} width={48} height={50} rx={12} fill="#ff8fa3" stroke={INK} strokeWidth={8} />
      <circle cx={0} cy={-80} r={34} fill="#ffffff" />
      <path d="M -14 -82 Q 0 -60 14 -82" stroke="#ff8fa3" strokeWidth={6} fill="none" strokeLinecap="round" />
      {squeeze > 0 ? (
        <path
          d={`M -22 170 Q -30 ${170 + squeeze * 90} 0 ${180 + squeeze * 100} Q 30 ${170 + squeeze * 90} 22 170 Z`}
          fill="#ffffff"
          stroke={INK}
          strokeWidth={6}
        />
      ) : null}
    </g>
  );

/* ---------- あせ・あぶら の しずく ---------- */

export const Blob: React.FC<{ x: number; y: number; s: number; color: string; frame: number }> = ({ x, y, s, color, frame }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y + Math.sin(frame * 0.1 + x) * 6}) scale(${s})`}>
      <path d="M 0 -60 Q 46 0 46 24 A 46 46 0 1 1 -46 24 Q -46 0 0 -60 Z" fill={color} stroke={INK} strokeWidth={7} />
      <ellipse cx={-15} cy={18} rx={9} ry={14} fill="#fff" opacity={0.6} />
    </g>
  );
