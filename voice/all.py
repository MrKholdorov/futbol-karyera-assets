import json,sys,time,re
import batch;from batch import *;import ph
N=json.load(open(D+'../../mc/names.json'));CL=json.load(open(D+'../gen/clubs.json'))
C=json.load(open(D+'../gen/comm_names.json')) if os.path.exists(D+'../gen/comm_names.json') else []
def nid(k):return k.lower().replace('’',"'").replace('‘',"'").replace('ʻ',"'").replace('`',"'").strip()
seen={};
for x in N:
    i=nid(x['k'])
    if i and i not in seen:seen[i]=(x['k'],x['o'],[w.split(':')[0] for w in x['w']])
T=json.load(open(D+'teams.json'))
T0=[(('t_'+t.lower()),CL.get(t,t)) for t in T]
pr=lambda e:(0 if 'uz' in e[1][2] else 1 if e[1][1]>=80 else 2 if 'wc' in e[1][2] or 'yosh' in e[1][2] else 3,-e[1][1])
S=sorted(seen.items(),key=pr)
F=[(k[2:],k[2:].title()) for k in json.load(open(D+'../../live/public/snd/comm5.json')) if k.startswith('n_')]
F+=[('#me','Yosh yulduzimiz'),('#fb','Futbolchi')]
J=list(ph.J)
G={'GOL1':'GOOOOOOOOOOOOL!','GOL2':'GOL! GOL! GOOOOOOOOOOL!','GOL3':'GOOOOOOOOOOOOOOOOOOL!','GOL4':'GOOOOOOL! GOOOOOOOOOOL!'}
batch.ST['gol']="Male football commentator on live Uzbek TV screaming the goal at the top of his lungs, ecstatic, full-throated, one single extremely long held 'o' vowel for several seconds, voice cracking with joy"
for g,t in G.items():
    for q in (1,2):J.append((f'gol_{g}_{q}','gol',[(g,'<shout> '+t)]))
def ch(p,st,a,n):
    for q in range(0,len(a),n):J.append((f'{p}_{q//n:03d}',st,a[q:q+n]))
ch('tm','tm',T0,30)
ch('fc','nc',[('c_'+i,t) for i,t in F],38);ch('fh','nh',[('h_'+i,t) for i,t in F],38)
nm=[(i,e[0]) for i,e in S];K=40
for q in range(0,len(nm),K):
    a=nm[q:q+K];J.append((f'nc_{q//K:03d}','nc',[('c_'+i,t) for i,t in a]));J.append((f'nh_{q//K:03d}','nh',[('h_'+i,t) for i,t in a]))
if __name__=='__main__':
    todo=[j for j in J if not os.path.exists(D+'out/'+j[0]+'.json')];print('jami',len(J),'qoldi',len(todo),flush=True);bad={};t0=time.time();lim=float(sys.argv[1]);day=0
    while todo and time.time()-t0<lim:
        j=todo.pop(0);s=time.time();batch.LOG.clear();batch.STOP.clear();job(j);ok=os.path.exists(D+'out/'+j[0]+'.json')
        if not ok:
            l=batch.LOG[-1] if batch.LOG else ('?',);print(time.strftime('%H:%M:%S'),*[str(y)[:330] for y in l],flush=True)
            if len(l)>1 and l[1]=='429':
                todo.insert(0,j);day+=1
                if 'day' in str(l[2]).lower() or day>4:print('KUNLIK CHEGARA, qoldi',len(todo));break
                time.sleep(35);continue
            if len(l)>1 and l[1][:1]=='5':todo.append(j);time.sleep(20);continue
            bad[j[0]]=bad.get(j[0],0)+1
            if bad[j[0]]<3:
                a=j[2]
                if len(a)>9:h=len(a)//2;todo[:0]=[(j[0]+'a',j[1],a[:h]),(j[0]+'b',j[1],a[h:])];json.dump([],open(D+'out/'+j[0]+'.json','w'))
                else:todo.append(j)
        else:day=0;print(j[0],len(j[2]),flush=True)
        time.sleep(max(0,20.6-(time.time()-s)))
    print('tamom, qoldi',len(todo))
