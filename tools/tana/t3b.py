# 3b: yoymalar (UV), joylash, burma/soya/niqob teksturalari, birlashgan to'r
from cloth import *
import time,cv2,json,scipy.sparse as sp
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
t0=time.time();T_=lambda *a:print(*a,round(time.time()-t0,1),flush=True)
def adj(F,n):
    E,_,bd=topo(F);A=sp.coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n,n)).tocsr();b=np.zeros(n,bool);b[bd.ravel()]=1
    C=sp.coo_matrix((np.ones(len(bd)*2),(np.r_[bd[:,0],bd[:,1]],np.r_[bd[:,1],bd[:,0]])),(n,n)).tocsr()
    D=lambda M:sp.diags(1/np.maximum(np.asarray(M.sum(1)).ravel(),1))@M
    A=D(A);C=D(C);i=np.where(b)[0];M=A.tolil();M[i]=C[i];return M.tocsr(),bd
def smooth(X,M,it,l=.6):
    for _ in range(it):X=X+l*(M@X-X)
    return X
def taub(X,M,it):
    for _ in range(it):X=X+.6*(M@X-X);X=X-.62*(M@X-X)
    return X
def ss(a,b,t):t=np.clip((t-a)/(b-a),0,1);return t*t*(3-2*t)
def sub(F,m):
    f=F[m];u,i=np.unique(f,return_inverse=True);return u,i.reshape(-1,3)
def arap2(V,F,P0,it=60,bdw=None):
    # tekis yoyma: mahalliy/umumiy ARAP
    n=len(V);e1=V[F[:,1]]-V[F[:,0]];e2=V[F[:,2]]-V[F[:,0]];l1=np.linalg.norm(e1,axis=1)+1e-12;x2=(e1*e2).sum(1)/l1;y2=np.linalg.norm(np.cross(e1,e2),axis=1)/l1
    L=np.zeros((len(F),3,2));L[:,1,0]=l1;L[:,2,0]=x2;L[:,2,1]=np.maximum(y2,1e-6)
    sg=np.sign(((P0[F[:,1],0]-P0[F[:,0],0])*(P0[F[:,2],1]-P0[F[:,0],1])-(P0[F[:,1],1]-P0[F[:,0],1])*(P0[F[:,2],0]-P0[F[:,0],0])).sum())
    if sg<0:L[:,:,1]*=-1
    ct=np.zeros((len(F),3))
    for k in range(3):
        a=L[:,(k+1)%3]-L[:,k];b=L[:,(k+2)%3]-L[:,k];ct[:,k]=np.clip((a*b).sum(1)/np.maximum(np.abs(a[:,0]*b[:,1]-a[:,1]*b[:,0]),1e-10),.05,20)*.5
    I=[];J=[];Vv=[]
    for k in range(3):
        i,j=F[:,(k+1)%3],F[:,(k+2)%3];w=ct[:,k];I+=[i,j,i,j];J+=[i,j,j,i];Vv+=[w,w,-w,-w]
    Lp=sp.coo_matrix((np.concatenate(Vv),(np.concatenate(I),np.concatenate(J))),(n,n)).tocsc()+sp.identity(n)*1e-9;S=splu(Lp.tocsc())
    U=P0.copy()
    # boshlanish: chegarasiz harmonik emas, bosqichma-bosqich ARAP
    for q in range(it):
        rh=np.zeros((n,2));C=np.zeros((len(F),2,2))
        for k in range(3):
            i,j=F[:,(k+1)%3],F[:,(k+2)%3];du=U[i]-U[j];dl=L[:,(k+1)%3]-L[:,(k+2)%3];C+=ct[:,k][:,None,None]*du[:,:,None]*dl[:,None,:]
        a=C[:,0,0]+C[:,1,1];b=C[:,1,0]-C[:,0,1];r=np.sqrt(a*a+b*b)+1e-15;c,s=a/r,b/r;R=np.stack([np.stack([c,-s],1),np.stack([s,c],1)],1)
        for k in range(3):
            i,j=F[:,(k+1)%3],F[:,(k+2)%3];d=np.einsum('ijk,ik->ij',R,L[:,(k+1)%3]-L[:,(k+2)%3])*ct[:,k][:,None];np.add.at(rh,i,d);np.add.at(rh,j,-d)
        U=S.solve(rh+1e-9*U)
    ar=lambda U:(U[F[:,1],0]-U[F[:,0],0])*(U[F[:,2],1]-U[F[:,0],1])-(U[F[:,1],1]-U[F[:,0],1])*(U[F[:,2],0]-U[F[:,0],0])
    q=ar(U);print('   ag\'darilgan',round((q*np.sign(np.median(q))<0).mean()*100,2),'%  yuza nisbati',np.round(np.percentile(np.abs(q)/(l1*np.maximum(y2,1e-6)),[2,50,98]),2));return U
