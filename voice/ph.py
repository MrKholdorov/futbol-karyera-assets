import json,sys;from batch import *
L=json.load(open(D+'lines.json'))
HOT=set('thr cross wing run box one shot far close fin power chip volley bike head dhead block slide goal goalme sogoal gpen gfk ghead gfar gbike gvol gchip g2 g3 g4 save savem post near penmiss pen lateg og rain elast croq counter duel sharp knock roul step'.split());SAD=set('goalop solose lose wide over'.split());CALM=set('pass long onball attack hold claim gk throw corner fk replay nil mid m30 m60 m75 score half draw poss tired sub o_def foul offs inter defl clear hdpass chest'.split())
G={}
for i,(t,k) in L.items():
    if k!='GOL':G.setdefault('hot' if k in HOT else 'sad' if k in SAD else 'calm' if k in CALM else 'mid',[]).append((i,t))
J=[]
for s,a in G.items():
    n=14
    for q in range(0,len(a),n):J.append((f'ph_{s}_{q//n}',s,a[q:q+n]))
if __name__=='__main__':print({k:len(v) for k,v in G.items()},len(J));run(J,4,int(sys.argv[1]) if len(sys.argv)>1 else 1e9)
