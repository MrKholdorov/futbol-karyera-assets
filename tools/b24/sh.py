import sys
from PIL import Image
d,o,c,a,b,st=sys.argv[1:7];c=int(c);L=range(int(a),int(b),int(st));w=int(sys.argv[7]) if len(sys.argv)>7 else 480
I=[Image.open(f"{d}/{i:04d}.jpg") for i in L];h=int(I[0].height*w/I[0].width);S=Image.new("RGB",(w*c,h*(-(-len(I)//c))))
for k,i in enumerate(I):S.paste(i.resize((w,h),1),(k%c*w,k//c*h))
S.save(o,quality=88)
