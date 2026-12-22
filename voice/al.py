# matn + jimlik bo'yicha kesish:  al.py nom...
import sys,json,re,os;from batch import *;import big
from rapidfuzz.distance import Levenshtein as Lv;from unidecode import unidecode
nz=lambda s:re.sub('[^a-z]','',unidecode(re.sub(r'<.*?>','',s).replace("ʻ","'").replace("-"," ")).lower().replace('w','v').replace('ck','k').replace('c','k'))
def runs(x):
    h=120;m=len(x)//h;r=np.sqrt((x[:m*h].reshape(m,h)**2).mean(1)+1e-12);r=np.convolve(r,np.ones(3)/3,'same');th=max(np.percentile(r,95)*.03,.0025);v=r>th;R=[];i=0
    while i<m:
        if v[i]:
            j=i
            while j<m and v[j]:j+=1
            if j-i>=4:R.append([i,j])
            i=j
        else:i+=1
    M=[]
    for q in R:
        if M and q[0]-M[-1][1]<4:M[-1][1]=q[1]   # 40 ms dan qisqa jimlik bo'linmaydi
        else:M.append(q)
    return M,h
def align(nm,items):
    f=D+'out/'+nm;x=pcm(f+'.wav');M,h=runs(x);K=json.load(open(f+'.tok'));T=[nz(t) for _,t in items];n=len(T);R=len(M);u=h/fs
    b=[0]+[(M[i][1]+M[i+1][0])/2*u for i in range(R-1)]+[1e9];ch=[[] for _ in range(R)];i=0
    for c,t in K:
        t+=.02
        while t>b[i+1]:i+=1
        ch[i].append(c)
    H=[nz(''.join(c)) for c in ch];kp=[i for i in range(R) if H[i] not in('pauza','pauz','auza')];M=[M[i] for i in kp];H=[H[i] for i in kp];R=len(M);g=[(M[i+1][0]-M[i][1])*u for i in range(R-1)];I=1e18
    C=np.full((n+1,R+1),I);P=np.zeros((n+1,R+1),int);C[0,0]=0;W=max(30,R//6)
    for a in range(1,n+1):
        c0=a*R/n
        for e in range(max(a,int(c0-W)),min(R-(n-a),int(c0+W))+1):
            for s in range(max(a-1,e-10),e):
                if C[a-1,s]>=I:continue
                y=''.join(H[s:e]);d=Lv.distance(y,T[a-1])/max(3,len(T[a-1]))*6;c=C[a-1,s]+d-(np.log(min(g[e-1],.8)+.02) if e<R else 0)
                if c<C[a,e]:C[a,e]=c;P[a,e]=s
    if C[n,R]>=I:print(nm,'BOLINMADI',n,R);return
    o=[];e=R;bad=[]
    for a in range(n,0,-1):
        s=P[a,e];y=''.join(H[s:e]);sim=1-Lv.distance(y,T[a-1])/max(3,len(T[a-1]),len(y));A=int(max(0,M[s][0]*h-240));B=int(min(len(x),M[e-1][1]*h+600));o.append([*items[a-1],A,B,round(sim,2)])
        if sim<.6:bad.append(f'{items[a-1][1]}|{y}|{sim:.2f}')
        e=s
    json.dump(o[::-1],open(f+'.json','w'),ensure_ascii=False);print(nm,n,'ok',n-len(bad),'shubhali',len(bad),bad[:14])
if __name__=='__main__':
    P={p[0]:p[2] for p in json.load(open(D+'plan.json'))}
    for a in sys.argv[1:]:align(a,P[a])
