import React from "react";
import { Face, INK, Mood, SKIN } from "./Characters";

/* ---------- おとな（おかあさん・ひいおじいちゃん）。かおは こどもと おなじ 描きかた。まんなか = こし ---------- */
export type Who = "mom" | "grandpa";

const LOOK: Record<Who, { top: string; bottom: string; hair: string; shoe: string }> = {
  mom: { top: "#7cc6a4", bottom: "#f4e3c1", hair: "#4a2e22", shoe: "#8a5a44" },
  grandpa: { top: "#c98f5a", bottom: "#6f7d96", hair: "#f2f2f2", shoe: "#5a4636" },
};

const MomHair: React.FC<{ back?: boolean }> = ({ back }) =>
  back ? (
    // かたまで とどく ながい かみ（あたまの うしろ）
    <path
      d="M -94 -30 Q -126 50 -112 112 Q -104 140 -76 134 Q -60 128 -58 108 Q -54 92 -40 84 L 40 84 Q 54 92 58 108 Q 60 128 76 134 Q 104 140 112 112 Q 126 50 94 -30 Z"
      fill={LOOK.mom.hair}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
  ) : (
    <g>
    <path
      d="M -95 -4 Q -108 -116 0 -110 Q 108 -116 95 -4 Q 88 -50 56 -70 Q 4 -44 -50 -52 Q -82 -44 -95 -4 Z"
      fill={LOOK.mom.hair}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <ellipse cx={58} cy={-74} rx={18} ry={9} fill="#ffd166" stroke={INK} strokeWidth={4} transform="rotate(-25 58 -74)" />
    </g>
  );

const GrandpaHair: React.FC = () => (
  <g>
    {/* よこの しろい かみ */}
    {[-1, 1].map((d) => (
      <path
        key={d}
        d={`M ${d * 94} -10 Q ${d * 112} -52 ${d * 80} -70 Q ${d * 70} -36 ${d * 84} 10 Z`}
        fill={LOOK.grandpa.hair}
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
    ))}
    {/* ひかる おでこ */}
    <ellipse cx={-30} cy={-70} rx={16} ry={8} fill="#ffffff" opacity={0.7} transform="rotate(-20 -30 -70)" />
  </g>
);

/** まるい めがねと しろい ひげ（ひいおじいちゃん） */
const GrandpaFaceExtras: React.FC<{ r: number }> = ({ r }) => (
  <g>
    {[-1, 1].map((d) => (
      <circle key={d} cx={d * r * 0.31} cy={-r * 0.04} r={r * 0.2} fill="#ffffff" fillOpacity={0.25} stroke={INK} strokeWidth={4} />
    ))}
    <path d={`M ${-r * 0.11} ${-r * 0.04} Q 0 ${-r * 0.1} ${r * 0.11} ${-r * 0.04}`} stroke={INK} strokeWidth={4} fill="none" />
    <path
      d={`M ${-r * 0.24} ${r * 0.14} Q ${-r * 0.12} ${r * 0.04} 0 ${r * 0.12} Q ${r * 0.12} ${r * 0.04} ${r * 0.24} ${r * 0.14} Q ${r * 0.12} ${r * 0.2} 0 ${r * 0.16} Q ${-r * 0.12} ${r * 0.2} ${-r * 0.24} ${r * 0.14} Z`}
      fill="#ffffff"
      stroke={INK}
      strokeWidth={4}
      strokeLinejoin="round"
    />
  </g>
);

