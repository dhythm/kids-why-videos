#!/bin/sh
# BGM と こうかおんを つくる（public/bgm.mp3, public/sfx/*.mp3）
# python3 に numpy が なければ uv を つかう
set -eu
if python3 -c "import numpy" 2>/dev/null; then
  PY="python3"
elif command -v uv >/dev/null 2>&1; then
  PY="uv run --no-project --with numpy python"
else
  echo "numpy が つかえる python3 か、uv が ひつようです" >&2
  exit 1
fi
node scripts/write-timeline.ts out/timeline.json
$PY scripts/make_bgm.py public/bgm.wav out/timeline.json
ffmpeg -v error -y -i public/bgm.wav -b:a 192k public/bgm.mp3
rm -f public/bgm.wav
$PY scripts/make_sfx.py public/sfx
for f in public/sfx/*.wav; do
  ffmpeg -v error -y -i "$f" -b:a 128k "${f%.wav}.mp3"
  rm -f "$f"
done
echo "audio ok"
