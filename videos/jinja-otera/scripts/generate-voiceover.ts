// ナレーション音声を ElevenLabs で生成する
// つかいかた: npm run voiceover（ELEVENLABS_API_KEY が いる）
//   キーが ない ときの かりの こえ: npm run voiceover -- --say（macOS の Kyoko）
//   キーを いれて もういちど うごかすと、かりの こえは ぜんぶ ほんものに おきかわる
import { createHash } from "node:crypto";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spokenText } from "../src/lib/narration.ts";

type Who = "narrator" | "girl" | "koma" | "kozo";
type Line = { id: string; who: Who; text: string; tts?: string };
type Manifest = Record<string, { duration: number; hash: string }>;

/** たかさ（こえの おおきさも そろえる）を かえる。k > 1 で たかい こえ */
const pitch = (k: number): string => `aresample=44100,asetrate=${Math.round(44100 * k)},aresample=44100,atempo=${(1 / k).toFixed(4)}`;
const VOICES: Record<Who, { id: string; filter?: string }> = {
  narrator: { id: "hMK7c1GPJmptCzI4bQIu" }, // Sameno（あまくて やさしい かわいい声）
  girl: { id: "lhTvHflPVOqgSWyuWQry", filter: pitch(1.05) }, // shunshun（おんなのこ）
  koma: { id: "lhTvHflPVOqgSWyuWQry", filter: pitch(1.2) }, // shunshun を たかく（こまいぬの こまちゃん）
  kozo: { id: "H8ZPDxbrPcks5hEsi2fq", filter: pitch(1.22) }, // Koichi を たかく（こぞうさん）
};
const MODEL_ID = "eleven_v4";
const LEVEL = -20.5;
const OUT_DIR = "public/voiceover";
const MANIFEST = "src/voiceover-manifest.json";
// あたまと おしりの むおんを きって、みじかく フェードする（まえや つぎの おとが まざらないように）
const CLEAN_FILTER = [
  "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03",
  "areverse",
  "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.08",
  "afade=t=in:d=0.06",
  "areverse",
  "afade=t=in:d=0.015",
].join(",");

const SAY = process.argv.includes("--say");
const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey && !SAY) {
  console.error("ELEVENLABS_API_KEY が設定されていません（.env を確認してください）");
  process.exit(1);
}

const lines: Line[] = JSON.parse(readFileSync("src/narration.json", "utf8"));
const manifest: Manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
mkdirSync(OUT_DIR, { recursive: true });

const LOUDNESS = "loudnorm=I=-17:TP=-2:LRA=9,aresample=44100";
const filterOf = (who: Who): string => [CLEAN_FILTER, VOICES[who].filter, LOUDNESS].filter(Boolean).join(",");

function hashOf(who: Who, text: string): string {
  const how = SAY ? "say" : MODEL_ID;
  const hash = createHash("sha1").update(`${VOICES[who].id}|${how}|${filterOf(who)}|${text}`).digest("hex").slice(0, 12);
  return SAY ? `temp-${hash}` : hash;
}

async function tts(who: Who, text: string, attempt = 1): Promise<Buffer> {
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICES[who].id}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": apiKey!, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: MODEL_ID, seed: 42 }),
  });
  if (!res.ok) {
    const body = await res.text();
    if (attempt < 3 && (res.status === 429 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 2000 * attempt));
      return tts(who, text, attempt + 1);
    }
    throw new Error(`TTS failed (${res.status}): ${body.slice(0, 300)}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

/** かりの こえ。だれの こえかは たかさで わける */
function sayVoice(who: Who, text: string, raw: string): void {
  const aiff = `${raw}.aiff`;
  execFileSync("say", ["-v", "Kyoko", "-r", "165", "-o", aiff, text]);
  const af = pitch({ narrator: 1.06, girl: 1.24, koma: 1.4, kozo: 0.95 }[who]);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", aiff, "-af", af, raw]);
  rmSync(aiff);
}

/** こえの おおきさ（へいきん・dB） */
function meanVolume(file: string): number {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" });
  const m = /mean_volume: (-?[\d.]+) dB/.exec(r.stderr);
  if (!m) throw new Error(`おおきさを はかれません: ${file}`);
  return Number(m[1]);
}

/** ととのえて、おおきさを LEVEL に そろえる（ときどき とても ちいさい こえで できる ため） */
function clean(raw: string, out: string, who: Who): void {
  const wav = `${raw}.wav`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", raw, "-af", filterOf(who), wav]);
  const gain = (LEVEL - meanVolume(wav)).toFixed(2);
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", wav, "-af", `volume=${gain}dB,alimiter=limit=0.89:level=false`, "-b:a", "128k", out]);
  rmSync(wav);
}

function durationOf(file: string): number {
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  return Number(out.toString().trim());
}

let failed = 0;
for (const line of lines) {
  const file = `${OUT_DIR}/${line.id}.mp3`;
  const spoken = spokenText(line);
  const hash = hashOf(line.who, spoken);
  if (existsSync(file) && manifest[line.id]?.hash === hash) {
    continue;
  }
  try {
    const raw = `${OUT_DIR}/${line.id}.raw.mp3`;
    if (SAY) sayVoice(line.who, spoken, raw);
    else writeFileSync(raw, await tts(line.who, spoken));
    clean(raw, file, line.who);
    rmSync(raw);
    manifest[line.id] = { duration: durationOf(file), hash };
    console.log(`ok ${line.id} ${manifest[line.id].duration.toFixed(2)}s`);
  } catch (e) {
    failed++;
    console.error(`NG ${line.id}:`, e instanceof Error ? e.message : e);
  }
}
writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + "\n");
if (failed > 0) {
  process.exit(1);
}
