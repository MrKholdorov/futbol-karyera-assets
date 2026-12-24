import sys,json,time,os,re;sys.path.insert(0,'.')
import batch;from batch import *;from klub import K
got=set()
for f in os.listdir(D+'out'):
    if f.endswith('.json'):got|={r[0] for r in json.load(open(D+'out/'+f))}
C=json.load(open('mis_c.json'));H=json.load(open('mis_h.json'))
J=[('T_all','tm',[['t_'+n.lower(),n+','] for k in('it','en','es') for n in K[k] if 't_'+n.lower() not in got]),
('L_cl','mid',[['cl1',"Chempionlar kubogi oqshomiga xush kelibsiz, aziz muxlislar!"],['cl2',"Chempionlar kubogining yarim finali! Stadion to'lib ketgan!"],['cl3',"Mana u, katta final! Chempionlar kubogi bugun o'z egasini topadi!"],['cl4',"Kubok bizniki! Chempionlar kubogi g'olibi aniqlandi!"]])]
N=232
for i in range(0,len(C),N):
    J.append((f'NC{i//N}','nc',[['c_'+n.lower(),n+','] for n in C[i:i+N]]));J.append((f'NH{i//N}','nh',[['h_'+n.lower(),n+'!'] for n in H[i:i+N]]))
json.dump([list(j) for j in J],open('plan.json','w'),ensure_ascii=False)
M=sys.argv[1] if len(sys.argv)>1 else None
if M:
    o=batch.say;batch.say=lambda t,s,v,f:o(t,s,v,f,M)
time.sleep(1)
for j in J:
    if os.path.exists(D+f'out/{j[0]}.wav'):continue
    t=time.time();batch.LOG.clear();batch.STOP.clear();job(j);print(j[0],len(j[2]),os.path.exists(D+f'out/{j[0]}.wav'),os.path.exists(D+f'out/{j[0]}.json'),round(time.time()-t),[str(l)[:330] for l in batch.LOG],flush=True)
    if batch.STOP.is_set():break
    time.sleep(max(0,21-(time.time()-t)))
