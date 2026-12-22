import*as T from"three";import{Stadium as ST}from"./game3d.js";import{setMode as sm}from"./characters.js";import{sfx}from"./audio.js";
/* Hujumni o'yinchining o'zi boshqaradi: joystik, pas, dribling, zarba */
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),P=ST.prototype,R=(a,b)=>a+Math.random()*(b-a),hyp=Math.hypot;
window.__joy=()=>!(window.__cfg&&window.__cfg.ctl==="tap");
const css=document.createElement("style");css.textContent=`
#jy{position:fixed;inset:0;z-index:40;touch-action:none;user-select:none;-webkit-user-select:none;font-family:Archivo,system-ui,sans-serif}
#jy[hidden]{display:none}
#jy .z{position:absolute;left:0;top:60px;bottom:0;width:48%;touch-action:none}
#jy .b{position:absolute;width:124px;height:124px;margin:-62px 0 0 -62px;border-radius:50%;border:2px solid rgba(255,255,255,.34);background:rgba(6,14,28,.34);pointer-events:none}
#jy .k{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,255,255,.88);box-shadow:0 2px 10px rgba(0,0,0,.4)}
#jy button{position:absolute;border-radius:50%;border:2px solid rgba(255,255,255,.42);background:rgba(6,14,28,.62);color:#fff;font:800 condensed 15px/1 Archivo,system-ui,sans-serif;display:grid;place-items:center;touch-action:none;padding:0;-webkit-tap-highlight-color:transparent}
#jy button svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;display:block;margin:0 auto 3px}
#jy .sh{right:calc(env(safe-area-inset-right,0px) + 22px);bottom:calc(env(safe-area-inset-bottom,0px) + 20px);width:98px;height:98px;font-size:18px;border:0;background:radial-gradient(circle at 50% 50%,#c2182f 0 41px,transparent 42px),conic-gradient(#ffc21a var(--p,0%),rgba(255,255,255,.28) 0)}
#jy .pa{right:calc(env(safe-area-inset-right,0px) + 132px);bottom:calc(env(safe-area-inset-bottom,0px) + 16px);width:76px;height:76px}
#jy .dr{right:calc(env(safe-area-inset-right,0px) + 30px);bottom:calc(env(safe-area-inset-bottom,0px) + 128px);width:76px;height:76px}
#jy.df .sh{background:radial-gradient(circle at 50% 50%,#0b6fb8 0 41px,transparent 42px),conic-gradient(#ffc21a var(--p,0%),rgba(255,255,255,.28) 0)}
#jyf{position:fixed;inset:0;z-index:39;background:#04080f;opacity:0;pointer-events:none;transition:opacity .22s}
#jy button.on{background-color:rgba(34,199,255,.75);border-color:#fff}
#jy .dr.cd{opacity:.42}
#jy .tm{position:absolute;left:50%;top:62px;width:150px;height:5px;margin-left:-75px;border-radius:3px;background:rgba(0,0,0,.45);overflow:hidden}
#jy .tm i{display:block;height:100%;background:#19d3c8;transform-origin:left}
#jy .tx{position:absolute;left:50%;top:76px;transform:translateX(-50%);white-space:nowrap;text-align:center;padding:7px 14px;border-radius:9px;background:rgba(6,12,22,.78);color:#eaf6ff;font:600 13px/1.35 Archivo,system-ui,sans-serif;pointer-events:none}
.jp #powerWrap,.jp #momTag,.jp #hint{visibility:hidden!important}
#jy .tx:empty{display:none}
#jy button:focus-visible{outline:3px solid #19d3c8;outline-offset:3px}`;document.head.append(css);
const el=document.createElement("div");el.id="jy";el.hidden=!0;el.innerHTML=`<div class="z"></div><div class="b" hidden><div class="k"></div></div><div class="tm"><i></i></div><div class="tx" role="status"></div>
<button class="dr" aria-label="Dribling"><span><svg viewBox="0 0 24 24"><path d="M4 19c5 0 3-7 8-7s3-7 8-7M16 3l4 2-2 4"/></svg>DRIBLING</span></button>
<button class="pa" aria-label="Pas"><span><svg viewBox="0 0 24 24"><path d="M3 12h16M13 6l6 6-6 6"/></svg>PAS</span></button>
<button class="sh" aria-label="Zarba, kuch uchun bosib turing"><span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 8l4 3-1.5 4.5h-5L8 11zM12 3v5M20.5 10L16 11M17 19.5l-2.500-4M7 19.500l2.500-4M3.500 10L8 11"/></svg>ZARBA</span></button>`;document.body.append(el);const fd=document.createElement("div");fd.id="jyf";document.body.append(fd);window.__fade=()=>new Promise(r=>{fd.style.opacity=1;setTimeout(()=>{r();setTimeout(()=>{fd.style.opacity=0},120)},240)});
const IC={a:[["dr","DRIBLING",'<path d="M4 19c5 0 3-7 8-7s3-7 8-7M16 3l4 2-2 4"/>',"Dribling"],["pa","PAS",'<path d="M3 12h16M13 6l6 6-6 6"/>',"Pas"],["sh","ZARBA",'<circle cx="12" cy="12" r="9"/><path d="M12 8l4 3-1.5 4.5h-5L8 11zM12 3v5M20.5 10L16 11M17 19.5L14.5 15.5M7 19.5L9.5 15.500M3.500 10L8 11"/>',"Zarba, kuch uchun bosib turing"]],d:[["dr","PODKAT",'<path d="M3 18h18M5 14l7-3 6 4M15 7a2 2 0 1 0 .1 0"/>',"Podkat"],["pa","ALMASH",'<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',"Boshqa futbolchiga o'tish"],["sh","OLISH",'<path d="M12 3l7 3v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6zM9 12l2 2 4-4"/>',"To'pni olish"]]};
const setB=k=>{for(const[c,t,i,a]of IC[k]){const b=el.querySelector("."+c);b.setAttribute("aria-label",a);b.firstElementChild.innerHTML=`<svg viewBox="0 0 24 24">${i}</svg>${t}`}el.classList.toggle("df",k==="d")};
const $=s=>el.querySelector(s),zone=$(".z"),base=$(".b"),knob=$(".k"),bS=$(".sh"),bP=$(".pa"),bD=$(".dr"),tx=$(".tx"),bar=$(".tm i");
let G=null;const J={x:0,y:0,id:null,cx:0,cy:0},K={};
zone.addEventListener("pointerdown",e=>{e.preventDefault();J.id=e.pointerId;J.cx=Math.max(74,e.clientX);J.cy=Math.min(innerHeight-70,e.clientY);J.x=J.y=0;base.style.left=J.cx+"px";base.style.top=J.cy+"px";knob.style.transform="";base.hidden=!1;try{zone.setPointerCapture(e.pointerId)}catch{}});
zone.addEventListener("pointermove",e=>{if(e.pointerId!==J.id)return;const x=e.clientX-J.cx,y=e.clientY-J.cy,d=hyp(x,y)||1,m=Math.min(d,56);J.x=x/d*m/56;J.y=y/d*m/56;knob.style.transform=`translate(${x/d*m}px,${y/d*m}px)`});
const up=e=>{if(e.pointerId!==J.id)return;J.id=null;J.x=J.y=0;base.hidden=!0};for(const n of["pointerup","pointercancel","lostpointercapture"])zone.addEventListener(n,up);
const hold=(b,dn,rl)=>{let id=null;b.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();id=e.pointerId;b.classList.add("on");try{b.setPointerCapture(id)}catch{}dn()});const u=e=>{if(id===null||e.pointerId!==id)return;id=null;b.classList.remove("on");rl&&rl(e.type==="pointercancel")};b.addEventListener("pointerup",u);b.addEventListener("pointercancel",u)};
const cStart=()=>{if(G&&G.def)return poke(G);if(G&&G.on&&G.own&&!G.busy)G.ch=0},cEnd=()=>{if(G&&G.ch!=null){const c=G.ch;G.ch=null;shoot(G,c)}};
hold(bS,cStart,c=>c?G&&(G.ch=null):cEnd());hold(bP,()=>G&&pass(G));hold(bD,()=>G&&skill(G));
const KM={ArrowUp:"u",KeyW:"u",ArrowDown:"d",KeyS:"d",ArrowLeft:"l",KeyA:"l",ArrowRight:"r",KeyD:"r"};
addEventListener("keydown",e=>{if(!G||!G.on||window.__isPaused&&window.__isPaused())return;const k=KM[e.code];if(k){K[k]=1;e.preventDefault()}else if(e.repeat){if(["Space","KeyJ","KeyK","KeyL"].includes(e.code))e.preventDefault()}else if(e.code==="Space"||e.code==="KeyK"){cStart();e.preventDefault()}else if(e.code==="KeyJ")pass(G);else if(e.code==="KeyL")skill(G)});
addEventListener("keyup",e=>{const k=KM[e.code];if(k)K[k]=0;else if(e.code==="Space"||e.code==="KeyK")cEnd()});
addEventListener("blur",()=>{for(const k in K)K[k]=0});
const stick=()=>{let x=J.x+(K.r?1:0)-(K.l?1:0),y=J.y+(K.d?1:0)-(K.u?1:0);const d=hyp(x,y);return d>1?[x/d,y/d]:d<.12?[0,0]:[x,y]};
const ca=(...a)=>window.__ca&&window.__ca(...a);const pos=a=>a.root.position,D=(a,b)=>hyp(pos(a).x-pos(b).x,pos(a).z-pos(b).z);
const note=(g,t,s=1.6)=>{tx.textContent=t;g.nt=s};
/* aktyorni nuqtaga yugurtirish */
function go(a,x,z,v,dt,look){const p=pos(a),dx=x-p.x,dz=z-p.z,d=hyp(dx,dz);a._v=a._v||0;const want=d<.25?0:Math.min(v,d*3.2);a._v+=cl(want-a._v,-14*dt,9*dt);if(d>.05&&a._v>.05){const m=Math.min(d,a._v*dt);p.x+=dx/d*m;p.z+=dz/d*m}
turn(a,a._v>1.4||!look?Math.atan2(dx,dz):Math.atan2(look.x-p.x,look.z-p.z),dt,a._v>1.4||look?9:0);const md=a._v>.4?"run":a._dn||"idle";a.mode!==md&&sm(a,md,{runRate:12})}
function turn(a,y,dt,r=10){const c=a.root.rotation.y,d=Math.atan2(Math.sin(y-c),Math.cos(y-c));a.root.rotation.y=c+d*(1-Math.exp(-r*dt))}
function swing(a){a._sw=0;sm(a,"kick",{k:0})}
P.playFree=function(cfg,st,ctr){return new Promise(res=>{setB("a");const S=this,A=S.actors,hero=A.shooter;for(const k in K)K[k]=0;J.x=J.y=0;
const x0=ctr?R(-6,6):R(-9,9),z0=ctr?R(34,37):R(25,29);S._rpDone=!1;S._rp=null;S._kk=null;S.cfg={...cfg,type:"open",corner:!1,coins:[]};S.celebrating=!1;S.ts=1;S.net.t=-1;S.flight=S.pre=null;S.hist.length=0;S.trail.forEach(m=>{m.visible=!1});S.confetti.visible=!1;S.coinMeshes.forEach(c=>{c.active=!1;c.g.visible=!1});S.far&&(S.far.visible=!1);S.keeperDown=!1;S.marker.visible=!1;
const all=[hero,A.keeper,A.ref,A.chaser,...A.mates,...A.opps];for(const a of all){a.vel.set(0,0);a.stopZ=null;a.onStop=null;a._v=0;a._sw=null;a._st=0;a._cd=0;a.root.visible=!1;a.root.rotation.x=a.root.rotation.z=0;pos(a).y=0}
const put=(a,x,z,m,ry)=>{a.root.visible=!0;pos(a).set(x,0,z);a.root.rotation.y=ry;sm(a,m)};const wx=S.wx||{},stt=st&&st.stats||{},df=cl(cfg.keeperDiff??.5);
put(hero,x0,z0,"idle",Math.PI);put(A.keeper,0,.7,"ready",0);put(A.mates[0],x0-R(8,11),z0-R(3,7),"run",Math.PI);put(A.mates[1],x0+R(8,11),z0-R(3,7),"run",Math.PI);
A.opps.slice(0,4).forEach((o,i)=>{if(ctr){if(i<3)put(o,[x0*.5,-5,x0+R(-3,3)][i],[z0-17,12,z0+3.5][i],"ready",i===2?Math.PI:0),o._dn="ready";return}put(o,[x0*.6,-6,6,0][i]+R(-1,1),[z0-9.5,12,12,8.5][i]+R(-1,1),"ready",0);o._dn="ready"});
S.sun.target.position.set(0,0,12);S.sun.position.set(-10,26,24);S.ball.position.set(x0,.12,z0-.6);
G={S,res,hero,on:!0,own:hero,last:null,shots:0,t:0,lim:30,busy:!1,ch:null,imm:0,bst:0,cd:0,df,wx,spd:(5.3+(stt.pace||60)*.021)*(wx.snow?.94:1),drb:stt.pace||60,pas:stt.passing||60,sho:cfg.shooting,cam:new T.Vector3(x0*.78,5.1,z0+8.6),tgt:new T.Vector3(x0*.8,.6,z0-6),run:R(0,6),ph:0,nt:0,A};
S.mode="play";S.snapCam=!0;document.getElementById("hud").classList.remove("dim");el.hidden=!1;document.body.classList.add("jp");bD.classList.remove("cd");
let seen=0;try{seen=+localStorage.getItem("fk-joy")||0;localStorage.setItem("fk-joy",seen+1)}catch{}
const kb=matchMedia("(pointer:fine)").matches;note(G,seen<3?(kb?"WASD: yugurish, J: pas, L: dribling, Space: zarba":"Chapda yuguring, zarba uchun bosib turing"):ctr?"Qarshi hujum! Tez yuguring":"Hujum sizda!",seen<3?4.5:1.4);sfx.vo&&sfx.vo("attack",.5);ca("open",G,ctr)})};
function done(g,out,wait=0){if(g.fin)return;g.fin=1;g.on=!1;g.ch=null;el.hidden=!0;document.body.classList.remove("jp");base.hidden=!0;J.id=null;J.x=J.y=0;const S=g.S;setTimeout(()=>{S.actors.shooter=g.hero;g.mates&&(S.actors.mates=g.mates);for(const a of S.actors.opps)a._dn=null;if(S.mode==="play")S.mode="idle";if(G===g)G=null;g.res({kind:"play",out,shots:g.shots})},wait)}
/* to'p kimda bo'lsa, o'sha futbolchi boshqariladi */
function give(g,a){const A=g.S.actors;if(a!==A.shooter){g.mates=g.mates||A.mates;const o=A.shooter;A.mates=A.mates.map(m=>m===a?o:m);A.shooter=a}g.own=a;g.busy=!1;g.safe=.3;a._v=Math.max(a._v||0,2)}
function skill(g){if(g.def)return slide(g);if(!g.on||!g.own||g.busy||g.cd>0)return;g.cd=1.7;g.imm=.42;g.bst=.55;const[x]=stick();g.sd=Math.abs(x)>.25?Math.sign(x):Math.random()<.5?-1:1;bD.classList.add("cd")}
function pass(g){if(g.def)return swap(g);if(!g.on||!g.own||g.busy)return;const S=g.S,a=g.own,p=pos(a);let[x,y]=stick();if(!x&&!y){x=0;y=-1}const n=hyp(x,y);let b=null,bs=-9;for(const m of S.actors.mates){if(!m.root.visible)continue;const q=pos(m),dx=q.x-p.x,dz=q.z-p.z,d=hyp(dx,dz);if(d<2.5||d>34)continue;const s=(dx*x+dz*y)/(d*n)*2-d*.03-(q.z-p.z)*.02;if(s>bs){bs=s;b=m}}if(!b)return;
const q=pos(b),d=hyp(q.x-p.x,q.z-p.z),t=d/(16*(g.wx.rain?1.08:1))+.12,er=(1-g.pas/110)*d*.05;g.busy=!0;g.own=null;g.ch=null;swing(a);const X=cl(q.x+R(-er,er),-24,24),Z=cl(q.z-Math.min(4.2,(b._v||0)*t*.75)+R(-er,er),3,34);turn(a,Math.atan2(X-p.x,Z-p.z),1,99);g.pw={a,b,t:-.16,dur:t,fx:0,fz:0,X,Z,arc:d>15?2.7:.12,safe:d>15};g.last=a;ca("pass",a,X,Z,d,{x:p.x,z:p.z})}
function lose(g,o,msg,k){ca("lost",g,o,g.own||g.last,k);sfx.block&&sfx.block();g.own=null;g.busy=!0;g.th=o;g.S.react&&g.S.react("miss");note(g,msg,1.5);sfx.vo&&sfx.vo("tackle");done(g,"lost",1250)}
function shoot(g,h){if(!g.on||!g.own||g.busy)return;const S=g.S,a=g.own,p=pos(a),A=S.actors,k=A.keeper;let[x]=stick();if(p.z>31){note(g,"Darvozaga yaqinroq boring");return}
g.shots+=a===g.hero?1:0;const e=cl(h/.85,.12,1),tx_=Math.abs(x)>.2?x*3.05:-Math.sign(pos(k).x||R(-1,1))*R(1.7,2.7),ty=.35+1.35*e;
S.ballHome.set(S.ball.position.x,.115,S.ball.position.z);const bh=S.ballHome;
for(const o of A.opps){if(!o.root.visible||o._st>0)continue;const q=pos(o),dx=tx_-bh.x,dz=-bh.z,L=hyp(dx,dz),u=((q.x-bh.x)*dx+(q.z-bh.z)*dz)/L,off=Math.abs((q.x-bh.x)*dz-(q.z-bh.z)*dx)/L;if(u>.5&&u<6.5&&off<.42&&Math.random()<.6){g.own=null;g.busy=!0;swing(a);g.pw={a,blk:o,t:-.16,dur:u/22,X:q.x,Z:q.z+.3,arc:.5,safe:!0};ca("shot",a,p.z);return}}
const pr=Math.min(...A.opps.filter(o=>o.root.visible&&!(o._st>0)).map(o=>D(o,a)),9);S.cfg={...S.cfg,x:bh.x,dist:bh.z,shooting:a===g.hero?g.sho:Math.min(72,g.sho*.85),sigmaMul:(S.cfg.sigmaMul??1)*(pr<1.6?1.25:1)*(g.wx.rain?1.06:1),type:"open"};
S.aim.set(cl(tx_,-3.3,3.3),cl(ty,.25,2.15));S.pending=r=>{const me=a===g.hero;done(g,r.result==="goal"?me?"goal":g.last===g.hero?"assist":"team":r.result,0)};
g.on=!1;el.hidden=!0;document.body.classList.remove("jp");for(const o of[...A.opps,...A.mates])if(o.root.visible)sm(o,"idle"),o._v=0;S.power=()=>e;try{S.fire()}finally{delete S.power}if(S.pre){S.pre.start.copy(p);S.pre.t=.28}}
function step(g,dt){if(g.def)return dstep(g,dt);const S=g.S,A=S.actors,b=S.ball.position;g.t+=dt;g.ph+=dt;if(g.nt>0&&(g.nt-=dt)<=0)tx.textContent="";for(const k of["imm","bst","safe"])g[k]>0&&(g[k]-=dt);if(g.cd>0&&(g.cd-=dt)<=0)bD.classList.remove("cd");
bar.style.transform=`scaleX(${cl(1-g.t/g.lim)})`;if(g.ch!=null){g.ch+=dt;if(g.ch>1.5){const c=g.ch;g.ch=null;return shoot(g,c)}}bS.style.setProperty("--p",g.ch==null?"0%":cl(g.ch/.85)*100+"%");
for(const a of[A.shooter,...A.mates])if(a._sw!=null){a._sw+=dt/.42;a.mode="kick";a.k=Math.min(1,a._sw);if(a._sw>=1){a._sw=null;sm(a,"idle")}}
const own=g.own;
if(own){const[x,y]=stick(),m=hyp(x,y),p=pos(own),top=g.spd*(own===g.hero?1:.95)*(g.bst>0?1.42:g.ch!=null?.78:1);own._v+=cl(m*top-own._v,-13*dt,(g.bst>0?26:10)*dt);if(m>.1)turn(own,Math.atan2(x,y),dt,g.bst>0?16:7.5);const ry=own.root.rotation.y,sx=Math.sin(ry),sz=Math.cos(ry);p.x+=sx*own._v*dt;p.z+=sz*own._v*dt;if(g.bst>.22){p.x+=sz*g.sd*3.1*dt*(sz<0?-1:1)}
const md=own._v>.4?"run":"idle";own.mode!==md&&sm(own,md,{runRate:12});const q=.6+.32*Math.pow(Math.abs(Math.sin(g.ph*6.2)),.8)*cl(own._v/4),r=1-Math.exp(-18*dt);const bx=p.x+sx*q,bz=p.z+sz*q,ox=b.x,oz=b.z;b.x+=(bx-b.x)*r;b.z+=(bz-b.z)*r;b.y=.115;S.ball.rotation.x+=(b.z-oz)*7;S.ball.rotation.z-=(b.x-ox)*7;
if(Math.abs(p.x)>33||p.z>44||b.z<.05&&g.on)return sfx.whistle&&sfx.whistle(),g.own=null,g.busy=!0,note(g,"To'p maydondan chiqib ketdi",1.4),ca("one","throw",null,3,2),done(g,"out",1100);
if(g.t>g.lim&&g.on)return lose(g,A.opps[0],"Hujum cho'zilib ketdi, raqib himoyaga qaytdi","time")}
/* pas yo'lida */
if(g.pw){const w=g.pw,o0=w.t;w.t+=dt;if(w.t>=0){if(o0<0){w.fx=b.x;w.fz=b.z;sfx.kick(.35)}const u=cl(w.t/w.dur),e=w.blk?u:u*(1.25-.25*u);b.x=w.fx+(w.X-w.fx)*e;b.z=w.fz+(w.Z-w.fz)*e;b.y=.115+Math.sin(Math.PI*u)*w.arc;S.ball.rotation.x-=.35;
if(!w.safe&&w.t>.12)for(const o of A.opps)if(o.root.visible&&!(o._st>0)&&hyp(pos(o).x-b.x,pos(o).z-b.z)<.85){if(Math.random()<.45+.35*g.df){g.pw=null;return lose(g,o,"Pas ushlab qolindi","pass")}w.safe=!0}
if(u>=1){g.pw=null;if(w.blk)lose(g,w.blk,"Himoyachi zarbani to'sdi","block");else{const near=A.opps.filter(o=>o.root.visible).sort((m,n)=>hyp(pos(m).x-b.x,pos(m).z-b.z)-hyp(pos(n).x-b.x,pos(n).z-b.z))[0],dm=hyp(pos(w.b).x-b.x,pos(w.b).z-b.z),dn=hyp(pos(near).x-b.x,pos(near).z-b.z);if(dn<dm-.5&&dn<1.6)return lose(g,near,"Raqib to'pni egallab oldi","pass");give(g,w.b);sfx.vo&&Math.random()<.45&&sfx.vo("pass")}}}}
/* sheriklar */
const bz=b.z;A.mates.forEach((m,i)=>{if(!m.root.visible||m===g.own||m._sw!=null)return;if(g.pw&&g.pw.b===m)return go(m,g.pw.X,g.pw.Z,7.6,dt,b);const sd=i===0?-1:i===1?1:(pos(m).x<b.x?-1:1),w=Math.sin(g.t*.8+i*2.4+g.run);let X=cl(b.x+sd*(8.5+w*2),-20,20),Z=cl(bz-(4+w*3.2),4.5,31);if(pos(m).x*sd<b.x*sd-1)X=cl(b.x+sd*7,-20,20);go(m,X,Z,g.fin?2:5.9,dt,b)});
/* himoyachilar */
const L=A.opps.filter(o=>o.root.visible).sort((m,n)=>hyp(pos(m).x-b.x,pos(m).z-b.z)-hyp(pos(n).x-b.x,pos(n).z-b.z));const vm=(4.9+1.5*g.df)*(g.wx.snow?.94:1);let pressed=0;
L.forEach((o,i)=>{if(o===g.th){const p=pos(o);b.x+=(p.x+Math.sin(o.root.rotation.y)*.6-b.x)*.3;b.z+=(p.z+Math.cos(o.root.rotation.y)*.6-b.z)*.3;b.y=.115;return go(o,p.x*1.1,40,5.4,dt)}
if(o._st>0){o._st-=dt;if(o._st<=0)sm(o,"ready");return}if(o._cd>0)o._cd-=dt;const p=pos(o),d=hyp(p.x-b.x,p.z-b.z);let X,Z,v=vm;
if(!pressed&&!g.fin&&(d<12||bz<21)){pressed=1;const f=g.own?.32:0;X=b.x+(g.own?Math.sin(g.own.root.rotation.y)*g.own._v*f:0);Z=b.z+(g.own?Math.cos(g.own.root.rotation.y)*g.own._v*f:0);if(d>2.2){X+=(0-b.x)*.1;Z-=.7}}else{const c=i<2?.32:.52,s=i===2?-1:i===3?1:0;X=b.x*(1-c)+s*4.5;Z=cl(bz*(1-c),4.2,30);v*=.86}
{const mk=i>=1&&A.mates.filter(m=>m.root.visible&&m!==g.own&&m!==A.shooter)[i===L.length-1?0:i===L.length-2?1:9];if(mk&&!g.fin){const q=pos(mk);X=X*.45+(q.x*.86)*.55;Z=Math.min(Z,q.z-1.6)*.45+(q.z-1.8)*.55;Z=cl(Z,3.6,30);v=vm*.95}}go(o,X,Z,v,dt,b);if(g.own&&g.on&&!(g.safe>0)&&d<.92&&!(o._cd>0)){if(g.imm>0){o._st=1.25;o._v=0;sm(o,"slide");note(g,"Aylanib o'tdingiz!",1.1);ca("beat",g.own);g.t=Math.max(0,g.t-3);return}o._cd=.95;const front=hyp(p.x-b.x,p.z-b.z)<hyp(p.x-pos(g.own).x,p.z-pos(g.own).z)?1:.62;if(Math.random()<cl(.36+.34*g.df-(g.drb-50)/260,.14,.72)*front)return lose(g,o,"Himoyachi to'pni oldi");g.own._v*=.6}});
for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=pos(L[i]),q=pos(L[j]),d=hyp(p.x-q.x,p.z-q.z);if(d<1.3&&d>.01){const k=(1.3-d)*.5*Math.min(1,dt*6)/d;p.x+=(p.x-q.x)*k;p.z+=(p.z-q.z)*k;q.x-=(p.x-q.x)*k;q.z-=(p.z-q.z)*k}}
/* darvozabon */
{const k=A.keeper,p=pos(k),out=cl(1.9-bz*.06,.5,1.7),r=out/Math.max(bz,2);k._dn="ready";const X=cl(b.x*r*1.15,-2.6,2.6);p.x+=cl(X-p.x,-3.2*dt,3.2*dt);p.z+=cl(out-p.z,-2*dt,2*dt);turn(k,Math.atan2(b.x-p.x,b.z-p.z),dt,8);if(k.mode!=="ready"&&!g.kd)sm(k,"ready");if(g.own&&g.on&&hyp(p.x-b.x,p.z-b.z)<1.35){if(Math.random()<.72){g.kd=1;sfx.save&&sfx.save();g.own=null;g.busy=!0;sm(k,"hold");g.hold=1;note(g,"Darvozabon oyog'ingizdan oldi",1.4);ca("one","claim",null,4,1);sfx.vo&&sfx.vo("save");return done(g,"save",1300)}}}
if(g.hold){const p=pos(A.keeper);b.set(p.x,1,p.z+.35)}}
const F=P.frame;P.frame=function(){if(this.mode==="play"&&G&&G.S===this){const n=performance.now(),dt=Math.min(.05,(n-(G.ln||n))/1e3);G.ln=n;try{step(G,dt)}catch(e){console.warn("play",e);const g=G;done(g,"out",0)}G&&(G.dt=dt)}return F.apply(this,arguments)};
const U=P.updateCamera;P.updateCamera=function(){if(this.mode!=="play"||!G)return U.apply(this,arguments);const g=G,b=this.ball.position,c=this.camera,k=this.snapCam?1:1-Math.exp(-3.2*(g.dt||.016));this.snapCam=!1;const z=cl(b.z,3,40),near=cl((16-z)/16),wd=g.def?1.25:0;g.cam.lerp(new T.Vector3(b.x*.78,5.1+wd-1.3*near,z+8.6+wd-.9*near),k);g.tgt.lerp(new T.Vector3(b.x*.86,.75,z-4.6+1.4*near),k);c.position.copy(g.cam);c.lookAt(g.tgt);const f=c.aspect<1.6?50:44;if(Math.abs(c.fov-f)>.1){c.fov=f;c.updateProjectionMatrix()}};
window.__pl=()=>G;

