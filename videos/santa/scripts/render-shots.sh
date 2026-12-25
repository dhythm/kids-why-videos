#!/bin/zsh
# Blender で ばめんを ひとつずつ かきだして、public/shots/<ばめん>.mp4 に かためる
# つかいかた: scripts/render-shots.sh [ばめん ...]（なにも かかなければ ぜんぶ。とちゅうで とめても つづきから）
# M4 Pro で 1コマ 約3びょう、ぜんぶで 約2じかん。メモリを 10GB ほど つかうので 1本ずつ うごかす
set -u
cd "$(dirname "$0")/.."
BLENDER=${BLENDER:-blender}
SHOTS=("$@")
(( $# == 0 )) && SHOTS=(window town globe forest aurora mountain voices cabin yard flight night morning goodbye)
mkdir -p public/shots out/frames
for s in $SHOTS; do
  for try in 1 2 3 4 5 6; do
    free=$(df -m . | tail -1 | awk '{print $4}')
    if (( free < 700 )); then echo "NG $s: ディスクの あきが ${free}MB しか ありません" >&2; exit 1; fi
    out=$($BLENDER -b --python-exit-code 1 --python blender/render.py -- $s < /dev/null 2>&1 | grep -E "^(FRAME|DONE|Traceback|[A-Za-z]*Error:)")
    echo "$out" | grep -E "DONE|Error" 
    [[ "$out" == *"DONE $s"* ]] && break
    echo "RETRY $s ($try)"; sleep 10
    (( try == 6 )) && { echo "NG $s" >&2; exit 1 }
  done
  case $s in town|globe|voices|flight) rate=24 ;; *) rate=12 ;; esac
  ffmpeg -v error -y -framerate $rate -pattern_type glob -i "out/frames/$s/[0-9]*.jpg" \
    -vf "scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,fps=24" \
    -c:v libx264 -crf 13 -preset slow -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    "public/shots/$s.mp4" < /dev/null || { echo "NG encode $s" >&2; exit 1 }
  echo "OK $s $(ls out/frames/$s | wc -l) $(date +%H:%M)"
  \rm -rf "out/frames/$s"
done
echo ALLDONE
