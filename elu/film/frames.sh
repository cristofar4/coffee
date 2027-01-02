#!/bin/bash
# ./frames.sh <first> <last> [out folder]   develops the finished frames, several browsers at once. Frames that are already there are kept.
cd "$(dirname "$0")"; A=$1; B=$2; O=${3:-out/f}; J=${J:-4}; export NODE_PATH=$(npm root -g) LPT=1 SKIP=1; mkdir -p "$O"
for j in $(seq 0 $((J-1))); do nice -n 15 node render.cjs "$O" 1920 1080 1 "$((A+j))..$B:$J" "r$j" > "$O/../log-$A-$j.txt" 2>&1 & done; wait
n=0; for f in $(seq "$A" "$B"); do [ -s "$O/$(printf %05d "$f").jpg" ] || { echo "missing $f"; n=$((n+1)); }; done; echo "frames $A to $B done, $n missing"; grep -h "FAILED\|page error" "$O"/../log-"$A"-*.txt | sort | uniq -c | head
