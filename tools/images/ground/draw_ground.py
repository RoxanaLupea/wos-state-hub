# A drawn Icefield ground for the whole state, seamless: every pixel comes from its place on the map, so any two
# pieces drawn separately join with no seam. Two game tones in noise-shaped patches, edges wobbled (her, 20 Dec).
import cv2, numpy as np, sys
LIGHT=np.array([245,225,221],np.float32); SHADE=np.array([231,209,203],np.float32)   # BGR, game Icefield
def lattice(ix,iy,seed):
    h=(ix.astype(np.int64)*374761393+iy.astype(np.int64)*668265263+seed*1442695041)&0xFFFFFFFF
    h=((h^(h>>13))*1274126177)&0xFFFFFFFF
    return ((h^(h>>16))&0xFFFF).astype(np.float32)/65535.0
def vnoise(x,y,cell,seed):
    gx=x/cell; gy=y/cell; ix=np.floor(gx); iy=np.floor(gy); fx=gx-ix; fy=gy-iy
    ux=fx*fx*fx*(fx*(fx*6-15)+10); uy=fy*fy*fy*(fy*(fy*6-15)+10)
    a=lattice(ix,iy,seed); b=lattice(ix+1,iy,seed); c=lattice(ix,iy+1,seed); d=lattice(ix+1,iy+1,seed)
    return (a*(1-ux)+b*ux)*(1-uy)+(c*(1-ux)+d*ux)*uy
def fbm(x,y,cell,seed,oct=4):
    # each layer turned by its own angle, so no square grid shows through
    s=0; a=1; t=0
    for i in range(oct):
        ang=0.61+i*1.13; c,sn=np.cos(ang),np.sin(ang)
        s=s+a*vnoise(c*x-sn*y+i*911.3,sn*x+c*y-i*577.1,cell/2**i,seed+i*101); t+=a; a*=0.5
    return s/t
def ground(x0,y0,w,h,tile_px=201,seed=7):
    """The ground at screen pixels x0..x0+w, y0..y0+h of a map drawn at tile_px pixels a tile."""
    X,Y=np.meshgrid(np.arange(x0,x0+w,dtype=np.float32),np.arange(y0,y0+h,dtype=np.float32))
    Y=Y*1.41                                     # the ground seen at an angle: shapes wider than tall
    cell=tile_px*1.6
    wx=(fbm(X,Y,cell/3,seed+11)-0.5)*cell*0.28; wy=(fbm(X,Y,cell/3,seed+23)-0.5)*cell*0.28
    f=fbm(X+wx,Y+wy,cell,seed)
    region=(fbm(X,Y,cell*6,seed+57,oct=2)-0.5)*0.22   # some stretches mostly light, others mostly shaded
    m=np.clip((f-0.5+region)*420+0.5,0,1)[...,None]     # half light, half shade; edge about 2 px soft
    return (SHADE*(1-m)+LIGHT*m).astype(np.uint8)
if __name__=='__main__':
    a=ground(0,0,1080,900); b=ground(1080,0,1080,900); whole=ground(0,0,2160,900)
    joined=np.hstack([a,b]); print('max difference between two pieces joined and one drawn whole:',int(np.abs(joined.astype(int)-whole).max()))
    show=joined.copy(); cv2.line(show,(1080,0),(1080,899),(0,0,255),1)
    cv2.imwrite('seamless-two-pieces.png',joined); cv2.imwrite('seamless-two-pieces-marked.png',show)
