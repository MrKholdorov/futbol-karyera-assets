/* yaqin kadr: node cu2.cjs sahna */
const{chromium}=require('playwright');const K=process.argv[2].split(',');(async()=>{const b=await chromium.launch({args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:560,height:320}});const er=[];p.on('pageerror',e=>/decode/.test(e.message)||er.push(e.message));await p.addInitScript(()=>localStorage.setItem('fk-cfg','{"gfx":"low"}'));await p.goto('http://127.0.0.1:5190/');await p.waitForFunction(()=>window.__mt&&window.__lay&&window.__game.A.maydon,null,{timeout:60000});await p.waitForTimeout(2500);
await p.evaluate(()=>{window.__ctx.closeModal();const A=window.__game.A;A.quick();A['qk-go']()});await p.waitForFunction(()=>window.__mt()?.sim,null,{timeout:60000});await p.waitForTimeout(800);await p.evaluate(()=>{const g=window.__mt();g.skip&&g.skip()});await p.waitForFunction(()=>!window.__mt().ph,null,{timeout:50000});
for(const k of K){const im=await p.evaluate(async k=>{const g=window.__mt(),s=g.sim,S=window.__game.stadium,me=s.T[0].p[9],q=s.T[1].p[3];s.phase='play';s.all.forEach((z,i)=>{z.act=null;z.cue=null;z.stun=z.stm=0;if(z!==me&&z!==q){z.x=(z.t?1:-1)*45;z.y=-25+i*2}});s.b.held=false;const o=s.o0||(s.o0=s.step.bind(s));let t=0;const foc=/def|back/.test(k)?q:me;
Object.assign(me,{x:-6,y:0,f:0,vx:6,vy:0,fr:0});Object.assign(q,{x:25,y:20,f:Math.PI,vx:0,vy:0});s.b.own=me;s.b.last=me;s.b.x=-5.4;s.b.y=0;s.b.h=0;s.b.vx=s.b.vy=0;
s.step=d=>{t+=d;const z=(p,x,y,vx,vy,f)=>{p.x=x;p.y=y;p.vx=vx;p.vy=vy;p.f=f};
/* harakatni to'g'ridan-to'g'ri yozamiz: faqat animatsiya ko'rinadi */
s.t+=d;if(s.ev)s.ev.length=0;for(const a of s.all){a.stm=Math.max(0,(a.stm||0)-d);if(a.cue&&(a.cu+=d)>.5)a.cue=null;if(a.act){a.at+=d}}
const mv=(p,vx,vy,f)=>{z(p,p.x+vx*d,p.y+vy*d,vx,vy,f??Math.atan2(vy,vx))};s.b.own=null;s.b.x=me.x+.5;s.b.y=me.y;
if(k==='stop'){const v=Math.max(0,7.5-Math.max(0,t-.5)*17);mv(me,v,0,0);s.b.x=me.x+3}
if(k==='go'){const v=t<.5?0:Math.min(7.5,(t-.5)*15);mv(me,v,0,0);s.b.x=me.x+3}
if(k==='cut'){const a=t<.45?0:Math.min(1.6,(t-.45)*8);mv(me,5.5*Math.cos(a),5.5*Math.sin(a));s.b.x=99}
if(k==='def'){mv(q,0,3*(t%2<1?1:-1),Math.PI);me.x=q.x-4;me.y=q.y;s.b.own=me}
if(k==='back'){mv(q,2.6,0,Math.PI);me.x=q.x-4;me.y=q.y;s.b.own=me}
if(/duel|push|fall/.test(k)){mv(me,4.5,0,0);if(k==='duel'){z(q,me.x-.1,me.y+.62,4.5,0,0);me.du=t>.3?(-1):0;q.du=t>.3?1:0}else{z(q,k==='push'?me.x-.8:me.x+(t<.4?1.6-t*2:.8),me.y+(k==='push'?.1:0),4.5,0,k==='push'?0:Math.PI);if(t>.4&&!me.zz){me.zz=1;if(k==='push')me.stm=.6;else{me.act='fall';me.at=0;me.ad=1.3;me._aid=(me._aid||0)+7}}}if(k==='fall'&&t>.4){me.vx=0}}
};me.zz=0;
if(!window.__rr){const r=S.renderer||g.S.renderer;window.__rr=r;const rd=r.render;r.render=function(sc,cam){const f=window.__foc;if(f&&cam.isPerspectiveCamera){cam.position.set(f.x+window.__cx[0],1.5,f.y+window.__cx[1]);cam.lookAt(f.x,.95,f.y);cam.fov=34;cam.updateProjectionMatrix();cam.updateMatrixWorld()}const v=rd.call(this,sc,cam);if(window.__cap&&window.__cap.length<(window.__N||12)&&f&&window.__on())window.__cap.push(r.domElement.toDataURL('image/jpeg',.8));return v}}
window.__foc=foc;window.__cx=k==='duel'||k==='push'?[5,.9]:/def|back/.test(k)?[-4.6,1.8]:k==='cut'?[4,3.6]:[1.2,5];let sk=0;window.__on=()=>t>=.38&&(sk++%2===0);window.__cap=[];for(let i=0;i<400&&window.__cap.length<12;i++)await new Promise(r=>setTimeout(r,60));const c=window.__cap;window.__cap=null;return c},k);
const h=await b.newPage({viewport:{width:1680,height:Math.ceil(im.length/4)*240}});await h.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(4,420px)">'+im.map(x=>`<img src="${x}" style="width:420px;height:240px;object-fit:cover">`).join(''));await h.waitForTimeout(200);await h.screenshot({path:'cu_'+k+'.png'});await h.close();console.log(k,im.length,await p.evaluate(()=>String(window.__mcerr||'')))}
console.log('xato',JSON.stringify(er));await b.close()})().catch(e=>{console.log('XATO',e.message.slice(0,300));process.exit(1)});
