# 2: futbolka va shortik: SDF sirtdan to'qima, XPBD bilan haqiqiy osilish va burmalar
import time;t0=time.time()
from cloth import *
from gpytoolbox import remesh_botsch
from skimage.measure import marching_cubes
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
import scipy.sparse as sp,cv2
which=sys.argv[1] # shirt|short
SA=.8 if which=='shirt' else .42
POSE={'S0':{'armL':(0,0,-SA),'armR':(0,0,SA),'legL':(0,0,-.10),'legR':(0,0,.10)},
'A':{'armL':(0,0,-.13),'armR':(0,0,.13),'legL':(-.0,0,-.02),'legR':(0,0,.02)},
'B':{'armL':(.25,0,-1.75),'armR':(.25,0,1.75),'legL':(.25,0,-.5),'legR':(.25,0,.5)},
'C':{'tors':(.36,.38,0),'armL':(-.75,0,-.3),'armR':(-.75,0,.3),'legL':(-1.15,0,-.08),'legR':(-1.15,0,.08)}}
if which=='shirt':
    POSE['B'].update(legL=(0,0,-.08),legR=(0,0,.08));POSE['C'].update(legL=(-.12,0,-.03),legR=(-.12,0,.03))
keep=np.unique(BF);NV=len(BV)
bodyF=BF
M0=fk(POSE['S0']);VS=lbs(BV,GW,M0);H_=.0065
lo=np.array([-.78,.38,-.24]);hi=np.array([.78,1.62,.26])
D0=sdf(VS,bodyF,lo,hi,H_);print('sdf',D0.shape,round(time.time()-t0,1))
g=np.stack(np.meshgrid(*[lo[i]+np.arange(D0.shape[i])*H_ for i in range(3)],indexing='ij'),-1)
Mi=np.linalg.inv(M0)
if which=='shirt':
    S=gaussian_filter(D0,1.6)-.012
    # bo'yin, yeng, etak qirqimlari
    x,y,zz=g[...,0],g[...,1],g[...,2]
    q1=y-(1.440-.40*(zz+.02)+np.where(zz>0,2.4*x*x,0));q2=(1-np.sqrt((x/.090)**2+((zz+.005)/.135)**2))*.085;kk=.012
    neck=-kk*np.log(np.exp(-np.clip(q1,-.3,.3)/kk)+np.exp(-np.clip(q2,-.3,.3)/kk))
    cuts=[y-1.497,neck,.866-y]
    for sd,n in((-1,'armL'),(1,'armR')):
        m=Mi[GN.index(n)];yy=g@m[1,:3]+m[1,3];cuts.append(np.where((x*sd>.2)&(y>.95),1.175-yy,-1.))
    # oyoqlar hisobga olinmasin: etakda bitta quvur
    lg=y<.90;S=np.where(lg,np.nan,S)
    j=int((.905-lo[1])/H_);S[:,:j+1,:]=S[:,j+1:j+2,:]
else:
    x,y,zz=g[...,0],g[...,1],g[...,2]
    S=gaussian_filter(D0,1.4)-.010
    # chotni to'ldirish: ikki son orasida silliq birlashma
    w=np.exp(-((x/.05)**2))*np.clip((y-.735)/.05,0,1);S=S-w*np.where(np.abs(zz+.01)<.10,.05,0)*np.clip((.10-np.abs(zz+.01))/.05,0,1);S=gaussian_filter(S,1.2)
    S=np.where(y>.97,np.where(np.abs(x)>.20,1,S),S)
    cuts=[y-1.0]
    for sd,n in((-1,'legL'),(1,'legR')):
        m=Mi[GN.index(n)];yy=g@m[1,:3]+m[1,3];cuts.append(np.where(x*sd>0,.612-yy,-1.))
