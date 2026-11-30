import React from "react";
import { Face, Mood } from "./Characters";
import { INK } from "./Things";
import { linksFormed } from "../lib/noodle";
import { mix } from "../lib/color";

export const NOODLE = "#fff4d6";
export const NOODLE_SHADE = "#f1dca8";
export const TSUYU = "#b86b2e";
const SKIN = "#ffd9b8";

/* ---------- うどん 1ぽん（てんの ならびを ふとい せんで えがく） ---------- */
export const NoodleLine: React.FC<{
  points: [number, number][];
  thickness: number;
  color?: string;
}> = ({ points, thickness, color = NOODLE }) => {
  if (points.length < 2) {
    return null;
  }
  const d = points
    .map(
      ([x, y], i) => `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`,
    )
    .join(" ");
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={thickness + 10} />
      <path d={d} stroke={color} strokeWidth={thickness} />
      <path
        d={d}
        stroke="#ffffff"
        strokeWidth={Math.max(2, thickness * 0.22)}
        opacity={0.6}
        transform={`translate(${-thickness * 0.18} ${-thickness * 0.18})`}
      />
    </g>
  );
};

/** (x1,y1) から (x2,y2) へ、すこし ゆれる うどん */
export function wavyPoints(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  amp: number,
  phase: number,
  n = 24,
): [number, number][] {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const w = Math.sin(t * Math.PI * 3 + phase) * amp * Math.sin(t * Math.PI);
    return [x1 + (x2 - x1) * t + nx * w, y1 + (y2 - y1) * t + ny * w];
  });
}

/* ---------- どんぶり ---------- */
export const Bowl: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  noodleThick?: number; // つゆの なかの うどんの ふとさ
  steam?: number; // 0..1
  topping?: boolean;
  soup?: string;
  level?: number; // 1 = つゆ いっぱい。へると つゆの めんが さがる
}> = ({
  x,
  y,
  s = 1,
  frame,
  noodleThick = 22,
  steam = 1,
  topping = true,
  soup = TSUYU,
  level = 1,
}) => {
  const drop = (1 - Math.min(1, Math.max(0, level))) * 130;
  // のびた うどんは ふとく、つゆいろに なる
  const fat = Math.min(1, Math.max(0, (noodleThick - 22) / 13));
  const noodleColor = mix(NOODLE, TSUYU, 0.32 * fat);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* ゆげ */}
      {steam > 0
        ? [-90, 0, 90].map((dx, i) => {
            const t = ((frame * 0.8 + i * 40) % 120) / 120;
            return (
              <path
                key={i}
                d={`M ${dx} ${-90 - t * 160} q 22 -30 0 -60 q -22 -30 0 -60`}
                stroke="#ffffff"
                strokeWidth={14}
                fill="none"
                strokeLinecap="round"
                opacity={steam * Math.sin(t * Math.PI) * 0.85}
              />
            );
          })
        : null}
      {/* うつわ */}
      <path
        d="M -250 -40 Q -240 170 0 175 Q 240 170 250 -40 Z"
        fill="#e85d4a"
        stroke={INK}
        strokeWidth={9}
        strokeLinejoin="round"
      />
      <path
        d="M -200 60 Q 0 110 200 60"
        stroke="#ffffff"
        strokeWidth={12}
        fill="none"
        opacity={0.85}
      />
      <rect
        x={-90}
        y={160}
        width={180}
        height={34}
        rx={14}
        fill="#c94634"
        stroke={INK}
        strokeWidth={8}
      />
      {/* つゆ */}
      <ellipse
        cx={0}
        cy={-40}
        rx={250}
        ry={62}
        fill="#fbe9d8"
        stroke={INK}
        strokeWidth={9}
      />
      <ellipse
        cx={0}
        cy={-34 + drop}
        rx={226 - drop * 0.5}
        ry={48 - drop * 0.12}
        fill={soup}
      />
      {/* うどん（つゆが へると、ふとった うどんが かおを だす） */}
      <g>
        {[0, 1, 2, 3, 4].map((i) => {
          const y0 = -58 + i * 11 + drop * 0.12;
          const pts: [number, number][] = Array.from({ length: 21 }, (_, k) => {
            const t = k / 20;
            return [
              -180 + t * 360,
              y0 + Math.sin(t * Math.PI * 4 + i * 1.3) * 9,
            ];
          });
          return (
            <NoodleLine
              key={i}
              points={pts}
              thickness={noodleThick * (0.7 + 0.5 * fat)}
              color={noodleColor}
            />
          );
        })}
      </g>
      {topping ? (
        <g>
          {/* かまぼこ */}
          <g transform={`translate(110 ${-52 + drop * 0.12}) rotate(-12)`}>
            <path
              d="M -42 14 Q -42 -28 0 -28 Q 42 -28 42 14 Z"
              fill="#ffffff"
              stroke={INK}
              strokeWidth={6}
            />
            <path
              d="M -42 14 Q -42 -28 0 -28 Q 42 -28 42 14"
              fill="none"
              stroke="#ff8fa3"
              strokeWidth={9}
            />
            <path
              d="M -14 4 q 14 -16 28 0"
              stroke="#ff8fa3"
              strokeWidth={6}
              fill="none"
            />
          </g>
          {/* ねぎ */}
          {[
            [-120, -40],
            [-90, -60],
            [-60, -30],
            [20, -66],
            [-150, -20],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy + drop * 0.12}
              r={11}
              fill="#9bd97c"
              stroke="#4f8a3a"
              strokeWidth={4}
            />
          ))}
        </g>
      ) : null}
    </g>
  );
};

