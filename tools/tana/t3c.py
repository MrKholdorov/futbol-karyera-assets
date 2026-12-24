# 3c: atlasga joylash, tekstura pishirish, to'rni yig'ish
from cloth import *
import time,cv2,json,pickle;t0=time.time();T_=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
O=pickle.load(open(B+'tn/out.pkl','rb'));W_=1024;PX=int(sys.argv[1]) if len(sys.argv)>1 else 700
@njit(cache=True)
def rattr(UV,F,A,W,H,img,m):
    for f in range(len(F)):
        a,b,c=F[f];x0,y0=UV[a];x1,y1=UV[b];x2,y2=UV[c];ar=(x1-x0)*(y2-y0)-(x2-x0)*(y1-y0)
        if abs(ar)<1e-12:continue
        for y in range(max(0,int(np.floor(min(y0,y1,y2)))),min(H-1,int(max(y0,y1,y2))+1)+1):
            for x in range(max(0,int(np.floor(min(x0,x1,x2)))),min(W-1,int(max(x0,x1,x2))+1)+1):
                px=x+.5;py=y+.5;u=((x1-px)*(y2-py)-(x2-px)*(y1-py))/ar;v=((x2-px)*(y0-py)-(x0-px)*(y2-py))/ar;w=1-u-v
                if u<-1e-4 or v<-1e-4 or w<-1e-4:continue
                m[y,x]=1
                for k in range(A.shape[1]):img[y,x,k]=u*A[a,k]+v*A[b,k]+w*A[c,k]
@njit(cache=True)
def place(occ,m,H):
    h,w=m.shape
    for y in range(H-h):
        for x in range(occ.shape[1]-w+1):
            ok=True
            for j in range(h):
                for i in range(w):
                    if m[j,i] and occ[y+j,x+i]:ok=False;break
                if not ok:break
            if ok:return y,x
    return -1,-1
