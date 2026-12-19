# The 5x3 mountain at 563:848 (her 5 shots 01:07, centre 565:849): red tiles on 563:848, 564:848, 563:850, 567:850.
import cv2, numpy as np, sys
sys.path.insert(0,'/home/claude/wos-state-hub/tools/images/mountains'); from mountain_soft import make
U='/mnt/user-data/uploads/'
F=['e784d5ad','90252767','e287af6b','d6fa25de']
I=np.stack([cv2.imread(U+f+'-image.png')[:2340,:1080] for f in F]).astype(np.float32)
red=I[...,2]-I[...,1]                     # the red tile: per pixel, the shot where it is least red
canvas=np.take_along_axis(I,np.argmin(red,axis=0)[None,...,None],axis=0)[0]
# the game's orange territory line along the lower right edge: taken out, filled from the snow beside it
orange=((canvas[...,2]-canvas[...,0])>12).astype(np.uint8)
orange=cv2.dilate(orange,np.ones((7,7),np.uint8))
canvas=cv2.inpaint(np.clip(canvas,0,255).astype(np.uint8),orange,7,cv2.INPAINT_TELEA).astype(np.float32)
R1=np.array([434.0,1380.0]); ex=np.array([101.5,-71.5]); ey=np.array([-100.5,-71.0])
pos=lambda x,y: R1+(x-563)*ex+(y-848)*ey
corners=np.array([pos(562.5,847.5),pos(567.5,847.5),pos(567.5,850.5),pos(562.5,850.5)])
c=make(canvas,np.ones(canvas.shape[:2],bool),corners,'mountain-5x3.png',light_ground=True,our_snow=np.array([245.,214.,208.]))
np.save('cornerpts.npy',c); print(corners.round())