V,F,_,_=marching_cubes(np.nan_to_num(S,nan=1.),0);F=F[:,::-1];V=V*H_+lo
lab=lambda F:sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(F.max()+1,)*2))[1]
# qirqish: silliq chegara uchun chiziq bo'yicha bo'lish
from scipy.interpolate import RegularGridInterpolator as RI
ax=[lo[i]+np.arange(D0.shape[i])*H_ for i in range(3)]
def cut(V,F,f):
    s=f<0;k=s[F].sum(1);Fk=[F[k==3]];nv=[V];nf=[f];n=len(V);cache={}
    def mid(a,b):
        nonlocal n
        q=(min(a,b),max(a,b))
        if q not in cache:
            t=f[a]/(f[a]-f[b]);cache[q]=n;n+=1;nv.append((V[a]+(V[b]-V[a])*np.clip(t,.03,.97))[None]);
        return cache[q]
    ex=[]
    for q in F[(k==1)|(k==2)]:
        ss=s[q]
        i=int(np.argmax(ss)) if ss.sum()==1 else int(np.argmin(ss));a,b,c=q[i],q[(i+1)%3],q[(i+2)%3]
        if ss.sum()==1:ex.append([a,mid(a,b),mid(a,c)])
        else:m1,m2=mid(a,b),mid(a,c);ex+=[[m1,b,c],[m1,c,m2]]
    V=np.concatenate(nv);F=np.concatenate([Fk[0],np.array(ex,int).reshape(-1,3)]);u,i=np.unique(F,return_inverse=True);return V[u],i.reshape(-1,3)
for c in cuts:V,F=cut(V,F,RI(ax,c,bounds_error=False,fill_value=1.)(V))
l=lab(F);b=np.bincount(l).argmax();F=F[l[F[:,0]]==b];u,i=np.unique(F,return_inverse=True);V,F=V[u],i.reshape(-1,3)
# mayda uchburchaklarni yig'ib tashlash
print('mc',len(V),len(F),round(time.time()-t0,1))
E,_,bd=topo(F)
for _ in range(14): # etak va yoqa chizig'ini silliqlash
    nb=np.zeros_like(V);c=np.zeros(len(V));np.add.at(nb,bd[:,0],V[bd[:,1]]);np.add.at(nb,bd[:,1],V[bd[:,0]]);np.add.at(c,bd.ravel(),1);m=c==2;V[m]=.5*V[m]+.5*nb[m]/2
hh=.0068 if which=='shirt' else .0062
V,F=remesh_botsch(V.astype(np.float64),F.astype(np.int32),6,float(hh),True)
E,BE,bd=topo(F);print('remesh',len(V),len(F),'chegara',len(bd),round(time.time()-t0,1))
# mato vaznlari: eng yaqin tana nuqtalaridan, silliqlangan
kt=cKDTree(VS[keep]);dd,ii=kt.query(V,k=8);w=1/(dd+.004)**2;w/=w.sum(1,keepdims=True)
W=np.einsum('ij,ijk->ik',w,GW[keep][ii])
if which=='shirt':
    hp=GN.index('hips');to=GN.index('tors')
    for n in('legL','legR'):W[:,hp]+=W[:,GN.index(n)];W[:,GN.index(n)]=0
    for a in 'LR':W[:,GN.index('arm'+a)]+=W[:,GN.index('fore'+a)];W[:,GN.index('fore'+a)]=0