MI=np.array([1,2,3,4,5,8,9,10,6,7,11,0]) # GN tartibi -> o'yin: 0 hips 1 torso 2 armL 3 foreL 4 armR 5 foreR 6 legL 7 shinL 8 legR 9 shinR 10 footL 11 footR
MI=np.array([['hips','tors','armL','foreL','armR','foreR','legL','shinL','legR','shinR','footL','footR'].index(n) for n in GN])
parts=[]  # har biri: P(asos), N3 (holatlar uchun tangens normal), uv, chart, reg, W12, F, mat
def ps(P,y):return P
#---------------- kiyim
def wear(name,reg):
    z=np.load(B+f'tn/{name}1.npz');V,F,W=z['V'],z['F'].astype(int)[:,::-1],z['W'].copy();n=len(V);iL,iR=GN.index('legL'),GN.index('legR')
    def pant(W,Y,X):
        # pochcha sonni to'liq kuzatadi, chot atrofida asta-sekin tosga o'tadi
        k=ss(.80,.67,Y)[:,None];Q=np.zeros_like(W);w=.004+.05*ss(.69,.80,Y);q=ss(-w,w,X);Q[:,iR]=q;Q[:,iL]=1-q;return W*(1-k)+Q*k
    if name=='short':W=pant(W,z['R_A'][:,1],z['R_A'][:,0])
    else:
        s_=np.load(B+'tn/short1.npz');Ws=pant(s_['W'],s_['R_A'][:,1],s_['R_A'][:,0]);dd,ii=cKDTree(s_['R_A']).query(z['R_A'],k=12);w=1/(dd+.01);w/=w.sum(1,keepdims=True);G=np.einsum('ij,ijk->ik',w,Ws[ii]);k=(.70*ss(1.0,.885,z['R_A'][:,1])*ss(.40,.3,np.abs(V[:,0])))[:,None];W=W*(1-k)+G*k
    M,bd=adj(F,n);res={}
    for k in 'ABC':
        R=z['R_'+k];res[k]=(smooth(R,M,2 if k=='A' else 3),smooth(R,M,22 if k=='A' else 34))
    P=smooth(z['R_A'],M,22);P=P+vn(P,F)*(.0015+(.005+.006*ss(.10,.15,np.abs(P[:,0])))*ss(.95,.885,P[:,1])*ss(1.0,.99,P[:,1]))[:,None] if name=='shirt' else P-vn(P,F)*((.011+.008*ss(.10,.15,np.abs(P[:,0])))*ss(.81,.865,P[:,1])-.0015)[:,None]
    if name=='short':F=F[P[F].mean(1)[:,1]<.893];M,_=adj(F,n)
    fr=V[F].mean(1)[:,2]>-.012
    # yoymalar chegarasi silliq bo'lsin
    for _ in range(3):
        cnt=np.zeros(n);tot=np.zeros(n);np.add.at(cnt,F.ravel(),np.repeat(fr*1.,3));np.add.at(tot,F.ravel(),1);fr=(cnt/tot)[F].mean(1)>.5
    ch=[]
    for side,m in((0,fr),(1,~fr)):
        l=sp.csgraph.connected_components(sp.coo_matrix((np.ones(m.sum()*2),(np.r_[F[m][:,0],F[m][:,1]],np.r_[F[m][:,1],F[m][:,2]])),(n,n)))[1];big=np.bincount(l[F[m][:,0]]).argmax();ch.append(m&(l[F[:,0]]==big))
    lost=~(ch[0]|ch[1]);ch[0]|=lost&~fr;ch[1]|=lost&fr
    MM=z['R_A'];rest=lbs(V,W,fk({'armL':(0,0,-(.8 if name=='shirt' else .42)),'armR':(0,0,(.8 if name=='shirt' else .42)),'legL':(0,0,-.1),'legR':(0,0,.1)}),True)
    return V,F,W,M,P,res,ch,bd
