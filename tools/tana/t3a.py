# 3a: o'ng oyoq uchun butsa va paypoq (x>0), SDF dan
from cloth import *
from gpytoolbox import remesh_botsch
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from scipy.interpolate import RegularGridInterpolator as RI
import time,cv2;t0=time.time()
def clean(F,V):
    import scipy.sparse as sp
    l=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(V),)*2))[1];b=np.bincount(l[F[:,0]]).argmax();F=F[l[F[:,0]]==b];u,i=np.unique(F,return_inverse=True);return V[u],i.reshape(-1,3)
import re
src=open(B+'mc/tana/t2.py').read();exec(src[src.index('def cut(V,F,f):'):src.index('for c in cuts:V,F=cut')])
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def caps(g,a,b,r):
    a=np.array(a);b=np.array(b);d=b-a;t=np.clip(((g-a)@d)/(d@d),0,1);return np.linalg.norm(g-a-t[...,None]*d,axis=-1)-r
S2=.002
def grid(lo,hi,h):
    n=np.ceil((np.array(hi)-lo)/h).astype(int)+1;ax=[lo[i]+np.arange(n[i])*h for i in range(3)];return ax,np.stack(np.meshgrid(*ax,indexing='ij'),-1)
# --- butsa
lo=np.array([.02,-.018,-.115]);hi=np.array([.19,.15,.205]);d=sdf(BV,BF,lo,hi,S2);ax,g=grid(lo,hi,S2);x,y,zz=g[...,0],g[...,1],g[...,2]
f=smin(gaussian_filter(d,4.5)-.0048,gaussian_filter(d,1.5)-.0052-.0022*np.clip((y-.045)/.02,0,1),.006);f=gaussian_filter(f,1.2);tq=np.clip((zz-.085)/.04,0,1);f=smin(f,gaussian_filter(d,7.5)-.0062,.008)*tq+f*(1-tq)
# tagcharm konturi
j0=int((.004-lo[1])/S2);j1=int((.022-lo[1])/S2);out2=gaussian_filter(f[:,j0:j1].min(1),3.)+.0026
sole=np.maximum(out2[:,None,:],np.abs(y+.0008-.10*np.maximum(0,zz-.135)-.06*np.maximum(0,-.07-zz))-.0036)
def studs():
    s=np.full(d.shape,1.);pts=[]
    zs=np.array([.150,.118,.085,.052,-.030,-.062]);
    for zq in zs:
        k=int((zq-lo[2])/S2);r=np.where(out2[:,k]<-.010)[0]
        if len(r):pts+=[(ax[0][r[0]],zq),(ax[0][r[-1]],zq)]
    k=int((.165-lo[2])/S2)
    for px,pz in pts:
        q=np.sqrt((x-px)**2+(zz-pz)**2);rr=.0062+.18*(y+.0125);s=np.minimum(s,np.maximum(q-np.clip(rr,.004,.009),np.maximum(-.0125-y,y-.002)))
    return s
st=studs();up=np.maximum(f,-.001-y)
# og'iz: tovon va til balandroq
open_=y-(.083+.30*np.maximum(0,zz-.012)+.35*np.maximum(0,-.045-zz));
up=np.maximum(up,open_)
# ichini bo'shatish (paypoq kiradi)

# yoqa qalinligi
b=smin(up,sole,.0045)
# iplar
Fs=RI(ax,f,bounds_error=False,fill_value=1.)
def surfy(px,pz):
    ys=np.linspace(.14,.02,240);v=Fs(np.stack([np.full(240,px),ys,np.full(240,pz)],1));i=np.where(v<0)[0];return ys[i[0]] if len(i) else .05
cx=[np.average(ax[0],weights=(f[:,:,int((q-lo[2])/S2)].min(1)<0).astype(float)+1e-9) for q in(.05,.12)];lace=np.full(d.shape,1.)
L=[]
for i,zq in enumerate(np.linspace(.055,.112,6)):
    c=.097+(zq-.05)*.10;w=.0165-.004*i/5;a=(c-w,surfy(c-w,zq)+.0008,zq);m=(c,surfy(c,zq)+.0016,zq+.0008);e=(c+w,surfy(c+w,zq)+.0008,zq);L+=[(a,m),(m,e)]
    if i<5:
        z2=zq+.0116;L.append(((c-w,surfy(c-w,zq)+.0008,zq),(c+w*.9,surfy(c+w*.9,z2)+.001,z2)))
for a,e in L:lace=np.minimum(lace,caps(g,a,e,.0021))
# til chokining chuqurchasi
tongue=np.maximum(np.abs(x-(.097+(zz-.05)*.10))-.0125,np.maximum(.045-zz,zz-.112));b=b+.0012*np.clip(1-np.abs(tongue)/.0022,0,1)*(y>.03)
bl=smin(b,lace,.0008);bl=np.minimum(bl,st)
V,F,_,_=marching_cubes(gaussian_filter(bl,.6),0);F=F[:,::-1];V=V*S2+lo;V,F=clean(F,V);print('butsa mc',len(V),len(F),round(time.time()-t0,1))
V=V.astype(np.float64)
lm=RI(ax,lace,bounds_error=False,fill_value=1.)(V);sm=RI(ax,np.minimum(st,1),bounds_error=False,fill_value=1.)(V)
np.savez(B+'tn/boot.npz',V=V,F=F,lace=lm,stud=sm)
# --- paypoq
lo=np.array([.01,.035,-.13]);hi=np.array([.18,.43,.14]);h=.003;d=sdf(BV,BF,lo,hi,h);ax,g=grid(lo,hi,h);x,y,zz=g[...,0],g[...,1],g[...,2]
f=gaussian_filter(d,1.6)-.0032
def ss(a,b,t):t=np.clip((t-a)/(b-a),0,1);return t*t*(3-2*t)
# to'piq himoyasi: old tomonda yassi qalqon
sh=ss(.14,.18,y)*(1-ss(.325,.355,y))*ss(.0,.03,zz)*np.clip(1-((x-.094)/.036)**2,0,1);f-=.0035*sh
f-=.0014*ss(.372,.376,y)
V,F,_,_=marching_cubes(f,0);F=F[:,::-1];V=V*h+lo;fv=[y-.402,.062-y]
for c in fv:V,F=cut(V,F,RI(ax,c,bounds_error=False,fill_value=1.)(V))
V,F=clean(F,V)
V,F=remesh_botsch(V.astype(np.float64),F.astype(np.int32),4,.0055,True);print('paypoq',len(V),len(F),round(time.time()-t0,1));np.savez(B+'tn/sock.npz',V=V,F=F)
if __name__=='__main__':
    z=np.load(B+'tn/boot.npz');q=[(z['V'],z['F'],(60,60,70)),(V,F,(225,225,225)),(BV,BF,(140,170,215))]
    P=[(V+np.array([0,0,0]),F,c) for V,F,c in q]
    cv2.imwrite(B+'tn/boot.jpg',np.vstack([np.hstack([view(P[:2],a,(.095,.05,.04),.15,620,520) for a in(.6,1.57,-1.4)]),np.hstack([view(P,a,(.095,.25,.0),.27,620,620) for a in(.4,1.57,3.5)])]))
