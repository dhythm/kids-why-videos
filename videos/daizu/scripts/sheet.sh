#!/bin/sh
# したがきを 1まいに ならべる: scripts/sheet.sh <だすファイル> <よこ>x<たて> <え...>
out=$1; grid=$2; shift 2
d=$(mktemp -d); i=0
for f in "$@"; do ln -s "$(realpath "$f")" "$d/$(printf %03d $i).jpg"; i=$((i + 1)); done
ffmpeg -v error -y -i "$d/%03d.jpg" -vf "scale=960:-1,tile=$grid:padding=6" -frames:v 1 -update 1 -q:v 3 "$out" < /dev/null
s=$?; \rm -rf "$d"; exit $s
