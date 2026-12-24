import numpy as np,sys
B='/tmp/claude-0/s/246657443010/scratchpad/';sys.path[:0]=[B+'mc/tana',B+'tn/py',B+'tn/py2'];from lib import *
import igl
z=np.load(B+'tn/t1.npz');BV=z['V'];BQ=z['Q'];GW=z['GW'];BF=tri(BQ)
GN=['tors','armL','foreL','armR','foreR','legL','shinL','footL','legR','shinR','footR','hips']
JT={'hips':(0,.8919,0),'tors':(0,.8919,0),'armL':(-.215,1.3919,0),'foreL':(-.215,1.1219,0),'armR':(.215,1.3919,0),'foreR':(.215,1.1219,0),'legL':(-.092,.8419,0),'shinL':(-.092,.4419,0),'legR':(.092,.8419,0),'shinR':(.092,.4419,0),'footL':(-.092,.0719,0),'footR':(.092,.0719,0)}
PA={'hips':None,'tors':'hips','armL':'tors','armR':'tors','foreL':'armL','foreR':'armR','legL':'hips','legR':'hips','shinL':'legL','shinR':'legR','footL':'shinL','footR':'shinR'}
def eul(e):
    x,y,zz=(list(e)+[0,0,0])[:3];return rotm([1,0,0],x)@rotm([0,1,0],y)@rotm([0,0,1],zz)
def fk(ps):
    M={}
    for n in['hips','tors','armL','armR','foreL','foreR','legL','legR','shinL','shinR','footL','footR']:
        j=np.array(JT[n]);R=eul(ps.get(n,(0,0,0)));A=np.eye(4);A[:3,:3]=R;A[:3,3]=j-R@j;M[n]=A if PA[n] is None else M[PA[n]]@A
    return np.stack([M[n] for n in GN])
def lbs(V,W,M,inv=False):
    B_=np.einsum('ij,jkl->ikl',W,M)
    if inv:B_=np.linalg.inv(B_)
    return np.einsum('ikl,il->ik',B_[:,:3,:3],V)+B_[:,:3,3]
def sdf(V,F,lo,hi,h):
    n=np.ceil((np.array(hi)-lo)/h).astype(int)+1;g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1).reshape(-1,3)
    d=igl.signed_distance(g,V,F.astype(np.int64),sign_type=igl.SIGNED_DISTANCE_TYPE_FAST_WINDING_NUMBER)[0];return d.reshape(n).astype(np.float32)
@njit(cache=True)
def smp(D,lo,h,x,y,z,g):
    a=(x-lo[0])/h;b=(y-lo[1])/h;c=(z-lo[2])/h;i=int(a);j=int(b);k=int(c)
    if i<0 or j<0 or k<0 or i>=D.shape[0]-1 or j>=D.shape[1]-1 or k>=D.shape[2]-1:return 1.
    a-=i;b-=j;c-=k
    v000=D[i,j,k];v001=D[i,j,k+1];v010=D[i,j+1,k];v011=D[i,j+1,k+1];v100=D[i+1,j,k];v101=D[i+1,j,k+1];v110=D[i+1,j+1,k];v111=D[i+1,j+1,k+1]
    x0=(v000*(1-c)+v001*c)*(1-b)+(v010*(1-c)+v011*c)*b;x1=(v100*(1-c)+v101*c)*(1-b)+(v110*(1-c)+v111*c)*b
    y0=(v000*(1-c)+v001*c)*(1-a)+(v100*(1-c)+v101*c)*a;y1=(v010*(1-c)+v011*c)*(1-a)+(v110*(1-c)+v111*c)*a
    z0=(v000*(1-b)+v010*b)*(1-a)+(v100*(1-b)+v110*b)*a;z1=(v001*(1-b)+v011*b)*(1-a)+(v101*(1-b)+v111*b)*a
    g[0]=x1-x0;g[1]=y1-y0;g[2]=z1-z0;n=np.sqrt(g[0]**2+g[1]**2+g[2]**2)+1e-9;g/=n;return x0*(1-a)+x1*a
