# The 4x6 mountain at 10:235 (her 5 shots 01:25, centre 12:238): red tiles on 10:235, 10:240, 13:240, 13:238, 13:237.
# Cut the 5x3's way: along an outline round the mountain and its mist, rock real, the white snow lit like our ice field
# and 30% see-through. The outline here is drawn from the picture (no outline from her yet): rock joined, then 18 px.
import cv2, numpy as np
SNOW_SEE=0.3
U='/mnt/user-data/uploads/'
F=['65dec150','ab978585','a5d4208a','2701ebe7','d0561cd8']
I=np.stack([cv2.imread(U+f+'-image.png')[:2340,:1080] for f in F]).astype(np.float32)
canvas=np.take_along_axis(I,np.argmin(I[...,2]-I[...,1],axis=0)[None,...,None],axis=0)[0]
C=np.array([(624,1525),(120,1174),(420,964),(625,1107),(725,1175)],float)
tiles=np.array([(10,235),(10,240),(13,240),(13,238),(13,237)],float)
A=np.c_[np.ones(5),tiles[:,0]-10,tiles[:,1]-235]
sol,*_=np.linalg.lstsq(A,C,rcond=None); O,ex,ey=sol
pos=lambda x,y: O+(x-10)*ex+(y-235)*ey
cor=np.array([pos(9.5,234.5),pos(13.5,234.5),pos(13.5,240.5),pos(9.5,240.5)])
dia=np.zeros(canvas.shape[:2],np.uint8); cv2.fillPoly(dia,[cor.astype(np.int32)],255)
L=cv2.cvtColor(np.clip(canvas,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
base=np.percentile(L[dia>0],75)
rock=((L<base-40)&(cv2.dilate(dia,np.ones((41,41),np.uint8))>0)).astype(np.uint8)
n,lab,st,_=cv2.connectedComponentsWithStats(rock,8); rock=np.isin(lab,[i for i in range(1,n) if st[i,4]>=150]).astype(np.uint8)
blob=cv2.morphologyEx(rock,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(61,61)))
blob=(cv2.distanceTransform(1-blob,cv2.DIST_L2,5)<=18).astype(np.uint8)
blob=cv2.GaussianBlur(blob.astype(np.float32),(0,0),6)>0.5     # a smooth outline
cs,_=cv2.findContours(blob.astype(np.uint8),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
cs=[c for c in cs if cv2.contourArea(c)>3000]   # every peak of it, the small ones too
inside=np.zeros_like(dia); cv2.drawContours(inside,cs,-1,255,-1)
cv2.imwrite('outline-mask.png',inside)
ring=(cv2.dilate(inside,np.ones((61,61),np.uint8))>0)&(inside==0)&(dia>0)
game_snow=np.percentile(canvas[ring],75,axis=0); gain=np.array([246,215,210],np.float32)/game_snow
print('game snow BGR',game_snow.round(),'gain',gain.round(3))
snow=cv2.GaussianBlur(np.clip((L-(np.percentile(L[ring],50)-15))/14,0,1),(0,0),1.5)[...,None]
canvas=np.clip(canvas*(1-snow)+canvas*gain*snow,0,255)
alpha=cv2.GaussianBlur(inside.astype(np.float32),(0,0),1.5)*(1-SNOW_SEE*snow[...,0])
x0,y0,w,h=cv2.boundingRect(cor.astype(np.int32)); x0-=20; y0-=20; w+=40; h+=40
rgba=np.dstack([canvas,alpha]).astype(np.uint8)
pad=60; rgba=cv2.copyMakeBorder(rgba,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0))[y0+pad:y0+pad+h,x0+pad:x0+pad+w]
cv2.imwrite('mountain-4x6.png',rgba); np.save('cornerpts.npy',cor-[x0,y0])
src=np.take_along_axis(I,np.argmin(I[...,2]-I[...,1],axis=0)[None,...,None],axis=0)[0].astype(np.uint8)
cv2.polylines(src,[cor.astype(np.int32)],True,(80,220,255),2,cv2.LINE_AA)
cv2.drawContours(src,cs,-1,(60,60,255),2,cv2.LINE_AA)
cv2.imwrite('source-4x6-outline.png',src)
print('corners',cor.round())
