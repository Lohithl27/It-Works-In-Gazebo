#!/bin/zsh
# contact sheet of out/stills -> out/s.png
cd "$(dirname "$0")"; ffmpeg -v error -y -pattern_type glob -i 'out/stills/*.png' -vf "scale=${2:-640}:-1,tile=${1:-3x3}" -frames:v 1 out/s.png
