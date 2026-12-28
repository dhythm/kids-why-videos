// たしかめる ための 静止画: node scripts/stills.mjs <でる フォルダ> <びょう> <びょう> …（--scale=0.5）
import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const args = process.argv.slice(2);
const scale = Number(args.find((a) => a.startsWith("--scale="))?.slice(8) ?? 0.5);
const [dir, ...at] = args.filter((a) => !a.startsWith("--"));
const chromiumOptions = { gl: "angle" };
const browser = await openBrowser("chrome", { chromiumOptions });
try {
  const serveUrl = await bundle({ entryPoint: "src/index.ts", rspack: true });
  const composition = await selectComposition({ serveUrl, id: "Tokage", puppeteerInstance: browser, chromiumOptions });
  for (const s of at) {
    const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(s) * composition.fps));
    await renderStill({ serveUrl, composition, frame, scale, output: `${dir}/${Number(s).toFixed(2).padStart(7, "0")}.png`, puppeteerInstance: browser, chromiumOptions, onBrowserLog: (l) => l.type === "error" && console.log(l.text.slice(0, 900)) });
  }
} finally {
  await browser.close({ silent: true });
}
