# A drawn Icefield ground, from the game's two tones (her shots 20 Dec 01:36): light 221,225,245 and shade
# 203,209,231, about half each, in soft-edged blobs a few tiles across, with a fine wobble on their edges.
import cv2, numpy as np, sys
LIGHT=np.array([245,225,221],np.float32); SHADE=np.array([231,209,203],np.float32)   # BGR
def noise(h,w,cell,rng):
    g=rng.random((h//cell+3,w//cell+3)).astype(np.float32)
    return cv2.resize(g,( (w//cell+3)*cell,(h//cell+3)*cell),interpolation=cv2.INTER_CUBIC)[cell:cell+h,cell:cell+w]
def fbm(h,w,cell,rng,oct=4):
    s=np.zeros((h,w),np.float32); a=1; t=0
    for i in range(oct):
        c=max(2,cell>>i); s+=a*noise(h,w,c,rng); t+=a; a*=0.5
    return s/t
def ground(h,w,seed,tile_px=201):
    rng=np.random.default_rng(seed)
    cell=int(tile_px*1.6)                       # blobs about 1.5-3 tiles across
    # the ground is seen at an angle: shapes are wider than tall (the tile's 1.41)
    hh=int(h*1.41)+1
    base=fbm(hh,w,cell,rng)
    wx=(fbm(hh,w,cell//3,rng)-0.5)*cell*0.28; wy=(fbm(hh,w,cell//3,rng)-0.5)*cell*0.28   # wobble
    X,Y=np.meshgrid(np.arange(w,dtype=np.float32),np.arange(hh,dtype=np.float32))
    f=cv2.remap(base,X+wx,Y+wy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA)
    t=np.median(f)
    m=np.clip((f-t)*260+0.5,0,1)[...,None]       # crisp edge, about 2 px soft
    return (SHADE*(1-m)+LIGHT*m).astype(np.uint8)
if __name__=='__main__':
    cv2.imwrite(sys.argv[1],ground(int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4])))
