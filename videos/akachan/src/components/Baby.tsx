import React from "react";
import { Face, Mood } from "./Characters";
import { babyShape, cordPath, cordPoint, Point } from "../lib/fetus";

export const INK = "#2b2b4a";
export const SKIN = "#ffdcc0";
const YOUNG = "#ffc9b8";

/** へその お。flow を いれると、えいよう（きいろ）と さんそ（あお）が to へ ながれる */
export const Cord: React.FC<{ from: Point; to: Point; width?: number; glow?: number; flow?: number }> = ({
  from,
  to,
  width = 20,
  glow = 0,
  flow,
}) => {
  const d = cordPath(from, to);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {glow > 0 ? <path d={d} stroke="#fff3a0" strokeWidth={width * 2.6} opacity={glow * 0.8} /> : null}
      <path d={d} stroke={INK} strokeWidth={width + 9} />
      <path d={d} stroke="#ffe3ea" strokeWidth={width} />
      <path d={d} stroke="#f2889f" strokeWidth={width * 0.32} strokeDasharray={`${width * 0.9} ${width * 0.9}`} />
      {flow !== undefined
        ? new Array(10).fill(0).map((_, i) => {
            const k = (flow + i / 10) % 1;
            const p = cordPoint(k, from, to);
            return (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={width * 0.72}
                fill={i % 2 === 0 ? "#ffd23f" : "#63c7ff"}
                stroke={INK}
                strokeWidth={width * 0.16}
                opacity={Math.min(1, Math.sin(k * Math.PI) * 4)}
              />
            );
          })
        : null}
    </g>
  );
};

