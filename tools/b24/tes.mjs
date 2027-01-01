const P='/tmp/claude-0/s/246657443010/scratchpad/'+(process.env.SRC||'live/src')+'/';const{Kocha,field}=await import(P+'kochasim.js');const{yer}=await import(P+'sim.js');field(true);yer(null);
const POS=["GK","LB","CB","CB","RB","DM","CM","CM","LW","ST","RW"],T=z=>POS.map((pos,i)=>({n:z+i,ovr:78,pos,num:i+1}));const hy=Math.hypot;
const s=new Kocha({goalTo:99,teams:[T('a'),T('b')],seed:5,human:0,diff:.6,half:600,first:0});let n=0;while(s.phase!=='play'&&n++<600)s.step(1/60);
const p=s.T[0].p[s.T[0].ctl],I=s.pad(p).inp;for(const q of s.all)if(q!==p){q.off=true;q.x=0;q.y=60}
p.x=-14;p.y=0;p.vx=p.vy=0;p.f=0;s.b.own=p;s.b.x=-13.6;s.b.y=0;s.b.h=0;const a=+process.argv[2]||Math.PI;
for(let i=0;i<200;i++){const z=i<100?[1,0]:[Math.cos(a),Math.sin(a)];Object.assign(I,{x:z[0],y:z[1],sprint:true});s.step(1/60);s.ev.length=0;if(i>94&&i%5===0)console.log(i,'p',p.x.toFixed(1),p.y.toFixed(1),'v',p.vx.toFixed(1),p.vy.toFixed(1),'f',p.f.toFixed(2),'b',(s.b.x-p.x).toFixed(2),(s.b.y-p.y).toFixed(2),'bv',s.b.vx.toFixed(1),s.b.vy.toFixed(1),p.fr,p.act,p.cue,s.b.own===p)}
