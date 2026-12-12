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
