import numpy as np
from numba import njit
@njit(cache=True)
def rast(P,F,N,C,W,H,img,zb):
    for f in range(len(F)):
        a,b,c=F[f];x0,y0,z0=P[a];x1,y1,z1=P[b];x2,y2,z2=P[c]
        ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(ar)<1e-9:continue
        for y in range(max(0,int(np.ceil(min(y0,y1,y2)))),min(H-1,int(max(y0,y1,y2)))+1):
            for x in range(max(0,int(np.ceil(min(x0,x1,x2)))),min(W-1,int(max(x0,x1,x2)))+1):
                u=((x1-x)*(y2-y)-(x2-x)*(y1-y))/ar;v=((x2-x)*(y0-y)-(x0-x)*(y2-y))/ar;w=1-u-v
                if u<-1e-6 or v<-1e-6 or w<-1e-6:continue
                z=u*z0+v*z1+w*z2
                if z>zb[y,x]:
                    zb[y,x]=z
                    n=u*N[a]+v*N[b]+w*N[c];n=n/(np.sqrt((n*n).sum())+1e-9)
                    if n[2]<0:n=-n
                    l=.22+.75*max(0.,n[0]*.45+n[1]*.55+n[2]*.7)+.15*max(0.,-n[0]*.8+n[2]*.3)
                    for k in range(3):img[y,x,k]=min(255.,l*(u*C[a,k]+v*C[b,k]+w*C[c,k]))
def vn(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=np.zeros_like(V)
    for k in range(3):np.add.at(o,F[:,k],n)
    return o/(np.linalg.norm(o,axis=1,keepdims=True)+1e-12)
def tri(q):return np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]])
def view(parts,ang,cen,half,W=500,H=700,bg=70):
    img=np.full((H,W,3),float(bg));zb=np.full((H,W),-1e9);c,s=np.cos(ang),np.sin(ang);R=np.array([[c,0,-s],[0,1,0],[s,0,c]]);k=H/2/half
    for V,F,col in parts:
        N=vn(V,F)@R.T;Q=(V-np.array(cen))@R.T;S=np.stack([W/2+Q[:,0]*k,H/2-Q[:,1]*k,Q[:,2]],1);C=np.broadcast_to(np.array(col,float),V.shape).copy()
        rast(S,F.astype(np.int64),N,C,W,H,img,zb)
    return img.astype(np.uint8)
def rotm(ax,a):
    ax=np.array(ax,float);ax/=np.linalg.norm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def align(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b
    if np.linalg.norm(v)<1e-8:return np.eye(3)
    return rotm(v,np.arctan2(np.linalg.norm(v),c))
