import json,os,sys,time,wave,io,re,threading
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from g import say
import numpy as np
from concurrent.futures import ThreadPoolExecutor
D=os.path.dirname(os.path.abspath(__file__))+'/';fs=24000;STOP=threading.Event();LOG=[]
B="Male football commentator on live Uzbek TV, native Tashkent Uzbek pronunciation, one consistent voice. Separate short clips with a clear silence between them. "
ST={'calm':B+"Relaxed, confident match narration, warm and smooth, natural conversational flow.",
'mid':B+"Lively, engaged narration, quick and energetic, tension rising.",
'hot':B+"Very excited, fast, loud, the attack is dangerous, almost shouting, breathless.",
'sad':B+"Disappointed, dramatic, sighing, emotional.",
'nc':B+"Calling players' surnames during calm play, each name spoken quickly and smoothly with level, slightly rising intonation as if the sentence continues. Foreign names are pronounced the way they sound in their own language.",
'nh':B+"Shouting players' surnames in great excitement as they shoot at goal, short, loud, energetic, high pitch. Foreign names are pronounced the way they sound in their own language.",
'tm':B+"Announcing football club names with confident energy, slightly rising intonation as if the sentence continues."}
def pcm(p):
    b=open(p,'rb').read();i=b.find(b'data')
    return np.frombuffer(b[i+8:][:(len(b)-i-8)//2*2],np.int16).astype(np.float32)/32768
def split(x,T):
    n=len(T)
    h=120;m=len(x)//h;r=np.sqrt((x[:m*h].reshape(m,h)**2).mean(1)+1e-12);r=np.convolve(r,np.ones(3)/3,'same');th=max(np.percentile(r,95)*.03,.0025)
    v=r>th;runs=[];i=0
    while i<m:
        if v[i]:
            j=i
            while j<m and v[j]:j+=1
            runs.append([i,j]);i=j
        else:i+=1
    runs=[q for q in runs if q[1]-q[0]>=5 or r[q[0]:q[1]].max()>th*4]
    if len(runs)<n:return None,'kam %d/%d'%(len(runs),n)
    # eng yaxshi bo'linish: uzun jimlik + matn uzunligiga mos davomiylik
    R=len(runs);G=[(runs[i+1][0]-runs[i][1])*h/fs for i in range(R-1)];wt=np.array([len(t)+3 for t in T],float);sp=sum(q[1]-q[0] for q in runs)*h/fs;k=sp/wt.sum()
    ln=lambda s,e:sum(runs[i][1]-runs[i][0] for i in range(s,e+1))*h/fs
    I=1e18;C=[[I]*(R+1) for _ in range(n+1)];P=[[0]*(R+1) for _ in range(n+1)];C[0][0]=0
    for a in range(1,n+1):
        for e in range(a,R-(n-a)+1):
            for s0 in range(max(a-1,e-9),e):
                if C[a-1][s0]>=I:continue
                d=np.log(ln(s0,e-1)/(k*wt[a-1])+.05);c=C[a-1][s0]+3*d*d-(2.2*np.log(G[e-1]+.02) if e<R else 0)
                if c<C[a][e]:C[a][e]=c;P[a][e]=s0
    if C[n][R]>=I:return None,'yo\'q'
    o=[];e=R;mn=9
    for a in range(n,0,-1):
        s0=P[a][e];o.append((max(0,runs[s0][0]*h-240),min(len(x),runs[e-1][1]*h+600)));
        if s0:mn=min(mn,G[s0-1])
        e=s0
    return (o[::-1],'ok') if mn>.14 else (None,'tor %.2f'%mn)
def job(j):
    nm,st,items=j;f=D+'out/'+nm
    if os.path.exists(f+'.json') or STOP.is_set():return
    t=' <long pause> '.join(t for _,t in items);r=('200',) if os.path.exists(f+'.wav') and not os.path.exists(f+'.bad') else say(t,ST[st],'Puck',f+'.wav')
    if r[0]!='200':
        LOG.append((nm,r[0],r[1][:600]));
        if r[0]=='429':STOP.set()
        return
    x=pcm(f+'.wav');o,w=split(x,[re.sub(r'<.*?>','',t) for _,t in items])
    if o is None:LOG.append((nm,w,round(len(x)/fs,1)));open(f+'.bad','w').write(w);return
    json.dump([[i,t,a,b] for (i,t),(a,b) in zip(items,o)],open(f+'.json','w'),ensure_ascii=False)
def run(J,par=4,lim=1e9):
    os.makedirs(D+'out',exist_ok=True);J=[j for j in J if not os.path.exists(D+'out/'+j[0]+'.json')][:int(lim)];t=time.time()
    with ThreadPoolExecutor(par) as P:list(P.map(job,J))
    print('soralgan',len(J),'tayyor',sum(os.path.exists(D+'out/'+j[0]+'.json') for j in J),round(time.time()-t),'s');[print(*l) for l in LOG[:8]]
