# fol.sh nom indeks [pre] [ang] [dist]
cd /tmp/claude-0/s/246657443010/scratchpad; export NODE_PATH=$(npm root -g) GFX=${GFX:-low} W=420 H=460
JS="window.__who=$2;window.__ang=${4:-.5};window.__dist=${5:-4.4};$(cat mc/b24/follow.js)" timeout 100 node mc/b24/rec.cjs mc/b24/$1 3.1 20 hovli yaqin ${3:-4} && python3 mc/b24/sh2.py mc/b24/$1 mc/b24/$1.jpg 10 0 60 1 190
