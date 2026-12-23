import json,glob,os,subprocess,struct,hashlib,re,shutil,sys;from batch import *;import all as A
from concurrent.futures import ThreadPoolExecutor as TP
os.makedirs(D+'mp3',exist_ok=True);B={}
for f in glob.glob(D+'out/*.json'):
    for r in json.load(open(f)):
        s=r[4] if len(r)>4 else .8
        if s<(.12 if r[0][:2] in('c_','h_','t_') else .3):continue
        if r[0] not in B or s>B[r[0]][3]:B[r[0]]=(f[:-5]+'.wav',r[2],r[3],s,r[1])
C={}
def snd(p):
    if p not in C:C[p]=pcm(p)
    return C[p]
for v in B.values():snd(v[0])
L=json.load(open(D+'lines.json'))
def enc(i):
    p,a,b,s,_=B[i];x=snd(p)[a:b].copy();hot=i.startswith('h_') or 'hot' in p or 'gol' in p;gl=i.startswith('GOL')
    k=max(1,len(x)//480);e=np.sqrt((x[:k*480].reshape(k,480)**2).mean(1));lo=np.sqrt((e[e>e.max()*.25]**2).mean());T=.26 if gl else .19 if hot else .145
    y=x*T/lo;y=np.where(np.abs(y)>.6,np.sign(y)*(.6+.33*np.tanh((np.abs(y)-.6)/.33)),y);n=min(120,len(y)//4);y[:n]*=np.linspace(0,1,n);m=min(480,len(y)//4);y[-m:]*=np.linspace(1,0,m)
    d=(y*32767).astype(np.int16).tobytes();h=D+'mp3/'+hashlib.md5(d).hexdigest()
    if not os.path.exists(h):
        o=subprocess.run(['ffmpeg','-v','error','-threads','1','-f','s16le','-ar','24000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','48k','-write_xing','0','-id3v2_version','0','-f','mp3','pipe:1'],input=d,capture_output=True).stdout;assert len(o)>300,i;open(h,'wb').write(o)
    return i,open(h,'rb').read(),round(len(y)/fs,2)
with TP(4) as P:E={i:(m,d) for i,m,d in P.map(enc,B)}
def wr(path,ids,extra=None):
    ix={};b=b'';
    for i in ids:ix[i]=[len(b),len(E[i][0]),E[i][1]];b+=E[i][0]
    if extra:ix.update(extra)
    h=json.dumps(ix,separators=(',',':'),ensure_ascii=False).encode();open(path,'wb').write(struct.pack('<I',len(h))+h+b);return len(b)
TN=json.load(open(D+'tn.json'));out=D+'pk/';shutil.rmtree(out,ignore_errors=True);os.makedirs(out+'n7');tid={}
fst=set(i for i,_ in A.F);mis={'c':0,'h':0};tot=0;sz=[]
for k,(t,ns) in enumerate(TN.items()):
    N=sorted({A.nid(n) for n in ns});ids=[p+n for n in N for p in('c_','h_') if p+n in E];tot+=len(N)
    for p in 'ch':mis[p]+=sum(p+'_'+n not in E for n in N)
    if ids:tid[t]=k;sz.append(wr(out+f'n7/{k}.bin',ids))
base=[i for i in E if i[:2] not in('c_','h_') or i[2:] in fst]
b=wr(out+'comm7.bin',base,{'_t':tid})
print('jamoa',len(TN),'fayl',len(tid),'ism',tot,'yoq c/h',mis,'asosiy KB',b//1024,'jami MB',round((sum(sz)+b)/1e6,1),'maks jamoa KB',max(sz or [0])//1024)
print('gap yetishmaydi',[v for k,v in L.items() if k not in E][:20],len([1 for k in L if k not in E]),'jamoa nomi yoq',[t for t in TN if 't_'+t.lower() not in E][:5])
