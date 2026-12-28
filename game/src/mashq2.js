import*as T from"three";import{sfx}from"./audio.js";import{V}from"./tugma.js";
/* Mashg'ulot maydonining mashqlari: erkin maydon, fintlar, jarima zarbasi, penalti. Drill sinfiga qo'shiladi */
const L=52.5,PI=Math.PI,hy=Math.hypot,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),TC=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0;
/* t: telefon, h: klaviatura, b: tugma, a: surish yo'nalishi, x: himoyachi masofasi, y: qachon ishlaydi */
export const FEINTS=[
{k:"step",n:"Qaychi",t:"FINT ni bir marta bosing",h:"Space ni bosing",b:"sk",f:{t:"TEZ ni bir marta qisqa bosing",b:"sp"}},
{k:"roul",n:"Ruletka",t:"FINT ni chapga suring",h:"Space ni ushlab, chap strelka",b:"sk",a:"l",f:{t:"TEZ ni bosib, darhol chapga suring",b:"sp"}},
{k:"elast",n:"Elastiko",t:"FINT ni o'ngga suring",h:"Space ni ushlab, o'ng strelka",b:"sk",a:"r",f:{t:"TEZ ni bosib, darhol o'ngga suring",b:"sp"}},
{k:"drag",n:"Orqaga tortish",t:"FINT ni pastga suring",h:"Space ni ushlab, pastki strelka",b:"sk",a:"d",f:{t:"TEZ ni bosib, darhol pastga suring",b:"sp"}},
{k:"rain",n:"Kamalak",t:"FINT ni tepaga suring",h:"Space ni ushlab, yuqori strelka",b:"sk",a:"u",f:{t:"TEZ ni bosib, darhol tepaga suring",b:"sp"}},
{k:"knock",n:"Otib o'tish",t:"TEZ ni ushlab, FINT ni tepaga suring",h:"Shift + Space + yuqori strelka",b:"sk",b2:"sp",a:"u",f:{t:"TEZ ni ushlab yuguring, keyin tepaga suring",b:"sp"}},
{k:"cut",n:"Burilish",t:"TEZ ni ushlab, FINT ni pastga suring",h:"Shift + Space + pastki strelka",b:"sk",b2:"sp",a:"d",f:{t:"TEZ ni ushlab yuguring, keyin pastga suring",b:"sp"}},
{k:"croq",n:"Kroketa",t:"TEZ ni ushlab, FINT ni chapga suring",h:"Shift + Space + chap strelka",b:"sk",b2:"sp",a:"l",f:{t:"TEZ ni ushlab yuguring, keyin chapga suring",b:"sp"}},
{k:"body",n:"Tana bilan aldash",t:"TEZ ni ushlab, FINT ni o'ngga suring",h:"Shift + Space + o'ng strelka",b:"sk",b2:"sp",a:"r",f:{t:"TEZ ni ushlab yuguring, keyin o'ngga suring",b:"sp"}},
{k:"fake",n:"Yolg'on zarba",t:"ZARBA ni ushlab turib, PAS ni bosing",h:"K ni ushlab turib, J ni bosing",b:"pa",b2:"sh"},
{k:"sharp",n:"Keskin tegish",t:"TEZ ni ketma-ket ikki marta bosing",h:"Shift ni ikki marta tez bosing",b:"sp"}];
/* [darvozagacha masofa, yon] */
const FK=[[20,2],[22,-6],[24,6],[21,11],[27,-2],[20,-12]];export const FKN=FK.length,PNN=5;
export const K2={free:{t:"Erkin maydon",n:1e9,lb:["Zarba","Gol"],h:"Istalgan joydan teping. Himoyachi tugmasi raqib qo'shadi"},feint:{t:"Fintlar",n:FEINTS.length,lb:["Fint","Xato"],h:""},fk:{t:"Jarima zarbasi",n:FKN,lb:["Zarba","Gol"],h:""},pen:{t:"Penalti",n:PNN,lb:["Zarba","Gol"],h:""}};
export const team=(k,s)=>{const a=s.T[0].p,b=s.T[1].p;return k==="free"?[a[9],b[0],b[5],b[6]]:k==="feint"?[a[9],b[5]]:k==="fk"?[a[9],b[0],b[5],b[6],b[7],b[9]]:k==="pen"?[a[9],b[0]]:null};
export const stars=(k,d)=>k==="fk"?Math.min(3,d.ok):k==="pen"?cl(d.ok-2,0,3):k==="feint"?d.i<d.K.n?0:d.er<=1?3:d.er<=4?2:1:d.pct>=85?3:d.pct>=65?2:d.pct>=40?1:0;
const sr=(d,p)=>{p.ox_=p.x;p.oy_=p.y;p.of_=p.f};
export const mix2={
/* ---------- erkin maydon ---------- */
init_free(){this.max=1;this.sn=0;this.nd=0;const T1=this.g.sim.T[1].p;this.df=[T1[5],T1[6]]},
go_free(){this.sv=this.bk=0;for(const p of this.df)p.off=true;this.rs(L-24,0);this.put()},
rs(x,y){const a=Math.atan2(-y,L-x);this.give(this.me,x,y,a);this.place(this.g.sim.T[1].p[0],L-1.2,y*.08,PI);this.bk=0;this.sv=0},
/* himoyachilarni to'p bilan darvoza orasiga qo'yish */
put(){this.df.forEach((p,i)=>{const on=i<this.nd;p.off=!on;if(!on)return;const a=Math.atan2(-this.me.y,L-this.me.x),r=7+i*4,y=this.me.y+Math.sin(a)*r+(i?3:0);this.place(p,Math.min(L-5,this.me.x+Math.cos(a)*r),y,a+PI)})},
more(){if(this.kind!=="free")return;this.nd=(this.nd+1)%3;this.put();sr(0,this.df[0]);sr(0,this.df[1])},
chase(p,i,dt){const m=this.me,b=this.g.sim.b;p.hx=p.x;p.hy=p.y;if(p.stun>0||p.act)return;const own=b.own===m,a=Math.atan2(-m.y,L-m.x),r=i?4:.7;let x=own?b.x+m.vx*.2+Math.cos(a)*r:b.x,y=own?b.y+m.vy*.2+Math.sin(a)*r:b.y;if(b.own&&b.own!==m){x=p.x;y=p.y}p.tx=x;p.ty=y;p.sp=hy(x-p.x,y-p.y)>5?.85:.68},
tick_free(dt){const s=this.g.sim,b=s.b,m=this.me;this.df.forEach((p,i)=>p.off||this.chase(p,i,dt));if(this.bk){if(this.t>this.bk){const x=cl(this.lx??L-24,-L+6,L-7),y=cl(this.ly??0,-29,29);this.flash();this.rs(x,y);this.put()}return}
if(b.own===m){this.lx=m.x;this.ly=m.y}else if(b.own)this.bk=this.t+(b.own.gk?1:.8);else if(this.sv&&this.t-this.sv>2)this.bk=this.t+.1;if(!b.own&&hy(b.vx,b.vy)<.4&&hy(b.x-m.x,b.y-m.y)>14)this.bk=this.t+.4},
ev_free(e){if(e.k==="shot"&&e.p===this.me)this.sn++,this.sv=0;else if(e.k==="save"||e.k==="block")this.sv=this.sv||this.t;else if(e.k==="post"){this.say("Ustun!","","#ffc21a")}if(this.bk)return;if(e.k==="dgoal"){if(this.g.sim.b.x>0){this.ok++;this.say("GOOOL!","","#5fe08a");sfx.goal()}this.bk=this.t+1.3}else if(e.k==="dout")this.bk=this.t+.7},
/* ---------- fintlar ---------- */
init_feint(){this.max=11;this.er=0;this.o=this.g.sim.T[1].p[5];this.one=this.g.o.one;if(this.one)this.K={...this.K,t:FEINTS.find(f=>f.k===this.one).n,n:1e9,lb:["Bajarildi","Xato"]};this.sg=0},
fnow(){return V(this.one?FEINTS.find(f=>f.k===this.one):FEINTS[this.i])},
go_feint(){const f=this.fnow(),o=this.o,v=this.sg===1;this.fo=0;this.lo=0;this.w=0;this.give(this.me,-4,0,0);this.place(o,v?6.5:f.k==="rain"?-1.4:-1.5,0,PI);o.stun=0;this.g.sim.inp.sprint=false;this.ui&&this.ui(f,v?`${f.n}: himoyachi yaqinlashganda bajaring va o'tib keting`:`${f.n}. ${TC?f.t:f.h}`,this.i)},
tick_feint(dt){const s=this.g.sim,b=s.b,m=this.me,o=this.o,f=this.fnow();m.st=1;s.T[0].fz=0;m.lk=null;if(!this.sg){o.stun=Math.max(o.stun,.5);if(this.fo&&this.t-this.fo>1.05){this.sg=1;this.say("Endi himoyachiga qarshi","","#19d3c8");this.flash();this.go_feint();return}}
else{const D=hy(o.x-m.x,o.y-m.y);o.hx=o.x;o.hy=o.y;if(!(o.stun>0)&&!o.act){o.tx=b.x+m.vx*.15;o.ty=b.y+m.vy*.15;o.sp=D>4?.6:.5}
if(this.fo&&this.t-this.fo>1.1&&(b.own===m||!b.own&&hy(b.x-m.x,b.y-m.y)<hy(b.x-o.x,b.y-o.y))){this.sg=0;this.g.o.mast&&this.g.o.mast(f.k);return this.end(1,"Aldab o'tdingiz!",1)}
this.lo=!this.fo&&D<1.05?this.lo+dt:0;if(b.own===o||b.last===o||this.lo>.55){if(this.lo>.55)this.g.sim.tackle(o);this.er++;return this.end(0,this.fo?"To'pni yo'qotdingiz. Yana bir marta":"Finti kech qoldi. Ertaroq boshlang",0)}
if(!this.fo&&o.x<m.x-3){this.er++;return this.end(0,"Fintsiz o'tdingiz. "+(TC?f.t:f.h),0)}}
if(Math.abs(b.y)>32||Math.abs(b.x)>L-2||!b.own&&b.last===m&&hy(b.x-m.x,b.y-m.y)>9){if(this.sg)this.er++;this.end(0,"To'p uzoqlashib ketdi. Yana bir marta",0)}},
ev_feint(e){if(this.st!=="go")return;if(e.k==="feint"&&e.p===this.me&&!this.fo){const f=this.fnow();if(e.kind===f.k){this.fo=this.t;return}const n=FEINTS.find(x=>x.k===e.kind);if(this.sg)this.er++;this.end(0,`Bu ${n?n.n.toLowerCase():"boshqa fint"}. ${TC?f.t:f.h}`,0)}else if(e.k==="dout"||e.k==="dgoal")this.end(0,"Yana bir marta",0)},
/* ---------- jarima zarbasi va penalti ---------- */
init_fk(){this.max=this.K.n;this.aim()},init_pen(){this.max=this.K.n;this.aim()},
aim(){const c=this.am=new T.Group,r=new T.Mesh(new T.TorusGeometry(.36,.05,8,30),new T.MeshBasicMaterial({color:"#ffc21a",depthTest:false,transparent:true})),d=new T.Mesh(new T.CircleGeometry(.09,14),r.material);r.renderOrder=d.renderOrder=22;c.add(r,d);c.rotation.y=-PI/2;c.position.x=L-.06;c.visible=false;this.G.add(c);this.am.m=r.material},
sett(type,x,y){const s=this.g.sim;this.sv=0;this.sh=0;s.dead=0;s.setPiece(type,0,x,y);for(const p of s.all){if(p.off)continue;p.tx=p.hx=p.x;p.ty=p.hy=p.y;p.sp=.3;p.st=1;p.cue=null;sr(0,p)}const b=s.b;b.net=0;b.rk=null;b.ox_=b.x;b.oy_=b.y;b.oh_=0;this.g.buf.length=0;this.g.snap=true;this.g.pc=0;s.ev.length=0},
go_fk(){const[d,y]=FK[this.i];this.sett("kick",L-Math.sqrt(d*d-y*y),y);this.ui&&this.ui({b:"sh",a:["l","u","d"][this.i%3]},["ZARBA ni chapga suring: to'p devorni aylanib o'tadi. Joystik: burchak","ZARBA ni tepaga suring: to'p devor ustidan o'tib, pastga tushadi","ZARBA ni pastga suring: devor sakrasa, to'p tagidan o'tadi"].map((t,i)=>TC?t:["K ni ushlab, Alt + chap strelka: burama. Strelkalar: burchak","K ni ushlab, Alt + yuqori strelka: devor ustidan","K ni ushlab, Alt + pastki strelka: devor tagidan"][i])[this.i%3])},
go_pen(){this.sett("pen",L-11,0);this.ui&&this.ui({b:"sh"},this.i%2?"Kuch o'rtachadan sal ko'p bo'lsin: juda kuchli zarba ustidan ketadi":TC?"Joystik chapga yoki o'ngga: burchak. ZARBA ni ushlab, qo'yib yuboring":"A yoki D: burchak. K ni ushlab, qo'yib yuboring")},
aims(){const s=this.g.sim,on=s.phase==="set";this.am.visible=on;if(!on)return;const y=s.inp.y,q=this.pw?this.pw():0,a=Math.abs(y)>.22?cl(y*1.25,-1,1)*3.05:0,p=Math.max(.12,q),h=p<.3?.35:.35+Math.pow((p-.3)/.7,1.25)*2.37;this.am.position.set(L-.06,h,a);this.am.m.color.set(q>.86?"#ff5a4d":"#ffc21a")},
shot(e){if(e.k==="shot"&&e.p===this.me){this.sh=this.t;this.ui&&this.ui({},"")}if(this.st!=="go")return;if(e.k==="dgoal")this.end(1,"GOOOL!",1),sfx.goal();else if(e.k==="dout")this.end(0,"Chetga ketdi",0);else if(e.k==="post")this.end(0,"Ustun!",0);else if(e.k==="block")this.end(0,"Devorga tegdi",0);else if(e.k==="save"||e.k==="claim")this.sv=this.sv||this.t},
after(){this.aims();const b=this.g.sim.b;if(b.own&&b.own.gk||this.sv&&this.t-this.sv>.7)return this.end(0,"Darvozabon oldi",0);if(this.sh&&this.t-this.sh>3.2)this.end(0,"Gol bo'lmadi",0)},
ev_fk(e){this.shot(e)},ev_pen(e){this.shot(e)},tick_fk(){this.after()},tick_pen(){this.after()}};
