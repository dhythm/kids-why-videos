import { useLayoutEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { Stage } from "../three/stage";

/** Three.js の ぶたい。フレームばんごう だけで 絵が きまる */
export const Stage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  // --scale=2 で かきだすと 4K の こまかさで えがく
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(width * dpr), h = Math.round(height * dpr);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  useLayoutEffect(() => {
    stage.current ??= new Stage(canvas.current!, w, h);
    stage.current.render(frame / fps);
  }, [frame, fps, w, h]);
  return <canvas ref={canvas} width={w} height={h} style={{ width, height }} />;
};
