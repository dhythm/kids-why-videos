import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { AirPuff, Cup, Heater, Thermo } from "../components/Dry";
import { Pill } from "../components/Things";
import { ip, pop } from "../lib/anim";
import { vaporCapacity, WATER } from "../lib/dry";
import { DURATIONS } from "../lib/durations";

export const S02_DURATION = DURATIONS[1];

const VAPOR = 20; // めに みえない みず
const CUPS = 159; // あたたかい・つめたい
const HEAT = 394; // だんぼうで あたためても

// コップの たかさ = その おんどの くうき 1m³ が もてる みずの りょう（g）× PX
const PX = 17;
const WARM_T = 25;
const COLD_T = 5;
const ROOM_T = 20;
const OUT_RH = 0.7; // そとの くうきの しつど

export const S02Air: React.FC = () => {
  const f = useCurrentFrame();
  const toCups = ip(f, [CUPS - 12, CUPS + 6], [0, 1]);
  const toHeat = ip(f, [HEAT - 12, HEAT + 6], [0, 1]);
  const warmCap = vaporCapacity(WARM_T) * PX;
  const coldCap = vaporCapacity(COLD_T) * PX;
  const fillWarm = ip(f, [CUPS + 30, CUPS + 90], [0, warmCap]);
  const fillCold = ip(f, [CUPS + 120, CUPS + 150], [0, coldCap]);
  // だんぼう: コップ（もてる りょう）だけ おおきく なり、みずは そのまま
  const grow = ip(f, [HEAT + 50, HEAT + 110], [0, 1]);
  const roomCap = coldCap + (vaporCapacity(ROOM_T) * PX - coldCap) * grow;
  const outWater = coldCap * OUT_RH;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toCups}>
          <DotsBg color="#eaf6ff" dot="#d6ecfb" />
          <AirPuff x={960} y={620} s={1.6 * pop(f, VAPOR)} frame={f} />
          {new Array(16).fill(0).map((_, i) => {
            const a = i * 2.4 + f * 0.01;
            const r = 340 + (i % 4) * 60;
            return (
              <circle
                key={i}
                cx={960 + Math.cos(a) * r * 1.3}
                cy={600 + Math.sin(a) * r * 0.65}
                r={16}
                fill={WATER}
                opacity={ip(f, [VAPOR + 40 + i * 3, VAPOR + 60 + i * 3], [0, 0.85])}
              />
            );
          })}
          <Pill text="みえない みず" x={960} y={960} s={pop(f, VAPOR + 50)} size={56} color="#d6ecff" frame={f} />
        </g>
        <g opacity={toCups * (1 - toHeat)}>
          <DotsBg color="#fff6e0" dot="#ffe8bd" />
          <Thermo x={330} y={640} s={pop(f, CUPS + 5)} level={0.85} />
          <Cup x={640} y={900} w={300} cap={warmCap} water={fillWarm} color="#ffb347" s={pop(f, CUPS + 10)} frame={f} />
          <Pill text="あたたかい" x={640} y={980} s={pop(f, CUPS + 15)} size={52} color="#ffd6a8" frame={f} />
          <Thermo x={1080} y={640} s={pop(f, CUPS + 100)} level={0.15} />
          <Cup x={1390} y={900} w={300} cap={coldCap} water={fillCold} color="#7fc8ff" s={pop(f, CUPS + 106)} frame={f} />
          <Pill text="つめたい" x={1390} y={980} s={pop(f, CUPS + 112)} size={52} color="#d6ecff" frame={f} />
          <Sfx text="たっぷり" x={640} y={400} start={CUPS + 80} end={HEAT - 12} size={90} color="#ffb347" />
          <Sfx text="ちょっぴり" x={1390} y={700} start={CUPS + 150} end={HEAT - 12} size={90} color="#7fc8ff" />
        </g>
        <g opacity={toHeat}>
          <DotsBg color="#fff1e8" dot="#ffe1cf" />
          <Heater x={960} y={340} s={pop(f, HEAT)} frame={f} on={ip(f, [HEAT + 30, HEAT + 45], [0, 1])} />
          <Cup x={960} y={940} w={340} cap={roomCap} water={outWater} color={grow > 0.5 ? "#ffb347" : "#7fc8ff"} frame={f} />
          <Pill text="みずは ふえない" x={1480} y={820} s={pop(f, HEAT + 90)} size={52} color="#d6ecff" frame={f} />
          <AirPuff x={420} y={720} s={0.75 * pop(f, HEAT + 120)} frame={f} mood="wow" color="#fff3e0" />
        </g>
      </svg>
      <Caption text="めに みえない みず" start={VAPOR + 15} end={CUPS - 12} position="top" size={100} />
      <Caption text="つめたい くうきは すこし" start={CUPS + 106} end={HEAT - 12} position="top" size={92} color="#bfe3ff" />
      <Caption text="へやも カラカラ" start={HEAT + 120} end={S02_DURATION} position="top" size={104} color="#ffe14d" />
    </AbsoluteFill>
  );
};
