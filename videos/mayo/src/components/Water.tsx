import React from "react";
import { random } from "remotion";
import { Splash, surfaceArea, surfaceLine } from "../lib/water";
import { INK } from "./Things";

export type Box = { x0: number; x1: number; surface: number; floor: number };

/**
 * みず。children（みずの なかの もの）を はさんで、
 * うしろの みず → もの → てまえの うすい みず → すいめんの ひかり、の じゅんに かく。
 */
export const Water: React.FC<{
  id: string;
  box: Box;
  frame: number;
  splashes?: Splash[];
  children?: React.ReactNode;
}> = ({ id, box, frame, splashes = [], children }) => {
  const area = surfaceArea(
    box.x0,
    box.x1,
    box.surface,
    box.floor,
    frame,
    splashes,
  );
  const line = surfaceLine(box.x0, box.x1, box.surface, frame, splashes);
  const w = box.x1 - box.x0;
  const depth = box.floor - box.surface;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={area} />
        </clipPath>
        <linearGradient id={`${id}-grad`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a6e4ff" />
          <stop offset="0.55" stopColor="#6cc7f7" />
          <stop offset="1" stopColor="#3f9fe6" />
        </linearGradient>
        <linearGradient id={`${id}-ray`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity={0.3} />
          <stop offset="1" stopColor="#ffffff" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id}-grad)`} />
      {/* さしこむ ひかり */}
      <g clipPath={`url(#${id}-clip)`}>
        {[0.12, 0.34, 0.58, 0.82].map((k, i) => {
          const x = box.x0 + w * k + Math.sin(frame * 0.02 + i * 2) * 26;
          const top = 70 + i * 14 + Math.sin(frame * 0.04 + i) * 12;
          return (
            <path
              key={i}
              d={`M ${x} ${box.surface - 20} L ${x + top} ${box.surface - 20} L ${x + top - 130} ${box.surface + depth * 0.85} L ${x - 190} ${box.surface + depth * 0.85} Z`}
              fill={`url(#${id}-ray)`}
            />
          );
        })}
      </g>
      {children}
      {/* てまえの みず（なかの ものが あおく みえる） */}
      <path d={area} fill="#3fa9f5" opacity={0.15} />
      {/* そこの ゆらゆら ひかり */}
      <g clipPath={`url(#${id}-clip)`} opacity={0.35}>
        {new Array(7).fill(0).map((_, i) => {
          const x =
            box.x0 +
            ((i + 0.5) * w) / 7 +
            Math.sin(frame * 0.03 + i * 1.3) * 30;
          const len = 70 + Math.sin(frame * 0.05 + i * 2.1) * 26;
          return (
            <path
              key={i}
              d={`M ${x - len} ${box.floor - 12} q ${len} ${-14 - Math.sin(frame * 0.06 + i) * 6} ${len * 2} 0`}
              stroke="#e8fbff"
              strokeWidth={6}
              strokeLinecap="round"
              fill="none"
            />
          );
        })}
      </g>
      {/* ただよう ちいさな あわ */}
      <g clipPath={`url(#${id}-clip)`}>
        {new Array(10).fill(0).map((_, i) => {
          const sp = 0.6 + random(`${id}as${i}`) * 0.9;
          const period = depth / sp;
          const t = (frame + random(`${id}ap${i}`) * period) % period;
          const x =
            box.x0 +
            40 +
            random(`${id}ax${i}`) * (w - 80) +
            Math.sin(frame * 0.06 + i) * 8;
          return (
            <circle
              key={i}
              cx={x}
              cy={box.floor - t * sp}
              r={3 + random(`${id}ar${i}`) * 4}
              fill="none"
              stroke="#ffffff"
              strokeWidth={2.5}
              opacity={0.55}
            />
          );
        })}
      </g>
      {/* すいめん */}
      <path
        d={line}
        stroke="#ffffff"
        strokeWidth={8}
        strokeLinecap="round"
        fill="none"
        opacity={0.9}
      />
      <path
        d={line}
        transform="translate(0 12)"
        stroke="#e2f7ff"
        strokeWidth={4}
        strokeLinecap="round"
        strokeDasharray="60 90"
        strokeDashoffset={frame * 1.2}
        fill="none"
        opacity={0.55}
      />
    </g>
  );
};

/** ぽちゃん！の しぶき（start から 30 フレームくらい） */
export const SplashFx: React.FC<{
  x: number;
  y: number;
  start: number;
  frame: number;
  power?: number;
}> = ({ x, y, start, frame, power = 1 }) => {
  const t = frame - start;
  if (start < 0 || t < 0 || t > 34) {
    return null;
  }
  return (
    <g>
      {new Array(9).fill(0).map((_, i) => {
        const a = -Math.PI / 2 + (i - 4) * 0.27;
        const v = (11 + random(`sp${i}`) * 7) * power;
        const px = x + Math.cos(a) * v * t * 1.3;
        const py = y + Math.sin(a) * v * t + 0.55 * t * t;
        if (py > y + 6) {
          return null;
        }
        return (
          <ellipse
            key={i}
            cx={px}
            cy={py}
            rx={7 * power}
            ry={10 * power}
            fill="#bfeaff"
            stroke="#ffffff"
            strokeWidth={3}
          />
        );
      })}
    </g>
  );
};