out=[]
def charts_from(name,reg):
    V,F,W,M,P,res,ch,bd=wear(name,reg)
    for s,m in enumerate(ch):
        u,f=sub(F,m);U=arap2(V[u],f,V[u][:,:2]*[1 if s==0 else -1,1]);c=np.abs(V[u][:,0])<.02
        # markaz chizig'i tik bo'lsin
        y=V[u][c][:,1];p=np.polyfit(y,U[c],1);a=np.arctan2(p[0][0],p[0][1]);R=np.array([[np.cos(a),-np.sin(a)],[np.sin(a),np.cos(a)]]);U=(U-U[c].mean(0))@R.T+[0,y.mean()]
        out.append(dict(name=name+'01'[s],reg=reg,u=u,F=f,P=P[u],V=V[u],W=W[u][:,np.argsort(MI)],uv=U,hs={k:(vn(a,F)[u],vn(b,F)[u],b[u],((a-b)*vn(b,F)).sum(1)[u]) for k,(a,b) in res.items()},bd=bd,side=s,sc=1.));T_(name,s,len(u),len(f),np.ptp(U,0).round(2))
charts_from('shirt',1);charts_from('short',2)
#---------------- butsa, paypoq (o'ng oyoq; keyin ko'zgu)
kt=cKDTree(BV[np.unique(BF)]);ui=np.unique(BF)
def bw(P):
    y=P[:,1];W=np.zeros((len(P),12));ff=ss(.115,.055,y);W[:,11]=ff
    dd,ii=kt.query(P,k=6);w=1/(dd+.004)**2;w/=w.sum(1,keepdims=True);G=np.einsum('ij,ijk->ik',w,GW[ui][ii]);k=G[:,GN.index('legR')]/(G[:,GN.index('legR')]+G[:,GN.index('shinR')]+1e-9);W[:,8]=(1-ff)*k;W[:,9]=(1-ff)*(1-k);return W
def solid(name,z,reg,sc,groups,it):
    V,F=z['V'],z['F'].astype(int)[:,::-1];M,bd=adj(F,len(V));N=vn(smooth(V,M,1),F);b=smooth(V,M,it) if it else V;Nb=vn(b,F)
    for s,(m,ax,cut_) in enumerate(groups(V,F)):
        l=sp.csgraph.connected_components(sp.coo_matrix((np.ones(m.sum()*2),(np.r_[F[m][:,0],F[m][:,1]],np.r_[F[m][:,1],F[m][:,2]])),(len(V),)*2))[1];sz=np.bincount(l[F[m][:,0]]);
        u,f=sub(F,m);U=arap2(b[u],f,b[u][:,ax]*cut_,40);out.append(dict(name=name+str(s),reg=reg[s],u=u,F=f,P=b[u],V=V[u],W=bw(V[u]),uv=U,hs={'A':(N[u],Nb[u],b[u],((V-b)*Nb).sum(1)[u])},bd=bd,side=s,sc=sc,ex={k:z[k][u] for k in z.files if k not in 'VF'},mir=1));T_(name,s,len(u),len(f),'bo\'lak',(sz>0).sum(),np.ptp(U,0).round(2))
