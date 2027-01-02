#!/bin/bash
# sheet.sh <label> <frames> [w h q cols tilew]   quick look: small frames on one sheet. The frames are shared between four browsers
n=$1; f="$2"; w=${3:-768}; h=${4:-432}; q=${5:-.5}; c=${6:-4}; tw=${7:-640}; J=${J:-4}
cd "$(dirname "$0")"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}; rm -rf look/$n; mkdir -p look/$n
python3 - "$f" $J > look/$n/.list <<'P'
import sys,re
L=[]
for s in sys.argv[1].split(','):
    a,b,k=re.match(r'^(\d+)(?:\.\.(\d+))?(?::(\d+))?$',s.strip()).groups(); L+=range(int(a),int(b or a)+1,int(k or 1))
J=int(sys.argv[2]); k=-(-len(L)//J)
for i in range(0,len(L),k): print(','.join(map(str,L[i:i+k])))
P
while read -r l; do LPT=1 timeout 900 node render.cjs look/$n $w $h $q "$l" $n & done < look/$n/.list 2>&1; wait
python3 tile.py look/$n.jpg $c $tw look/$n/*.jpg
