import numpy as np,sys,cv2
O=sys.argv[1];b=np.load(O+'/b.npz');Q,NU,tri=b['Q'],b['NU'],b['tri'];W,H=1024,512
pm=np.full((H,W,3),np.nan,np.float32);n=np.zeros_like(Q);fn=np.cross(Q[tri[:,1]]-Q[tri[:,0]],Q[tri[:,2]]-Q[tri[:,0]])
from collections import defaultdict
k=np.round(Q*1e5).astype(np.int64);_,w=np.unique(k,axis=0,return_inverse=True);w=w.ravel();m=np.zeros((w.max()+1,3))
for i in range(3):np.add.at(m,w[tri[:,i]],fn)
n=m[w];n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;nmp=np.zeros((H,W,3),np.float32)
S=NU*[W,H]-.5
for t in tri:
    a,b1,c=S[t];x0,y0=np.floor(np.minimum(np.minimum(a,b1),c)-1).astype(int);x1,y1=np.ceil(np.maximum(np.maximum(a,b1),c)+1).astype(int);x0=max(x0,0);y0=max(y0,0);x1=min(x1,W-1);y1=min(y1,H-1)
    if x1<x0 or y1<y0:continue
    gx,gy=np.meshgrid(np.arange(x0,x1+1),np.arange(y0,y1+1));d=(b1[1]-c[1])*(a[0]-c[0])+(c[0]-b1[0])*(a[1]-c[1])
    if abs(d)<1e-9:continue
    u=((b1[1]-c[1])*(gx-c[0])+(c[0]-b1[0])*(gy-c[1]))/d;v=((c[1]-a[1])*(gx-c[0])+(a[0]-c[0])*(gy-c[1]))/d;z=1-u-v;e=-.08;ok=(u>=e)&(v>=e)&(z>=e)
    if ok.any():pm[gy[ok],gx[ok]]=u[ok][:,None]*Q[t[0]]+v[ok][:,None]*Q[t[1]]+z[ok][:,None]*Q[t[2]];nmp[gy[ok],gx[ok]]=u[ok][:,None]*n[t[0]]+v[ok][:,None]*n[t[1]]+z[ok][:,None]*n[t[2]]
np.savez(O+'/pm.npz',pm=pm,nm=nmp)
ims=[]
for f in('och1','toq1'):
    im=cv2.resize(cv2.imread(O+'/'+f+'.png'),(W,H),interpolation=cv2.INTER_AREA)
    if f=='och1':
        for iso in np.arange(1.48,1.72,.01):
            m=np.abs(pm[:,:,1]-iso)<.0004;im[m]=(255,80,0) if abs((iso*100)%5)>.5 and abs((iso*100)%5-5)>.5 else (0,0,255)
        for iso in np.arange(-.08,.081,.02):im[np.abs(pm[:,:,0]-iso)<.0003]=(0,160,0)
        for iso in(-.1,-.05,0):im[np.abs(pm[:,:,2]-iso)<.0004]=(200,0,200)
    ims.append(im)
cv2.imwrite(O+'/niq1.jpg',np.vstack(ims))
