import React from "react";
import { Mood } from "./Characters";
import { Kid } from "./Kid";

/** じめんの たかさ と、そこに たつ ときの こども・おとなの y（まんなか） */
export const GROUND = 900;
export const kidY = (s = 1, ground = GROUND) => ground - 176 * s;
export const adultY = (s = 1, ground = GROUND) => ground - 230 * s;

/** しゅやくの おんなのこ（ame の こどもと おなじ え） */
export const Girl: React.FC<{
  x: number;
  y?: number;
  s?: number;
  frame: number;
  mood?: Mood;
  armUp?: number;
  pray?: boolean;
  rotate?: number;
}> = ({ x, y, s = 1, frame, mood, armUp, pray, rotate }) => (
  <Kid
    x={x}
    y={y ?? kidY(s)}
    s={s}
    frame={frame}
    mood={mood}
    armUp={armUp}
    pray={pray}
    rotate={rotate}
    longHair
    shirt="#ff9ec0"
    pants="#7a6cf0"
  />
);

/** こどもの ころの おかあさん（おもいでの なか） */
export const LittleMom: React.FC<{ x: number; y: number; s?: number; frame: number; mood?: Mood; armUp?: number }> = ({
  x,
  y,
  s = 1,
  frame,
  mood,
  armUp,
}) => <Kid x={x} y={y} s={s} frame={frame} mood={mood} armUp={armUp} longHair hair="#4a2e22" shirt="#ffd166" pants="#ff8f6b" />;
