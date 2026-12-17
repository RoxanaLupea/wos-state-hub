# Line up every two shots that overlap, then solve all corrections together.
import json, numpy as np, cv2
exec(open('uimask.py').read())
D=json.load(open('detect.json')); P={int(k):v for k,v in json.load(open('lake2_positions.json')).items()}
S=1.02; A,B=275*S,194.5*S
UI=ui_mask(2340,1080); Y,X=np.mgrid[0:2340,0:1080].astype(np.float32)
o={}; G={}; Wt={}
for k in P:
    d=D[k]; u,v=P[k]
    o[k]=np.array([(u-v)*A-d['cx'],-(u+v)*B-d['cy']])
    raw=cv2.imread(f"/mnt/user-data/uploads/{d['file']}-image.png")[:2340,:1080]
    r,b=raw[...,2].astype(int),raw[...,0].astype(int)
    ok=UI&((np.abs(X-d['cx'])/A+np.abs(Y-d['cy'])/B)>1.12)&(r<b-4)
    Wt[k]=cv2.erode(ok.astype(np.uint8),np.ones((15,15),np.uint8)).astype(np.float32)
    g=cv2.cvtColor(raw,cv2.COLOR_BGR2GRAY).astype(np.float32)
    G[k]=cv2.magnitude(cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1))
ks=sorted(P); eqs=[]
for i in ks:
    for j in ks:
        if j<=i: continue
        dlt=np.round(o[j]-o[i]).astype(int)   # j's screen point p is i's screen point p+dlt... (mosaic = o+screen)
        # i-screen q  <->  j-screen q - dlt
        x0,x1=max(0,dlt[0]),min(1080,1080+dlt[0]); y0,y1=max(0,dlt[1]),min(2340,2340+dlt[1])
        if x1-x0<200 or y1-y0<200: continue
        wi=Wt[i][y0:y1,x0:x1]; wj=Wt[j][y0-dlt[1]:y1-dlt[1],x0-dlt[0]:x1-dlt[0]]
        both=wi*wj
        if both.sum()<40000: continue
        win=cv2.GaussianBlur(both,(0,0),20)
        a=G[i][y0:y1,x0:x1]*win; b=G[j][y0-dlt[1]:y1-dlt[1],x0-dlt[0]:x1-dlt[0]]*win
        (dx,dy),resp=cv2.phaseCorrelate(a,b)
        if resp<0.08 or abs(dx)>60 or abs(dy)>60: continue
        eqs.append((i,j,dx,dy,resp))
print(len(eqs),'pairs')
# correction c: true offset = o + c.  b content at q+d equals a at q -> j must move by -d... check sign on result
idx={k:n for n,k in enumerate(ks)}
def solve(sign):
    Am=[];bx=[];by=[];w=[]
    for i,j,dx,dy,r in eqs:
        row=np.zeros(len(ks)); row[idx[j]]=1; row[idx[i]]=-1; Am.append(row); bx.append(sign*dx); by.append(sign*dy); w.append(r)
    row=np.zeros(len(ks)); row[idx[70]]=1; Am.append(row); bx.append(0); by.append(0); w.append(10)
    Am=np.array(Am); w=np.sqrt(np.array(w))[:,None]
    cx=np.linalg.lstsq(Am*w,np.array(bx)*w[:,0],rcond=None)[0]; cy=np.linalg.lstsq(Am*w,np.array(by)*w[:,0],rcond=None)[0]
    res=np.hypot(Am[:-1]@cx-np.array(bx[:-1]),Am[:-1]@cy-np.array(by[:-1]))
    return cx,cy,res
for sign in (1,-1):
    cx,cy,res=solve(sign); print(sign,'median residual',np.median(res).round(2),'max',res.max().round(1))
cx,cy,res=solve(-1)
json.dump({str(k):[float(o[k][0]+cx[idx[k]]),float(o[k][1]+cy[idx[k]])] for k in ks},open('lake2_offsets.json','w'))
print({k:(round(cx[idx[k]]),round(cy[idx[k]])) for k in ks})
