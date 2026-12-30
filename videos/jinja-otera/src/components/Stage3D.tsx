import { useLayoutEffect, useRef } from "react";
import { getInputProps, useCurrentFrame } from "remotion";
import timeline from "../timeline.json";
import { ON_ONES, type SceneId } from "../three/scenes";
import { DRAFT, FULL, H, Stage, W } from "../three/stage";

const Q = getInputProps().draft ? DRAFT : FULL;

/** いまの コマの ばめんを 3Dで かく */
export const Stage3D: React.FC = () => {
  const frame = useCurrentFrame();
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const last = useRef("");
  useLayoutEffect(() => {
    if (getInputProps().soundOnly) return; // おとだけ 書き出す とき
    const sec = frame / timeline.fps;
    const s = [...timeline.shots].reverse().find((x) => sec >= x.start - 1e-6) ?? timeline.shots[0];
    const id = s.id as SceneId;
    const n = Math.round((sec - s.start) * timeline.fps);
    const f = ON_ONES.includes(id) ? n : Math.floor(n / Q.step) * Q.step;
    // 2コマ おなじ 絵の ときは、まえの 絵を そのまま のこす
    if (last.current === `${id}:${f}`) return;
    last.current = `${id}:${f}`;
    stage.current ??= new Stage(canvas.current!, Q);
    stage.current.draw(id, f / timeline.fps);
  }, [frame]);
  return <canvas ref={canvas} width={W * Q.k} height={H * Q.k} style={{ position: "absolute", width: 1920, height: 1080 }} />;
};
