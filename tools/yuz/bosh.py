# MakeHuman (CC0) modelidan o'yin uchun bosh: geometriya, yuz variantlari, teri rasmlari, niqoblar, sochlar
import numpy as np,sys,json,os,struct
import cv2
from scipy.spatial import cKDTree
D,O=sys.argv[1],sys.argv[2]
b=np.load(D+'/3dobjs/base.npz');C=b['coord'].astype(float);uv=b['texco'];g=b['group'];FV=b['fvert'];FU=b['fuvs'];s=b['fgstr'].tobytes().decode('latin1');ix=b['fgidx']
nm=[s[ix[i]:(ix[i+1] if i+1<len(ix) else None)] for i in range(len(ix))]
T=np.load(D+'/targets.npz');names=[k[8:-6] for k in T.files if k.endswith('.index')]
def tg(n):
    n='targets/'+n;d=np.zeros_like(C);d[T[n+'.index'].astype(int).ravel()]=T[n+'.vector'].astype(float)*1e-3;return d
MU=tg('macrodetails/universal-male-young-averagemuscle-averageweight')*.45+tg('macrodetails/universal-male-young-maxmuscle-averageweight')*.55
CA=tg('macrodetails/caucasian-male-young');AS=tg('macrodetails/asian-male-young');AF=tg('macrodetails/african-male-young')
P=C+CA+MU
fv=FV[g==0];fu=FU[g==0];U=uv[fu];X=U[:,:,0].mean(1);Y=1-U[:,:,1].mean(1)
hd=(X>.635)&(Y>.17)&(Y<.86)&(P[fv][:,:,1].min(1)>5.5);fv=fv[hd];fu=fu[hd]
AL=FV[g==0];ALU=FU[g==0];q=P[AL];mm=q.mean(1);nk=(~hd)&(mm[:,1]>6.25)&(np.abs(mm[:,0])<.78)&(mm[:,1]<8)&(np.abs(mm[:,2]-.25)<1.3)
nk&=~((X<.2)|(Y>.6));hs=set(np.unique(fv))
nf=AL[nk];print("bo'yin yuzalari",len(nf))
fv=np.concatenate([fv,nf]);fu=np.concatenate([fu,np.full(nf.shape,99999)])
# (nuqta,uv) juftlari
key=fv.astype(np.int64)*100000+fu;uk,inv=np.unique(key,return_inverse=True);inv=inv.reshape(key.shape)
VI=(uk//100000).astype(int);UI=(uk%100000).astype(int);N=len(VI)
tri=np.concatenate([inv[:,[0,1,2]],inv[:,[0,2,3]]]);tri=tri[(tri[:,0]!=tri[:,1])&(tri[:,1]!=tri[:,2])&(tri[:,0]!=tri[:,2])]
eL=np.unique(FV[g==nm.index('helper-l-eye')]);ec=P[eL].mean(0)
SC=.102;ORG=np.array([0,ec[1],ec[2]]);to=lambda q:(q-ORG)*SC+np.array([0,1.600,-.0065])
# uv burash va yuz markazini kattalashtirish
def warp(c,s1,a,lo,hi,n=4096):
    t=np.linspace(lo,hi,n);w=1+a*np.exp(-((t-c)/s1)**2);k=np.concatenate([[0],np.cumsum((w[1:]+w[:-1])/2)]);return t,k/k[-1]
NK=UI==99999;UI0=np.where(NK,0,UI);hx=uv[UI0,1].copy();  # nx=1-Yimg = v
ny0=uv[UI0,0].copy();fa=UI[(~NK)][0];hx[NK]=uv[fa,1];ny0[NK]=uv[fa,0];print('nx',hx.min(),hx.max(),'ny',ny0.min(),ny0.max(),'eye uv',)
pad=.004;tx,kx=warp(0,1,0,hx.min()-pad,hx.max()+pad);
nose=np.argmax(P[VI][:,2]);cxn=hx[nose];cyn=ny0[nose];print('burun uv',cxn,cyn,N,len(tri))
tx,kx=warp(cxn,.075,2.4,hx.min()-pad,hx.max()+pad);ty,ky=warp(cyn,.05,1.5,ny0.min()-pad,ny0.max()+pad)
NU=np.stack([np.interp(hx,tx,kx),np.interp(ny0,ty,ky)],1) # y pastga
NU[NK]=[.985,.985]
W,H=2048,1024
gx=np.interp((np.arange(W)+.5)/W,kx,tx);gy=np.interp((np.arange(H)+.5)/H,ky,ty)
mx=np.repeat((gy*2048-.5)[:,None],W,1).astype(np.float32);my=np.repeat(((1-gx)*2048-.5)[None],H,0).astype(np.float32)
TX=D+'/skins/textures/';out={}
for n,f in{'och1':'young_lightskinned_male_diffuse','och2':'young_lightskinned_male_diffuse2','och3':'middleage_lightskinned_male_diffuse','toq1':'young_darkskinned_male_diffuse','toq2':'middleage_darkskinned_male_diffuse'}.items():
    im=cv2.imread(TX+f+'.png')[:,:,:3];o=cv2.remap(im,mx,my,cv2.INTER_LANCZOS4);cv2.imwrite(O+'/'+n+'.png',o);out[n]=o
Q=to(P[VI]);print('bosh',Q.min(0),Q.max(0),'koz',to(ec))
np.savez(O+'/b.npz',Q=Q,NU=NU,tri=tri,VI=VI)
# chegaralar
L=[('asian',AS-CA),('african',AF-CA)]
def pair(n):
    n1=n.replace('/','/l-',1);n2=n.replace('/','/r-',1);return tg(n1)+tg(n2)
for n in['head-oval','head-round','head-square','head-rectangular','head-triangular','head-invertedtriangular','head-diamond','head-fat-incr','head-fat-decr','head-age-incr','head-scale-depth-incr']:L.append((n,tg('head/'+n)))
for n in['chin-width-incr','chin-width-decr','chin-jaw-drop-incr','chin-prominent-incr','chin-prominent-decr','chin-height-incr','chin-height-decr']:L.append((n,tg('chin/'+n)))
for n in['cheek-bones-incr','cheek-volume-decr','cheek-volume-incr']:L.append((n,pair('cheek/'+n)))
for n in['nose-scale-horiz-incr','nose-scale-horiz-decr','nose-hump-incr','nose-curve-concave','nose-point-up','nose-point-down','nose-scale-vert-incr','nose-scale-depth-incr','nose-flaring-incr','nose-width1-incr','nose-width2-decr']:L.append((n,tg('nose/'+n)))
for n in['mouth-scale-horiz-incr','mouth-scale-horiz-decr','mouth-upperlip-volume-incr','mouth-lowerlip-volume-incr','mouth-upperlip-volume-decr','mouth-lowerlip-volume-decr']:L.append((n,tg('mouth/'+n)))
for n in['eye-scale-incr','eye-scale-decr','eye-epicanthus-in','eye-height2-decr','eye-corner2-up','eye-corner2-down','eye-trans-in','eye-trans-out','eye-push1-in','eye-eyefold-down','eye-bag-incr']:L.append((n,pair('eyes/'+n)))
for n in['eyebrows-trans-down','eyebrows-trans-up','eyebrows-angle-up','eyebrows-angle-down','eyebrows-trans-forward']:L.append((n,tg('eyebrows/'+n)))
for n in['ear-scale-incr','ear-scale-decr','ear-wing-incr']:L.append((n,pair('ears/'+n)))
for n in['neck-scale-horiz-incr','neck-scale-depth-incr']:L.append((n,tg('neck/'+n)))
E=[k for k in names if 'expression/units/caucasian' in k];print([k.split('/')[-1] for k in E])
for n,ks in{'blink':['eye-left-closure','eye-right-closure'],'smile':['mouth-corner-puller'],'open':['mouth-open'],'browup':['eyebrows-left-inner-up','eyebrows-right-inner-up','eyebrows-left-up','eyebrows-right-up'],'frown':['eyebrows-left-down','eyebrows-right-down']}.items():
    d=np.zeros_like(C)
    for k in ks:
        k='expression/units/caucasian/'+k
        if k in names:d+=tg(k)
        else:print('yoq',k)
    L.append((n,d))
meta=[];blob=b'';
nb=blob
bl=[]
for n,d in L:
    dv=d[VI]*SC;m=np.abs(dv).max();sel=np.where(np.abs(dv).max(1)>max(.00012,m*.012))[0];q=np.round(dv[sel]/m*127).astype(np.int8);e=d[eL].mean(0)*SC
    meta.append([n,len(sel),round(float(m),6),[round(float(x),5) for x in e]]);bl.append((sel.astype(np.uint16),q))
print(len(L),'nishon; jami',sum(m[1]*5 for m in meta)//1024,'KB')
np.savez(O+'/t.npz',**{f'i{k}':x[0] for k,x in enumerate(bl)},**{f'q{k}':x[1] for k,x in enumerate(bl)});json.dump(meta,open(O+'/t.json','w'))
# sochlar
def hair(n):
    p=f'{D}/hair/{n}/{n}';z=np.load(p+'.npz');ls=open(p+'.mhclo').read().split('\n');sc=[1,1,1];st=None;hv=[]
    for i,l in enumerate(ls):
        q=l.split()
        if not q:continue
        if q[0] in('x_scale','y_scale','z_scale') and st is None:
            k='xyz'.index(q[0][0]);sc[k]=abs(P[int(q[1])][k]-P[int(q[2])][k])/float(q[3])
        elif q[0]=='verts':st=1
        elif st and len(hv)<len(z['coord']):
            if len(q)==1:hv.append(P[int(q[0])])
            elif len(q)>=9:
                r=[int(x) for x in q[:3]];w=[float(x) for x in q[3:6]];o=[float(x) for x in q[6:9]];hv.append(sum(P[a]*c for a,c in zip(r,w))+np.array(o)*sc)
    hv=np.array(hv);assert len(hv)==len(z['coord']),(n,len(hv),len(z['coord']))
    f=z['fvert'];t=z['fuvs'];k=f.astype(np.int64)*100000+t;u,iv=np.unique(k,return_inverse=True);iv=iv.reshape(k.shape);a=(u//100000).astype(int);c=(u%100000).astype(int)
    tr=np.concatenate([iv[:,[0,1,2]],iv[:,[0,2,3]]]);tr=tr[(tr[:,0]!=tr[:,1])&(tr[:,1]!=tr[:,2])&(tr[:,0]!=tr[:,2])]
    v=to(hv[a]);nr=cKDTree(Q).query(v)[1];print(n,len(v),len(tr),v.min(0).round(3),v.max(0).round(3));return v,z['texco'][c],tr,nr
hz={}
for n in['short01','short02','short03','short04','afro01','long01','ponytail01']:
    v,t,tr,nr=hair(n);hz.update({n+'_v':v,n+'_t':t,n+'_i':tr,n+'_n':nr})
np.savez(O+'/h.npz',**hz)