/** あわ（start から わきあがって、すいめんで きえる） */
export const Bubbles: React.FC<{
  id: string;
  x: number;
  y: number;
  start: number;
  end?: number;
  frame: number;
  surface: number;
  count?: number;
  spread?: number;
  every?: number; // なんフレームごとに ひとつ でるか
}> = ({
  id,
  x,
  y,
  start,
  end,
  frame,
  surface,
  count = 12,
  spread = 30,
  every = 4,
}) => {
  if (start < 0 || frame < start) {
    return null;
  }
  return (
    <g>
      {new Array(count).fill(0).map((_, i) => {
        const born = start + i * every;
        if (end !== undefined && born > end) {
          return null;
        }
        const t = frame - born;
        if (t < 0) {
          return null;
        }
        const sp = 3.2 + random(`${id}bs${i}`) * 2.6;
        const by = y - t * sp;
        if (by < surface + 6) {
          return null;
        }
        const bx =
          x +
          (random(`${id}bx${i}`) - 0.5) * spread +
          Math.sin(t * 0.3 + i) * 7;
        const r = (5 + random(`${id}br${i}`) * 9) * Math.min(1, t / 5);
        return (
          <g key={i}>
            <circle
              cx={bx}
              cy={by}
              r={r}
              fill="#ffffff"
              fillOpacity={0.25}
              stroke="#ffffff"
              strokeWidth={3}
            />
            <circle
              cx={bx - r * 0.35}
              cy={by - r * 0.35}
              r={r * 0.22}
              fill="#fff"
            />
          </g>
        );
      })}
    </g>
  );
};

/** ガラスの すいそう（うしろ）。Water の まえに かく */
export const TankBack: React.FC<{ box: Box; top: number }> = ({ box, top }) => (
  <g>
    <ellipse
      cx={(box.x0 + box.x1) / 2}
      cy={box.floor + 24}
      rx={(box.x1 - box.x0) / 2 + 60}
      ry={20}
      fill="#000"
      opacity={0.12}
    />
    <rect
      x={box.x0 - 12}
      y={top}
      width={box.x1 - box.x0 + 24}
      height={box.floor - top + 12}
      rx={18}
      fill="#f3fbff"
      opacity={0.75}
    />
  </g>
);

/** ガラスの すいそう（てまえ）。Water の あとに かく */
export const TankFront: React.FC<{ box: Box; top: number }> = ({
  box,
  top,
}) => {
  const x0 = box.x0 - 12;
  const x1 = box.x1 + 12;
  const b = box.floor + 12;
  const d = `M ${x0} ${top} L ${x0} ${b - 18} Q ${x0} ${b} ${x0 + 18} ${b} L ${x1 - 18} ${b} Q ${x1} ${b} ${x1} ${b - 18} L ${x1} ${top}`;
  return (
    <g>
      <path
        d={d}
        stroke={INK}
        strokeWidth={20}
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={d}
        stroke="#dff5ff"
        strokeWidth={10}
        fill="none"
        strokeLinecap="round"
      />
      {/* ガラスの てかり */}
      <path
        d={`M ${x0 + 46} ${top + 40} L ${x0 + 46} ${top + 200}`}
        stroke="#ffffff"
        strokeWidth={12}
        strokeLinecap="round"
        opacity={0.6}
      />
      <path
        d={`M ${x0 + 46} ${top + 236} L ${x0 + 46} ${top + 270}`}
        stroke="#ffffff"
        strokeWidth={12}
        strokeLinecap="round"
        opacity={0.6}
      />
    </g>
  );
};

/** おふろの ふちは すいめんより これだけ うえ */
export const TUB_RIM = 120;

/** おふろ（うしろ）。Water の まえに かく */
export const TubBack: React.FC<{ box: Box }> = ({ box }) => (
  <g>
    <ellipse
      cx={(box.x0 + box.x1) / 2}
      cy={box.floor + 78}
      rx={(box.x1 - box.x0) / 2 + 90}
      ry={24}
      fill="#000"
      opacity={0.12}
    />
    <rect
      x={box.x0 - 50}
      y={box.surface - TUB_RIM - 10}
      width={box.x1 - box.x0 + 100}
      height={box.floor - box.surface + TUB_RIM + 70}
      rx={70}
      fill="#ffffff"
      stroke={INK}
      strokeWidth={8}
    />
    <rect
      x={box.x0}
      y={box.surface - TUB_RIM}
      width={box.x1 - box.x0}
      height={box.floor - box.surface + TUB_RIM}
      rx={10}
      fill="#eef9ff"
    />
  </g>
);

/** おふろ（てまえの ふち）。Water の あとに かく */
export const TubFront: React.FC<{ box: Box }> = ({ box }) => (
  <g>
    <rect
      x={box.x0}
      y={box.surface - TUB_RIM}
      width={box.x1 - box.x0}
      height={box.floor - box.surface + TUB_RIM}
      rx={10}
      fill="none"
      stroke={INK}
      strokeWidth={6}
      opacity={0.35}
    />
    <rect
      x={box.x0 - 90}
      y={box.surface - TUB_RIM - 44}
      width={box.x1 - box.x0 + 180}
      height={48}
      rx={24}
      fill="#ffffff"
      stroke={INK}
      strokeWidth={8}
    />
  </g>
);
