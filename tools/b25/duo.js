(()=>{const g=__mt(),s=g.sim,p=s.T[0].p[s.T[0].ctl],I=s.pad(p).inp;s.human=0;const AL=s.all.filter(q=>!q.off),q=s.T[1].p[9],far=()=>AL.forEach((z,i)=>{if(z!==p&&z!==q){z.x=i*2-9;z.y=60;z.vx=z.vy=0;z.act=null}});far();__cam.p=p;__cam.ac=g.ac[AL.indexOf(p)];__cam.a=window.__ang??.5;__cam.d=window.__dist??5;__cam.y=1;
const K=window.__k,b=s.b;let t=0,d=0;const st=s.step.bind(s);
const init={x:-12,y:0,f:0,...K.p},iq={x:-12,y:.8,f:0,...K.q};for(const[z,i]of[[p,init],[q,iq]]){z.x=i.x;z.y=i.y;z.f=i.f;z.vx=i.vx||0;z.vy=i.vy||0;z.act=null;z.stm=z.stun=0}
if(K.ball!==0){b.own=p;b.x=p.x+.4;b.y=p.y;b.h=0}
s.step=dt=>{p.st=1;q.st=1;Object.assign(I,{x:K.mx??1,y:K.my??0,sprint:!!K.sp});if(!d&&K.at!==undefined&&t>=K.at){d=1;K.go(p,q,s)}K.tick&&K.tick(p,q,s,t,dt);if(K.ball===0){b.own=null;b.x=0;b.y=-60;b.vx=b.vy=0;b.h=0}t+=dt;st(dt);far();K.post&&K.post(p,q,s,t,dt)};
window.__log=()=>{const a=__cam.ac,m=a._m;return{t:+t.toFixed(2),x:+p.x.toFixed(2),v:+Math.hypot(p.vx,p.vy).toFixed(2),mv:m.mv&&m.mv.n,loc:p.act||m.loc,dc:+p.stm?.toFixed(2)||0,om:+(p.du||0).toFixed(2),sh:0,lp:+(m.lp_||0).toFixed(2),lr:+(m.lr_||0).toFixed(2),cue:p.cue,k:m.k,f:0,y:0,ph:+m.ph.toFixed(2)}}})()
