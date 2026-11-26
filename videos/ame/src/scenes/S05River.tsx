import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { Cloud, Fish, Landscape, RainFall, RIVER_PTS, SEA_Y, Shizuku } from "../components/Ame";
import { Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { DURATIONS } from "../lib/durations";
import { loopPoint, RAIN_CLOUD } from "../lib/rain";

export const S05_DURATION = DURATIONS[4];

const FLOW = at("s05_a"); // ひくい ほうへ ながれて あつまる
const RIVER = at("s05_b"); // あつまると かわに なる
const SEA = at("s05_c"); // ひろーい うみに つく

const N = RIVER_PTS.length;

export const S05River: React.FC = () => {
  const f = useCurrentFrame();
  const trickle = ip(f, [FLOW + 25, FLOW + 105], [0, 1]);
  const river = ip(f, [RIVER + 5, SEA + 45], [0, 1], (t) => t);
  // かわを くだる しずく（さいごの てんで とまる ように、わっかの てまえまで）
  const ride = ip(f, [RIVER + 15, SEA + 55], [0, (N - 1) / N], (t) => t);
  const rider = loopPoint(ride, RIVER_PTS);
  const jump = ((f - SEA - 70) % 70) / 70;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <Landscape frame={f} trickle={trickle} river={river} />
        <Cloud x={250} y={365} s={0.95} color={RAIN_CLOUD} />
        <RainFall frame={f} x0={130} x1={370} top={420} ground={500} n={6} amount={ip(f, [RIVER, RIVER + 60], [1, 0])} s={0.8} />
        {f > RIVER + 15 ? (
          <Shizuku
            x={rider.x}
            y={rider.y - 46 + Math.sin(f * 0.3) * 5}
            s={0.62}
            frame={f}
            rot={Math.sin(f * 0.2) * 8}
            opacity={ip(f, [SEA + 55, SEA + 65], [1, 0])}
          />
        ) : null}
        {f > SEA + 70 ? (
          <Fish
            x={1640 + jump * 110}
            y={SEA_Y + 40 - Math.sin(Math.PI * jump) * 150}
            s={0.9}
            rot={-40 + jump * 80}
          />
        ) : null}
        <Pill text="かわ" x={1010} y={720} s={pop(f, RIVER + 55)} size={64} color="#d9f0ff" frame={f} />
        <Pill text="うみ" x={1640} y={1010} s={pop(f, SEA + 60)} size={64} color="#ffffff" frame={f} />
        <Sfx text="ちょろちょろ" x={1180} y={470} start={FLOW + 50} end={RIVER - 12} size={100} color="#bfe6ff" />
        <Sfx text="ザブーン" x={1560} y={640} start={SEA + 62} end={S05_DURATION} size={120} color="#ffffff" rotate={6} />
      </svg>
      <Caption text="ひくい ほうへ ながれる" start={FLOW + 12} end={RIVER - 12} position="top" size={96} />
      <Caption text="あつまって かわに" start={RIVER + 15} end={SEA - 12} position="top" size={104} color="#bfe6ff" />
      <Caption text="うみに ついた！" start={SEA + 55} end={S05_DURATION} position="top" size={110} color="#ffe14d" />
    </AbsoluteFill>
  );
};
