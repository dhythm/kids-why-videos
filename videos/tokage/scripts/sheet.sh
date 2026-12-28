#!/bin/bash
# たしかめる ための いちらん: scripts/sheet.sh <でる jpg> <びょう>…
set -e
out=$1; shift
d=$(mktemp -d)
node scripts/stills.mjs "$d" --scale=0.34 "$@" < /dev/null 2>&1 | grep -v -E 'range request|Audio' || true
ffmpeg -v error -y -pattern_type glob -i "$d/*.png" -vf "tile=3x$(( ($# + 2) / 3 )):padding=6" -frames:v 1 "$out"
