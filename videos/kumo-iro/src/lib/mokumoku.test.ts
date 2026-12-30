import { test } from "node:test";
import assert from "node:assert/strict";
import { kumoPath } from "./mokumoku.ts";

test("kumoPath: 8つの もこもこ。とじた せんで、おおきさは r の まわり", () => {
  const d = kumoPath(0, 0, 100);
  assert.ok(d.startsWith("M") && d.endsWith("Z"));
  const r = d.slice(1, -1).split("L").map((q) => { const [x, y] = q.split(" ").map(Number); return Math.hypot(x / 1.12, y / 0.9); });
  assert.ok(Math.max(...r) <= 100.3 && Math.min(...r) >= 81.5);
  const peaks = r.filter((v, i) => v >= r[(i + r.length - 1) % r.length] && v > r[(i + 1) % r.length]).length;
  assert.equal(peaks, 8);
});
