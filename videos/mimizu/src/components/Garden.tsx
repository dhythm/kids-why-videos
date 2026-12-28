import React from "react";
import { mix } from "../lib/color";

const INK = "#2b2b4a";

/** そら・くさ・つち の だんめん。groundY が じめんの たかさ */
export const GardenBg: React.FC<{
  groundY?: number;
  sky?: string;
  soil?: string;
  rainbow?: number;
  fluffy?: number; // つちの ふかふか ぐあい（0..1）
  wet?: number; // つちの しめり（0..1、したから あおく なる）
}> = ({ groundY = 760, sky = "#bfe6ff", soil = "#a8744f", rainbow = 0, fluffy = 0, wet = 0 }) => {
  const soilC = mix(soil, "#8a5a3a", wet * 0.5);
  return (
    <g>
      <rect width={1920} height={groundY} fill={sky} />
      {rainbow > 0 ? (
        <g opacity={rainbow} fill="none" strokeWidth={34}>
          {["#ff8fa3", "#ffc36b", "#ffe66d", "#9be38b", "#7fc8ff", "#b49cff"].map((c, i) => (
            <path key={c} d={`M ${260 + i * 34} ${groundY} A ${700 - i * 34} ${560 - i * 34} 0 0 1 ${1660 - i * 34} ${groundY}`} stroke={c} />
          ))}
        </g>
      ) : null}
      {/* くも */}
      {[
        [300, 170, 1],
        [1500, 130, 1.2],
        [1000, 230, 0.8],
      ].map(([cx, cy, k], i) => (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${k})`} fill="#ffffff" opacity={0.9}>
          <ellipse cx={0} cy={0} rx={110} ry={44} />
          <ellipse cx={-50} cy={-26} rx={56} ry={44} />
          <ellipse cx={40} cy={-34} rx={64} ry={52} />
        </g>
      ))}
      <rect y={groundY} width={1920} height={1080 - groundY} fill={soilC} />
      {/* つちの つぶ */}
      {new Array(40).fill(0).map((_, i) => {
        const px = (i * 397) % 1920;
        const py = groundY + 40 + ((i * 211) % Math.max(60, 1080 - groundY - 40));
        return <ellipse key={i} cx={px} cy={py} rx={10 + (i % 3) * 6} ry={7 + (i % 2) * 4} fill={mix(soilC, "#6e4429", 0.5)} opacity={0.6} />;
      })}
      {fluffy > 0
        ? new Array(50).fill(0).map((_, i) => (
            <circle
              key={`f${i}`}
              cx={(i * 263 + 80) % 1920}
              cy={groundY + 30 + ((i * 157) % Math.max(60, 1080 - groundY - 40))}
              r={9}
              fill="#d9a77a"
              opacity={fluffy * 0.8}
            />
          ))
        : null}
      {wet > 0
        ? (() => {
            const top = 1080 - (1080 - groundY) * wet;
            let d = `M 0 1080 L 0 ${top}`;
            for (let x = 0; x <= 1920; x += 120) {
              d += ` Q ${x + 60} ${top - 18} ${x + 120} ${top}`;
            }
            d += " L 1920 1080 Z";
            return (
              <g>
                <path d={d} fill="#7fc8ff" opacity={0.6} />
                {new Array(14).fill(0).map((_, i) => (
                  <circle key={`w${i}`} cx={(i * 337 + 60) % 1920} cy={top + 40 + ((i * 97) % Math.max(40, 1080 - top - 60))} r={8 + (i % 3) * 4} fill="#ffffff" opacity={0.5} />
                ))}
              </g>
            );
          })()
        : null}
      {/* くさ */}
      <rect y={groundY - 18} width={1920} height={30} fill="#7cc864" />
      {new Array(48).fill(0).map((_, i) => (
        <path key={`g${i}`} d={`M ${i * 40 + 6} ${groundY - 10} q 8 -40 18 -46 q -2 30 6 46 Z`} fill="#6bb855" />
      ))}
    </g>
  );
};

/** あめ */
export const Rain: React.FC<{ frame: number; amount?: number; bottom?: number }> = ({ frame, amount = 1, bottom = 1080 }) => {
  if (amount <= 0) {
    return null;
  }
  return (
    <g opacity={amount}>
      {new Array(46).fill(0).map((_, i) => {
        const x = (i * 431) % 1920;
        const speed = 18 + (i % 5) * 3;
        const y = ((frame * speed + i * 173) % (bottom + 100)) - 80;
        return <path key={i} d={`M ${x} ${y} q -6 18 0 30 q 6 -12 0 -30 Z`} fill="#6ec6ff" stroke={INK} strokeWidth={2} opacity={0.85} />;
      })}
    </g>
  );
};

/** にこにこ おひさま */
export const Sun: React.FC<{ x: number; y: number; s: number; frame: number; hot?: boolean }> = ({ x, y, s, frame, hot = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${frame * 0.6})`}>
    {new Array(10).fill(0).map((_, i) => (
      <path key={i} d="M -16 -110 L 0 -150 L 16 -110 Z" fill={hot ? "#ff9f43" : "#ffd84d"} stroke={INK} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${i * 36})`} />
    ))}
    <circle r={95} fill={hot ? "#ffb347" : "#ffe14d"} stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${-frame * 0.6})`}>
      {[-1, 1].map((d) => (
        <path key={d} d={`M ${d * 34 - 12} -8 Q ${d * 34} -22 ${d * 34 + 12} -8`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      ))}
      {[-1, 1].map((d) => (
        <ellipse key={`c${d}`} cx={d * 55} cy={20} rx={16} ry={10} fill="#ff8f6b" opacity={0.6} />
      ))}
      <path d="M -22 20 Q 0 44 22 20" stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

/** おちば（bite: たべられた ぶん 0..1） */
export const Leaf: React.FC<{ x: number; y: number; s: number; rotate?: number; color?: string; bite?: number }> = ({
  x,
  y,
  s,
  rotate = 0,
  color = "#f0a04b",
  bite = 0,
}) => {
  const clip = 1 - bite;
  if (clip <= 0.02) {
    return null;
  }
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s * (0.4 + 0.6 * clip)})`}>
      <path d="M -90 0 Q -40 -60 50 -40 Q 90 -20 100 0 Q 90 20 50 40 Q -40 60 -90 0 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -90 0 L 96 0 M -20 0 L 10 -30 M -20 0 L 10 30 M 30 0 L 55 -24 M 30 0 L 55 24" stroke={mix(color, "#7a4a1c", 0.5)} strokeWidth={4} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** ミミズの うんち（ころころ の つち。かわいく） */
export const Poop: React.FC<{ x: number; y: number; s: number; frame: number; sparkle?: number }> = ({ x, y, s, frame, sparkle = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[
      [-34, 0, 22],
      [0, -6, 26],
      [34, 2, 20],
      [-14, -32, 18],
      [18, -34, 17],
    ].map(([cx, cy, r], i) => (
      <circle key={i} cx={cx} cy={cy} r={r} fill="#8c5a3c" stroke={INK} strokeWidth={4} />
    ))}
    {[
      [-40, -6],
      [-4, -14],
      [28, -4],
    ].map(([cx, cy], i) => (
      <circle key={`h${i}`} cx={cx} cy={cy} r={5} fill="#ffffff" opacity={0.5} />
    ))}
    {sparkle > 0
      ? [
          [-70, -50],
          [70, -60],
          [0, -90],
        ].map(([cx, cy], i) => (
          <path
            key={`s${i}`}
            d="M 0 -18 Q 3 -3 18 0 Q 3 3 0 18 Q -3 3 -18 0 Q -3 -3 0 -18 Z"
            transform={`translate(${cx} ${cy}) scale(${sparkle * (0.8 + 0.3 * Math.sin(frame * 0.3 + i))})`}
            fill="#ffe14d"
            stroke={INK}
            strokeWidth={3}
          />
        ))
      : null}
  </g>
);

/** トンネル（progress で ほった ぶん だけ みえる） */
export const Tunnel: React.FC<{ d: string; progress: number; width?: number; color?: string }> = ({ d, progress, width = 70, color = "#6e4429" }) => (
  <g>
    <path d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${Math.max(0.0001, progress)} 2`} />
    <path
      d={d}
      stroke={mix(color, "#000000", 0.25)}
      strokeWidth={width * 0.35}
      fill="none"
      strokeLinecap="round"
      pathLength={1}
      strokeDasharray={`${Math.max(0.0001, progress)} 2`}
      opacity={0.4}
    />
  </g>
);

/** みずの つぶ */
export const Drop: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 -30 Q 22 0 18 12 Q 12 28 0 28 Q -12 28 -18 12 Q -22 0 0 -30 Z" fill="#6ec6ff" stroke={INK} strokeWidth={4} />
    <ellipse cx={-6} cy={6} rx={4} ry={7} fill="#ffffff" opacity={0.7} />
  </g>
);

/** くうきの あわ（にこにこ） */
export const Air: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={24} fill="#e9f7ff" stroke="#7fc8ff" strokeWidth={5} />
    <circle cx={-8} cy={-8} r={6} fill="#ffffff" />
  </g>
);

