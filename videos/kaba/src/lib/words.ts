/** こえの おおきさ（1コマごと）から、ことばの はじまり（びょう）を さがす。n こに ならなければ おなじ ながさに わける */
export function wordStarts(env: number[], n: number, duration: number, fps: number): number[] {
  const starts: number[] = [];
  let quiet = 9;
  env.forEach((v, i) => {
    if (v < 0.08) quiet++;
    else {
      if (quiet >= 2) starts.push(i / fps);
      quiet = 0;
    }
  });
  return starts.length === n ? starts : Array.from({ length: n }, (_, i) => (i * duration) / n);
}
