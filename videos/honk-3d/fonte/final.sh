cd /tmp/claude-0/s/284666684470/scratchpad/v3d
ffmpeg -y -v error -framerate 30 -i up/%04d.jpg -framerate 30 -i cap/%04d.png -i voz.mp3 -i m3d.wav \
 -filter_complex "[0][1]overlay=0:0,format=yuv420p[v];[2]aformat=channel_layouts=stereo,volume=1.0,asplit[vo][sc];[3]volume=0.55[mu];[mu][sc]sidechaincompress=threshold=0.05:ratio=4:attack=20:release=300[md];[vo][md]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -preset slow -crf 16 -profile:v high -c:a aac -b:a 192k -shortest -movflags +faststart honk3d.mp4
