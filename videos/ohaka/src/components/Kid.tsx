import React from "react";
import { Face, INK, Mood, SKIN } from "./Characters";

/* ---------- こども（まんなか = おなか）。あたまが おおきい 3とうしん ---------- */
export const Kid: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  mood?: Mood;
  armUp?: number; // 0..1 りょうてを あげる
  rotate?: number;
  shirt?: string;
  pants?: string;
  hair?: string;
  longHair?: boolean;
  raincoat?: boolean; // レインコートと ながぐつ
  boots?: string;
  pose?: "stand" | "bath";
  legs?: number; // bath: たちあがった ときの あしの ながさ（0 = すわって いる）
  pray?: boolean; // むねの まえで てを あわせる
}> = ({
  x,
  y,
  s = 1,
  frame,
  mood = "smile",
  armUp = 0,
  rotate = 0,
  shirt = "#ffd166",
  pants = "#3a86ff",
  hair = "#5b3a29",
  longHair = false,
  raincoat = false,
  boots = "#ff6b6b",
  pose = "stand",
  legs = 0,
  pray = false,
}) => {
  // ひだりうでは +、みぎうでは − に まわすと そとがわへ ひらく
  const arm = 20 + armUp * 128;
  const bob = Math.sin(frame * 0.12) * 3;
  const tilt = Math.sin(frame * 0.06) * 2;
  const Arm: React.FC<{ d: 1 | -1 }> = ({ d }) => (
    <g transform={`rotate(${-d * arm} ${d * 56} -44)`}>
      <path d={`M ${d * 60} -40 L ${d * 62} 40`} stroke={INK} strokeWidth={42} strokeLinecap="round" />
      <path d={`M ${d * 60} -40 L ${d * 62} 40`} stroke={shirt} strokeWidth={32} strokeLinecap="round" />
      <circle cx={d * 62} cy={56} r={19} fill={SKIN} stroke={INK} strokeWidth={5} />
    </g>
  );
  if (pose === "bath") {
    // くびの つけねが (0, 0)。あたまは まえの どうがと おなじ え
    return (
      <g transform={`translate(${x} ${y + bob}) rotate(${rotate}) scale(${s})`}>
        {legs > 0 ? (
          [-1, 1].map((d) => (
            <rect key={d} x={d * 30 - 22} y={200} width={44} height={50 + legs} rx={22} fill={SKIN} stroke={INK} strokeWidth={5} />
          ))
        ) : (
          /* ひざ（おゆの なか） */
          <ellipse cx={58} cy={215} rx={78} ry={52} fill={SKIN} stroke={INK} strokeWidth={5} />
        )}
        <path
          d="M -66 -6 Q -96 120 -70 220 Q -60 250 -20 250 L 20 250 Q 50 248 56 200 Q 90 100 66 -6 Q 0 -26 -66 -6 Z"
          fill={SKIN}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {[-1, 1].map((d) => (
          <path key={d} d={`M ${d * 70} 6 Q ${d * 96} 90 ${d * 74} 150`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        ))}
        {legs > 0 ? (
          /* たちあがった ときは こしに タオル */
          <g>
            <path d="M -86 130 Q 0 112 86 130 L 92 262 Q 0 280 -92 262 Z" fill="#ffffff" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M -88 236 Q 0 252 88 236" stroke="#7cc8ff" strokeWidth={10} fill="none" />
            <path d="M 40 128 L 56 262" stroke={INK} strokeWidth={4} opacity={0.4} />
          </g>
        ) : null}
        <g transform={`translate(0 -108) rotate(${tilt}) translate(0 165)`}>
          {[-1, 1].map((d) => <circle key={d} cx={d * 103} cy={-150} r={18} fill={SKIN} stroke={INK} strokeWidth={5} />)}
          <circle cx={0} cy={-165} r={105} fill={SKIN} stroke={INK} strokeWidth={5} />
          <path
            d="M -105 -162 Q -114 -284 0 -278 Q 114 -284 105 -162 Q 90 -208 56 -218 Q 42 -198 14 -210 Q -8 -192 -36 -212 Q -72 -208 -105 -162 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
          <path d="M -8 -274 Q 2 -312 30 -300 Q 12 -294 14 -272 Z" fill={hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <g transform="translate(0 -150)">
            <Face r={105} frame={frame} mood={mood} />
          </g>
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${rotate}) scale(${s})`}>
      {/* あし */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={d * 30 - 17} y={64} width={34} height={88} rx={17} fill={raincoat ? SKIN : pants} stroke={INK} strokeWidth={5} />
          {raincoat ? (
            <path
              d={`M ${d * 30 - 21} 112 L ${d * 30 + 21} 112 L ${d * 30 + 21} 150 Q ${d * 30 + (d > 0 ? 40 : 21)} 150 ${d * 30 + (d > 0 ? 40 : 21)} 164 Q ${d * 30 + (d > 0 ? 40 : 21)} 176 ${d * 30 + (d > 0 ? 28 : 21)} 176 L ${d * 30 - (d < 0 ? 28 : 21)} 176 Q ${d * 30 - (d < 0 ? 40 : 21)} 176 ${d * 30 - (d < 0 ? 40 : 21)} 164 Q ${d * 30 - (d < 0 ? 40 : 21)} 150 ${d * 30 - 21} 150 Z`}
              fill={boots}
              stroke={INK}
              strokeWidth={5}
              strokeLinejoin="round"
            />
          ) : (
            <ellipse cx={d * 34} cy={160} rx={30} ry={16} fill="#ffffff" stroke={INK} strokeWidth={5} />
          )}
        </g>
      ))}
      {/* うしろの かみ・フード */}
      <g transform={`rotate(${tilt} 0 -60)`}>
        {raincoat ? <circle cx={0} cy={-168} r={126} fill={shirt} stroke={INK} strokeWidth={5} /> : null}
        {longHair ? (
          <path
            d="M -110 -180 Q -134 -40 -92 -22 Q -60 -12 -40 -40 L 40 -40 Q 60 -12 92 -22 Q 134 -40 110 -180 Z"
            fill={hair}
            stroke={INK}
            strokeWidth={5}
            strokeLinejoin="round"
          />
        ) : null}
      </g>
      {pray ? null : (
        <>
          <Arm d={-1} />
          <Arm d={1} />
        </>
      )}
      {/* からだ（すそが ひろがる まるい かたち） */}
      <path
        d="M -52 -70 Q -86 30 -80 80 Q -78 96 -60 96 L 60 96 Q 78 96 80 80 Q 86 30 52 -70 Q 0 -90 -52 -70 Z"
        fill={shirt}
        stroke={INK}
        strokeWidth={5}
        strokeLinejoin="round"
      />
      {raincoat ? (
        <>
          <path d="M 0 -60 L 0 94" stroke={INK} strokeWidth={4} opacity={0.35} />
          {[-20, 20, 60].map((cy) => (
            <circle key={cy} cx={14} cy={cy} r={7} fill="#ffffff" stroke={INK} strokeWidth={4} />
          ))}
        </>
      ) : (
        <path d="M 30 22 h 30 v 22 q -15 14 -30 0 Z" fill="#ffffff" opacity={0.55} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      )}
      {pray
        ? [-1, 1].map((d) => (
            <g key={d}>
              <path d={`M ${d * 56} -44 Q ${d * 70} 10 ${d * 14} -6`} stroke={INK} strokeWidth={42} fill="none" strokeLinecap="round" />
              <path d={`M ${d * 56} -44 Q ${d * 70} 10 ${d * 14} -6`} stroke={shirt} strokeWidth={32} fill="none" strokeLinecap="round" />
            </g>
          ))
        : null}
      {pray ? <path d="M -16 -4 Q -18 -52 0 -66 Q 18 -52 16 -4 Z" fill={SKIN} stroke={INK} strokeWidth={5} strokeLinejoin="round" /> : null}
      {/* あたま */}
      <g transform={`rotate(${tilt} 0 -60)`}>
        {raincoat
          ? null
          : [-1, 1].map((d) => <circle key={d} cx={d * 103} cy={-150} r={18} fill={SKIN} stroke={INK} strokeWidth={5} />)}
        <circle cx={0} cy={-165} r={105} fill={SKIN} stroke={INK} strokeWidth={5} />
        {/* まえがみ */}
        <path
          d={
            longHair
              ? "M -106 -150 Q -116 -284 0 -278 Q 116 -284 106 -150 Q 96 -200 70 -222 Q 30 -196 -20 -224 Q -60 -196 -106 -150 Z"
              : "M -105 -162 Q -114 -284 0 -278 Q 114 -284 105 -162 Q 90 -208 56 -218 Q 42 -198 14 -210 Q -8 -192 -36 -212 Q -72 -208 -105 -162 Z"
          }
          fill={hair}
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {longHair ? (
          <g transform="translate(74 -236)">
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cx={0} cy={-12} rx={8} ry={11} fill="#ff8fb1" stroke={INK} strokeWidth={3} transform={`rotate(${a})`} />
            ))}
            <circle r={6} fill="#ffe14d" stroke={INK} strokeWidth={3} />
          </g>
        ) : raincoat ? null : (
          <path d="M -8 -274 Q 2 -312 30 -300 Q 12 -294 14 -272 Z" fill={hair} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        )}
        {raincoat ? (
          <path d="M -112 -130 Q -128 -296 0 -292 Q 128 -296 112 -130" stroke={INK} strokeWidth={30} fill="none" strokeLinecap="round" />
        ) : null}
        {raincoat ? (
          <path d="M -112 -130 Q -128 -296 0 -292 Q 128 -296 112 -130" stroke={shirt} strokeWidth={20} fill="none" strokeLinecap="round" />
        ) : null}
        <g transform="translate(0 -150)">
          <Face r={105} frame={frame} mood={mood} />
        </g>
      </g>
    </g>
  );
};

/* ---------- キラキラ ---------- */
export const Sparkle: React.FC<{
  x: number;
  y: number;
  s: number;
  color?: string;
}> = ({ x, y, s, color = "#ffe14d" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path
      d="M 0 -32 Q 5 -5 32 0 Q 5 5 0 32 Q -5 5 -32 0 Q -5 -5 0 -32 Z"
      fill={color}
      stroke={INK}
      strokeWidth={3}
      strokeLinejoin="round"
    />
  </g>
);