def grow(F,n,m,it=3):
    for _ in range(it):
        c=np.zeros(n);t=np.zeros(n);np.add.at(c,F.ravel(),np.repeat(m*1.,3));np.add.at(t,F.ravel(),1);m=(c/t)[F].mean(1)>.5
    # yakka orollarni yo'qotish
    for v in(True,False):
        k=m==v;l=sp.csgraph.connected_components(sp.coo_matrix((np.ones(k.sum()*2),(np.r_[F[k][:,0],F[k][:,1]],np.r_[F[k][:,1],F[k][:,2]])),(n,n)))[1];b=np.bincount(l[F[k][:,0]]).argmax();m[k&(l[F[:,0]]!=b)]=not v
    return m
def gb(V,F):
    c=V[F].mean(1);
    so=grow(F,len(V),(c[:,1]<-.0005+.10*np.maximum(0,c[:,2]-.135)+.06*np.maximum(0,-.07-c[:,2])),4);mid=.097+(c[:,2]-.05)*.10;md=np.where(c[:,2]>.0,mid,.094);r=grow(F,len(V),~so&(c[:,0]>md),6)&~so;return[(r,[2,1],[-1,1]),(~so&~r,[2,1],[1,1]),(so,[0,2],[1,1])]
def gs(V,F):
    c=V[F].mean(1);m=grow(F,len(V),c[:,0]>.094+.0*c[:,2]);return[(m,[2,1],[-1,1]),(~m,[2,1],[1,1])]
z=np.load(B+'tn/boot.npz')
from gpytoolbox import remesh_botsch
solid('boot',z,[4,4,8],1.5,gb,14)
solid('sock',np.load(B+'tn/sock.npz'),[3,3],.8,gs,4)
#---------------- teri: MH ning o'z yoymasi
z=np.load(B+'tn/t1.npz');QU,UV=z['QU'],z['UV'];cq=BV[BQ].mean(1)
def wfix(P,W,name):
    # kiyim ostidagi teri mato bilan bir xil harakatlansin: aks holda kiyimdan chiqib qoladi
    if name=='neck':return W
    cl_=[c for c in out if c['name'][:5]==('short' if name=='leg' else 'shirt')];CP=np.concatenate([c['P'] for c in cl_]);CW=np.concatenate([c['W'] for c in cl_])[:,MI]
    if name=='arm':k=CW[:,GN.index('armR')]>.5;CP,CW=CP[k],CW[k]
    d,i=cKDTree(CP).query(P,k=6);w=1/(d+.004);w/=w.sum(1,keepdims=True);G=np.einsum('ij,ijk->ik',w,CW[i]);y=P[:,1];k=(ss(.565,.625,y) if name=='leg' else ss(1.13,1.19,y))[:,None];return W*(1-k)+G*k
def under(P,name):
    cl_=[c for c in out if c['name'][:5] in(('short',) if name=='leg' else ('shirt',))];CP=np.concatenate([c['P'] for c in cl_]);CN=np.concatenate([c['hs']['A'][1] for c in cl_])
    if name=='arm':k=np.concatenate([c['W'][:,4] for c in cl_])>.35;CP,CN=CP[k],CN[k]
    bdp=[];
    for c in cl_:
        E,_,b=topo(c['F']);g=np.sort(c['u'][b],1);s=set(map(tuple,np.sort(c['bd'],1).tolist()));q=np.array([tuple(t) in s for t in g.tolist()]);bdp.append(c['P'][b[q].ravel()])
    tb=cKDTree(np.concatenate(bdp));t=cKDTree(CP)
    for _ in range(6):
        d,i=t.query(P);db=tb.query(P)[0];e=((P-CP[i])*CN[i]).sum(1);mg=.0015+(.015 if name=='leg' else .0075)*ss(.004,.05 if name=='leg' else .03,db);hit=(d<.045)&(e>-mg)&(db>.006)
        P=P-CN[i]*((e+mg)*hit)[:,None]
    return P
