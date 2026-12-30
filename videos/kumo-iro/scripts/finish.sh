#!/bin/sh
# Mac で しあげる: 本番の 書き出し → サムネイル（Codex の image_gen）
# つかいかた: sh scripts/finish.sh        … ぜんぶ
#             sh scripts/finish.sh thumb  … サムネイルだけ
set -e
cd "$(dirname "$0")/.."
V='out/おそらの くもは なんで いろが かわるの？.mp4'
[ "$1" = thumb ] || npm run render < /dev/null
d=$(mktemp -d); trap '\rm -rf "$d"' EXIT
# にんぎょうの すがたの さんこう（くろい くも・うえは まっしろ・ピンクの くも）
at() { node -e 'const t=require("./src/timeline.json").shots.find((s)=>s.id===process.argv[1]).start;console.log(t+Number(process.argv[2]))' "$1" "$2"; }
i=0
for q in "dark 13.5" "white 6" "pink 8.6"; do i=$((i+1)); set -- $q; ffmpeg -v error -y -ss "$(at "$1" "$2")" -i "$V" -frames:v 1 -q:v 2 "$d/$i.jpg" < /dev/null; done
{ printf '%s\n\n' "Use the built-in image_gen tool exactly once to generate one image from the following prompt, passing the prompt as written. Do not write or edit any files and do not run shell commands. After it is generated, reply with only the saved file path."; sed -n '/^A 16:9/,$p' thumbnail_prompt.txt; } \
  | codex exec --skip-git-repo-check -s read-only -i ../aomushi/thumbnail.jpg -i "$d/1.jpg" -i "$d/2.jpg" -i "$d/3.jpg" - 2>&1 | tee "$d/log" | tail -5
p=$(grep -o '/[^ `"]*generated_images/[^ `"]*\.png' "$d/log" | tail -1)
[ -f "$p" ] || { echo "サムネイルの 画像が みつかりません" >&2; exit 1; }
ffmpeg -v error -y -i "$p" -vf "scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720" -q:v 2 thumbnail.jpg < /dev/null
echo "できた: $V / thumbnail.jpg（ひらいて、もじと かおを たしかめて ください）"