@njit(cache=True)
def sim(X,E,L,BE,BL,D,lo,h,pin,PX,steps,it,thick,mu,grav,kb,ks,damp,selfn,selfr):
    n=len(X);V=np.zeros_like(X);g=np.zeros(3);dt=1/90.;P=X.copy()
    cs=selfr*1.0;H=1<<18;head=np.empty(H,np.int64);nxt=np.empty(n,np.int64)
    for st in range(steps):
        for i in range(n):
            if pin[i]>0:
                for k in range(3):P[i,k]=PX[i,k]
                continue
            V[i,1]-=grav*dt
            for k in range(3):
                V[i,k]*=damp;P[i,k]=X[i,k]+V[i,k]*dt
        for q in range(it):
            for e in range(len(E)):
                a=E[e,0];b=E[e,1];dx=P[a,0]-P[b,0];dy=P[a,1]-P[b,1];dz=P[a,2]-P[b,2];l=np.sqrt(dx*dx+dy*dy+dz*dz)+1e-9
                wa=0. if pin[a]>0 else 1.;wb=0. if pin[b]>0 else 1.
                if wa+wb==0:continue
                s=(l-L[e])/l/(wa+wb)*(ks if l>L[e] else ks*.8);P[a,0]-=dx*s*wa;P[a,1]-=dy*s*wa;P[a,2]-=dz*s*wa;P[b,0]+=dx*s*wb;P[b,1]+=dy*s*wb;P[b,2]+=dz*s*wb
            for e in range(len(BE)):
                a=BE[e,0];b=BE[e,1];dx=P[a,0]-P[b,0];dy=P[a,1]-P[b,1];dz=P[a,2]-P[b,2];l=np.sqrt(dx*dx+dy*dy+dz*dz)+1e-9
                if l<BL[e]:
                    s=(l-BL[e])/l*.5*kb;wa=0. if pin[a]>0 else 1.;wb=0. if pin[b]>0 else 1.
                    P[a,0]-=dx*s*wa;P[a,1]-=dy*s*wa;P[a,2]-=dz*s*wa;P[b,0]+=dx*s*wb;P[b,1]+=dy*s*wb;P[b,2]+=dz*s*wb
            if q%3==2 or q==it-1:
                for i in range(n):
                    if pin[i]>0:continue
                    d=smp(D,lo,h,P[i,0],P[i,1],P[i,2],g)
                    if d<thick:
                        c=thick-d
                        for k in range(3):P[i,k]+=g[k]*c
                        # ishqalanish
                        dx=P[i,0]-X[i,0];dy=P[i,1]-X[i,1];dz=P[i,2]-X[i,2];dn=dx*g[0]+dy*g[1]+dz*g[2];tx=dx-dn*g[0];ty=dy-dn*g[1];tz=dz-dn*g[2];t=np.sqrt(tx*tx+ty*ty+tz*tz)+1e-12;f=min(1.,mu*c/t)
                        P[i,0]-=tx*f;P[i,1]-=ty*f;P[i,2]-=tz*f
        if selfn>0 and st%selfn==0:
            head[:]=-1
            for i in range(n):
                k=((int(np.floor(P[i,0]/cs))*73856093)^(int(np.floor(P[i,1]/cs))*19349663)^(int(np.floor(P[i,2]/cs))*83492791))&(H-1);nxt[i]=head[k];head[k]=i
            for i in range(n):
                ci=int(np.floor(P[i,0]/cs));cj=int(np.floor(P[i,1]/cs));ck=int(np.floor(P[i,2]/cs))
                for u in range(-1,2):
                    for v in range(-1,2):
                        for w in range(-1,2):
                            j=head[(((ci+u)*73856093)^((cj+v)*19349663)^((ck+w)*83492791))&(H-1)]
                            while j>=0:
                                if j>i:
                                    dx=P[i,0]-P[j,0];dy=P[i,1]-P[j,1];dz=P[i,2]-P[j,2];l=dx*dx+dy*dy+dz*dz
                                    if l<selfr*selfr and l>1e-12:
                                        l=np.sqrt(l);s=(l-selfr)/l*.5
                                        if pin[i]==0:P[i,0]-=dx*s;P[i,1]-=dy*s;P[i,2]-=dz*s
                                        if pin[j]==0:P[j,0]+=dx*s;P[j,1]+=dy*s;P[j,2]+=dz*s
                                j=nxt[j]
        for i in range(n):
            for k in range(3):
                V[i,k]=(P[i,k]-X[i,k])/dt;X[i,k]=P[i,k]
            s=np.sqrt(V[i,0]**2+V[i,1]**2+V[i,2]**2)
            if s>1.5:
                for k in range(3):V[i,k]*=1.5/s
    return X
def topo(F):
    e=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);o=np.concatenate([F[:,2],F[:,0],F[:,1]]);s=np.sort(e,1);k=s[:,0]*10**7+s[:,1];i=np.argsort(k,kind='stable');k=k[i];s=s[i];o=o[i]
    first=np.r_[True,k[1:]!=k[:-1]];E=s[first];j=np.where(k[1:]==k[:-1])[0];BE=np.stack([o[j],o[j+1]],1);cnt=np.diff(np.r_[np.where(first)[0],len(k)]);bd=E[cnt==1];return E,BE,bd
