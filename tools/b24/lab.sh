# lab.sh nom "skript JS" [davom] [ang]
cd /tmp/claude-0/s/246657443010/scratchpad; export NODE_PATH=$(npm root -g) GFX=${GFX:-low} W=420 H=460
JS="window.__ang=${4:-0};$2;$(cat mc/b24/lab.js)" timeout 100 node mc/b24/rec.cjs mc/b24/$1 ${3:-3.2} 20 hovli yaqin 0.1 && python3 mc/b24/sh2.py mc/b24/$1 mc/b24/$1.jpg 10 ${F0:-4} ${F1:-64} 1 190
