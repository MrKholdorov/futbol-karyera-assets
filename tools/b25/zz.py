import sys
from PIL import Image
a=[Image.open(f'/tmp/claude-0/s/246657443010/scratchpad/mc/b25/{k}.jpg') for k in sys.argv[1:]]
S=Image.new('RGB',(max(i.width for i in a),sum(i.height for i in a)));y=0
for i in a:S.paste(i,(0,y));y+=i.height
S.save('/tmp/claude-0/s/246657443010/scratchpad/mc/b25/z.jpg',quality=86)