Q=4;occ=np.zeros((4000//Q,W_//Q),np.uint8);items=[]
for i,c in enumerate(O):
    best=None;s=PX*c['sc']
    for rot in((0,) if c['name'][:4]=='shir' else (0,1)):
        U=c['uv'];U=np.stack([-U[:,1],U[:,0]],1) if rot else U.copy();mn=U.min(0);p=(U-mn)*s+3;wh=np.ceil(p.max(0)+3).astype(int);w,h=(wh+Q-1)//Q*Q
        im=np.zeros((h,w,1));m=np.zeros((h,w),np.uint8);rattr(p,c['F'].astype(np.int64),np.zeros((len(p),1)),w,h,im,m);m=cv2.dilate(m,np.ones((7,7),np.uint8));q=m.reshape(h//Q,Q,w//Q,Q).max((1,3));items.append((i,rot,p,q))
order=sorted(range(len(O)),key=lambda i:-max(q.sum() for a,_,_,q in items if a==i));maxy=0
for i in order:
    b=None
    for a,rot,p,q in items:
        if a!=i or q.shape[1]>occ.shape[1]:continue
        y,x=place(occ,q,occ.shape[0])
        if y>=0 and(b is None or y+q.shape[0]<b[0]):b=(y+q.shape[0],y,x,rot,p,q)
    e,y,x,rot,p,q=b;occ[y:y+q.shape[0],x:x+q.shape[1]]|=q;O[i]['px']=p+[x*Q,y*Q];O[i]['rot']=rot;maxy=max(maxy,e)
H_=(maxy*Q+63)//64*64;T_('atlas',W_,H_,'to\'lish',round(occ[:H_//Q].mean(),2))
ss=lambda a,b,t:(lambda t:t*t*(3-2*t))(np.clip((t-a)/(b-a),0,1))
#--- AO: qo'l-oyoq yoyilgan holatda
SKN=['hips','tors','armL','foreL','armR','foreR','legL','shinL','legR','shinR','footL','footR'];Mp=fk({'armL':(0,0,-.8),'armR':(0,0,.8),'legL':(-.1,0,-.16),'legR':(-.1,0,.16)});Mg=np.stack([Mp[GN.index(n)] for n in SKN])
MR=np.array([0,1,4,5,2,3,8,9,6,7,11,10]);PV=[];PF=[];PN=[];n0=0
for c in O:
    P=c['P'];p=lbs(P,c['W'],Mg);f=c['F'];c['ao0']=n0;PV.append(p);PF.append(f+n0);n0+=len(p)
    if c.get('mir'):p2=lbs(P*[-1,1,1],c['W'][:,MR],Mg);PV.append(p2);PF.append(f[:,::-1]+n0);n0+=len(p2)
AV=np.concatenate(PV);AF=np.concatenate(PF);AN=vn(AV,AF);key=np.round(AV*2e4).astype(np.int64);_,ii=np.unique(key,axis=0,return_inverse=True);ii=ii.ravel();nn=np.zeros((ii.max()+1,3));np.add.at(nn,ii,AN);AN=nn[ii];AN/=np.linalg.norm(AN,axis=1)[:,None]+1e-9
ao=1-igl.ambient_occlusion(AV.astype(np.float64),AF.astype(np.int64),(AV+AN*.0025).astype(np.float64),AN.astype(np.float64),160).ravel();T_('ao',np.percentile(ao,[5,50,95]).round(2))
skt=cv2.imread(B+'dl/deb/x/usr/share/makehuman/data/skins/textures/young_lightskinned_male_diffuse3.png')[:,:,:3].astype(np.float32)/255;lum=skt@np.array([.1,.6,.3],np.float32);lb=cv2.GaussianBlur(lum,(0,0),22);det=lum/np.maximum(lb,.05)
R=dict(A=np.zeros((H_,W_,2))+0.,B=np.zeros((H_,W_,2)),C=np.zeros((H_,W_,2)),ao=np.ones((H_,W_)),d=np.zeros((H_,W_)));full=np.zeros((H_,W_),np.uint8)
def tang(c,b,n):
    F=c['F'];u=c['px'];d1=b[F[:,1]]-b[F[:,0]];d2=b[F[:,2]]-b[F[:,0]];a=u[F[:,1]]-u[F[:,0]];e=u[F[:,2]]-u[F[:,0]];r=a[:,0]*e[:,1]-e[:,0]*a[:,1];r=np.sign(r)/np.maximum(np.abs(r),1e-6)
    T=(d1*e[:,1:]-d2*a[:,1:])*r[:,None];S=(d2*a[:,:1]-d1*e[:,:1])*r[:,None];o=[]
    for X in(T,S):
        X=X/(np.linalg.norm(X,axis=1)[:,None]+1e-12)*np.linalg.norm(np.cross(d1,d2),axis=1)[:,None];t=np.zeros_like(b)
        for k in range(3):np.add.at(t,F[:,k],X)
        t-=n*(t*n).sum(1)[:,None];o.append(t/(np.linalg.norm(t,axis=1)[:,None]+1e-12))
    return o
for c in O:
    p=c['px'];F=c['F'].astype(np.int64);nm=c['name'];V=c['V'];at=[]
    for k in 'ABC':
        hs=c['hs'].get(k)
        if hs is None:at.append(np.zeros((len(p),2)));continue
        n,nb,b,h=hs;T,S=tang(c,b,nb);tn=np.stack([(n*T).sum(1),(n*S).sum(1)],1);q=(n*nb).sum(1);tn/=np.maximum(q,.35)[:,None];tn/=np.sqrt(1+(tn**2).sum(1))[:,None];ml=np.linalg.norm(tn,axis=1)[:,None]+1e-9;lm=.72 if k=='A' or c['reg']>2 else .55;tn*=lm*np.tanh(ml/lm)/ml;at.append(tn)
    hA=c['hs']['A'][3];a=ao[c['ao0']:c['ao0']+len(p)]
    ex=c.get('ex',{});mh=c.get('mhuv',np.zeros((len(p),2)));aw=(c['W'][:,2:6].sum(1)) if nm[:5]=='shirt' else np.zeros(len(p))
    A=np.column_stack(at+[a,hA,V,ex.get('lace',np.ones(len(p))),ex.get('stud',np.ones(len(p))),mh,aw]);im=np.zeros((H_,W_,A.shape[1]));m=np.zeros((H_,W_),np.uint8);rattr(p,F,A,W_,H_,im,m);M=m>0
    aoi=.30+.70*np.clip(im[...,6]*1.06,0,1);aoi=np.maximum(aoi,.86) if nm=='neck' else aoi;aoi=.70+(aoi-.70)*np.where(aoi<.70,.25,1.) if nm[:5]=='shirt' else aoi;X=im[...,8:11];x,y,z=X[...,0],X[...,1],X[...,2]
    A2=im[...,:2].copy();dd=np.zeros((H_,W_))
    E,BE,bdc=topo(F);bs=set(map(tuple,np.sort(c['bd'],1).tolist()));u=c['u'];g=np.sort(u[bdc],1);isb=np.array([tuple(q) in bs for q in g.tolist()]) if len(g) else np.zeros(0,bool);bv=V[bdc].mean(1) if len(bdc) else None
    def dist(sel):
        t=np.full((H_,W_),255,np.uint8)
        for a_,b_ in bdc[sel]:cv2.line(t,tuple(int(v*16) for v in p[a_]-.5),tuple(int(v*16) for v in p[b_]-.5),0,1,cv2.LINE_8,4)
        return cv2.distanceTransform(t,cv2.DIST_L2,5)/(PX*c['sc'])
    band=lambda d,a_,b_,s=.0008:ss(a_-s,a_+s,d)*(1-ss(b_-s,b_+s,d))
    if nm[:5]=='shirt':
        ne=isb&(np.abs(bv[:,0])<.16)&(bv[:,1]>1.36);sl=isb&(np.abs(bv[:,0])>.24)&(bv[:,1]>1.0);he=isb&~ne&~sl;sm=~isb
        dn,ds,dh,dm=dist(ne),dist(sl),dist(he),dist(sm);wq=cv2.GaussianBlur(im[...,15],(0,0),1.);gg=np.hypot(np.gradient(wq,axis=0),np.gradient(wq,axis=1));ah=np.abs(wq-.5)/np.maximum(gg,1e-4)/(PX*c['sc'])
        dd=np.maximum(1-ss(.0135,.0150,dn),1-ss(.0125,.0140,ds))
        # yoqa va manjet qalinligi: chekkada ko'tarilgan
        aoi*=1-.42*band(dn,.0142,.0165)-.30*band(ds,.0135,.0155)-.22*band(dh,.018,.0195)-.18*band(dh,.0215,.0228)-.22*(1-ss(.0,.0038,dm))-.24*(1-ss(.0,.0032,ah))-.10*band(ah,.005,.0062)
        aoi*=1-.08*(dn<.0135)*(np.sin(np.arctan2(x,z+.0)*110)*.5+.5)
        if c['side']==0:
            # ko'krakdagi nishon (qalqon)
            cx,cy=.082,1.300;X_,Y_=(x-cx)/.021,(y-cy)/.026;sh=np.maximum(np.abs(X_)-np.sqrt(np.clip(1-np.clip(-Y_-.0,0,1)**1.7,0,1)),np.maximum(Y_-1,-1-Y_));inn=np.maximum(np.abs(X_*1.3)-np.sqrt(np.clip(1-np.clip(-Y_*1.25,0,1)**1.7,0,1)),np.maximum(Y_*1.25-1,-1-Y_*1.25));k=(1-ss(-.06,.06,sh))*(1-(1-ss(-.06,.06,inn))*(np.abs(X_+Y_*.5)>.28));dd=np.maximum(dd,k)
        c['M0']=None
    elif nm[:5]=='short':
        wa=(isb&(bv[:,1]>.95))|(bv[:,1]>.86)&(np.abs(bv[:,0])<.12);he=isb&~wa;sm=~isb&(np.abs(bv[:,0])>.13);cr=~isb&~sm;dh,dm,dc=dist(he),dist(sm),dist(cr)
        dd=(1-ss(.011,.0125,dm));aoi*=1-.24*band(dh,.018,.0195)-.2*band(dh,.0215,.0228)-.18*(1-ss(0,.0036,dm))-.2*(1-ss(0,.0036,dc))-.2*band(dm,.0112,.0128);mid=np.abs(x);aoi*=1-.18*(1-ss(0,.0022,mid))
    elif nm[:4]=='sock':
        dd=band(y,.382,.402,.0006)*0+np.maximum(band(y,.380,.394,.0006),band(y,.366,.371,.0006))
        an=np.arctan2(x-.094,z);rib=np.sin(an*120)*.5+.5;k=ss(.372,.374,y)*.22+.10*(1-ss(.13,.15,y))+.05;aoi*=1-k*rib;aoi*=1-.35*band(y,.371,.3745,.0008)
    elif nm[:4]=='boot':
        la=1-ss(.0002,.0010,im[...,11])
        if c['side']<2:
            q=z+(y-.03)*.75;bars=np.maximum(band(q,-.012,.000,.0007),band(q,.008,.016,.0007))*band(y,.012,.066,.001);hl=band(y,.050,.074,.001)*(1-ss(-.066,-.064,z));tg=band(np.abs(x-(.097+(z-.05)*.10)),0,.0125)*(z>.045)*(z<.116)
            dd=np.maximum.reduce([bars*(tg<.5),hl*.0,la]);sl=1-ss(.0,.0012,y-(.004+.10*np.maximum(0,z-.135)));aoi*=1-.35*sl
            # tepish zonasi: mayda chiziqli to'qima
            zk=ss(.05,.07,z)*(1-tg)*(y>.012);r_=np.sin((z*1.0+y*.5)*1500.);A2[...,0]+=.07*zk*r_;aoi*=1-.04*zk*(r_*.5+.5);aoi*=1-.30*band(np.abs(y-(.083+.30*np.maximum(0,z-.012)+.35*np.maximum(0,-.045-z)))*1.,0,.0,.0012)
        else:dd=(1-ss(-.001,.0005,im[...,12]))*.0
    if nm[:4] in('arm0','arm1','leg0','neck'):
        S0=skt.shape[0];mx=(im[...,13]*S0-.5).astype(np.float32);my=((1-im[...,14])*S0-.5).astype(np.float32);t=cv2.remap(det,mx,my,cv2.INTER_AREA if 0 else cv2.INTER_LINEAR);t[~M]=1;t=1+(t-1)*np.clip((cv2.distanceTransform(m,cv2.DIST_L2,5)-1)/9,0,1).astype(np.float32);dd=np.clip(.5+(t-1)*.5*1.15,0,1)
        # terining mayda bo'rtmasi (bo'g'imlar, tomirlar) -> normal
        bp=cv2.GaussianBlur(t.astype(np.float32),(0,0),.8);gx=cv2.Sobel(bp,cv2.CV_32F,1,0,ksize=3);gy=cv2.Sobel(bp,cv2.CV_32F,0,1,ksize=3);er=cv2.erode(m,np.ones((5,5),np.uint8));A2[...,0]-=er*np.clip(gx*.35,-.35,.35);A2[...,1]-=er*np.clip(gy*.35,-.35,.35)
    else:
        hh=im[...,7];aoi*=np.clip(1+hh/.010*.45,.62,1.10) if nm[0]=='s' else 1
    if nm[:5]=='short':
        for j in(4,5):im[...,j]=cv2.GaussianBlur(im[...,j],(0,0),2.6)
    full|=m
    for k_,v in(('A',A2),('B',im[...,2:4]),('C',im[...,4:6])):R[k_][M]=v[M]
    R['ao'][M]=np.clip(aoi,0,1.1)[M]/1.1;R['d'][M]=dd[M]
T_('pishdi')
# chekkalarni kengaytirish
_,lb_=cv2.distanceTransformWithLabels((full==0).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);yy,xx=np.where(full>0);lk=np.zeros(lb_.max()+1,int);lk[lb_[yy,xx]]=np.arange(len(yy));ix=lk[lb_];far=cv2.distanceTransform((full==0).astype(np.uint8),cv2.DIST_L2,5)>10
def ex(a,z_):r=a[yy[ix],xx[ix]];r[far]=z_;return r
enc=lambda a:np.clip(np.round(a*127+128),0,255).astype(np.uint8)
t=[enc(ex(R[k][...,j],0)) for k in 'ABC' for j in(0,1)]+[np.clip(ex(R['ao'],.9)*255,0,255).astype(np.uint8),np.clip(ex(R['d'],0)*255,0,255).astype(np.uint8)]
import os
for nm_,o_ in(('a',(0,1,6,7)),('b',(2,3,4,5))):
    sh=np.vstack([np.hstack([t[o_[0]],t[o_[1]]]),np.hstack([t[o_[2]],t[o_[3]]])]);cv2.imwrite(B+f'tn/tana{nm_}.png',sh);cv2.imwrite(B+f'tn/tana1{nm_}.webp',sh,[cv2.IMWRITE_WEBP_QUALITY,84]);T_(sh.shape,'webp KB',os.path.getsize(B+f'tn/tana1{nm_}.webp')//1024)
# to'r
vs=[];cs=[]
for i,c in enumerate(O):
    n=c['hs']['A'][1] if c['reg'] in(1,2,3,4,8) else c['hs']['A'][0];P=c['P'];uv=c['px']/[W_,H_]
    if c['reg'] in(1,2):n=vn_=c['hs']['A'][1]
    cs.append(dict(name=c['name'],reg=c['reg'],mir=int(bool(c.get('mir'))),side=c['side'],P=P.ravel().round(6).tolist(),N=n.ravel().round(4).tolist(),uv=uv.ravel().round(6).tolist(),W=c['W'].ravel().round(4).tolist(),F=c['F'].ravel().tolist(),bd=np.unique(topo(c['F'])[2]).tolist()))
# futbolka material koordinatasi: atlas uv -> metr
mat=[]
for c in O[:2]:
    a=np.linalg.lstsq(np.column_stack([c['px'],np.ones(len(c['px']))]),c['uv'],rcond=None)[0];mat.append(dict(sx=a[0,0]*W_,sy=a[1,1]*H_,ox=a[2,0],oy=a[2,1]))
b=O[1];q=np.abs(b['uv'][:,0])<.02;k=np.polyfit(b['P'][q][:,1],b['uv'][q][:,1],1);print('orqa y->v',k,'raqam markazi v',np.polyval(k,1.232));q=np.abs(O[0]['uv'][:,0])<.02;print('old',np.polyfit(O[0]['P'][q][:,1],O[0]['uv'][q][:,1],1))
json.dump(dict(W=W_,H=H_,mat=mat,num=float(np.polyval(k,1.232)),c=cs),open(B+'tn/raw.json','w'));T_('tayyor')
