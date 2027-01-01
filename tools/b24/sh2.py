import sys,json
from PIL import Image,ImageDraw
d,o,c,a,b,s=sys.argv[1],sys.argv[2],*map(int,sys.argv[3:7]);w=int(sys.argv[7]) if len(sys.argv)>7 else 220
L=json.load(open(d+'/log.json'));F=list(range(a,min(b,len(L)),s));im0=Image.open(f'{d}/{a:04d}.jpg');cr=im0.height*.82;h=int(w*1.15)
S=Image.new('RGB',(c*w,((len(F)+c-1)//c)*h))
for n,i in enumerate(F):
    im=Image.open(f'{d}/{i:04d}.jpg');W,H=im.size;cw=H/1.15;im=im.crop((int(W/2-cw/2),0,int(W/2+cw/2),H)).resize((w,h));l=L[i];g=ImageDraw.Draw(im);g.text((3,3),f"{i} v{(l.get('v') or 0):.1f} {l.get('mv') or l.get('loc')} {l.get('cue') or ''}",fill='yellow');g.text((3,h-13),f"dc{(l.get('dc') or 0)} om{(l.get('om') or 0)} lp{(l.get('lp') or 0)} lr{(l.get('lr') or 0)}",fill='white');S.paste(im,((n%c)*w,(n//c)*h))
S.save(o,quality=88)
