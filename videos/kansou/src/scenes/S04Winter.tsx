import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { Blob, SkinWall, SnowBg } from "../components/Dry";
import { Kid } from "../components/Kid";
import { Pill } from "../components/Things";
import { ip, pop, shake } from "../lib/anim";
import { OIL, waterEscape } from "../lib/dry";
import { DURATIONS } from "../lib/durations";

export const S04_DURATION = DURATIONS[3];

const COLD = 20; // さむいから あせや あぶらが でない
const WEAK = 192; // バリアが よわく なる

export const S04Winter: React.FC = () => {
  const f = useCurrentFrame();
  const toWall = ip(f, [WEAK - 12, WEAK + 6], [0, 1]);
  const shrink = ip(f, [COLD + 70, COLD + 120], [1, 0.45]);
  const [sx, sy] = shake(f, 5);
  const oil = ip(f, [WEAK + 20, WEAK + 70], [1, 0.6]);
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <g opacity={1 - toWall}>
          <SnowBg frame={f} />
          <g transform={`translate(${sx} ${sy})`}>
            <Kid x={600} y={640} s={1.15} frame={f} mood="ouch" shirt="#3a86ff" pants="#6d597a" />
            {/* マフラー */}
            <rect x={600 - 100} y={640 - 85} width={200} height={44} rx={22} fill="#e5484d" stroke="#2b2b4a" strokeWidth={6} />
            <rect x={600 + 40} y={640 - 60} width={40} height={110} rx={16} fill="#e5484d" stroke="#2b2b4a" strokeWidth={6} />
          </g>
          <Blob x={1180} y={560} s={pop(f, COLD + 30) * shrink * 1.5} color="#a8dcff" frame={f} />
          <Blob x={1560} y={560} s={pop(f, COLD + 45) * shrink * 1.5} color={OIL} frame={f} />
          <Pill text="あせ" x={1180} y={780} s={pop(f, COLD + 40)} size={56} color="#d6ecff" frame={f} />
          <Pill text="あぶら" x={1560} y={780} s={pop(f, COLD + 55)} size={56} color="#ffe680" frame={f} />
          <Sfx text="ぶるぶる" x={280} y={460} start={COLD + 5} end={WEAK - 12} size={100} color="#ffffff" />
          <Sfx text="ちょっぴり" x={1370} y={420} start={COLD + 80} end={WEAK - 12} size={86} color="#ffe14d" />
        </g>
        <g opacity={toWall}>
          <DotsBg color="#eaf6ff" dot="#d6ecfb" />
          <SkinWall x={410} y={400} w={1100} frame={f} oil={oil} moisture={1} escape={waterEscape(oil, 1)} />
        </g>
      </svg>
      <Caption text="ふゆは あせも あぶらも すくない" start={COLD + 60} end={WEAK - 12} position="top" size={84} />
      <Caption text="バリアが よわく なる" start={WEAK + 15} end={S04_DURATION} position="top" size={100} color="#ffe14d" />
    </AbsoluteFill>
  );
};