/** にんじん（grow: 0..1）。(x, y) は じめんの いち */
export const Carrot: React.FC<{ x: number; y: number; s: number; grow: number }> = ({ x, y, s, grow }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <g transform={`scale(${grow})`}>
      {[-30, 0, 30].map((a) => (
        <path key={a} d="M 0 0 Q -14 -60 0 -110 Q 14 -60 0 0 Z" fill="#6bb855" stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />
      ))}
      <path d="M -40 0 Q -36 120 0 210 Q 36 120 40 0 Z" fill="#ff9248" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[50, 100, 150].map((yy) => (
        <path key={yy} d={`M ${-30 + yy * 0.12} ${yy} l 18 4`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
      ))}
    </g>
  </g>
);

/** おはな（grow: 0..1）。(x, y) は じめんの いち */
export const Flower: React.FC<{ x: number; y: number; s: number; grow: number; color?: string; frame: number }> = ({
  x,
  y,
  s,
  grow,
  color = "#ff8fb1",
  frame,
}) => {
  const h = 40 + 180 * grow;
  const bloom = Math.max(0, (grow - 0.5) * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(frame * 0.05) * 3})`}>
      <path d={`M 0 0 L 0 ${-h}`} stroke="#4f9e3a" strokeWidth={10} strokeLinecap="round" />
      <path d={`M 0 ${-h * 0.4} q 40 -20 60 -60 q -50 10 -60 60 Z`} fill="#6bb855" stroke={INK} strokeWidth={4} />
      <g transform={`translate(0 ${-h}) scale(${bloom})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx={0} cy={-34} rx={24} ry={34} fill={color} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />
        ))}
        <circle r={22} fill="#ffe14d" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

