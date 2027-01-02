#!/bin/bash
# ./pre.sh   frames of the crowd scene from before it starts (they play inside the sunglasses) and after it ends (inside the browser window)
cd "$(dirname "$0")"; export NODE_PATH=$(npm root -g) LPT=1 SKIP=1 SHOT=crowd; mkdir -p eng/img/pre
for j in 0 1 2 3; do nice -n 10 node render.cjs eng/img/pre 1920 1080 1 "$((1566+j))..1599:4,$((1792+j))..1815:4" "p$j" & done; wait; ls eng/img/pre | wc -l