def skin(name,m,sc,nm=None,mir=1,fix=None):
    q,qu=BQ[m],QU[m];key=q.astype(np.int64)*100000+qu;k,i=np.unique(key,return_inverse=True);i=i.reshape(-1,4);vi=(k//100000).astype(int);ti=(k%100000).astype(int);F=tri(i);N=vn(BV,BF)
    l=sp.csgraph.connected_components(sp.coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(k),)*2))[1]
    for c in range(l.max()+1):
        u,f=sub(F,l[F[:,0]]==c)
        if len(f)<8:continue
        P=BV[vi[u]].copy();uv=UV[ti[u]].copy();a3=np.linalg.norm(np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]),axis=1).sum();e=uv[f[:,1]]-uv[f[:,0]];g=uv[f[:,2]]-uv[f[:,0]];a2=np.abs(e[:,0]*g[:,1]-e[:,1]*g[:,0]).sum();k_=np.sqrt(a3/a2)
        n=N[vi[u]];P=fix(P,n) if fix else P;P=under(P,name)
        out.append(dict(name=name+str(c),reg=0,u=u,F=f,P=P,V=BV[vi[u]],W=wfix(P,GW[vi[u]],name)[:,np.argsort(MI)],uv=uv*k_,hs={'A':(n,n,P,np.zeros(len(P)))},bd=np.zeros((0,2),int),side=0,sc=sc,mhuv=uv,mir=mir,nohalf=1));T_(name,c,len(u),len(f),np.ptp(uv*k_,0).round(2))
ag=GW[BQ].mean(1);arm=ag[:,GN.index('armR')]+ag[:,GN.index('foreR')];leg=ag[:,GN.index('legR')]+ag[:,GN.index('shinR')]
skin('arm',(arm>.5)&(cq[:,1]<1.27),1.25,fix=lambda P,n:P-n*(.0045*ss(1.165,1.20,P[:,1]))[:,None])
skin('leg',(leg>.5)&(cq[:,1]<.672)&(cq[:,1]>.375),.8,fix=lambda P,n:P-n*(.010*ss(.575,.64,P[:,1])+.002*ss(.405,.39,P[:,1]))[:,None])
def nf(P,n):
    # yoqa halqasi bo'yicha: teri yoqadan bo'yinga silliq ko'tariladi, chetlari bo'yin ichida yashirinadi
    R=[]
    for c in out[:2]:
        b=np.unique(topo(c['F'])[2]);q=c['P'][b];v=c['V'][b];R.append(q[(np.hypot(v[:,0]/.093,(v[:,2])/.10)<1.05)&(v[:,1]>1.36)])
    R=np.concatenate(R);zc=-.0;th=np.arctan2(R[:,0],R[:,2]-zc);o=np.argsort(th);th=th[o];R=R[o];r_=np.hypot(R[:,0],R[:,2]-zc)
    P=P.copy();P=P-n*.002;t=np.arctan2(P[:,0],P[:,2]-zc);r=np.hypot(P[:,0],P[:,2]-zc);yc=np.interp(t,th,R[:,1],period=2*np.pi);rc=np.interp(t,th,r_,period=2*np.pi)
    fr=ss(-.2,.75,np.cos(t));y0=P[:,1].copy();ym=yc-.007+np.clip((rc-r)/(rc-.035),0,1)*(.022+.30*fr);P[:,1]=np.minimum(y0,ym)
    k=ss(yc+.027*fr-.012,yc+.053*fr+.022,y0);ri=.034+.013*fr;rn=r*(1-k)+np.minimum(r,ri)*k;zs=-.018*k*(1-fr);P[:,0]*=rn/np.maximum(r,1e-6);P[:,2]=zc+(P[:,2]-zc)*rn/np.maximum(r,1e-6)+zs;return P
skin('neck',(np.abs(cq[:,0])<.135)&(cq[:,1]>1.345)&(cq[:,1]<1.535),.7,mir=0,fix=nf)
import pickle;pickle.dump(out,open(B+'tn/out.pkl','wb'));T_('jami',len(out))
