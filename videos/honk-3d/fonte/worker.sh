#!/bin/bash
# $1 = worker id (0/1), renders chunks of 6 frames interleaved; retries until complete
cd /tmp/claude-0/s/284666684470/scratchpad/v3d
for pass in 1 2 3; do
for ((a=$1*6; a<=822; a+=12)); do
  b=$((a+5)); [ $b -gt 822 ] && b=822
  miss=0; for ((f=a; f<=b; f++)); do [ -s frames/$(printf %04d $f).png ] || miss=1; done
  [ $miss = 0 ] && continue
  for ((f=a; f<=b; f++)); do [ -s frames/$(printf %04d $f).png ] || rm -f frames/$(printf %04d $f).png; done
  A=$a B=$b PCT=50 SPP=20 OUT=frames/ timeout 600 python3 ra.py >> w$1.log 2>&1
done; done
echo WDONE$1 >> w$1.log
