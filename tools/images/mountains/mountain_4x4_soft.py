# The 4x4 mountain at 622:562: the whole diamond in the game's real colours, nothing inside it cut;
# the fade is only past its edge, by transparency. Pixels the first shot lacks (left button, its march
# line, the edges) come from her other shots of the same place.
import cv2, numpy as np
exec(open('/home/claude/wos-state-hub/tools/images/lake-from-shots/uimask.py').read())
U='/mnt/user-data/uploads/'
P=np.array([808.4,1591.7]); ex=np.array([143,-101.]); ey=np.array([-143,-101.])
pos=lambda x,y: P+(x-623)*ex+(y-561)*ey
PAD=120; H,W=2340,1080; HH,WW=H+2*PAD,W+2*PAD
canvas=np.zeros((HH,WW,3),np.float32); have=np.zeros((HH,WW),bool)
ui=ui_mask(H,W)
def add(img, M, okmask):
    M=M.copy(); M[:,2]+=PAD
    w=cv2.warpAffine(img.astype(np.float32),M,(WW,HH))
    ok=cv2.warpAffine(okmask.astype(np.uint8),M,(WW,HH),flags=cv2.INTER_NEAREST)>0
    ok&=~have; canvas[ok]=w[ok]; have[ok]=True
I1=cv2.imread(U+'73ec8fb8-image.png'); I2=cv2.imread(U+'014913b6-image.png'); I7=cv2.imread(U+'51ea9c73-image.png')
band=np.ones((H,W),bool); band[1635:1700]=False            # shot 1's march line
ui1=ui.copy(); ui1[1130:1450,0:80]=True                    # plain map between the left button and handle
add(I1,np.float32([[1,0,0],[0,1,0]]),ui1&band)
okline=ui.copy(); okline[1598:1633]=False; okline[1130:1450,0:80]=True; okline[1120:1380,0:280]=False   # shot 2: its own line and red tile
add(I2,np.float32([[1,0,0],[0,1,0]]),okline)
ok7=ui.copy(); ok7[900:1660,380:1060]=False                  # shot 7: its blue tile and pop-up
add(I7,np.float32([[1,0,86.49],[0,1,568.77]]),ok7)
corners=np.array([pos(621.5,561.5),pos(625.5,561.5),pos(625.5,565.5),pos(621.5,565.5)])+PAD
dia=np.zeros((HH,WW),np.uint8); cv2.fillPoly(dia,[corners.astype(np.int32)],255)
FADE=20   # screen px past the edge
LIGHT_FADE=150   # screen px inside the edge over which the light patches fade
dist=cv2.distanceTransform((dia==0).astype(np.uint8),cv2.DIST_L2,5)
alpha=np.clip(1-dist/FADE,0,1)**1.5
miss=((alpha>0)&~have).astype(np.uint8)
hv=have.astype(np.float32); near=cv2.GaussianBlur(canvas*hv[...,None],(0,0),25)/(cv2.GaussianBlur(hv,(0,0),25)[...,None]+1e-4)
canvas[miss>0]=near[miss>0]   # the two corner tips past every shot: plain ground filled from around them
print('diamond pixels missing:',int(((dia>0)&~have).sum()))
# the game's light ground patches fade out towards the diamond's edge (transparency, real colours); ruins and the
# darker ground stay solid to the edge, so no straight line shows where a light patch meets our ground
Lc=cv2.cvtColor(np.clip(canvas,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
fc=canvas; rbc=cv2.GaussianBlur(fc[...,2]-fc[...,0],(0,0),1.5)
mu=cv2.blur(Lc,(5,5)); sd=np.sqrt(np.maximum(cv2.blur(Lc*Lc,(5,5))-mu*mu,0))
ruins=((Lc<48)|((rbc>-3)&(sd>7))|(rbc>5)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(ruins,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),8)
ruins=np.isin(lab,[i for i in range(1,n) if st[i,4]>=80]).astype(np.float32)
scorch=np.clip((86-Lc)/12,0,1)                       # ground darker than the plain ground: scorch, shadows, craters
solid=cv2.GaussianBlur(np.maximum(cv2.dilate(ruins,np.ones((5,5),np.uint8)),scorch),(0,0),3)
light=1-np.clip(solid,0,1)                           # plain ground, light or dark: fades near the edge
inside=cv2.distanceTransform((dia>0).astype(np.uint8),cv2.DIST_L2,5)
keep=np.clip(inside/LIGHT_FADE,0,1)
alpha=alpha*(1-light*(1-keep))
x0,y0,w,h=cv2.boundingRect(corners.astype(np.int32)); x0-=FADE; y0-=FADE; w+=2*FADE; h+=2*FADE
rgba=np.dstack([canvas,alpha*255]).astype(np.uint8)[y0:y0+h,x0:x0+w]
cv2.imwrite('mountain-4x4-soft.png',rgba); np.save('cornerpts.npy',(corners-[x0,y0]))
