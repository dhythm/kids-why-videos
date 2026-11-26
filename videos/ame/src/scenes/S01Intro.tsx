import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Cloud, Puddle, RainFall, Shizuku, Umbrella } from "../components/Ame";
import { Kid } from "../components/Kid";
import { Arrow } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { RAIN_CLOUD } from "../lib/rain";

export const S01_DURATION = DURATIONS[0];

const POTSU = at("s01_a"); // ぽつ、ぽつ。あめが ふって きた
const RAIN = POTSU + 55; // あ、あめが…
const WHY = at("s01_b"); // どうして ふるの？
const WHERE = at("s01_c"); // どこへ いくの？

export const S01Intro: React.FC = () => {
  const f = useCurrentFrame();
  const toWhy = ip(f, [WHY - 12, WHY + 8], [0, 1]);
  const land = ip(f, [WHERE, WHERE + 22], [0, 1]);
  const umbrella = pop(f, RAIN + 12, 16);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toWhy}>
          <rect width={1920} height={1080} fill="#c3d2e2" />
          <ellipse cx={960} cy={1150} rx={1500} ry={330} fill="#9fcf8a" />
          <Cloud x={300} y={370} s={1.45} color={RAIN_CLOUD} />
          <Cloud x={1620} y={370} s={1.5} color={RAIN_CLOUD} />
          <Cloud x={640} y={430} s={0.9} color="#b9c4d4" />
          <RainFall
            frame={f}
            t0={POTSU}
            x0={160}
            x1={1760}
            top={420}
            ground={940}
            n={26}
            amount={ip(f, [POTSU, RAIN, RAIN + 40], [0.1, 0.2, 1])}
          />
          <Kid x={960} y={770} s={1.0} frame={f} mood={f < RAIN + 12 ? "wow" : "smile"} armUp={0.05} raincoat />
          <Umbrella x={1030} y={520} s={umbrella} rot={Math.sin(f * 0.07) * 2} />
          <Sfx text="ぽつ" x={520} y={640} start={POTSU} end={POTSU + 40} size={120} color="#bfe6ff" />
          <Sfx text="ぽつ" x={1420} y={700} start={POTSU + 24} end={RAIN + 10} size={120} color="#bfe6ff" rotate={8} />
          <Sfx text="ザーッ" x={380} y={720} start={RAIN + 45} end={WHY - 12} size={130} color="#ffffff" />
        </g>
        <g opacity={toWhy}>
          <DotsBg color="#e3f4ff" dot="#cfe9fa" />
          <g opacity={1 - land}>
            <Cloud x={960} y={480} s={1.3 * pop(f, WHY)} face frame={f} />
            <Sfx text="？" x={1400} y={470} start={WHY + 25} end={WHERE - 5} size={220} color="#ff8fa3" />
            <Sfx text="？" x={520} y={500} start={WHY + 35} end={WHERE - 5} size={160} color="#ffe14d" rotate={10} />
          </g>
          <Puddle x={960} y={930} s={1.1 * pop(f, WHERE + 18)} frame={f} />
          <Shizuku
            x={960}
            y={ip(f, [WHY + 8, WHY + 30, WHERE, WHERE + 22], [560, 780, 780, 800]) + Math.sin(f * 0.1) * 6}
            s={1.5 * pop(f, WHY + 8)}
            frame={f}
            mood={f > WHERE ? "wow" : "smile"}
          />
          <Arrow x1={760} y1={860} x2={760 - 190 * pop(f, WHERE + 35)} y2={860} color="#3a8fe0" />
          <Arrow x1={1160} y1={860} x2={1160 + 190 * pop(f, WHERE + 42)} y2={860} color="#3a8fe0" />
          <Sfx text="？" x={430} y={830} start={WHERE + 45} end={S01_DURATION} size={170} color="#ff8fa3" rotate={-10} />
          <Sfx text="？" x={1490} y={830} start={WHERE + 52} end={S01_DURATION} size={170} color="#ffe14d" rotate={10} />
        </g>
      </svg>
      <Caption text="あめだ！" start={RAIN + 5} end={WHY - 12} position="top" size={120} />
      <Caption text="どうして ふるの？" start={WHY + 12} end={WHERE - 8} position="top" size={104} color="#ffe14d" />
      <Caption text="どこへ いくの？" start={WHERE + 12} end={S01_DURATION} position="top" size={104} color="#bfe6ff" />
    </AbsoluteFill>
  );
};
