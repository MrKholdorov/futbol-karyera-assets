# ovoz to'plami: eski comm7/n7 dagi bo'laklar + yangi yozilganlar -> comm8.bin, n8/
import json,glob,os,struct,sys,re,subprocess,hashlib
from batch import *
from concurrent.futures import ThreadPoolExecutor as TP
from klub import K
B='/tmp/claude-0/s/246657443010/scratchpad/';SRC=B+'mc/pre31/snd/';OUT=B+'live/public/snd/'
nid=lambda n:re.sub("[‘’ʻ`]","'",n.lower()).strip();sur=lambda n:re.sub(r'^(\S{1,4}\.\s*)+','',n).strip()
def rd(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[:4])[0];ix=json.loads(b[4:4+n]);o=4+n
    return {k:(b[o+v[0]:o+v[0]+v[1]],v[2]) for k,v in ix.items() if not k.startswith('_')}
E={}
for f in glob.glob(SRC+'n7/*.bin'):E.update(rd(f))
base=rd(SRC+'comm7.bin')
BAD={"c_g'afurov","h_g'afurov","h_barbieri","c_jonsson","h_jonsson","h_marshall","c_schulze"};new={}
for f in glob.glob('out/*.json'):
    w=None
    for r in json.load(open(f)):
        s=r[4] if len(r)>4 else 1
        if r[0] in BAD or s<.12:continue
        if w is None:w=pcm(f[:-5]+'.wav')
        new[r[0]]=(w[r[2]:r[3]].copy(),os.path.basename(f))
def enc(kv):
    i,(x,p)=kv;hot=i[:2]=='h_' or i=='cl4';k=max(1,len(x)//480);e=np.sqrt((x[:k*480].reshape(k,480)**2).mean(1));lo=np.sqrt((e[e>e.max()*.25]**2).mean());T=.19 if hot else .145
    y=x*T/lo;y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.33*np.tanh((np.abs(y)-.6)/.33)),y);n=min(120,len(y)//4);y[:n]*=np.linspace(0,1,n);m=min(480,len(y)//4);y[-m:]*=np.linspace(1,0,m)
    o=subprocess.run(['ffmpeg','-v','error','-threads','1','-f','s16le','-ar','24000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','48k','-write_xing','0','-id3v2_version','0','-f','mp3','pipe:1'],input=(y*32767).astype(np.int16).tobytes(),capture_output=True).stdout;assert len(o)>300,i
    return i,(o,round(len(y)/fs,2))
with TP(4) as P:N=dict(P.map(enc,new.items()))
# eski yozuv bo'lsa o'sha qoladi (ovozi bir xil)
for k,v in N.items():E.setdefault(k,v)
Y=json.load(open('yangi.json'));old=set('t_'+c.lower() for c in Y['cl'])
T={}
ros=json.loads(subprocess.run(['node','-e','import("../live/src/nomlar.js").then(m=>console.log(JSON.stringify(m.ROSTER)))'],capture_output=True,text=True).stdout)
for c,v in ros.items():T[c]=v.split('|')
for c,v in Y['wc'].items():T.setdefault(c,[]);T[c]=T[c]+v
tn=json.load(open('/home/user/futbol-karyera-assets/voice/tn.json'))
for c,v in tn.items():
    if 'Yosh' in c:T[c]=v
def wr(path,D,extra=None):
    ix={};b=b''
    for i,(m,d) in D.items():ix[i]=[len(b),len(m),d];b+=m
    if extra:ix.update(extra)
    h=json.dumps(ix,separators=(',',':'),ensure_ascii=False).encode();open(path,'wb').write(struct.pack('<I',len(h))+h+b);return len(b)
import shutil;shutil.rmtree(OUT+'n8',ignore_errors=True);os.makedirs(OUT+'n8');tid={};mis={'c':set(),'h':set()};tot=0
A={**E,**base}
for k,(t,ns) in enumerate(T.items()):
    S=sorted({nid(sur(n)) for n in ns});D={p+n:A[p+n] for n in S for p in('c_','h_') if p+n in A}
    for p in 'ch':mis[p]|={n for n in S if p+'_'+n not in A}
    if D:tid[t]=k;tot+=wr(OUT+f'n8/{k}.bin',D)
PID=json.loads(subprocess.run(['node','-e','import("../live/src/phrases.js").then(m=>console.log(JSON.stringify(Object.fromEntries(["clg","cls","clf","clw"].map((k,i)=>["cl"+(i+1),m.pid(m.parts(m.PH[k][0])[0][1])])))))'],capture_output=True,text=True).stdout);print(PID)
bs={k:v for k,v in base.items() if k not in old}
for k,v in N.items():
    if k[:2]=='t_':bs[k]=v
    if k[:2]=='cl':bs[PID[k]]=v
b=wr(OUT+'comm8.bin',bs,{'_t':tid});print('jamoa',len(T),'jami MB',round((tot+b)/1e6,1),'yoq',{k:len(v) for k,v in mis.items()},sorted(mis['c']|mis['h'])[:300],'jamoa nomi yoq',[t for t in T if 't_'+t.lower() not in bs])
