# qolgan ismlar: next.py model soni   (har so'rovda 260 ism, avval mashhurlari)
import json,sys;import batch;from batch import *;import all as A
M,n=sys.argv[1],int(sys.argv[2]);P=json.load(open(D+'plan.json'));got={x[0] for p in P for x in p[2]}-({'h_félix'} if len(P)<15 else set());LY='t_lyon' in got and not any(x[1]=='Olimpik Liyon' for p in P for x in p[2]);o=batch.say;batch.say=lambda t,s,v,f:o(t,s,v,f,M)
# navbat: yoshlar ligasi va yulduzlar, keyin qolganlari
S=[(i,e[0]) for i,e in sorted(A.S,key=lambda e:(0 if 'yosh' in e[1][2] else 1 if e[1][1]>=80 else 2,-e[1][1]))]
for _ in range(n):
    c=[x for x in S if 'c_'+x[0] not in got][:260];h=[x for x in S if 'h_'+x[0] not in got][:260]
    if not c and not h:print('hammasi tayyor');break
    r='c' if c and (not h or S.index(c[0])<=S.index(h[0])) else 'h';a=[[r+'_'+i,t] for i,t in (c if r=='c' else h)];a=([['t_lyon','Olimpik Liyon']] if LY and r=='c' else [])+a;nm=f'N{r}_{len(P):02d}';t=time.time();batch.LOG.clear();batch.STOP.clear()
    job((nm,'n'+r,a));ok=os.path.exists(D+f'out/{nm}.wav');print(nm,len(a),a[0][1],'..',a[-1][1],ok,round(time.time()-t),*[str(l)[:260] for l in batch.LOG],flush=True)
    if ok and r=='c':LY=False
    if ok:P.append([nm,'n'+r,a]);got|={x[0] for x in a};json.dump(P,open(D+'plan.json','w'),ensure_ascii=False)
    elif batch.STOP.is_set():break
    time.sleep(max(0,21-(time.time()-t)))
