import React from "react";
import { Kid } from "./Kid";
import { Mood } from "./Characters";

/** この 動画の しゅやくの おんなのこ（かみが ながい・ピンクの ふく） */
export const Girl: React.FC<{
  x: number;
  y: number;
  s?: number;
  frame: number;
  mood?: Mood;
  armUp?: number;
  raincoat?: boolean;
  rotate?: number;
}> = ({ raincoat = false, ...p }) =>
  raincoat ? (
    <Kid {...p} raincoat shirt="#ff9ec4" boots="#ffd166" />
  ) : (
    <Kid {...p} longHair shirt="#ff9ec4" pants="#7b6cff" />
  );