/* ---------- おはし（てで もつ） ---------- */
export const Chopsticks: React.FC<{
  tipX: number;
  tipY: number;
  angle?: number; // ど
  open?: number; // 0..1 ひらく
}> = ({ tipX, tipY, angle = -20, open = 0 }) => (
  <g transform={`translate(${tipX} ${tipY}) rotate(${angle})`}>
    {[-1, 1].map((d) => (
      <g key={d} transform={`rotate(${d * (3 + open * 6)})`}>
        <rect
          x={-9}
          y={-470}
          width={18}
          height={470}
          rx={8}
          fill="#c98a4b"
          stroke={INK}
          strokeWidth={6}
        />
        <rect
          x={-9}
          y={-470}
          width={18}
          height={110}
          rx={8}
          fill="#8a5a2b"
          stroke={INK}
          strokeWidth={6}
        />
      </g>
    ))}
    {/* て */}
    <ellipse
      cx={0}
      cy={-330}
      rx={62}
      ry={52}
      fill={SKIN}
      stroke={INK}
      strokeWidth={7}
    />
    <path
      d="M -40 -350 Q -10 -330 -40 -310"
      stroke={INK}
      strokeWidth={5}
      fill="none"
      strokeLinecap="round"
    />
  </g>
);

/* ---------- ひっぱる て（グー） ---------- */
export const Fist: React.FC<{
  x: number;
  y: number;
  s?: number;
  flip?: boolean;
}> = ({ x, y, s = 1, flip = false }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <rect
      x={-150}
      y={-36}
      width={110}
      height={72}
      rx={30}
      fill="#8ecae6"
      stroke={INK}
      strokeWidth={7}
    />
    <circle cx={0} cy={0} r={56} fill={SKIN} stroke={INK} strokeWidth={7} />
    {[-24, 0, 24].map((dy) => (
      <path
        key={dy}
        d={`M 22 ${dy - 10} q 18 10 0 20`}
        stroke={INK}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
    ))}
  </g>
);

