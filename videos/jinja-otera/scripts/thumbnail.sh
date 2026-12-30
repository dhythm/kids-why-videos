#!/bin/sh
# サムネイルを Codex CLI の 内蔵 image_gen で つくる（npm run render の あとに）: sh scripts/thumbnail.sh
# 参照画像: まえの 動画の サムネイル、この 動画の goodbye と gate の コマ
set -e
cd "$(dirname "$0")/.."
v="out/じんじゃと おてらは なにが ちがうの？.mp4"
[ -f "$v" ] || { echo "さきに npm run render を うごかして ください" >&2; exit 1; }
at() { node -e 'const t=JSON.parse(require("fs").readFileSync("src/timeline.json","utf8"));console.log(t.shots.find((s)=>s.id===process.argv[1]).start+Number(process.argv[2]))' "$1" "$2"; }
mkdir -p out/ref
ffmpeg -v error -y -ss "$(at goodbye 4.5)" -i "$v" -frames:v 1 out/ref/goodbye.jpg < /dev/null
ffmpeg -v error -y -ss "$(at gate 4.5)" -i "$v" -frames:v 1 out/ref/gate.jpg < /dev/null
touch out/ref/start
{ printf '%s\n\n' "Use the built-in image_gen tool exactly once to generate one image from the following prompt, passing the prompt as written. Do not write or edit any files and do not run shell commands. After it is generated, reply with only the saved file path."; sed '1,/^$/d' thumbnail_prompt.txt; } \
  | codex exec --skip-git-repo-check -s read-only -i ../kadomatsu/thumbnail.jpg -i out/ref/goodbye.jpg -i out/ref/gate.jpg - 2>&1 | tail -5
png=$(find "$HOME/.codex/generated_images" -name '*.png' -newer out/ref/start | tail -1)
[ -n "$png" ] || { echo "あたらしい 画像が みつかりません" >&2; exit 1; }
ffmpeg -v error -y -i "$png" -vf "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720" -q:v 2 thumbnail.jpg < /dev/null
echo "できた: thumbnail.jpg（もじの まちがい・見切れ・かおや てを、ひらいて たしかめて ください）"
