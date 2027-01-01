/* boshqaruv javobi: to'psiz va to'p bilan. Vaqtlar soniyada */
const P='/tmp/claude-0/s/246657443010/scratchpad/'+(process.env.SRC||'live/src')+'/';const{Kocha,field}=await import(P+'kochasim.js');const{yer}=await import(P+'sim.js');field(true);yer(null);
const POS=["GK","LB","CB","CB","RB","DM","CM","CM","LW","ST","RW"],T=z=>POS.map((pos,i)=>({n:z+i,ovr:78,pos,num:i+1}));const hy=Math.hypot;
for(const ball of[0,1]){const s=new Kocha({goalTo:99,teams:[T('a'),T('b')],seed:5,human:0,diff:.6,half:600,first:0});let n=0;while(s.phase!=='play'&&n++<600)s.step(1/60);
const p=s.T[0].p[s.T[0].ctl],I=s.pad(p).inp;for(const q of s.all)if(q!==p){q.off=true;q.x=0;q.y=60}
const go=(x,y,sp,sec,stop)=>{let t=0;while(t<sec){Object.assign(I,{x,y,sprint:sp});p.st=1;if(ball){if(s.b.own!==p&&hy(s.b.x-p.x,s.b.y-p.y)>3){lost++;LL[LL.length-1]!==s.cur&&LL.push(s.cur)}}else{{const z=s.T[1].p[9];z.off=false;z.x=0;z.y=70;z.vx=z.vy=0;s.b.own=z;s.b.x=0;s.b.y=70}}s.step(1/60);s.ev.length=0;t+=1/60;if(stop&&stop())return t}return NaN};let lost=0;const LL=[];
const reset=(x,y)=>{p.x=x;p.y=y;p.vx=p.vy=0;p.f=0;p.act=null;p.cue=null;if(ball){s.b.own=p;s.b.x=x+.4;s.b.y=y;s.b.h=0;s.b.vx=s.b.vy=0}go(0,0,false,.4)};const v=()=>hy(p.vx,p.vy);const R={};
reset(-14,0);R.turib_yurish4=(s.cur='turib_yurish4',go)(1,0,false,2,()=>v()>3.8);R.yurishdan_tez=(s.cur='yurishdan_tez',go)(1,0,true,2,()=>v()>6.5);reset(-14,0);R.turib_tez65=(s.cur='turib_tez65',go)(1,0,true,3,()=>v()>6.5);
reset(-14,0);go(1,0,true,1.6);let v0=v(),x0=p.x;R.toxtash=(s.cur='toxtash',go)(0,0,false,2,()=>v()<.6);R.toxtash_m=p.x-x0;
reset(-14,0);go(1,0,true,1.6);R.teskari=(s.cur='teskari',go)(-1,0,true,3,()=>p.vx<-4);reset(-14,0);go(1,0,false,1.4);R.yurish90=(s.cur='yurish90',go)(0,1,false,3,()=>p.vy>3.4&&Math.abs(p.vx)<.8);
reset(-14,0);go(1,0,true,1.5);R.tez90=(s.cur='tez90',go)(0,1,true,3,()=>p.vy>5&&Math.abs(p.vx)<1.2);reset(-14,0);go(1,0,true,1.5);R.tez45=(s.cur='tez45',go)(.7,.7,true,3,()=>Math.abs(Math.atan2(p.vy,p.vx)-Math.PI/4)<.1);
console.log(ball?"to'p bilan":"to'psiz  ",Object.entries(R).map(([k,z])=>k+' '+z.toFixed(2)).join('  '),'vmax',v0.toFixed(1),'yoqotdi',lost,LL.join())}
