import*as T from"three";import{sfx}from"./audio.js";
/* O'ynab bajariladigan mashqlar: zarba, dribling, pas */
const L=52.5,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hy=Math.hypot,R=(a,b)=>a+Math.random()*(b-a),PI=Math.PI;
export const KIND={shooting:{t:"Zarba mashqi",st:"Zarba",n:6,h:"Darvozaga tepib gol uring. Burchakdagi halqaga tushsa ball ko'proq",d:"6 ta zarba, burchak uchun qo'shimcha ball"},pace:{t:"Dribling mashqi",st:"Tezlik",n:8,h:"To'p bilan yonib turgan konuslar orasidan o'ting. TEZ tugmasi yordam beradi",d:"8 ta konus darvozasi, vaqtga"},passing:{t:"Pas mashqi",st:"Pas",n:8,h:"Joystikni belgilangan sherikka qarating va PAS bosing",d:"8 ta aniq uzatma, himoyachilar orasidan"}};
const css=document.createElement("style");css.textContent=`
#mc .dr{position:absolute;left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 10px);display:flex;align-items:stretch;gap:8px;font:700 15px/1 Archivo,system-ui,sans-serif}
#mc .dr[hidden]{display:none}
#mc .dr>div{display:flex;align-items:center;gap:12px;background:#071040;border-radius:5px;padding:0 14px;height:44px;pointer-events:none}#mc .dr b{font:800 condensed 22px/1 Archivo,system-ui,sans-serif;font-variant-numeric:tabular-nums}#mc .dr em{font-style:normal;color:#c3cdf5;font-size:12.500px;margin-right:5px;font-weight:600}
#mc .dr button{height:44px;padding:0 14px;border:0;border-radius:5px;background:#071040;color:#fff;font:700 14px Archivo,system-ui,sans-serif;pointer-events:auto}
#mc.drl .od,#mc.drl .pl,#mc.drl .rd,#mc.drl .cm,body.drl #pzb,body.drl #vcb,#mc.drl .nm{display:none!important}
#mc.drl .hp{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);max-width:42%}#mc.drl .bn{top:calc(env(safe-area-inset-top,0px) + 70px)}
#mc .dres{text-align:center}#mc .dres strong{display:block;font:900 condensed 64px/1 Archivo,system-ui,sans-serif;margin:4px 0}#mc .dres p{color:#56628a;margin:0 0 6px;font-size:14px}`;document.head.append(css);
const cone=new T.ConeGeometry(.24,.7,10);cone.translate(0,.35,0);
export class Drill{
constructor(g,F,o){Object.assign(this,{g,F,kind:o.kind,K:KIND[o.kind],i:0,pt:0,ok:0,t:0,st:"go",w:0,over:false,log:[]});const s=g.sim;s.drill=1;s.half=1e9;s.phase="play";s.ev.length=0;s.set={type:"none",team:0,kt:-9,t:9,tk:null};this.me=s.T[0].p[9];const on=o.kind==="shooting"?[this.me,s.T[1].p[0]]:o.kind==="pace"?[this.me]:[this.me,...[5,6,7,8,10].map(i=>s.T[0].p[i]),...[5,6,7].map(i=>s.T[1].p[i])];for(const p of s.all){p.off=!on.includes(p);p.stay=0}s.T[0].ctl=9;this.G=new T.Group;F.scene.add(this.G);this.m={a:new T.MeshStandardMaterial({color:"#ffc21a",emissive:"#6a4a00",roughness:.6}),b:new T.MeshStandardMaterial({color:"#ff6a2b",roughness:.7}),c:new T.MeshBasicMaterial({color:"#19d3c8",transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false}),r:new T.MeshBasicMaterial({color:"#ffc21a"})};this["init_"+o.kind]();this.next()}
place(p,x,y,f){Object.assign(p,{x,y,hx:x,hy:y,tx:x,ty:y,sp:.5,vx:0,vy:0,act:null,k:null,stun:0,cool:0,run:0,st:1});if(f!==undefined)p.f=f;p.ox_=x;p.oy_=y;p.of_=p.f}
give(p,x,y,f){const b=this.g.sim.b;this.place(p,x,y,f);Object.assign(b,{x:x+Math.cos(f)*.5,y:y+Math.sin(f)*.5,h:0,vx:0,vy:0,vh:0,spin:0,own:p,last:p,tgt:null,shot:null,pass:null,held:false,net:0,bn:0,rk:null});b.ox_=b.x;b.oy_=b.y;b.oh_=0;p.hold=0;p.kick=null;this.g.sim.phase="play";this.g.sim.dead=0;this.g.buf.length=0}
flash(){const f=this.fd;f.style.transition="none";f.style.opacity=1;requestAnimationFrame(()=>{f.style.transition="";f.style.opacity=0})}
/* zarba */
init_shooting(){this.max=15*this.K.n;for(const y of[-2.75,2.75])for(const h of[.6,1.85]){const m=new T.Mesh(new T.TorusGeometry(.42,.045,8,28),this.m.r);m.rotation.y=PI/2;m.position.set(L-.05,h,y);this.G.add(m)}}
go_shooting(){const d=[15,18,21,17,22,20][this.i],y=[0,-8,7,12,-3,-13][this.i];const x=L-d;this.give(this.me,x,y,Math.atan2(-y,L-x));this.place(this.g.sim.T[1].p[0],L-1.2,y*.08,PI);this.lim=7}
ev_shooting(e){if(this.st!=="go")return;if(e.k==="dgoal"){const c=Math.abs(e.y)>2.15;this.end(c?15:10,c?"BURCHAKKA! +15":"GOL! +10",1)}else if(e.k==="dout")this.end(0,"Chetga ketdi",0);else if(e.k==="save"||e.k==="claim")this.sv=this.t;else if(e.k==="post")this.end(4,"Ustun! +4",0)}
tick_shooting(){const b=this.g.sim.b;if(b.own&&b.own.gk)return this.end(3,"Darvozabon oldi. +3",0);if(this.sv&&this.t-this.sv>.7)return this.end(3,"Qaytardi. +3",0);if(this.w>this.lim)this.end(0,"Vaqt tugadi",0)}
/* dribling */
init_pace(){this.max=100;this.gt=Array.from({length:8},(_,i)=>({x:-22+i*7.6,y:(i%2?1:-1)*(2.6+(i%3)*.5)}));for(const q of this.gt){q.c=[-1.5,1.5].map(e=>{const m=new T.Mesh(cone,this.m.b);m.position.set(q.x,0,q.y+e);this.G.add(m);return{m,x:q.x,y:q.y+e,t:0}});const p=new T.Mesh(new T.PlaneGeometry(3,1.5),this.m.c);p.rotation.y=PI/2;p.position.set(q.x,.75,q.y);p.visible=false;this.G.add(p);q.p=p}this.miss=0;this.hit=0}
go_pace(){if(this.i===0&&!this.beg){this.beg=1;this.give(this.me,-31,0,0);this.tm=0}this.gt.forEach((q,i)=>{const a=i===this.i;q.p.visible=a;q.c.forEach(c=>{c.m.material=a?this.m.a:this.m.b})});this.px=null}
tick_pace(dt){const s=this.g.sim,p=this.me,b=s.b,q=this.gt[this.i];this.tm+=dt;for(const z of this.gt)for(const c of z.c){if(c.t>0){c.t=Math.min(1,c.t+dt*4);c.m.rotation.z=-1.35*c.t}else if(hy(p.x-c.x,p.y-c.y)<.36){c.t=.01;this.hit++;sfx.block();this.say("Konus! -4","")}}
const near=b.own===p||hy(b.x-p.x,b.y-p.y)<3;if(this.px!==null&&this.px<q.x&&p.x>=q.x){if(Math.abs(p.y-q.y)<1.5&&near){this.ok++;sfx.coin&&sfx.coin()}else{this.miss++;sfx.error&&sfx.error()}this.i++;if(this.i>=8){this.pt=Math.max(0,Math.round(this.ok/8*62+38*cl((19-this.tm)/8)*(this.ok/8)-this.hit*4));this.finish();return}this.go_pace()}this.px=p.x;if(this.tm>30){this.pt=Math.round(this.ok/8*50);this.finish()}
if(Math.abs(b.y)>30||b.x<-46||b.x>48){this.give(p,q.x-6,q.y*.3,0);this.tm+=2;this.flash()}}
/* pas */
init_passing(){this.max=100;const T0=this.g.sim.T[0].p;this.ms=[5,6,7,8,10].map(i=>T0[i]);this.df=[5,6,7].map(i=>this.g.sim.T[1].p[i]);const m=new T.Mesh(cone,this.m.a);m.rotation.x=PI;m.scale.setScalar(1.7);this.G.add(m);this.mk=m}
go_passing(){const a0=R(0,6.28);this.ms.forEach((p,k)=>{const a=a0+k*PI*2/5+R(-.18,.18),d=R(12,18);this.place(p,Math.cos(a)*d,Math.sin(a)*d,a+PI)});const o=this.ms.filter(p=>p!==this.tg);this.tg=o[Math.random()*o.length|0];const ta=Math.atan2(this.tg.y,this.tg.x);this.df.forEach((p,k)=>{const a=ta+(k?k===1?.62:-.62:PI*.75)+R(-.1,.1),d=R(6,8.500);this.place(p,Math.cos(a)*d,Math.sin(a)*d,a+PI)});if(this.i<4)this.place(this.df[0],-30,-30,0);this.give(this.me,0,0,a0);this.lim=5}
tick_passing(){const b=this.g.sim.b,o=b.own;this.mk.position.set(this.tg.x,2.75+Math.sin(this.t*5)*.08,this.tg.y);if(o&&o!==this.me){const g=o===this.tg;return this.end(g?this.w<2.6?12.5:10:o.t===0?4:0,g?this.w<2.6?"Tez va aniq!":"Aniq pas":o.t===0?"Boshqa sherikka":"Kesib oldi",g?1:0)}if(this.w>this.lim)this.end(0,"Vaqt tugadi",0)}
ev_passing(e){if(e.k==="dout")this.end(0,"Chiziqdan chiqdi",0)}ev_pace(e){if(e.k==="dout"){const q=this.gt[this.i];this.give(this.me,q.x-6,0,0);this.tm+=2}}
end(p,t,ok){if(this.st!=="go")return;this.st="res";this.w=0;this.pt+=p;if(ok)this.ok++;this.log.push(p);this.say(t,"",ok?"#5fe08a":"#ff6b7c");ok?sfx.goal&&this.kind==="shooting"?sfx.goal():sfx.coin&&sfx.coin():sfx.error&&sfx.error()}
next(){this.w=0;this.sv=0;this.st="go";this["go_"+this.kind]()}
ev(e){const f=this["ev_"+this.kind];f&&f.call(this,e)}
step(dt){if(this.over)return;this.t+=dt;this.w+=dt;if(this.st==="go")this["tick_"+this.kind](dt);else if(this.w>(this.kind==="passing"?.75:1.25)){this.i++;if(this.i>=this.K.n)return this.finish();this.flash&&this.flash();this.next()}}
finish(){if(this.over)return;this.over=true;this.pct=Math.round(cl(this.pt/this.max)*100)}
info(){const l=this.kind==="pace"?19:this.lim,left=Math.max(0,this.kind==="pace"?this.tm:l-this.w);return[`${Math.min(this.i+1,this.K.n)}/${this.K.n}`,this.kind==="pace"?`${this.ok}`:`${Math.round(this.pt)}`,left.toFixed(1)]}
dispose(){this.F.scene.remove(this.G);this.G.traverse(o=>{o.geometry&&o.geometry!==cone&&o.geometry.dispose()});for(const k in this.m)this.m[k].dispose()}}
