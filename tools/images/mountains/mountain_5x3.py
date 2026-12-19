# The 5x3 mountain cut along her own outline (her drawing on shot 5, 01:20), from the joined shots 1-4.
# Real colours, the edge softened by 1.5 px only.
import cv2, numpy as np
SNOW_SEE=0.3
U='/mnt/user-data/uploads/'
F=['e784d5ad','90252767','e287af6b','d6fa25de']
I=np.stack([cv2.imread(U+f+'-image.png')[:2340,:1080] for f in F]).astype(np.float32)
canvas=np.take_along_axis(I,np.argmin(I[...,2]-I[...,1],axis=0)[None,...,None],axis=0)[0]
R1=np.array([434.0,1380.0]); ex=np.array([101.5,-71.5]); ey=np.array([-100.5,-71.0])
pos=lambda x,y: R1+(x-563)*ex+(y-848)*ey
cor=np.array([pos(562.5,847.5),pos(567.5,847.5),pos(567.5,850.5),pos(562.5,850.5)])
inside=cv2.imread('/home/claude/wos-state-hub/tools/images/mountains/mountain-5x3-her-outline-mask.png',0)   # her outline, moved onto shots 1-4
orange=cv2.dilate(((canvas[...,2]-canvas[...,0])>12).astype(np.uint8),np.ones((7,7),np.uint8))&(cv2.dilate(inside,np.ones((15,15),np.uint8))>0)
canvas=cv2.inpaint(np.clip(canvas,0,255).astype(np.uint8),orange.astype(np.uint8),7,cv2.INPAINT_TELEA)
# the snow (not the rock) lit like our ice field: the game's snow round it (BGR 214,189,182) becomes ours (246,215,210)
Lm=cv2.cvtColor(canvas,cv2.COLOR_BGR2GRAY).astype(np.float32)
snow=cv2.GaussianBlur(np.clip((Lm-172)/14,0,1),(0,0),1.5)[...,None]   # only true snow; the grey rock faces stay as the game has them
gain=np.array([246/214,215/189,210/182],np.float32)
canvas=np.clip(canvas*(1-snow)+canvas*gain*snow,0,255)
alpha=cv2.GaussianBlur(inside.astype(np.float32),(0,0),1.5)
alpha=alpha*(1-SNOW_SEE*snow[...,0])   # the white snow a little see-through, so our ground blends in (her, 01:23)
x0,y0,w,h=cv2.boundingRect(cor.astype(np.int32)); x0-=20; y0-=20; w+=40; h+=40
x1,y1,w1,h1=cv2.boundingRect(inside); x0=min(x0,x1-4); y0=min(y0,y1-4); w=max(x0+w,x1+w1+4)-x0; h=max(y0+h,y1+h1+4)-y0
rgba=np.dstack([canvas,alpha]).astype(np.uint8)[y0:y0+h,x0:x0+w]
cv2.imwrite('mountain-5x3.png',rgba); np.save('cornerpts.npy',cor-[x0,y0])
