# niqoblar: soch chegarasi, qoshlar, kipriklar, soqol tolalari
import numpy as np,sys,cv2
from scipy.spatial import cKDTree
D,O=sys.argv[1],sys.argv[2];OUT=sys.argv[3]
exec(open(sys.argv[4]).read().split('# (nuqta,uv)')[0].split("D,O=sys.argv[1],sys.argv[2]")[1])
eL=np.unique(FV[g==nm.index('helper-l-eye')]);ec=P[eL].mean(0);SC=.102;ORG=np.array([0,ec[1],ec[2]]);to=lambda q:(q-ORG)*SC+np.array([0,1.600,-.0065])
W,H=1024,512;z=np.load(O+'/pm.npz');pm,nmp=z['pm'],z['nm'];ok=~np.isnan(pm[:,:,0]);rng=np.random.default_rng(7)
gr=lambda im:cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
x,y,zz=[np.nan_to_num(pm[:,:,i]) for i in range(3)];ax=np.abs(x)
# soch chegarasi (to'q teri rasmidagi haqiqiy chiziq)
L=gr(cv2.imread(O+'/toq1.png')).mean(2);sc=1-sst(24,52,cv2.GaussianBlur(L,(0,0),1.1));face=(zz>-.045)&(y<1.645)|(y<1.53)&(zz>-.09);ear=(ax>.071)&(y<1.612)&(y>1.535);sc=np.where(face|(y<1.505)|~ok,0,sc);
yy,xx=np.mgrid[0:H,0:W];sc*=1-((np.abs(np.abs(xx-512)-312)<26)&(yy>200)&(yy<330));sc=cv2.GaussianBlur(sc.astype(np.float32),(0,0),.8)
src=np.argwhere(ok&(zz>-.05));kt=cKDTree(pm[src[:,0],src[:,1]])
def splat(kind,n,step=.00012,lim=.012):
    p=f'{D}/{kind}/{n}/{n}';q=np.load(p+'.npz');ls=open(p+'.mhclo').read().split('\n');sc=[1,1,1];st=None;hv=[]
    for l in ls:
        w=l.split()
        if not w:continue
        if w[0] in('x_scale','y_scale','z_scale') and st is None:k='xyz'.index(w[0][0]);sc[k]=abs(P[int(w[1])][k]-P[int(w[2])][k])/float(w[3])
        elif w[0]=='verts':st=1
        elif st and len(hv)<len(q['coord']):
            if len(w)==1:hv.append(P[int(w[0])])
            elif len(w)>=9:hv.append(sum(P[int(a)]*float(c) for a,c in zip(w[:3],w[3:6]))+np.array([float(t) for t in w[6:9]])*sc)
    hv=to(np.array(hv));im=cv2.imread(p+'.png',-1);h,wd=im.shape[:2];A=np.zeros((H,W),np.float32)
    for f,t in zip(q['fvert'],q['fuvs']):
        a,b1,c,d=hv[f];ta,tb,tc,td=q['texco'][t];nu=int(np.clip(max(np.linalg.norm(b1-a),np.linalg.norm(c-d))/step,2,400));nv=int(np.clip(max(np.linalg.norm(d-a),np.linalg.norm(c-b1))/step,2,400))
        u,v=np.meshgrid((np.arange(nu)+.5)/nu,(np.arange(nv)+.5)/nv);u=u.ravel()[:,None];v=v.ravel()[:,None];bl=lambda a,b,c,d:(a*(1-u)+b*u)*(1-v)+(d*(1-u)+c*u)*v
        p3=bl(a,b1,c,d);tt=bl(ta,tb,tc,td);al=im[np.clip(((1-tt[:,1])*h).astype(int),0,h-1),np.clip((tt[:,0]*wd).astype(int),0,wd-1),3].astype(np.float32);s=al>20
        if not s.any():continue
        ds,j=kt.query(p3[s]);g2=ds<lim;r=src[j[g2]];np.maximum.at(A,(r[:,0],r[:,1]),al[s][g2])
    A=cv2.GaussianBlur(cv2.morphologyEx(A,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)),(0,0),.55);return A/255