/** めばえ（grow: 0..1） */
export const Sprout: React.FC<{ x: number; y: number; s: number; grow: number }> = ({ x, y, s, grow }) => (
  <g transform={`translate(${x} ${y}) scale(${s * grow})`}>
    <path d="M 0 0 L 0 -60" stroke="#4f9e3a" strokeWidth={8} strokeLinecap="round" />
    <path d="M 0 -56 q -50 -10 -60 -50 q 46 0 60 50 Z" fill="#7cc864" stroke={INK} strokeWidth={4} />
    <path d="M 0 -56 q 50 -10 60 -50 q -46 0 -60 50 Z" fill="#7cc864" stroke={INK} strokeWidth={4} />
  </g>
);

/** みちの アスファルト（かわいた みち） */
export const Road: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#b9b2aa" stroke={INK} strokeWidth={5} />
    {new Array(Math.floor(w / 160)).fill(0).map((_, i) => (
      <rect key={i} x={x + 40 + i * 160} y={y + h / 2 - 6} width={80} height={12} rx={6} fill="#ffffff" opacity={0.8} />
    ))}
  </g>
);

/** むしめがね（なかに こどもを えがく） */
export const Lens: React.FC<{ x: number; y: number; r: number; s: number; children: React.ReactNode; id: string }> = ({ x, y, r, s, children, id }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs>
      <clipPath id={id}>
        <circle r={r} />
      </clipPath>
    </defs>
    <path d={`M ${r * 0.7} ${r * 0.7} L ${r * 1.25} ${r * 1.25}`} stroke={INK} strokeWidth={56} strokeLinecap="round" />
    <path d={`M ${r * 0.7} ${r * 0.7} L ${r * 1.25} ${r * 1.25}`} stroke="#c97b4a" strokeWidth={42} strokeLinecap="round" />
    <circle r={r} fill="#fff8ec" />
    <g clipPath={`url(#${id})`}>{children}</g>
    <circle r={r} fill="none" stroke={INK} strokeWidth={30} />
    <circle r={r} fill="none" stroke="#ffd166" strokeWidth={20} />
  </g>
);

/** バツ と マル の しるし */
export const Mark: React.FC<{ x: number; y: number; s: number; ok?: boolean }> = ({ x, y, s, ok = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {ok ? (
      <circle r={50} fill="none" stroke="#ff5c8a" strokeWidth={18} />
    ) : (
      <path d="M -44 -44 L 44 44 M 44 -44 L -44 44" stroke="#4a7bff" strokeWidth={18} strokeLinecap="round" />
    )}
  </g>
);

/** め・はな・て・あし の かんたんな え */
export const BodyIcon: React.FC<{ kind: "eye" | "nose" | "hand" | "foot"; x: number; y: number; s: number }> = ({ kind, x, y, s }) => {
  const SKIN = "#ffdcc0";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={86} fill="#ffffff" stroke={INK} strokeWidth={6} />
      {kind === "eye" ? (
        <>
          <ellipse rx={52} ry={30} fill="#ffffff" stroke={INK} strokeWidth={6} />
          <circle r={20} fill={INK} />
          <circle cx={-7} cy={-7} r={6} fill="#ffffff" />
        </>
      ) : kind === "nose" ? (
        <path d="M -6 -44 Q -10 10 -30 24 Q -10 40 14 30 Q 34 22 22 10" fill={SKIN} stroke={INK} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />
      ) : kind === "hand" ? (
        <g fill={SKIN} stroke={INK} strokeWidth={5}>
          {[-30, -10, 10, 30].map((fx) => (
            <rect key={fx} x={fx - 8} y={-50} width={16} height={50} rx={8} />
          ))}
          <rect x={-40} y={-14} width={80} height={56} rx={26} />
          <rect x={30} y={-6} width={36} height={16} rx={8} transform="rotate(-30 30 0)" />
        </g>
      ) : (
        <g fill={SKIN} stroke={INK} strokeWidth={5}>
          <path d="M -24 -40 Q -34 30 -20 44 Q 10 54 40 40 Q 46 24 20 14 Q 18 -20 18 -40 Z" />
          {[-14, 2, 16, 28].map((tx, i) => (
            <circle key={tx} cx={tx} cy={52 - i * 3} r={7} />
          ))}
        </g>
      )}
    </g>
  );
};