/** あかちゃん（おなかの なかでは まるく なって いる）。まんなか = むね */
export const Baby: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  week?: number;
  mood?: Mood;
  rotate?: number;
  kick?: number; // 0..1 みぎあしを のばす
  suck?: number; // 0..1 ゆびを くわえる
  cord?: Point; // へその おの さき（あかちゃんの なかの 座標）
  cordGlow?: number;
  cordFlow?: number;
  diaper?: boolean;
  navel?: boolean;
}> = ({
  x,
  y,
  s = 1,
  frame,
  week = 40,
  mood = "happy",
  rotate = 0,
  kick = 0,
  suck = 0,
  cord,
  cordGlow = 0,
  cordFlow,
  diaper = false,
  navel = false,
}) => {
  const { body, limb } = babyShape(week);
  const skin = week < 14 ? YOUNG : SKIN;
  const bw = 74 * body;
  const bh = 92 * body;
  const by = 58 * body;
  const sway = Math.sin(frame * 0.07) * 4;
  const limbW = 36 * (0.6 + 0.4 * limb);
  const line = (d: string, w: number) => (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={INK} strokeWidth={w + 10} />
      <path d={d} stroke={skin} strokeWidth={w} />
    </g>
  );
  const leg = (side: 1 | -1) => {
    const k = side === 1 ? kick : 0;
    const hip = { x: side * bw * 0.55, y: by + bh * 0.62 };
    const knee = { x: side * (bw * 0.75 + 52 * limb + 24 * k), y: by + bh * 0.55 - 8 + sway * side * 0.5 + 6 * k };
    const foot = {
      x: side * (bw * 0.22 + 26 * limb) + k * 152,
      y: by + bh * 0.78 + 42 * limb - 46 * k + sway * side * 0.4,
    };
    return (
      <g key={`leg${side}`}>
        {line(`M ${hip.x} ${hip.y} Q ${knee.x + side * 10} ${knee.y} ${knee.x} ${knee.y + 14} Q ${knee.x - side * 4} ${foot.y} ${foot.x} ${foot.y}`, limbW)}
        <ellipse
          cx={foot.x - side * 6}
          cy={foot.y}
          rx={limbW * 0.72}
          ry={limbW * 0.56}
          fill={skin}
          stroke={INK}
          strokeWidth={5}
          transform={k > 0 ? `rotate(${80 * k} ${foot.x} ${foot.y})` : undefined}
        />
      </g>
    );
  };
  const arm = (side: 1 | -1) => {
    const sk = side === -1 ? suck : 0;
    const sh = { x: side * bw * 0.72, y: by - bh * 0.5 };
    const hand = {
      x: side * (bw * 0.5 + 30 * limb) * (1 - sk) + side * 14 * sk,
      y: (by + 4 + sway * side) * (1 - sk) - 22 * sk,
    };
    const elbow = { x: side * (bw * 0.8 + 46 * limb), y: by - 4 + 12 * limb };
    return (
      <g key={`arm${side}`}>
        {line(`M ${sh.x} ${sh.y} Q ${elbow.x} ${elbow.y} ${hand.x} ${hand.y}`, limbW * 0.82)}
        <circle cx={hand.x} cy={hand.y} r={limbW * 0.56} fill={skin} stroke={INK} strokeWidth={5} />
        {sk > 0.5 ? <ellipse cx={hand.x + 12} cy={hand.y - 14} rx={7} ry={12} fill={skin} stroke={INK} strokeWidth={4} /> : null}
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <ellipse cx={0} cy={by} rx={bw} ry={bh} fill={skin} stroke={INK} strokeWidth={5} />
      {/* あしと おなかの すきまを うめる */}
      <ellipse opacity={kick > 0 ? 0 : 1} cx={0} cy={by + bh * 0.82 + 12 * limb} rx={bw * 0.6 + 24 * limb} ry={bh * 0.2 + 14 * limb} fill={skin} />
      {diaper ? (
        <path
          d={`M ${-bw * 0.94} ${by + 30} Q 0 ${by + 50} ${bw * 0.94} ${by + 30} Q ${bw * 0.82} ${by + bh + 4} 0 ${by + bh + 6} Q ${-bw * 0.82} ${by + bh + 4} ${-bw * 0.94} ${by + 30} Z`}
          fill="#ffffff"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      ) : null}
      {navel ? <path d={`M -9 ${by + 8} Q 0 ${by + 20} 9 ${by + 8}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" /> : null}
      {leg(-1)}
      {leg(1)}
      {cord ? <Cord from={cord} to={{ x: 0, y: by + 14 }} glow={cordGlow} flow={cordFlow} width={18} /> : null}
      {suck > 0 ? null : arm(-1)}
      {arm(1)}
      {/* あたま */}
      <g transform={`translate(0 -72) rotate(${Math.sin(frame * 0.05) * 3})`}>
        {[-1, 1].map((d) => (
          <circle key={d} cx={d * 88} cy={14} r={16} fill={skin} stroke={INK} strokeWidth={5} />
        ))}
        <ellipse rx={92} ry={88} fill={skin} stroke={INK} strokeWidth={5} />
        {week >= 18 ? (
          <path d="M -8 -84 Q -22 -112 4 -112 Q 22 -108 12 -94" stroke="#5b3a29" strokeWidth={8} fill="none" strokeLinecap="round" />
        ) : null}
        <g transform="translate(0 14)">
          <Face r={88} frame={frame} mood={mood} />
        </g>
      </g>
      {suck > 0 ? arm(-1) : null}
    </g>
  );
};

/** まだ まめつぶ くらいの ころ（あたまが おおきく、まるまって いる）。heart は しんぞうの どきどき 0..1 */
export const Bean: React.FC<{ x: number; y: number; s?: number; frame: number; heart?: number }> = ({ x, y, s = 1, frame, heart = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.06) * 4}) scale(${s})`}>
    <path
      d="M -30 -150 C 70 -190 150 -110 120 -30 C 112 -2 92 12 100 40 C 112 92 70 160 -6 158 C -60 156 -92 120 -78 92 C -66 70 -36 92 -12 84 C 20 74 14 40 -8 26 C -36 14 -60 4 -84 -24 C -120 -70 -92 -130 -30 -150 Z"
      fill={YOUNG}
      stroke={INK}
      strokeWidth={6}
      strokeLinejoin="round"
    />
    {/* て・あしの め */}
    <ellipse cx={22} cy={36} rx={30} ry={17} fill="#ffd8ca" stroke={INK} strokeWidth={5} transform="rotate(24 22 36)" />
    <ellipse cx={34} cy={116} rx={28} ry={16} fill="#ffd8ca" stroke={INK} strokeWidth={5} transform="rotate(14 34 116)" />
    {/* め・ほっぺ・くち */}
    <circle cx={-32} cy={-72} r={13} fill={INK} />
    <circle cx={-36} cy={-77} r={5} fill="#ffffff" />
    <ellipse cx={-4} cy={-42} rx={16} ry={10} fill="#ff9db0" opacity={0.7} />
    <path d="M -66 -42 Q -54 -30 -42 -38" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
    {heart > 0 ? (
      <g transform={`translate(56 32) scale(${0.55 + heart * 0.28})`}>
        <Heart />
      </g>
    ) : null}
  </g>
);

export const Heart: React.FC<{ color?: string }> = ({ color = "#ff4d6d" }) => (
  <path
    d="M 0 36 C -62 -4 -42 -50 -14 -44 Q -2 -40 0 -26 Q 2 -40 14 -44 C 42 -50 62 -4 0 36 Z"
    fill={color}
    stroke={INK}
    strokeWidth={6}
    strokeLinejoin="round"
  />
);

/** ちいさな て。grow は おやゆびから こゆびまでの のびぐあい */
export const Hand: React.FC<{ x: number; y: number; s?: number; grow: number[]; frame: number }> = ({ x, y, s = 1, grow, frame }) => {
  const angles = [-62, -26, -4, 17, 40];
  const lens = [112, 150, 164, 150, 118];
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.sin(frame * 0.07) * 3}) scale(${s})`}>
      {[true, false].map((outline) => (
        <g key={String(outline)}>
          <path d="M 0 60 L 0 230" stroke={outline ? INK : YOUNG} strokeWidth={outline ? 124 : 108} strokeLinecap="round" />
          {angles.map((a, i) => {
            const len = 70 + lens[i] * grow[i];
            const r = (a * Math.PI) / 180;
            return (
              <line
                key={a}
                x1={Math.sin(r) * 40}
                y1={-Math.cos(r) * 40}
                x2={Math.sin(r) * len}
                y2={-Math.cos(r) * len}
                stroke={outline ? INK : YOUNG}
                strokeWidth={outline ? 68 : 52}
                strokeLinecap="round"
              />
            );
          })}
          <circle r={outline ? 112 : 104} fill={outline ? INK : YOUNG} />
        </g>
      ))}
      <path d="M -44 30 Q 0 54 44 24" stroke="#f0a090" strokeWidth={7} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** うまれた ばかりの あかちゃん（おくるみ）。cry は なきごえの 口の ひらき 0..1 */
export const Swaddle: React.FC<{ x: number; y: number; s?: number; frame: number; mood?: Mood; cry?: number; rotate?: number }> = ({
  x,
  y,
  s = 1,
  frame,
  mood = "happy",
  cry = 0,
  rotate = 0,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
    <path d="M -104 -50 Q -124 130 -52 214 Q 0 244 52 214 Q 124 130 104 -50 Z" fill="#fff4c9" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cy={-70} r={122} fill="#fff4c9" stroke={INK} strokeWidth={6} />
    <ellipse cy={-62} rx={92} ry={88} fill={SKIN} stroke={INK} strokeWidth={5} />
    <path d="M -8 -144 Q -20 -118 6 -116 Q 20 -118 14 -130" stroke="#5b3a29" strokeWidth={8} fill="none" strokeLinecap="round" />
    <g transform="translate(0 -50)">
      <Face r={88} frame={frame} mood={cry > 0 ? "ouch" : mood} />
      {cry > 0 ? <ellipse cy={28} rx={20 + cry * 6} ry={10 + cry * 18} fill="#c2445f" stroke={INK} strokeWidth={5} /> : null}
    </g>
    <path d="M -100 30 Q 10 70 70 190" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />
    {[[-40, 120], [20, 180], [60, 70]].map(([cx, cy]) => (
      <circle key={cx} cx={cx} cy={cy} r={10} fill="#ffb3c7" />
    ))}
  </g>
);
