
import sys,json
from PIL import Image,ImageDraw
d=sys.argv[1];L=json.load(open(d+'/log.json'));st=int(sys.argv[3]) if len(sys.argv)>3 else 3;F=[l for l in L if l['j']%st==0];c=5;w,h=340,191
S=Image.new('RGB',(c*w,((len(F)+c-1)//c)*h))
for k,l in enumerate(F):
    im=Image.open(f"{d}/{l['n']}_{l['j']:03d}.jpg").resize((w,h));g=ImageDraw.Draw(im);g.text((4,3),f"{l['n']} {l['a']} {l['u']}",fill='yellow');S.paste(im,(k%c*w,k//c*h))
S.save(sys.argv[2],quality=86)