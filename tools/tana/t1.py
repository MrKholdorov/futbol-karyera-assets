# 1: MakeHuman (CC0) tanasi -> o'yin skeletining tinch holati (qo'llar pastda, barmoqlar tabiiy bukilgan)
import numpy as np,json,sys,os
B='/tmp/claude-0/s/246657443010/scratchpad/';sys.path[:0]=[B+'mc/tana',B+'tn/py'];from lib import *
D=B+'dl/deb/x/usr/share/makehuman/data';b=np.load(D+'/3dobjs/base.npz');C=b['coord'].astype(float);g=b['group'];FV=b['fvert'].astype(int);FU=b['fuvs'].astype(int);UV=b['texco'].astype(float)
T=np.load(D+'/targets.npz')
def tg(n):
    n='targets/'+n;d=np.zeros_like(C);d[T[n+'.index'].astype(int).ravel()]=T[n+'.vector'].astype(float)*1e-3;return d
P=C+tg('macrodetails/caucasian-male-young')+tg('macrodetails/universal-male-young-averagemuscle-averageweight')*.15+tg('macrodetails/universal-male-young-maxmuscle-averageweight')*.85
S=json.load(open(B+'dl/mh/rig/s.json'));J={k:P[v].mean(0) for k,v in S['joints'].items()};bo=S['bones'];hd=lambda n:J[bo[n]['head']];tl=lambda n:J[bo[n]['tail']]
WT=json.load(open(B+'dl/mh/rig/w.json'))['weights']
print('oyoq',P[FV[g==0]].reshape(-1,3).min(0),P[FV[g==0]].reshape(-1,3).max(0));
for n in['upperleg01.L','lowerleg01.L','foot.L','shoulder01.L','upperarm01.L','lowerarm01.L','wrist.L','neck01','head','finger3-1.L','spine05']:print(n,hd(n).round(2),tl(n).round(2))
def aff(R,sr,sl,dr,a,A):
    # segment o'qi dr (birlik) bo'ylab sl, ko'ndalang sr
    dr=dr/np.linalg.norm(dr);S_=sr*np.eye(3)+(sl-sr)*np.outer(dr,dr);M=R@S_;return M,A-M@a
