import sys
from PIL import Image, ImageDraw
im=Image.open('/tmp/work/all-laptop.png').convert('RGB')
boxes=eval(sys.argv[1])
H=660; pad=12
out=Image.new('RGB',(sum(b[3]+pad*2 for b in boxes)+16*(len(boxes)-1),H),(20,24,40)); x=0
for n,l,t,w,h in boxes:
    c=im.crop((l-pad,t,l+w+pad,t+min(h,H))); out.paste(c,(x,0)); x+=c.width+16
d=ImageDraw.Draw(out)
for y in (40,92): d.line([(0,y),(out.width,y)],fill=(255,80,80),width=1)
out.save(sys.argv[2])
