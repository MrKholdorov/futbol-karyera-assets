# duo.sh nom '{K obyekt}' [davom] [ang] : ikki futbolchi sahnasi
cd /tmp/claude-0/s/246657443010/scratchpad; export NODE_PATH=$(npm root -g) GFX=${GFX:-low} W=420 H=460
JS="window.__ang=${4:-.5};window.__k=$2;$(cat mc/b25/duo.js)" timeout 100 node mc/b24/rec.cjs mc/b25/$1 ${3:-2.4} 20 hovli yaqin 0.1 && python3 mc/b24/sh2.py mc/b25/$1 mc/b25/$1.jpg 10 ${F0:-0} ${F1:-40} 1 190
