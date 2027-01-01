cd /tmp/claude-0/s/246657443010/scratchpad; export NODE_PATH=$(npm root -g) GFX=${GFX:-low} W=560 H=420
SEED=$2 JS="window.__ang=${4:-.3};$(cat mc/b24/top.js)" timeout 110 node mc/b24/rec.cjs mc/b24/$1 ${5:-4} 12 hovli yaqin $3 && python3 - $1 <<'P'
import sys,json
from PIL import Image,ImageDraw
d='mc/b24/'+sys.argv[1];L=json.load(open(d+'/log.json'));w,h=316,237;S=Image.new('RGB',(6*w,8*h))
for i in range(min(48,len(L))):
    im=Image.open(f'{d}/{i:04d}.jpg').resize((w,h));ImageDraw.Draw(im).text((3,3),f"{i} {L[i]['cue']}",fill='yellow');S.paste(im,(i%6*w,i//6*h))
S.save(d+'.jpg',quality=88)
P
