#!/bin/sh
# したがきの コマを ならべて 1まいに する: scripts/sheet.sh out/s1 out/sheet.jpg [よこの かず] [はば] [ばめん ...]
set -e
d=$1; o=$2; c=${3:-4}; w=${4:-640}; shift 4 2>/dev/null || shift $#
t=$(mktemp -d); i=0
if [ $# -eq 0 ]; then set -- ""; fi
for p in "$@"; do for f in "$d"/$p*.jpg; do i=$((i+1)); ffmpeg -v error -y -i "$f" -vf "scale=$w:-1" "$t/$(printf %03d $i).jpg"; done; done
r=$(( (i + c - 1) / c ))
ffmpeg -v error -y -i "$t/%03d.jpg" -vf "tile=${c}x${r}" -frames:v 1 "$o"
\rm -rf "$t"
