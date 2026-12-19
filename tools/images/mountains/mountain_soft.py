# A mountain picture from her shots: the whole diamond in the game's real colours; ruins and scorch solid to the
# edge; plain ground (light or dark) fades out towards the edge by transparency; a short fade past the edge.
# make(canvas, have, corners, out): canvas = her picture (BGR float), have = where it is real, corners = the diamond's
# 4 corners on it (top-right edge order as pos()).
import cv2, numpy as np
FADE=20; LIGHT_FADE=150; SNOW_KEEP=18; SNOW_FADE=30
def make(canvas, have, corners, out, light_ground=False, our_snow=None):
    HH,WW=have.shape
    dia=np.zeros((HH,WW),np.uint8); cv2.fillPoly(dia,[corners.astype(np.int32)],255)
    dist=cv2.distanceTransform((dia==0).astype(np.uint8),cv2.DIST_L2,5)
    alpha=np.clip(1-dist/FADE,0,1)**1.5
    miss=((alpha>0)&~have).astype(np.uint8)
    hv=have.astype(np.float32); near=cv2.GaussianBlur(canvas*hv[...,None],(0,0),25)/(cv2.GaussianBlur(hv,(0,0),25)[...,None]+1e-4)
    canvas=canvas.copy(); canvas[miss>0]=near[miss>0]
    Lc=cv2.cvtColor(np.clip(canvas,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
    rbc=cv2.GaussianBlur(canvas[...,2]-canvas[...,0],(0,0),1.5)
    mu=cv2.blur(Lc,(5,5)); sd=np.sqrt(np.maximum(cv2.blur(Lc*Lc,(5,5))-mu*mu,0))
    ruins=((Lc<48)|((rbc>-3)&(sd>7))|(rbc>5)).astype(np.uint8)
    n,lab,st,_=cv2.connectedComponentsWithStats(cv2.morphologyEx(ruins,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8)),8)
    ruins=np.isin(lab,[i for i in range(1,n) if st[i,4]>=80]).astype(np.float32)
    if light_ground:   # snow ground (Tundra, Icefield): rock and its shadows are what is darker than the snow
        base=np.percentile(Lc[dia>0],75)
        scorch=np.clip((base-40-Lc)/14,0,1)
        scorch=cv2.morphologyEx(scorch,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    else:              # the castle's dark ground: scorch is what is darker than the plain ground
        scorch=np.clip((86-Lc)/12,0,1)
    solid=cv2.GaussianBlur(np.maximum(cv2.dilate(ruins,np.ones((5,5),np.uint8)),scorch),(0,0),3)
    plain=1-np.clip(solid,0,1)
    inside=cv2.distanceTransform((dia>0).astype(np.uint8),cv2.DIST_L2,5)
    if light_ground:   # a snowy mountain: the rock, a little snow round its base kept solid, then that snow fades out
        rock=(scorch>0.5).astype(np.uint8)
        n,lab,st,_=cv2.connectedComponentsWithStats(rock,8)
        rock=np.isin(lab,[i for i in range(1,n) if st[i,4]>=60]).astype(np.uint8)
        fromrock=cv2.distanceTransform(1-rock,cv2.DIST_L2,5)
        alpha=np.minimum(alpha,np.clip(1-(fromrock-SNOW_KEEP)/SNOW_FADE,0,1))
        if our_snow is not None:   # the snow round the base brought to our ice field's snow; the rock keeps its colours
            snow=(scorch<0.5)&(dia>0)
            game_snow=np.median(canvas[snow],axis=0)
            lift=np.clip(our_snow/game_snow,1,1.5)
            w=np.clip(cv2.GaussianBlur(1-np.clip(scorch,0,1),(0,0),2),0,1)[...,None]
            canvas=canvas*(1-w)+np.clip(canvas*lift,0,255)*w
    else:
        alpha=alpha*(1-plain*(1-np.clip(inside/LIGHT_FADE,0,1)))
    x0,y0,w,h=cv2.boundingRect(corners.astype(np.int32)); x0-=FADE; y0-=FADE; w+=2*FADE; h+=2*FADE
    pad=max(0,-x0,-y0,x0+w-WW,y0+h-HH)
    rgba=np.dstack([np.clip(canvas,0,255),alpha*255]).astype(np.uint8)
    rgba=cv2.copyMakeBorder(rgba,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=(0,0,0,0))[y0+pad:y0+pad+h,x0+pad:x0+pad+w]
    cv2.imwrite(out,rgba); return corners-[x0,y0]