SR=.097;M={}
z0=-.012;TM=(np.diag([.1045,.1095,.1]),np.array([0,.86-1.15*.1095,z0]))
def sd(s):
    m=1 if s=='.L' else -1;fx=lambda v:np.array(v,float)*[m,1,1];hdn=lambda n:hd(n+s)
    a,b1,e=hdn('upperarm01'),hdn('lowerarm01'),hdn('wrist');A,B1,E=fx([.2,1.383,0]),fx([.213,1.122,-.004]),fx([.214,.872,.012])
    R1=align(b1-a,B1-A);up=aff(R1,SR,np.linalg.norm(B1-A)/np.linalg.norm(b1-a),b1-a,a,A)
    # bilak: kaft songa qarasin
    fdir=hdn('finger3-1')-e;pn=np.cross(hdn('finger2-1')-e,hdn('finger5-1')-e)*m;pn/=-np.linalg.norm(pn) # kaft normali (yo'nalishi pastda tekshiriladi)
    R2=align(e-b1,E-B1);ax=(E-B1)/np.linalg.norm(E-B1);want=fx([-.93,0,-.36])
    p=R2@pn;p-=ax*(p@ax);w=want-ax*(want@ax);p/=np.linalg.norm(p);w/=np.linalg.norm(w)
    tw=np.arctan2(np.cross(p,w)@ax,p@w);INFO[s]=(np.degrees(tw),pn)
    ln=np.linalg.norm(E-B1)/np.linalg.norm(e-b1);lo1=aff(rotm(ax,tw*.3)@R2,SR,ln,e-b1,b1,B1);lo2=aff(rotm(ax,tw*.8)@R2,SR,ln,e-b1,b1,B1)
    # kaft
    Rh=rotm(ax,tw)@R2;hdv=Rh@fdir;Rh=align(hdv,fx([.0,-1,.10]))@Rh;hs=.094;hand=(Rh*hs,E-Rh@e*hs)
    o={'upperarm01':up,'upperarm02':up,'lowerarm01':lo1,'lowerarm02':lo2,'wrist':hand}
    for k in range(1,5):o['metacarpal%d'%k]=hand
    pw=Rh@pn;fl={1:[2,12,20],2:[12,20,12],3:[17,25,15],4:[21,28,17],5:[24,30,18]}
    for f in range(1,6):
        par=hand
        for q in range(1,4):
            n='finger%d-%d'%(f,q);h0=hdn(n);d=tl(n+s)-h0;dw=par[0]@d;ax2=np.cross(dw,pw)
            if f==1:ax2=np.cross(dw,pw*.5+(Rh@(hdn('finger5-1')-hdn('finger2-1')))*1.0/np.linalg.norm(hdn('finger5-1')-hdn('finger2-1')))
            Rf=rotm(ax2,np.radians(fl[f][q-1]));Mx=Rf@par[0];hp=par[0]@h0+par[1];par=(Mx,hp-Mx@h0);o[n]=par
    # oyoq
    h,k,an=hdn('upperleg01'),hdn('lowerleg01'),hdn('foot');H_,K_,A_=fx([.096,.853,-.004]),fx([.096,.446,.006]),fx([.093,.074,.008])
    h=h+0;th=aff(align(k-h,K_-H_),SR*1.0,np.linalg.norm(K_-H_)/np.linalg.norm(k-h),k-h,h,H_);sh=aff(align(an-k,A_-K_),SR,np.linalg.norm(A_-K_)/np.linalg.norm(an-k),an-k,k,K_)
    Rf=align(np.array([(tl('toe2-1'+s)-an)[0]*1.,0,(tl('toe2-1'+s)-an)[2]]),fx([.13,0,1]));ft=(Rf*.0925,A_+np.array([0,-.003,0])-Rf@an*.0925)
    o.update({'upperleg01':th,'upperleg02':th,'lowerleg01':sh,'lowerleg02':sh,'foot':ft});return {k+s:v for k,v in o.items()}
INFO={}
for s in('.L','.R'):M.update(sd(s))
def mat(n):
    while n and n not in M:n=bo[n]['parent']
    return M[n] if n else TM
W=np.zeros(len(P));O=np.zeros_like(P);GN=['tors','armL','foreL','armR','foreR','legL','shinL','footL','legR','shinR','footR','hips'];GW=np.zeros((len(P),12))
def grp(n):
    s='R' if n.endswith('.L') else 'L';k=n[:-2]
    if k.startswith('upperarm'):return'arm'+s
    if k.startswith(('lowerarm','wrist','metac','finger')):return'fore'+s
    if k.startswith('upperleg'):return'leg'+s
    if k.startswith('lowerleg'):return'shin'+s
    if k.startswith(('foot','toe')):return'foot'+s
    return'hips' if n in('root','spine05','pelvis.L','pelvis.R') else 'tors'
for n,l in WT.items():
    if not l:continue
    l=np.array(l,float);i=l[:,0].astype(int);w=l[:,1];m,t=mat(n);np.add.at(O,i,w[:,None]*(P[i]@m.T+t));np.add.at(W,i,w);np.add.at(GW,(i,GN.index(grp(n))),w)
O/=np.maximum(W,1e-9)[:,None];GW/=np.maximum(GW.sum(1),1e-9)[:,None]
body=FV[g==0];bu=FU[g==0];F=tri(body);print(INFO,'min',O[np.unique(F)].min(0),O[np.unique(F)].max(0))
np.savez(B+'tn/t1.npz',V=O,Q=body,QU=bu,UV=UV,GW=GW)
if __name__=='__main__':
    import cv2
    c=(215,170,140)[::-1];fr=[(O,F,c)];ims=[view(fr,a,(0,.86,0),.95,520,900) for a in(.3,1.57,3.4)];h=[view(fr,a,(.215,.8,.02),.16,390,450) for a in(.2,1.57,-1.2,2.8)]
    cv2.imwrite(B+'tn/t1.jpg',np.hstack(ims+[np.vstack(h[:2]),np.vstack(h[2:])]))