A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(len(V),)*2).tocsr();A=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
for _ in range(60 if which=='shirt' else 90):W=.4*W+.6*(A@W)
W/=W.sum(1,keepdims=True)
# to'qima o'lchami: torroq joyda ham ko'krak aylanasicha keng
rest=lbs(V,W,M0,True)
dirs=V[E[:,0]]-V[E[:,1]];mid=(V[E[:,0]]+V[E[:,1]])/2
if which=='shirt':
    aw=W[:,GN.index('armL')]+W[:,GN.index('armR')];ae=aw[E].mean(1)
    ys=np.linspace(.78,1.42,60);per=[]
    for q in ys:
        s=(np.abs(V[:,1]-q)<.012)&(aw<.5);p=V[s];per.append(np.ptp(p[:,0])*1.1+np.ptp(p[:,2])*1.35 if s.sum()>5 else np.nan)
    per=np.array(per);mx=np.nanmax(per[(ys>1.15)&(ys<1.3)]);fh=np.interp(mid[:,1],ys[~np.isnan(per)],np.clip(mx*1.0/per,1.0,1.4)[~np.isnan(per)]);fh=np.where(mid[:,1]>1.27,1.05,fh*np.interp(mid[:,1],[.86,1.06],[1.0,1.06]))
    fv=1.035;Lt=np.sqrt(((dirs[:,[0,2]]*fh[:,None])**2).sum(1)+(dirs[:,1]*fv)**2)
    sa=np.where(mid[:,0]>0,1,-1);axd=np.stack([sa*np.sin(SA),-np.full(len(E),np.cos(SA)),0*mid[:,0]],1);al=(dirs*axd).sum(1);pr=np.linalg.norm(dirs-axd*al[:,None],axis=1);La=np.sqrt((al*1.02)**2+(pr*1.13)**2);L=Lt*(1-ae)+La*ae
else:
    lw=np.clip((.93-mid[:,1])/.3,0,1);L=np.sqrt(((dirs[:,[0,2]]*(1.04+.22*lw)[:,None])**2).sum(1)+(dirs[:,1]*1.05)**2)
BL=np.linalg.norm(V[BE[:,0]]-V[BE[:,1]],axis=1)*1.02
rng=np.random.default_rng(3);nz=rng.normal(size=len(V))
for _ in range(6):nz=A@nz
N=vn(V,F);X=V+N*(nz/np.abs(nz).max()*.004)[:,None]
pin=np.zeros(len(V))
bn=np.zeros(len(V),bool);bn[bd.ravel()]=True
if which=='shirt':
    pin[bn&(V[:,1]>1.39)&(np.abs(V[:,0])<.12)]=1
    # yoqa atrofi: bir necha halqa qattiqroq
else:pin[V[:,1]>.975]=1
np.savez(B+f'tn/{which}0.npz',V=V,F=F,W=W,L=L)
def run(X,M,D,steps,it=14,**k):
    p=dict(thick=.0045,mu=6.,grav=6.,kb=.3,ks=.95,damp=.975);p.update(k)
    return sim(X.copy(),E.astype(np.int64),L,BE.astype(np.int64),BL,D,p.get('lo',lo),H_,pin,X.copy(),steps,it,p['thick'],p['mu'],p['grav'],p['kb'],p['ks'],p['damp'],3,.0052)
X0=run(X,M0,D0,150);print('S0',round(time.time()-t0,1));R0=lbs(X0,W,M0,True);out={'S0':X0,'R_S0':R0}
if len(sys.argv)>2:
    for n in('A','B','C'):
        Mp=fk(POSE[n]);VP=lbs(BV,GW,Mp);lo2=lo-np.array([0,.0,.22]) if n=='C' else lo;hi2=hi+np.array([0,0,.42]) if n=='C' else hi;Dp=sdf(VP,bodyF,lo2,hi2,H_);Y=lbs(R0,W,Mp)
        Y=run(Y,Mp,Dp,110,lo=lo2);out[n]=Y;out['R_'+n]=lbs(Y,W,Mp,True);print(n,round(time.time()-t0,1))
np.savez(B+f'tn/{which}1.npz',V=V,F=F,W=W,L=L,**out)
bc=(215,170,140)[::-1];col=(60,50,205) if which=='shirt' else (235,235,240);ims=[]
for n in out:
    if n[0]=='R' or n=='S0':continue
    Mp=fk(POSE[n]);VP=lbs(BV,GW,Mp);c=(0,1.15,0) if which=='shirt' else (0,.75,0);h=.5 if which=='shirt' else .42
    ims.append(np.hstack([view([(VP,BF,bc),(out[n],F,col)],a,c,h,620,620) for a in(.35,1.6,3.5)]))
cv2.imwrite(B+f'tn/{which}.jpg',np.vstack(ims));print(round(time.time()-t0,1))
