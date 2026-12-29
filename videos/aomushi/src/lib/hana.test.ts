import { test } from "node:test";
import assert from "node:assert/strict";
import { hanaPath } from "./hana.ts";

test("hanaPath: 5まいの はなびら。とじた せんで、おおきさは r まで", () => {
  const d = hanaPath(100, 50, 40);
  assert.ok(d.startsWith("M") && d.endsWith("Z"));
  const r = d.slice(1, -1).split("L").map((q) => { const [x, y] = q.split(" ").map(Number); return Math.hypot(x - 100, y - 50); });
  assert.ok(Math.max(...r) <= 40.2 && Math.min(...r) > 20);
  const peaks = r.filter((v, i) => v >= r[(i + r.length - 1) % r.length] && v > r[(i + 1) % r.length]).length;
  assert.equal(peaks, 5);
});
