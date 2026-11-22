import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Caption, Sfx } from "../components/Caption";
import { DotsBg } from "../components/Backgrounds";
import { NoseInside } from "../components/Hanakuso";
import { Arrow, Pill } from "../components/Things";
import { at } from "../cue";
import { ip, pop } from "../lib/anim";
import { MUCUS } from "../lib/booger";
import { DURATIONS } from "../lib/durations";

export const S03_DURATION = DURATIONS[2];

const HAIR = at("s03_a"); // いりぐちには はなげ
const BIG = at("s03_b"); // おおきな ゴミは はなげに ひっかかる
const SMALL = at("s03_c"); // ちいさな ゴミは ネバネバが つかまえる

export const S03Catch: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1920 1080" style={{ width: "100%", height: "100%" }}>
        <DotsBg color="#eef6ff" dot="#dcebfb" />
        <NoseInside
          id="s03in"
          x={960}
          y={640}
          w={1340}
          h={600}
          s={pop(f, 4, 20)}
          frame={f}
          hairs={ip(f, [HAIR + 65, HAIR + 95], [0, 1])}
          hairGlow={ip(f, [HAIR + 95, HAIR + 110], [0, 1]) * ip(f, [BIG + 45, BIG + 65], [1, 0])}
          mucusGlow={ip(f, [SMALL + 35, SMALL + 50], [0, 1]) * ip(f, [SMALL + 115, SMALL + 135], [1, 0])}
          flowBig={f - (BIG + 5)}
          flowSmall={f - (SMALL + 15)}
        />
        <Arrow x1={320} y1={640} x2={320 + 130 * pop(f, HAIR + 45)} y2={640} color="#5aa9e6" width={20} />
        <Pill text="いりぐち" x={430} y={1000} s={pop(f, HAIR + 50)} size={52} color="#d9f0ff" frame={f} />
        <Pill text="はなげ" x={700} y={1000} s={pop(f, HAIR + 100)} size={52} color="#ffe6cf" frame={f} />
        <Pill text="ネバネバ" x={1260} y={1000} s={pop(f, SMALL + 40)} size={52} color={MUCUS} frame={f} />
        <Sfx text="ぴたっ" x={1060} y={640} start={BIG + 55} end={SMALL - 10} size={120} color="#ffe14d" />
        <Sfx text="ぺたっ" x={1420} y={640} start={SMALL + 95} end={S03_DURATION} size={120} color="#ffffff" />
      </svg>
      <Caption text="はなげ" start={HAIR + 75} end={BIG - 10} position="top" size={120} />
      <Caption text="おおきな ゴミ" start={BIG + 10} end={SMALL - 12} position="top" size={104} />
      <Caption text="ネバネバで ぺたっ" start={SMALL + 25} end={S03_DURATION} position="top" size={100} color="#ffe14d" />
    </AbsoluteFill>
  );
};
