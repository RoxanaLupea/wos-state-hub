# The 5x5 mountain at 563:567 (her 6 shots 01:01, centre 566:570): red tiles on 4 of its corners; the median of
# the shots takes every red tile away.
import cv2, numpy as np, sys
sys.path.insert(0,'/home/claude/wos-state-hub/tools/images/mountains'); from mountain_soft import make
U='/mnt/user-data/uploads/'
F=['1f705d14','6da78175','3f6cb965','05e66289','a5819411','9f18773e']
I=np.stack([cv2.imread(U+f+'-image.png')[:2340,:1080] for f in F]).astype(np.float32)
canvas=np.median(I,axis=0)
R1=np.array([927.5,1256.5]); ex=np.array([100.5,-71.0]); ey=np.array([-100.5,-71.0])
pos=lambda x,y: R1+(x-567)*ex+(y-567)*ey
corners=np.array([pos(562.5,566.5),pos(567.5,566.5),pos(567.5,571.5),pos(562.5,571.5)])
c=make(canvas,np.ones(canvas.shape[:2],bool),corners,'mountain-5x5.png')
np.save('cornerpts5.npy',c); print(corners.round())