export const Adult: React.FC<{
  who: Who;
  x: number;
  y: number;
  s?: number;
  frame: number;
  mood?: Mood;
  pray?: boolean;
  wave?: number; // 0..1 みぎてを ふる
  reach?: number; // 0..1 ひだりてを したへ のばす（こどもと てを つなぐ）
  lift?: number; // 0..1 みぎてを まえに あげる（ひしゃくを もつ）
  blinkOffset?: number;
}> = ({ who, x, y, s = 1, frame, mood = "smile", pray = false, wave = 0, reach = 0, lift = 0, blinkOffset = 0 }) => {
  const c = LOOK[who];
  const bob = Math.sin(frame * 0.08 + blinkOffset) * 2.5;
  const tilt = Math.sin(frame * 0.05 + blinkOffset) * 1.6;
  const waveRot = Math.sin(frame * 0.3) * 16 * wave;
  const Arm: React.FC<{ d: 1 | -1; rot: number }> = ({ d, rot }) => (
    <g transform={`rotate(${rot} ${d * 64} -150)`}>
      <path d={`M ${d * 66} -150 L ${d * 74} -20`} stroke={INK} strokeWidth={44} strokeLinecap="round" />
      <path d={`M ${d * 66} -150 L ${d * 74} -20`} stroke={c.top} strokeWidth={34} strokeLinecap="round" />
      <circle cx={d * 75} cy={-2} r={19} fill={SKIN} stroke={INK} strokeWidth={5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      {/* あし */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={d * 32 - 19} y={60} width={38} height={150} rx={19} fill={who === "mom" ? SKIN : c.bottom} stroke={INK} strokeWidth={5} />
          <ellipse cx={d * 38} cy={214} rx={34} ry={16} fill={c.shoe} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {pray ? null : (
        <>
          <Arm d={-1} rot={10 + reach * 22} />
          <Arm d={1} rot={-10 - wave * 140 + waveRot - lift * 112} />
        </>
      )}
      {/* くび（おかあさんは かみの すきまから みえる。からだの うしろに おく） */}
      {who === "mom" ? <rect x={-22} y={-236} width={44} height={70} fill={SKIN} stroke={INK} strokeWidth={5} /> : null}
      {/* からだ */}
      {who === "mom" ? (
        <path
          d="M -58 -175 Q -78 -60 -96 120 Q 0 138 96 120 Q 78 -60 58 -175 Q 0 -192 -58 -175 Z"
          fill={c.top}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
      ) : (
        <g>
          <path d="M -62 -60 L -66 70 L 66 70 L 62 -60 Z" fill={c.bottom} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path
            d="M -64 -178 Q -84 -60 -74 40 Q 0 54 74 40 Q 84 -60 64 -178 Q 0 -194 -64 -178 Z"
            fill={c.top}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path d="M 0 -180 L 0 40" stroke={INK} strokeWidth={4} opacity={0.4} />
          {[-120, -70, -20].map((cy) => (
            <circle key={cy} cx={12} cy={cy} r={6} fill="#f7e2c4" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
      {who === "mom" ? <path d="M -30 -178 Q 0 -150 30 -178" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} /> : null}
      {pray ? (
        <>
          {[-1, 1].map((d) => (
            <g key={d}>
              <path d={`M ${d * 64} -150 Q ${d * 80} -70 ${d * 16} -96`} stroke={INK} strokeWidth={44} fill="none" strokeLinecap="round" />
              <path d={`M ${d * 64} -150 Q ${d * 80} -70 ${d * 16} -96`} stroke={c.top} strokeWidth={34} fill="none" strokeLinecap="round" />
            </g>
          ))}
          <path d="M -17 -92 Q -19 -142 0 -156 Q 19 -142 17 -92 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </>
      ) : null}
      {/* あたま */}
      <g transform={`rotate(${tilt} 0 -200) translate(0 -300)`}>
        {who === "mom" ? <MomHair back /> : null}
        {[-1, 1].map((d) => (
          <circle key={d} cx={d * 90} cy={8} r={16} fill={SKIN} stroke={INK} strokeWidth={5} />
        ))}
        <circle cx={0} cy={0} r={92} fill={SKIN} stroke={INK} strokeWidth={5} />
        {who === "mom" ? <MomHair /> : <GrandpaHair />}
        <g transform="translate(0 14)">
          <Face r={92} frame={frame} mood={mood} blinkOffset={blinkOffset + 23} />
          {who === "grandpa" ? <GrandpaFaceExtras r={92} /> : null}
        </g>
      </g>
    </g>
  );
};
