import React from "react";

export type Mood = "smile" | "wow" | "ouch" | "happy" | "oops";

export const INK = "#2b2b4a";
export const SKIN = "#ffdcc0";

/* ---------- かお（共通）: おおきな キラキラの め・ふんわり ほっぺ ---------- */
export const Face: React.FC<{
  r: number;
  frame: number;
  mood?: Mood;
  blinkOffset?: number;
  brows?: boolean; // ふとい まゆ（おすもうさん）
}> = ({ r, frame, mood = "smile", blinkOffset = 0, brows = false }) => {
  // 約3秒ごとにまばたき
  const cycle = (frame + blinkOffset) % 90;
  const blink = cycle > 85 ? 0.12 : cycle > 82 ? 0.55 : 1;
  const eyeX = r * 0.31;
  const eyeY = -r * 0.04;
  const eyeRx = r * 0.085;
  const eyeRy = r * (mood === "wow" ? 0.13 : 0.115);
  const sw = Math.max(2, r * 0.05);
  const tear = ((frame + blinkOffset) % 40) / 40;
  return (
    <g>
      {/* ほっぺ */}
      {[-1, 1].map((d) => (
        <ellipse key={d} cx={d * r * 0.53} cy={r * 0.2} rx={r * 0.15} ry={r * 0.095} fill="#ff9db0" opacity={0.6} />
      ))}
      {mood === "ouch" ? (
        <>
          {/* ぎゅっと つぶった め（＞＜）と なみだ */}
          {[-1, 1].map((d) => (
            <path
              key={d}
              d={`M ${d * (eyeX + eyeRx * 1.4)} ${eyeY - eyeRx * 1.3} L ${d * (eyeX - eyeRx * 1.2)} ${eyeY} L ${d * (eyeX + eyeRx * 1.4)} ${eyeY + eyeRx * 1.3}`}
              stroke={INK}
              strokeWidth={sw}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          {[-1, 1].map((d) => (
            <ellipse
              key={d}
              cx={d * (eyeX + eyeRx * 1.9)}
              cy={eyeY + r * (0.12 + tear * 0.3)}
              rx={r * 0.045}
              ry={r * 0.07}
              fill="#6ec6ff"
              opacity={1 - tear}
            />
          ))}
        </>
      ) : mood === "happy" ? (
        // にっこり とじた め（＾＾）
        [-1, 1].map((d) => (
          <path
            key={d}
            d={`M ${d * eyeX - eyeRx * 1.5} ${eyeY + eyeRx * 0.5} Q ${d * eyeX} ${eyeY - eyeRx * 1.9} ${d * eyeX + eyeRx * 1.5} ${eyeY + eyeRx * 0.5}`}
            stroke={INK}
            strokeWidth={sw * 1.1}
            fill="none"
            strokeLinecap="round"
          />
        ))
      ) : (
        [-1, 1].map((d) => (
          <g key={d}>
            <ellipse cx={d * eyeX} cy={eyeY} rx={eyeRx} ry={eyeRy * blink} fill={INK} />
            {blink > 0.9 ? (
              <>
                <circle cx={d * eyeX - eyeRx * 0.3} cy={eyeY - eyeRy * 0.38} r={eyeRx * 0.42} fill="#fff" />
                <circle cx={d * eyeX + eyeRx * 0.32} cy={eyeY + eyeRy * 0.4} r={eyeRx * 0.2} fill="#fff" opacity={0.9} />
              </>
            ) : null}
          </g>
        ))
      )}
      {/* ふとい まゆ（おすもうさん） */}
      {brows
        ? [-1, 1].map((d) => (
            <path
              key={d}
              d={`M ${d * eyeX - eyeRx * 1.6} ${eyeY - eyeRy * 1.7} Q ${d * eyeX} ${eyeY - eyeRy * (mood === "wow" ? 2.5 : 2.1)} ${d * eyeX + eyeRx * 1.6} ${eyeY - eyeRy * 1.7}`}
              stroke={INK}
              strokeWidth={r * 0.075}
              fill="none"
              strokeLinecap="round"
            />
          ))
        : null}
      {/* びっくりの まゆ */}
      {!brows && mood === "wow"
        ? [-1, 1].map((d) => (
            <path
              key={d}
              d={`M ${d * eyeX - eyeRx * 1.2} ${eyeY - eyeRy * 1.75} Q ${d * eyeX} ${eyeY - eyeRy * 2.3} ${d * eyeX + eyeRx * 1.2} ${eyeY - eyeRy * 1.75}`}
              stroke={INK}
              strokeWidth={sw * 0.8}
              fill="none"
              strokeLinecap="round"
            />
          ))
        : null}
      {/* くち */}
      {mood === "wow" ? (
        <ellipse cx={0} cy={r * 0.26} rx={r * 0.075} ry={r * 0.1} fill="#c2445f" stroke={INK} strokeWidth={sw * 0.7} />
      ) : mood === "oops" ? (
        <path
          d={`M ${-r * 0.13} ${r * 0.24} Q ${-r * 0.065} ${r * 0.18} 0 ${r * 0.24} Q ${r * 0.065} ${r * 0.3} ${r * 0.13} ${r * 0.24}`}
          stroke={INK}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      ) : mood === "ouch" ? (
        <path
          d={`M ${-r * 0.14} ${r * 0.3} Q 0 ${r * 0.14} ${r * 0.14} ${r * 0.3}`}
          stroke={INK}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      ) : mood === "happy" ? (
        <>
          <path
            d={`M ${-r * 0.15} ${r * 0.15} Q 0 ${r * 0.46} ${r * 0.15} ${r * 0.15} Z`}
            fill="#c2445f"
            stroke={INK}
            strokeWidth={sw * 0.8}
            strokeLinejoin="round"
          />
          <ellipse cx={0} cy={r * 0.27} rx={r * 0.06} ry={r * 0.035} fill="#ff8fa3" />
        </>
      ) : (
        <path
          d={`M ${-r * 0.13} ${r * 0.16} Q 0 ${r * 0.33} ${r * 0.13} ${r * 0.16}`}
          stroke={INK}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  );
};

/* ---------- おすもうさん: まるくて やさしくて ちからもち。ちょんまげ・まわし ---------- */
const SUMO_SKIN = SKIN;
const MAWASHI = "#4a5fc1";
const HAIR = "#2e2433";

/** あたま（まんなか = かおの まんなか） */
const SumoHead: React.FC<{ frame: number; mood: Mood; r: number }> = ({ frame, mood, r }) => (
  <g>
    {/* みみ */}
    {[-1, 1].map((d) => (
      <circle key={d} cx={d * r * 0.95} cy={r * 0.08} r={r * 0.17} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} />
    ))}
    <circle r={r} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} />
    {/* かみ（なでつけ） */}
    <path
      d={`M ${-r * 0.97} ${-r * 0.1} Q ${-r * 1.02} ${-r * 1.02} 0 ${-r * 1.02} Q ${r * 1.02} ${-r * 1.02} ${r * 0.97} ${-r * 0.1} Q ${r * 0.86} ${-r * 0.5} ${r * 0.5} ${-r * 0.58} Q 0 ${-r * 0.5} ${-r * 0.5} ${-r * 0.58} Q ${-r * 0.86} ${-r * 0.5} ${-r * 0.97} ${-r * 0.1} Z`}
      fill={HAIR}
      stroke={INK}
      strokeWidth={5}
      strokeLinejoin="round"
    />
    <path d={`M ${-r * 0.5} ${-r * 0.82} Q 0 ${-r * 0.9} ${r * 0.5} ${-r * 0.82}`} stroke="#5b4a66" strokeWidth={5} fill="none" strokeLinecap="round" />
    {/* ちょんまげ */}
    <g transform={`translate(0 ${-r * 1.06})`}>
      <rect x={-r * 0.12} y={-r * 0.12} width={r * 0.24} height={r * 0.16} rx={r * 0.05} fill={HAIR} stroke={INK} strokeWidth={4} />
      <ellipse cx={0} cy={-r * 0.2} rx={r * 0.38} ry={r * 0.13} fill={HAIR} stroke={INK} strokeWidth={5} />
      <rect x={-r * 0.15} y={-r * 0.1} width={r * 0.3} height={r * 0.07} rx={r * 0.03} fill="#ffffff" stroke={INK} strokeWidth={3} />
    </g>
    <g transform={`translate(0 ${r * 0.12})`}>
      <Face r={r} frame={frame} mood={mood} blinkOffset={37} brows />
    </g>
  </g>
);

export const Sumo: React.FC<{
  x: number;
  y: number; // おなかの まんなか（stand）／くびの つけね（bath）
  s?: number;
  frame: number;
  mood?: Mood;
  pose?: "stand" | "bath";
  wave?: number; // 0..1 みぎてを ふる
}> = ({ x, y, s = 1, frame, mood = "smile", pose = "stand", wave = 0 }) => {
  const bob = Math.sin(frame * 0.09) * 3;
  const tilt = Math.sin(frame * 0.05) * 2;
  if (pose === "bath") {
    return (
      <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
        {/* からだ（おゆの なか） */}
        {[-1, 1].map((d) => (
          <ellipse key={d} cx={d * 205} cy={120} rx={62} ry={120} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} transform={`rotate(${d * -12} ${d * 205} 120)`} />
        ))}
        <ellipse cx={0} cy={175} rx={225} ry={205} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} />
        <path d="M -90 60 Q -45 90 -8 64 M 90 60 Q 45 90 8 64" stroke="#e8a98c" strokeWidth={5} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={200} rx={9} ry={12} fill="#e8a98c" />
        <g transform={`translate(0 -112) rotate(${tilt})`}>
          <SumoHead frame={frame} mood={mood} r={118} />
        </g>
      </g>
    );
  }
  const waveRot = Math.sin(frame * 0.3) * 18 * wave;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`}>
      {/* あし */}
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={d * 120 - 62} y={150} width={124} height={120} rx={56} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} />
          <ellipse cx={d * 128} cy={266} rx={74} ry={22} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      {/* うで */}
      <ellipse cx={-238} cy={10} rx={64} ry={128} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} transform="rotate(16 -238 10)" />
      <g transform={`rotate(${-wave * 115 + waveRot} 190 -95)`}>
        <ellipse cx={238} cy={10} rx={64} ry={128} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} transform="rotate(-16 238 10)" />
      </g>
      {/* からだ */}
      <ellipse cx={0} cy={0} rx={240} ry={225} fill={SUMO_SKIN} stroke={INK} strokeWidth={5} />
      <path d="M -100 -110 Q -50 -80 -10 -106 M 100 -110 Q 50 -80 10 -106" stroke="#e8a98c" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={30} rx={10} ry={13} fill="#e8a98c" />
      {/* まわし */}
      <clipPath id="sumo-belly">
        <ellipse cx={0} cy={0} rx={238} ry={223} />
      </clipPath>
      <g clipPath="url(#sumo-belly)">
        <rect x={-260} y={95} width={520} height={74} fill={MAWASHI} stroke={INK} strokeWidth={5} />
        <path d="M -260 112 L 260 112" stroke="#6f82e0" strokeWidth={6} />
      </g>
      <path d="M -70 150 L 70 150 L 58 250 Q 0 268 -58 250 Z" fill={MAWASHI} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[-44, -22, 0, 22, 44].map((sx) => (
        <path key={sx} d={`M ${sx} 168 L ${sx * 1.05} 238`} stroke="#8fa0f0" strokeWidth={7} strokeLinecap="round" />
      ))}
      <g transform={`translate(0 -318) rotate(${tilt})`}>
        <SumoHead frame={frame} mood={mood} r={124} />
      </g>
    </g>
  );
};