/* ---------- こむぎの なかま ---------- */
/** のびる こ（ピンク）。stretch で よこに のびる */
export const Nobi: React.FC<{
  x: number;
  y: number;
  s: number;
  frame: number;
  stretch?: number; // 1 = ふつう
  mood?: Mood;
  armsOut?: boolean;
}> = ({ x, y, s, frame, stretch = 1, mood = "smile", armsOut = false }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {armsOut ? (
        <g stroke="#e86a8f" strokeWidth={22} strokeLinecap="round">
          <line x1={-90 * stretch} y1={10} x2={-90 * stretch - 70} y2={-10} />
          <line x1={90 * stretch} y1={10} x2={90 * stretch + 70} y2={-10} />
        </g>
      ) : null}
      <rect
        x={-100 * stretch}
        y={-85 / Math.sqrt(stretch)}
        width={200 * stretch}
        height={170 / Math.sqrt(stretch)}
        rx={85 / Math.sqrt(stretch)}
        fill="#ffb3c8"
        stroke={INK}
        strokeWidth={8}
      />
      <Face r={75} frame={frame} mood={mood} blinkOffset={11} />
    </g>
  );

/** もどる こ（みずいろ）。ばねの あし で ぴょんぴょん */
export const Modo: React.FC<{
  x: number;
  y: number;
  s: number;
  frame: number;
  hop?: number; // 0..1 とぶ たかさ
  mood?: Mood;
  armsOut?: boolean;
}> = ({ x, y, s, frame, hop = 0, mood = "smile", armsOut = false }) => {
  if (s <= 0) {
    return null;
  }
  const lift = hop * 60;
  const coil = 70 + lift;
  const zig = Array.from(
    { length: 9 },
    (_, i) => `${i % 2 === 0 ? -30 : 30} ${30 + (coil / 8) * i}`,
  ).join(" L ");
  return (
    <g transform={`translate(${x} ${y - lift}) scale(${s})`}>
      <path
        d={`M 0 20 L ${zig}`}
        stroke="#4a7bd1"
        strokeWidth={12}
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {armsOut ? (
        <g stroke="#4a7bd1" strokeWidth={22} strokeLinecap="round">
          <line x1={-85} y1={-30} x2={-150} y2={-50} />
          <line x1={85} y1={-30} x2={150} y2={-50} />
        </g>
      ) : null}
      <circle
        cx={0}
        cy={-40}
        r={95}
        fill="#9fd3ff"
        stroke={INK}
        strokeWidth={8}
      />
      <g transform="translate(0 -40)">
        <Face r={80} frame={frame} mood={mood} blinkOffset={47} />
      </g>
    </g>
  );
};

/* ---------- グルテンの あみ ---------- */
function seeded(n: number): number[] {
  // きまった じゅんばんで つながる（Math.random は つかわない）
  const idx = Array.from({ length: n }, (_, i) => i);
  let s = 7;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = Math.floor((s / 233280) * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx;
}

export const Net: React.FC<{
  x: number;
  y: number;
  cols: number;
  rows: number;
  gap: number;
  knead: number; // 0..1 つながった わりあい
  frame: number;
  stretchX?: number; // よこに ひっぱる
  tight?: number; // 0..1 きゅっと しまる
  broken?: number; // 0..1 まんなかで きれる
  nodeR?: number;
}> = ({
  x,
  y,
  cols,
  rows,
  gap,
  knead,
  frame,
  stretchX = 1,
  tight = 0,
  broken = 0,
  nodeR = 34,
}) => {
  const g = gap * (1 - tight * 0.15);
  const sy = 1 / Math.sqrt(stretchX);
  const pos = (c: number, r: number): [number, number] => {
    const cx = (c - (cols - 1) / 2) * g * stretchX;
    const cy = (r - (rows - 1) / 2) * g * sy;
    const side = c < cols / 2 ? -1 : 1;
    return [
      cx + side * broken * gap * 0.6 + Math.sin(frame * 0.12 + c * 1.7 + r) * 4,
      cy + Math.cos(frame * 0.1 + r * 1.3 + c) * 4,
    ];
  };
  const links: [number, number, number, number][] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c < cols - 1) links.push([c, r, c + 1, r]);
      if (r < rows - 1) links.push([c, r, c, r + 1]);
    }
  }
  const order = seeded(links.length);
  const n = linksFormed(knead, links.length);
  const on = new Set(order.slice(0, n));
  const mid = (cols - 1) / 2;
  return (
    <g transform={`translate(${x} ${y})`}>
      {links.map(([c1, r1, c2, r2], i) => {
        if (!on.has(i)) return null;
        // まんなかを またぐ て は、きれると きえる
        if (broken > 0.05 && c1 < mid && c2 > mid) return null;
        const [ax, ay] = pos(c1, r1);
        const [bx, by] = pos(c2, r2);
        return (
          <line
            key={i}
            x1={ax}
            y1={ay}
            x2={bx}
            y2={by}
            stroke="#f2b33d"
            strokeWidth={14 + tight * 8}
            strokeLinecap="round"
          />
        );
      })}
      {Array.from({ length: rows * cols }, (_, k) => {
        const c = k % cols;
        const r = Math.floor(k / cols);
        const [px, py] = pos(c, r);
        const pink = (c + r) % 2 === 0;
        return (
          <g key={k} transform={`translate(${px} ${py})`}>
            <circle
              r={nodeR}
              fill={pink ? "#ffb3c8" : "#9fd3ff"}
              stroke={INK}
              strokeWidth={6}
            />
            <Face r={nodeR * 0.85} frame={frame} blinkOffset={k * 7} />
          </g>
        );
      })}
    </g>
  );
};