/* ================= HIMOYA: raqib hujumini o'zingiz to'xtatasiz ================= */
P.playDef=function(st,th){return new Promise(res=>{setB("d");const S=this,A=S.actors,hero=A.shooter;for(const k in K)K[k]=0;J.x=J.y=0;const x0=R(-8,8),z0=R(28,32),stt=st&&st.stats||{},wx=S.wx||{};
S.celebrating=!1;S.ts=1;S.net.t=-1;S.flight=S.pre=null;S._rp=null;S.hist.length=0;S.trail.forEach(m=>{m.visible=!1});S.confetti.visible=!1;S.coinMeshes.forEach(c=>{c.active=!1;c.g.visible=!1});S.far&&(S.far.visible=!1);S.keeperDown=!1;S.marker.visible=!1;
for(const a of[hero,A.keeper,A.ref,A.chaser,...A.mates,...A.opps]){a.vel.set(0,0);a.stopZ=null;a.onStop=null;a._v=0;a._sw=null;a._st=0;a._cd=0;a._dn=null;a.root.visible=!1;a.root.rotation.x=a.root.rotation.z=0;pos(a).y=0}
const put=(a,x,z,m,ry)=>{a.root.visible=!0;pos(a).set(x,0,z);a.root.rotation.y=ry;sm(a,m)};
put(A.opps[0],x0,z0,"run",Math.PI);put(A.opps[1],x0-R(8,11),z0-R(2,6),"run",Math.PI);put(A.opps[2],x0+R(8,11),z0-R(2,6),"run",Math.PI);
put(hero,x0*.4,z0-14,"ready",0);A.mates.slice(0,3).forEach((m,i)=>{put(m,[-7,7,0][i]+x0*.4,[14,14,10][i],"ready",0);m._dn="ready"});put(A.keeper,0,.7,"ready",0);
S.sun.target.position.set(0,0,12);S.sun.position.set(-10,26,24);S.ball.position.set(x0,.115,z0-.7);
G={S,res,def:1,hero,on:!0,own:null,me:hero,car:A.opps[0],shots:0,t:0,lim:24,th,wx,spd:(5.4+(stt.pace||60)*.021)*(wx.snow?.94:1),sk:((stt.stamina||60)+(stt.pace||60))/2,cam:new T.Vector3(x0*.78,6.4,z0+9.4),tgt:new T.Vector3(x0*.86,.6,z0-6),run:R(0,6),ph:0,nt:0,dc:1,cd:0,pk:0,lk:1.8,A};
S.mode="play";S.snapCam=!0;document.getElementById("hud").classList.remove("dim");el.hidden=!1;document.body.classList.add("jp");bD.classList.remove("cd");bS.style.setProperty("--p","0%");
let n=0;try{n=+localStorage.getItem("fk-joyd")||0;localStorage.setItem("fk-joyd",n+1)}catch{}const kb=matchMedia("(pointer:fine)").matches;
note(G,n<3?(kb?"WASD: yugurish, Space: olish, L: podkat, J: almashish":"To'pga yaqin boring va OLISH ni bosing"):"Himoya qiling!",n<3?4.5:1.4);sfx.vo&&th>.5&&sfx.vo("attack",.5);ca("open",G)})};
function win(g,a,msg){if(!g.on)return;ca("won",a,/arba/.test(msg)?"block":/odkat/.test(msg)?"slide":/as/.test(msg)?"inter":"tack");g.on=!1;g.car=null;g.pw=null;g.sht=null;g.own=a;g.wn=a;note(g,msg,1.2);sfx.kick&&sfx.kick(.3);sfx.vo&&sfx.vo("tackle",.1);const S=g.S;S.excite=Math.max(S.excite,.7);S.moodFan=.8;for(const o of S.actors.opps)o.root.visible&&(o._slow=1);done(g,"win",950)}
function busy(g){return!g.on||g.me._st>0||g.sl>0}
function poke(g){if(busy(g)||g.pk>0)return;const me=g.me,b=g.S.ball.position,p=pos(me),d=hyp(p.x-b.x,p.z-b.z);g.pk=.75;swing(me);if(g.pw){if(d<1.15&&b.y<1.2&&Math.random()<.4)win(g,me,"Pasni ushladingiz!");return}if(!g.car||g.sht){me._st=.3;return}
if(d>1.65){me._st=.28;if(d<3.5)note(g,"Biroz yaqinroq boring",.9);return}const c=pos(g.car),front=p.z<c.z+.2;const q=cl(.33+(g.sk-50)/240+(front?.1:-.12)-.2*g.th+(d<1.05?.12:0),.14,.8);
if(Math.random()<q)win(g,me,"To'pni tortib oldingiz!");else{me._st=.8;g.lk=.8;g.bs=.8;note(g,"Raqib aldab o'tdi",1);ca("beat",g.car)}}
function slide(g){if(busy(g)||g.cd>0)return;const me=g.me;g.cd=2.2;bD.classList.add("cd");g.sl=.5;g.hit=0;const b=g.S.ball.position,p=pos(me),d=hyp(b.x-p.x,b.z-p.z);let[x,y]=stick();if(d<5||!x&&!y){x=b.x-p.x;y=b.z-p.z;if(g.car){x+=Math.sin(g.car.root.rotation.y)*g.car._v*.25;y+=Math.cos(g.car.root.rotation.y)*g.car._v*.25}}turn(me,Math.atan2(x,y),1,99);sm(me,"slide")}
function swap(g,to){if(!to&&busy(g))return;const b=g.S.ball.position,A=g.S.actors;let a=A.mates.filter(m=>m.root.visible).sort((m,n)=>hyp(pos(m).x-b.x,pos(m).z-b.z)-hyp(pos(n).x-b.x,pos(n).z-b.z))[0];if(to)a=to;if(!a)return;g.as=1.2;const o=A.shooter;o._dn="ready";give(g,a);g.own=null;g.me=a;a._dn=null}
function oShoot(g){const S=g.S,A=S.actors,c=g.car,b=S.ball.position,k=A.keeper;swing(c);ca("shot",c,b.z);const dst=hyp(b.x,b.z),pr=Math.min(...[A.shooter,...A.mates].filter(m=>m.root.visible).map(m=>D(m,c)));
const pg=cl(.2+.42*g.th+(b.z<10?.14:0)-(pr<1.7?.2:0),.08,.85),u=Math.random(),out=u<pg?"goal":u<pg+(1-pg)*.65?"save":"miss",sd=Math.random()<.5?-1:1;let tx,ty=R(.4,1.7);tx=out==="goal"?sd*R(2.2,3.1):out==="save"?sd*R(.7,2.1):sd*R(4.1,5.4);
const L=hyp(tx-b.x,b.z);for(const m of[A.shooter,...A.mates]){if(!m.root.visible||m._st>0)continue;const q=pos(m),dx=tx-b.x,dz=-b.z,w=((q.x-b.x)*dx+(q.z-b.z)*dz)/L,off=Math.abs((q.x-b.x)*dz-(q.z-b.z)*dx)/L;if(w>.4&&w<7&&off<.5&&Math.random()<(m===g.me?.8:.35)){g.sht={t:-.16,dur:w/22,X:q.x,Y:.5,Z:q.z+.2,blk:m};return}}
g.sht={t:-.16,dur:L/22,X:tx,Y:ty,Z:out==="goal"?-.5:out==="miss"?-3:.45,out,sd:Math.sign(tx-pos(k).x)||1,kx:pos(k).x};S.keeperStart=pos(k).clone()}
function dstep(g,dt){const S=g.S,A=S.actors,b=S.ball.position;let me=g.me;g.t+=dt;g.ph+=dt;if(g.nt>0&&(g.nt-=dt)<=0)tx.textContent="";for(const k of["pk","lk","bs","dc"])if(g[k]>0)g[k]-=dt;if(g.cd>0&&(g.cd-=dt)<=0)bD.classList.remove("cd");
bar.style.transform=`scaleX(${cl(1-g.t/g.lim)})`;const mine=[A.shooter,...A.mates].filter(m=>m.root.visible),opp=A.opps.filter(o=>o.root.visible);
for(const a of[...mine,...opp]){if(a._sw!=null){a._sw+=dt/.42;a.mode="kick";a.k=Math.min(1,a._sw);if(a._sw>=1){a._sw=null;sm(a,"idle")}}if(a._st>0&&!(a===me&&g.sl>0))a._st-=dt}
g.as=(g.as||0)-dt;if(g.on&&!g.sht&&!g.pw&&g.as<=0&&!(g.sl>0)){const db=m=>hyp(pos(m).x-(g.pw?g.pw.X:b.x),pos(m).z-(g.pw?g.pw.Z:b.z)),d0=db(me);if(d0>8.5){const n=mine.filter(m=>m!==me).sort((m,n)=>db(m)-db(n))[0];if(n&&db(n)<d0-4){g.as=1.2;me._st=0;swap(g,n);me=g.me}}}
/* boshqarilayotgan himoyachi */
const p=pos(me);if(g.sl>0){g.sl-=dt;const y=me.root.rotation.y;p.x+=Math.sin(y)*7.6*dt;p.z+=Math.cos(y)*7.6*dt;me.mode!=="slide"&&sm(me,"slide");
if(g.on&&!g.hit&&!g.sht){const d=hyp(p.x+Math.sin(y)*.5-b.x,p.z+Math.cos(y)*.5-b.z);if(d<.85&&b.y<.7){g.hit=1;const c=g.car&&pos(g.car),back=c&&p.z>c.z+.3;if(Math.random()<(back?.35:.62))win(g,me,"Toza podkat!");else if(back){g.on=!1;g.fl=1;g.car&&sm(g.car,"fall");sfx.whistle&&sfx.whistle();note(g,"Qoida buzildi, jarima zarbasi",1.4);ca("one","foul",me,4);done(g,"foul",1400)}}}
if(g.sl<=0){me._st=.75;me._v=0}}
else if(me._st>0){me._v*=Math.exp(-6*dt);if(me._sw==null&&me.mode!=="slide")me.mode!=="ready"&&sm(me,"ready")}
else if(g.wn!==me){const[x,y]=stick(),m=g.fin?0:hyp(x,y);me._v+=cl(m*g.spd-me._v,-16*dt,13*dt);if(m>.1)turn(me,Math.atan2(x,y),dt,11);else if(me._v<.6)turn(me,Math.atan2(b.x-p.x,b.z-p.z),dt,7);const ry=me.root.rotation.y;p.x+=Math.sin(ry)*me._v*dt;p.z+=Math.cos(ry)*me._v*dt;p.x=cl(p.x,-34,34);p.z=cl(p.z,1,42);if(me._sw==null){const md=me._v>.4?"run":"ready";me.mode!==md&&sm(me,md,{runRate:12})}}
/* to'p bilan yurgan raqib */
const c=g.car,near=mine.slice().sort((m,n)=>hyp(pos(m).x-b.x,pos(m).z-b.z)-hyp(pos(n).x-b.x,pos(n).z-b.z))[0];
if(c&&!g.sht&&!g.pw&&c._sw==null){const q=pos(c),dn=D(near,c);let hx=-q.x*.035,hz=-1;for(const m of mine){const mx=pos(m).x-q.x,mz=pos(m).z-q.z,d=hyp(mx,mz);if(d<4.2&&mz<1&&!(m._st>0)){const s=Math.abs(mx)<.35?(g.run>3?1:-1):-Math.sign(mx);hx+=s*(4.2-d)*.42}}if(Math.abs(q.x)>17)hx-=Math.sign(q.x)*.8;if(q.z<7)hz=-.25,hx-=Math.sign(q.x)*.9;
const v=(4.3+1.3*g.th)*(g.bs>0?1.35:1)*(g.wx.snow?.94:1);if(g.on){turn(c,Math.atan2(hx,hz),dt,5);c._v+=cl(v-c._v,-8*dt,7*dt)}else c._v*=Math.exp(-3*dt);const ry=c.root.rotation.y;q.x+=Math.sin(ry)*c._v*dt;q.z+=Math.cos(ry)*c._v*dt;if(!g.fl){const md=c._v>.4?"run":"idle";c.mode!==md&&sm(c,md,{runRate:12});const e=.6+.3*Math.pow(Math.abs(Math.sin(g.ph*6.2)),.8),r=1-Math.exp(-18*dt),ox=b.x,oz=b.z;b.x+=(q.x+Math.sin(ry)*e-b.x)*r;b.z+=(q.z+Math.cos(ry)*e-b.z)*r;b.y=.115;S.ball.rotation.x+=(b.z-oz)*7;S.ball.rotation.z-=(b.x-ox)*7}
if(g.on&&!(g.lk>0)){/* tana bilan to'sish */if(near._st<=0||!near._st){const d=hyp(pos(near).x-b.x,pos(near).z-b.z);if(d<.75&&Math.random()<(near===me?.4:.16)*(1.15-g.th*.6)*dt)return win(g,near,near===me?"To'pni tortib oldingiz!":"Sherigingiz to'pni oldi!")}}
if(g.on&&g.dc<=0){g.dc=.28;const cen=Math.abs(b.x)<b.z*.9+3;if(b.z<8.5||b.z<17&&cen&&Math.random()<.13+.2*g.th)oShoot(g);else if(dn<3.2&&Math.random()<.34+.34*g.th||Math.random()<.05){let bt=null,bs=0;for(const o of opp){if(o===c)continue;const w=pos(o),L=hyp(w.x-b.x,w.z-b.z);if(L<4||L>24)continue;let cr=9;for(const m of mine){const mx=pos(m).x-b.x,mz=pos(m).z-b.z,u=cl((mx*(w.x-b.x)+mz*(w.z-b.z))/L/L);cr=Math.min(cr,hyp(mx-(w.x-b.x)*u,mz-(w.z-b.z)*u))}const sc=cr*(.6+.8*g.th)+(b.z-w.z)*.08+Math.random();if(sc>bs){bs=sc;bt=o}}if(bt){swing(c);const w=pos(bt),L=hyp(w.x-b.x,w.z-b.z),t=L/15+.12;g.pw={b:bt,t:-.16,dur:t,fx:b.x,fz:b.z,X:cl(w.x,-22,22),Z:cl(w.z-bt._v*t*.6,5,34),arc:L>14?2.2:.1,tr:new Set};ca("pass",c,g.pw.X,g.pw.Z,L,{x:b.x,z:b.z})}}}
if(g.on&&g.t>g.lim){g.on=!1;note(g,"Raqib hujumni to'xtatdi",1.2);ca("one","tack",null,3,3);return done(g,"clear",1000)}}
if(g.pw){const w=g.pw;w.t+=dt;if(w.t>=0){if(!w.k){w.k=1;w.fx=b.x;w.fz=b.z;sfx.kick&&sfx.kick(.35)}const u=cl(w.t/w.dur);b.x=w.fx+(w.X-w.fx)*u;b.z=w.fz+(w.Z-w.fz)*u;b.y=.115+Math.sin(Math.PI*u)*w.arc;S.ball.rotation.x-=.35;if(w.t>.24&&b.y<1.1&&g.on)for(const m of mine)if(!w.tr.has(m)&&!(m._st>0)&&hyp(pos(m).x-b.x,pos(m).z-b.z)<.8){w.tr.add(m);if(Math.random()<(m===me?.32:.12-.07*g.th))return win(g,m,m===me?"Pasni ushladingiz!":"Sherigingiz pasni kesdi!")}if(u>=1){g.pw=null;g.car=w.b;w.b._v=Math.max(w.b._v||0,2.5);g.dc=.5;g.lk=.25}}}
/* zarba parvozi */
const k=A.keeper;if(g.sht){const w=g.sht;w.t+=dt;if(w.t>=0&&!w.end){if(!w.k){w.k=1;w.fx=b.x;w.fz=b.z;sfx.kick&&sfx.kick(.9)}const u=cl(w.t/w.dur);b.x=w.fx+(w.X-w.fx)*u;b.z=w.fz+(w.Z-w.fz)*u;b.y=.115+(w.Y-.115)*u+Math.sin(Math.PI*u)*.35;S.ball.rotation.x-=.6;
if(w.out){const kd=cl((w.t-.06)/Math.max(.34,w.dur-.06));if(k.mode!=="dive")sm(k,"dive",{k:0,dir:w.sd,high:w.Y>1?.4:.12});k.k=kd;const reach=w.out==="save"?w.X-w.sd*.95:w.X-w.sd*2;pos(k).x=w.kx+(cl(reach,-2.6,2.6)-w.kx)*kd}
if(u>=1){w.end=1;if(w.blk){g.car=null;return win(g,w.blk,w.blk===me?"Zarbani to'sdingiz!":"Sherigingiz zarbani to'sdi!")}g.on=!1;const c0=g.car;ca("res",w.out,{tx:w.X,ty:w.Y});if(w.out==="goal"){S.net.t=0;S.net.x=w.X;S.net.y=w.Y;S.react&&S.react("opp");sfx.concede&&sfx.concede();w.fall=1;S.keeperDown=!0;c0&&sm(c0,"celebrate");note(g,"Raqib gol urdi",1.6);done(g,"goal",2100)}else if(w.out==="save"){S.flight={result:"save",done:!0,t:1,dur:1,tx:w.X,ty:w.Y,kx:w.X,ky:w.Y};S.keeperDown=!0;sfx.save&&sfx.save();c0&&sm(c0,"sad");note(g,"Darvozabon qaytardi!",1.3);done(g,"save",1500)}else{sfx.miss&&sfx.miss();c0&&sm(c0,"sad");note(g,"To'p chetga ketdi",1.3);done(g,"miss",1300)}}}
if(w.end){if(k.mode==="dive")k.k=1;if(w.fall)b.y=Math.max(.115,b.y-3.2*dt)}}
else{const bz=b.z,out=cl(1.9-bz*.06,.5,1.7),r=out/Math.max(bz,2),q=pos(k);q.x+=cl(cl(b.x*r*1.15,-2.6,2.6)-q.x,-3.2*dt,3.2*dt);q.z+=cl(out-q.z,-2*dt,2*dt);k._dn="ready";turn(k,Math.atan2(b.x-q.x,b.z-q.z),dt,8);k.mode!=="ready"&&sm(k,"ready")}
/* raqib sheriklari */
opp.forEach((o,i)=>{if(o===g.car||o._sw!=null||g.pw&&g.pw.b===o&&(go(o,g.pw.X,g.pw.Z,7.4,dt,b),1))return;if(g.fin&&g.sht&&g.sht.out==="goal"){o.mode!=="celebrate"&&sm(o,"celebrate");return}if(!g.fin&&g.car===null&&!g.wn)return;const sd=i===1?-1:i===2?1:pos(o).x<b.x?-1:1,w=Math.sin(g.t*.8+i*2.4+g.run);go(o,cl(b.x+sd*(8.5+2*w),-20,20),cl(b.z-(3.5+3*w),5.5,30),g.fin?1.6:5.4,dt,b)});
/* sheriklarim: ikkitasi odam ushlaydi, biri yo'lni yopadi */
const rn=opp.filter(o=>o!==g.car&&!(g.pw&&g.pw.b===o));let mi=0;for(const m of mine){if(m===me&&g.wn!==me||m._sw!=null||m._st>0)continue;if(g.wn){if(m===g.wn){const q=pos(m);go(m,q.x*.9,q.z+6,5.2,dt);const ry=m.root.rotation.y,r=1-Math.exp(-12*dt);b.x+=(q.x+Math.sin(ry)*.6-b.x)*r;b.z+=(q.z+Math.cos(ry)*.6-b.z)*r;b.y+=(.115-b.y)*r}else go(m,pos(m).x,pos(m).z+4,3,dt,b);continue}
m._dn="ready";const o=rn[mi];if(mi<2&&o){const q=pos(o);go(m,q.x*.88,Math.max(3,q.z-1.8),5,dt,b)}else{const L=Math.max(hyp(b.x,b.z),1),dd=cl(b.z*.34,2.2,6);go(m,b.x*(1-dd/L),Math.max(2.4,b.z*(1-dd/L)),4.7,dt,b)}mi++}}
