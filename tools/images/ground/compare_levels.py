import cv2, numpy as np, random, glob, os
random.seed(5)
C=[[random.randint(0,1) for _ in range(4)] for _ in range(4)]
def sheet(path):
    p=lambda r,c: cv2.imread(f'{path}/g-{C[r][c]}{C[r][c+1]}{C[r+1][c+1]}{C[r+1][c]}.webp')
    return np.vstack([np.hstack([p(r,c) for c in range(2)]) for r in range(3)])
vid=lambda t: cv2.imread(f'/tmp/v2/f{t}.png')
shot=lambda f: cv2.resize(cv2.imread(f'/mnt/user-data/uploads/{f}-image.png'),(1080,2340))
game={'icefield':{'near':vid(8),'middle':vid(13),'far':vid(21)},
      'fertile':{'near':shot('64367fb1'),'middle':shot('499cedf1'),'far':shot('de8ab5de')},
      'tundra':{'near':shot('ad9988ad'),'middle':shot('78ab28f9'),'far':shot('6a63771c')},
      'ruins':{'near':shot('628159c2'),'middle':shot('127e21c2'),'far':shot('36352cf3')}}
names={'icefield':'Icefield','tundra':'Tundra','fertile':'Fertile Land','ruins':'Grey and red area'}
for f in glob.glob('/tmp/wang/lvl*.png'): os.remove(f)
n=0
for k in game:
    for lvl in ('near','middle','far'):
        n+=1; g=game[k][lvl]; g=g[400:1500,140:940] if g.shape[0]<2000 else g[600:1700,140:940]
        ours=sheet(f'/tmp/wang/out/{k}/{lvl}')[:1100,:800]
        img=np.full((1180,1640,3),255,np.uint8); img[60:1160,0:800]=g; img[60:1160,840:1640]=ours
        cv2.putText(img,f'{names[k]}, {lvl}: game (left), ours (right)',(10,42),cv2.FONT_HERSHEY_SIMPLEX,1.2,(0,0,0),3)
        cv2.imwrite(f'/tmp/wang/lvl{n}-{k}-{lvl}.png',img)
ims=[cv2.resize(cv2.imread(f),(656,472)) for f in sorted(glob.glob('/tmp/wang/lvl*.png'))]
cv2.imwrite('/tmp/wang/check.png',np.vstack([np.hstack(ims[i:i+3]) for i in range(0,len(ims),3)]))
