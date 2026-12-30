// したがきの コマを かきだす: node scripts/stills.mjs <だすところ> gate:3 sign:1.5 ...（ばめん:びょう）
// なにも かかなければ ぜんぶの ばめんを 3まいずつ
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

const [out = "out/stills", ...want] = process.argv.slice(2);
const tl = JSON.parse(readFileSync("src/timeline.json", "utf8"));
const list = want.length ? want.map((w) => w.split(":")) : tl.shots.flatMap((s) => [0.2, 0.55, 0.88].map((k) => [s.id, (s.duration * k).toFixed(2)]));
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
// SAMPLES=8 SCALE=0.5 で はやい したがき（ほんばんと おなじ 絵は なにも つけない）
const inputProps = { ...(process.env.SAMPLES ? { samples: Number(process.env.SAMPLES) } : {}), ...(process.env.SCALE ? { scale: Number(process.env.SCALE) } : {}) };
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions, browserExecutable: process.env.BROWSER_EXE });
const composition = await selectComposition({ serveUrl, id: "KumoIro", inputProps, puppeteerInstance: browser, chromiumOptions });
let failed = 0;
const queue = [...list];
await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 3) }).map(async () => {
  for (let w = queue.shift(); w; w = queue.shift()) {
    const [id, sec] = w;
    const frame = Math.round((tl.shots.find((s) => s.id === id).start + Number(sec)) * tl.fps);
    const t0 = Date.now();
    try {
      await renderStill({ composition, inputProps, serveUrl, frame, output: `${out}/${id}_${Number(sec).toFixed(2).padStart(5, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 95, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds: 600000, onBrowserLog: (l) => (l.type === "error" || l.type === "warning") && !/wav|404|Failed to read/.test(l.text) && console.log(l.type, l.text.slice(0, 700)) });
      console.log("ok", id, sec, `${Date.now() - t0}ms`);
    } catch (e) { failed++; console.error("NG", id, sec, String(e).slice(0, 600)); }
  }
}));
await browser.close({ silent: true });
process.exit(failed ? 1 : 0);