/* ---------- でんぷんの つぶ ---------- */
export const Starch: React.FC<{
  x: number;
  y: number;
  r: number;
  frame: number;
  mood?: Mood;
  k?: number;
}> = ({ x, y, r, frame, mood = "smile", k = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill="#fffdf4" stroke={INK} strokeWidth={6} />
    <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.18} fill="#ffffff" />
    <Face r={r * 0.8} frame={frame} mood={mood} blinkOffset={k * 13} />
  </g>
);

/* ---------- まるい のぞきまど ---------- */
export const Lens: React.FC<{
  id: string;
  x: number;
  y: number;
  r: number;
  s: number;
  bg?: string;
  children: React.ReactNode;
}> = ({ id, x, y, r, s, bg = "#fffaf0", children }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      <defs>
        <clipPath id={id}>
          <circle cx={x} cy={y} r={r} />
        </clipPath>
      </defs>
      <circle cx={x} cy={y} r={r} fill={bg} />
      <g clipPath={`url(#${id})`}>{children}</g>
      <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={14} />
      <circle
        cx={x}
        cy={y}
        r={r + 14}
        fill="none"
        stroke="#ffd166"
        strokeWidth={14}
      />
    </g>
  );

/* ---------- とけい（つゆに つけた じかん） ---------- */
export const Clock: React.FC<{
  x: number;
  y: number;
  s: number;
  minutes: number;
}> = ({ x, y, s, minutes }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={110} fill="#ffffff" stroke={INK} strokeWidth={10} />
      <path
        d={`M 0 0 L 0 -90 A 90 90 0 ${minutes % 60 > 30 ? 1 : 0} 1 ${Math.sin(((minutes % 60) / 60) * Math.PI * 2) * 90} ${-Math.cos(((minutes % 60) / 60) * Math.PI * 2) * 90} Z`}
        fill="#ffe14d"
        opacity={0.7}
      />
      {new Array(12).fill(0).map((_, i) => (
        <circle
          key={i}
          cx={Math.sin((i / 12) * Math.PI * 2) * 88}
          cy={-Math.cos((i / 12) * Math.PI * 2) * 88}
          r={6}
          fill={INK}
        />
      ))}
      <line
        x1={0}
        y1={0}
        x2={Math.sin((minutes / 60) * Math.PI * 2) * 80}
        y2={-Math.cos((minutes / 60) * Math.PI * 2) * 80}
        stroke={INK}
        strokeWidth={10}
        strokeLinecap="round"
      />
      <circle r={10} fill={INK} />
    </g>
  );
