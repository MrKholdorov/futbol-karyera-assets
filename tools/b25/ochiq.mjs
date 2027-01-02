// sheriklar aqli o'lchovi: node ochiq.mjs <srcdir> N
const{Kocha,field}=await import('/tmp/claude-0/s/246657443010/scratchpad/'+process.argv[2]+'/kochasim.js');field(true);
const POS=["GK","LB","CB","CB","RB","DM","CM","CM","LW","ST","RW"],N=+process.argv[3]||20;let op=0,n=0,run=0,ps=0,ok=0,wl=0,thr=0,gol=0,nan=0,lose=0;
for(let k=0;k<N;k++){const mk=t=>POS.map((pos,i)=>({n:t+i,ovr:72,pos,num:i+1}));const s=new Kocha({goalTo:99,teams:[mk('a'),mk('b')],seed:100+k*37,human:-1,diff:.8,half:90,first:k&1});let q=0,pend=null,last=null,prevOwn=null;
while(!s.over&&q++<60*230){s.step(1/60);for(const e of s.ev){if(e.type==="kick"||e.t==="kick"||e.k==="kick"){}}s.ev.length=0;const b=s.b,c=b.own;if(!Number.isFinite(b.x))nan++;
if(c&&c!==prevOwn){if(pend){ps++;if(pend.t===c.t&&pend!==c){ok++;if(last&&last===c&&s.t-pend.T<4)wl++}}pend=null;prevOwn=c}
if(!c&&prevOwn&&b.tgt&&b.tgt.t===prevOwn.t){if(!pend){last=s.LL;s.LL=prevOwn;pend={t:prevOwn.t,T:s.t,p:prevOwn};if(b.th)thr++}}if(!c&&prevOwn&&!b.tgt)prevOwn=null;
if(q%12===0&&c&&!c.gk&&s.phase==="play"){let o=0;for(const m of s.T[c.t].p){if(m.off||m.gk||m===c)continue;if(s.lane(c.x,c.y,m.x,m.y,1-c.t)<.3&&s.near(s.T[1-c.t],m.x,m.y)[1]>1.8)o++;if(m.run>0)run++}op+=o;n++}}gol+=s.T[0].score+s.T[1].score}
console.log(process.argv[2],`ochiq sherik ${(op/n).toFixed(2)} yugurayotgan ${(run/n).toFixed(2)} pas ${(ps/N).toFixed(1)} aniq ${(ok/ps*100).toFixed(0)}% devorcha ${(wl/N).toFixed(1)} gol ${(gol/N).toFixed(2)} NaN ${nan}`);
