"""ばめんを かきだす。

blender -b --python blender/render.py -- forest               ぜんぶ（できている コマは とばす）
blender -b --python blender/render.py -- forest --at 2,5.5 --scale 50   したがき
"""

import argparse
import json
import sys
import time
import traceback
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.dont_write_bytecode = True


class Timing:
    """ばめんの なかの じかん（びょう）で、せりふと こえの おおきさを しらべる"""

    def __init__(self, plan, env, shot):
        s = next(x for x in plan["shots"] if x["id"] == shot)
        self.fps, self.start, self.dur = plan["fps"], s["start"], s["duration"]
        self.lines = {x["id"]: x for x in plan["lines"] if x["shot"] == shot}
        self.env = env

    def at(self, i):
        return self.lines[i]["start"] - self.start

    def end(self, i):
        return self.at(i) + self.lines[i]["duration"]

    def amp(self, who, t):
        for i, l in self.lines.items():
            if l["who"] == who and self.at(i) <= t < self.end(i):
                e = self.env[i]
                k = int((t - self.at(i)) * self.fps)
                return e[k] if k < len(e) else 0.0
        return 0.0


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("shot")
    ap.add_argument("--at", default="")
    ap.add_argument("--scale", type=int, default=100)
    ap.add_argument("--samples", type=int, default=16)
    ap.add_argument("--out", default=str(HERE.parent / "out" / "frames"))
    a = ap.parse_args(sys.argv[sys.argv.index("--") + 1 :])
    import bpy
    import scenes
    import stage

    plan = json.loads((HERE.parent / "src/timeline.json").read_text())
    env = json.loads((HERE.parent / "src/envelope.json").read_text())
    T = Timing(plan, env, a.shot)
    sc = stage.reset(samples=a.samples)
    sc.render.resolution_percentage = a.scale
    t0 = time.time()
    update = scenes.SCENES[a.shot](T)
    print(f"BUILD {a.shot} {time.time() - t0:.1f}s", flush=True)
    out = Path(a.out) / a.shot
    out.mkdir(parents=True, exist_ok=True)
    step = 1 if a.shot in scenes.ON_ONES else 2
    if a.at:
        frames = [round(float(x) * T.fps) for x in a.at.split(",")]
    else:
        frames = range(0, round(T.dur * T.fps), step)
    for f in frames:
        path = out / f"{f:05d}.jpg"
        if path.exists() and not a.at:
            continue
        t1 = time.time()
        update(f / T.fps)
        sc.frame_set(1)
        tmp = out / f"tmp_{f:05d}.jpg"
        sc.render.filepath = str(tmp)
        bpy.ops.render.render(write_still=True)
        tmp.replace(path)  # とちゅうで とまっても こわれた コマを のこさない
        print(f"FRAME {a.shot} {f} {time.time() - t1:.1f}s", flush=True)
    print(f"DONE {a.shot}", flush=True)


try:
    main()
except Exception:
    traceback.print_exc()
    sys.exit(1)
