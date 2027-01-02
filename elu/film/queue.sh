#!/bin/bash
# ./queue.sh   works through out/queue.txt ("first last" on each line) until it reads "end"
cd "$(dirname "$0")"; i=1; while :; do l=$(sed -n "${i}p" out/queue.txt); [ "$l" = end ] && break; if [ -z "$l" ]; then sleep 3; continue; fi; ./frames.sh $l; i=$((i+1)); done; echo queue finished
