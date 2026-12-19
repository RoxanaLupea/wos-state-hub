# The 4x4 mountain at 622:562 from her 19 Dec shots (first shot, no red tile): grid from her red tiles and the
# free tile 623:561; one soft area around the ruins, the ground turned into a soft shadow on our ice field.
# Writes mountain-4x4-soft.png and cornerpts.npy in the current folder; on_map.py IN OUT shows it on the map ground.
import cv2, numpy as np
exec(open('/home/claude/wos-state-hub/tools/images/lake-from-shots/uimask.py').read())
P=np.array([808.4,1591.7]); ex=np.array([143,-101.]); ey=np.array([-143,-101.])
pos=lambda x,y: P+(x-623)*ex+(y-561)*ey
im=cv2.imread('/mnt/user-data/uploads/73ec8fb8-image.png'); H,W=im.shape[:2]
corners=np.array([pos(621.5,561.5),pos(625.5,561.5),pos(625.5,565.5),pos(621.5,565.5)]).astype(np.int32)
dia=np.zeros((H,W),np.uint8); cv2.fillPoly(dia,[corners],255); dia[1640:1690]=0
f=im.astype(np.float32); L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)
rb=cv2.GaussianBlur(f[...,2]-f[...,0],(0,0),1.5)
mu=cv2.blur(L,(5,5)); sd=np.sqrt(np.maximum(cv2.blur(L*L,(5,5))-mu*mu,0))
s=((L<48)|((rb>-3)&(sd>7))|(rb>5))&(dia>0)
s=s.astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(s,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),8)
s=np.isin(lab,[i for i in range(1,n) if st[i,4]>=80]).astype(np.uint8)
# one soft area around the structures: grown, joined, smoothed
blob=cv2.dilate(s,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
blob=cv2.morphologyEx(blob,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(81,81)))
n,lab,st,_=cv2.connectedComponentsWithStats(blob,8)
blob=np.isin(lab,[i for i in range(1,n) if st[i,4]>=4000]).astype(np.uint8)
blob=blob&(dia>0)
alpha=cv2.GaussianBlur(blob.astype(np.float32),(0,0),26)
alpha=np.clip(alpha*1.15,0,1)*(cv2.GaussianBlur((dia>0).astype(np.float32),(0,0),6))
# the game's ground under the ruins, without the ruins (wide estimate from ground pixels only)
g=(1-cv2.dilate(s,np.ones((9,9),np.uint8))).astype(np.float32)
num=cv2.GaussianBlur(f*g[...,None],(0,0),40); den=cv2.GaussianBlur(g,(0,0),40)[...,None]+1e-3
gameBg=num/den
# far ground (outside the scorch) of the game, for the overall shift
ours=np.array([129,103,98],np.float32)  # BGR of the castle ground (castle-ground.webp mean)
far=f[(dia==0)&(ui_mask(H,W))&(L>95)].mean(0)
# relight: ground gets our snow, keeping the game's own darker scorch relative to its far ground
groundish=1-cv2.GaussianBlur(s.astype(np.float32),(0,0),2)
rel=f/far
out_ground=np.clip(ours*rel,0,255)
lift=float(np.mean(ours)/np.mean(far))
out_struct=np.clip(f*min(lift,1.0+0.45*(lift-1)),0,255)
gm=f[(blob>0)&(cv2.dilate(s,np.ones((9,9),np.uint8))==0)].mean(0)
col=f.copy()   # the game's own colours: its ground is our castle ground's
dark=np.clip((96.0-L)/30.0,0,1)          # scorch and shadows, darker than the plain ground
groundish=1-cv2.GaussianBlur(s.astype(np.float32),(0,0),2)
pass   # real colours everywhere; only the edge fades, by transparency
x0,y0,w,h=cv2.boundingRect(corners); x0=max(x0,0); y0=max(y0,0)
rgba=np.dstack([col,alpha*255]).astype(np.uint8)[y0:y0+h,x0:x0+w]
cv2.imwrite('mountain-4x4-soft.png',rgba)
np.save('cornerpts.npy',corners-[x0,y0])
print('far',far.round(),'lift',round(lift,2),rgba.shape)