br=[splat('eyebrows','eyebrow%03d'%i) for i in range(1,13)]
M=np.vstack([np.hstack([b[150:260,300:724] for b in br[i:i+3]]) for i in range(0,12,3)]);cv2.imwrite(O+'/qosh.jpg',M*255)
la=splat('eyelashes','eyelashes01',.0001,.02);print('kiprik',la.max())
# soqol
az=np.arctan2(ax,zz+.075);cl=np.interp(az,[0,.18,.32,.55,.85,1.15,1.5],[1.505,1.508,1.542,1.549,1.558,1.583,1.612]);bd=sst(.004,-.004,y-cl)*sst(1.486,1.496,y)*sst(-.092,-.078,zz)*sst(1.62,1.60,y)
bd=np.maximum(bd,sst(.034,.027,ax)*sst(1.5335,1.5365,y)*sst(1.5515,1.5475,y)*(zz>0));sp=sst(.009,.005,ax)*(y<1.519)*(y>1.5);bd=np.maximum(bd,sp)
lip=((x/.0275)**2+((y-1.5262)/.0098)**2)<1;bd=np.where(lip|~ok,0,bd).astype(np.float32);bd[np.abs(xx-512)>400]=0;bd=np.minimum(bd,cv2.GaussianBlur(bd,(0,0),6)*1.25);bd=cv2.GaussianBlur(bd,(0,0),1.6)
def fill(a,ok):
    from scipy.ndimage import distance_transform_edt as E
    i=E(~ok,return_distances=False,return_indices=True);return a[i[0],i[1]]
def strands(den,n,ln,wd,jit):
    S=2;im=np.zeros((H*S,W*S),np.uint8);p=np.argwhere(den>.04);pr=den[p[:,0],p[:,1]];c=p[rng.choice(len(p),n,p=pr/pr.sum())]
    for r,cx in c:
        k=.6+.8*rng.random();d=(cx-512)/512;a=np.pi/2-d*.5+rng.normal()*jit;l=ln*k;x0,y0=(cx+rng.random())*S,(r+rng.random())*S;v=int(110+145*rng.random())
        cv2.line(im,(int(x0*8),int(y0*8)),(int((x0+np.cos(a)*l*S)*8),int((y0+np.sin(a)*l*S)*8)),v,wd,cv2.LINE_AA,3)
    return cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255
full=np.clip(strands(bd**1.3,15000,9,2,.28)*1.1+bd*.3,0,1)*np.clip(bd*1.25,0,1);stu=np.clip(strands(bd,15000,1.6,2,.6)*.9+bd*.2,0,1)
nek=(1-sst(1.484,1.506,y))*sst(.0,-.03,zz);nek=cv2.GaussianBlur(fill(nek.astype(np.float32),ok),(0,0),3);nek[-16:,-28:]=1
ok2=cv2.erode(ok.astype(np.uint8),np.ones((3,3),np.uint8))>0;ok2[:,1000:]&=ok[:,1000:]
b0=cv2.GaussianBlur(fill(sc,ok2),(0,0),5);tl=strands(np.clip(b0*4*(1-b0),0,1)*(ok>0),9000,6,2,.5);sc=np.clip(sst(.18,.75,b0)*.86+tl*.55*sst(.03,.4,b0),0,1);sc=np.where(b0>.9,np.maximum(sc,.96),sc)
np.savez(O+'/ok.npz',ok=ok2)
pick=[int(a) for a in sys.argv[5].split(',')]
sheet=[sc]+[br[i-1] for i in pick]+[la,full,stu,nek];cv2.imwrite(OUT,(np.clip(np.vstack(sheet),0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,78])
cv2.imwrite(O+'/niq2.jpg',cv2.resize((np.clip(np.vstack([np.hstack([sc,nek]),np.hstack([full,stu])]),0,1)*255).astype(np.uint8),(1600,800)))
