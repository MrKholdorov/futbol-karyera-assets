import json,sys;import batch;from batch import *;import ph,all as A
def need(a):
    have=set()
    for f in os.listdir(D+'out'):
        if f.endswith('.json'):
            for r in json.load(open(D+'out/'+f)):have.add(r[0])
    return [x for x in a if x[0] not in have]
hot=need(ph.G['hot']);mid=need(ph.G['mid']);sad=need(ph.G['sad']);uz=[(i,e[0]) for i,e in A.S if 'uz' in e[2]]
P=[('L_hot1','hot',hot[:51]),('L_gol1','gol',[(g,'<shout> '+t) for g,t in A.G.items()]),('L_mid1','mid',mid),('L_hot2','hot',hot[51:]),('L_tm','tm',need(A.T0)),('L_sad','sad',sad),
('L_uzc','nc',[('c_'+i,t) for i,t in uz]),('L_uzh','nh',[('h_'+i,t) for i,t in uz]),('L_gol2','gol',[(g+'b','<shout> '+t) for g,t in A.G.items()]),
('L_fst','nc',[('c_'+i,t) for i,t in A.F])]
if __name__=='__main__':
    print([(p[0],len(p[2])) for p in P],flush=True)
    M=sys.argv[1];o=batch.say;batch.say=lambda t,s,v,f:o(t,s,v,f,M)
    for i in map(int,sys.argv[2].split(',')):
        t=time.time();batch.LOG.clear();batch.STOP.clear();job(P[i]);f=D+'out/'+P[i][0];print(P[i][0],os.path.exists(f+'.json'),round(time.time()-t),'s',*batch.LOG,flush=True)
        if batch.STOP.is_set():break
        time.sleep(max(0,21-(time.time()-t)))
