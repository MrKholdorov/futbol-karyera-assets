import*as T from"three";import{sfx}from"./audio.js";import{V}from"./tugma.js";import{L,W,GW,GH}from"./sim.js";
/* Hovlidagi mashqlar: erkin maydon, fintlar, devor orqali pas, penalti. Drill sinfiga qo'shiladi */
const PI=Math.PI,hy=Math.hypot,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),TC=matchMedia("(pointer:coarse)").matches||navigator.maxTouchPoints>0;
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
{k:"sharp",n:"Keskin tegish",t:"TEZ ni ketma-ket ikki marta bosing",h:"Shift ni ikki marta tez bosing",b:"sp"},
{k:"roll",pre:"roul",n:"Kaft ostida",t:"FINT ni chapga ikki marta ketma-ket suring",h:"Space + chap strelka, darhol yana bir marta",b:"sk",a:"l",f:{t:"Ruletkadan keyin darhol yana chapga suring",b:"sp"}},
{k:"chop",pre:"elast",n:"Tovon burilish",t:"FINT ni o'ngga ikki marta ketma-ket suring",h:"Space + o'ng strelka, darhol yana bir marta",b:"sk",a:"r",f:{t:"Elastikodan keyin darhol yana o'ngga suring",b:"sp"}},
{k:"heel",pre:"rain",n:"Tovonma-tovon",t:"FINT ni tepaga ikki marta ketma-ket suring",h:"Space + tepa strelka, darhol yana bir marta",b:"sk",a:"u",f:{t:"Kamalakdan keyin darhol yana tepaga suring",b:"sp"}}];
export const DVN=5,PNN=5;
export const K2={free:{t:"Erkin maydon",n:1e9,lb:["Zarba","Gol"],h:"Istalgan joydan teping. Himoyachi tugmasi raqib qo'shadi"},feint:{t:"Fintlar",n:FEINTS.length,lb:["Fint","Xato"],h:""},wall:{t:"Devor orqali",n:DVN,lb:["Urinish","O'tdi"],h:""},pen:{t:"Penalti",n:PNN,lb:["Zarba","Gol"],h:""}};
export const team=(k,s)=>{const a=s.T[0].p,b=s.T[1].p;return k==="free"?[a[9],b[0],b[5],b[6]]:k==="feint"?[a[9],b[5]]:k==="wall"?[a[9],b[5]]:k==="pen"?[a[9],b[0]]:null};
export const stars=(k,d)=>k==="wall"||k==="pen"?cl(d.ok-2,0,3):k==="feint"?d.i<d.K.n?0:d.er<=1?3:d.er<=4?2:1:k==="shooting"?d.pct>=60?3:d.pct>=45?2:d.pct>=30?1:0:d.pct>=85?3:d.pct>=65?2:d.pct>=40?1:0;
const sr=(d,p)=>{p.ox_=p.x;p.oy_=p.y;p.of_=p.f};
export const mix2={
/* ---------- erkin maydon ---------- */
init_free(){this.max=1;this.sn=0;this.nd=0;const T1=this.g.sim.T[1].p;this.df=[T1[5],T1[6]]},
go_free(){this.sv=this.bk=0;for(const p of this.df)p.off=true;this.rs(L-13,0);this.put()},
rs(x,y){const a=Math.atan2(-y,L-x);this.give(this.me,x,y,a);this.place(this.g.sim.T[1].p[0],L-1.2,y*.08,PI);this.bk=0;this.sv=0},
/* himoyachilarni to'p bilan darvoza orasiga qo'yish */
put(){this.df.forEach((p,i)=>{const on=i<this.nd;p.off=!on;if(!on)return;const a=Math.atan2(-this.me.y,L-this.me.x),r=4.5+i*3,y=this.me.y+Math.sin(a)*r+(i?3:0);this.place(p,Math.min(L-3,this.me.x+Math.cos(a)*r),y,a+PI)})},
more(){if(this.kind!=="free")return;this.nd=(this.nd+1)%3;this.put();sr(0,this.df[0]);sr(0,this.df[1])},
chase(p,i,dt){const m=this.me,b=this.g.sim.b;p.hx=p.x;p.hy=p.y;if(p.stun>0||p.act)return;const own=b.own===m,a=Math.atan2(-m.y,L-m.x),r=i?4:.7;let x=own?b.x+m.vx*.2+Math.cos(a)*r:b.x,y=own?b.y+m.vy*.2+Math.sin(a)*r:b.y;if(b.own&&b.own!==m){x=p.x;y=p.y}p.tx=x;p.ty=y;p.sp=hy(x-p.x,y-p.y)>5?.85:.68},
tick_free(dt){const s=this.g.sim,b=s.b,m=this.me;this.df.forEach((p,i)=>p.off||this.chase(p,i,dt));if(this.bk){if(this.t>this.bk){const x=cl(this.lx??L-13,-L+3,L-5),y=cl(this.ly??0,2-W,W-2);this.flash();this.rs(x,y);this.put()}return}
if(b.own===m){this.lx=m.x;this.ly=m.y}else if(b.own)this.bk=this.t+(b.own.gk?1:.8);else if(this.sv&&this.t-this.sv>2)this.bk=this.t+.1;if(!b.own&&hy(b.vx,b.vy)<.4&&hy(b.x-m.x,b.y-m.y)>9)this.bk=this.t+.4},
ev_free(e){if(e.k==="shot"&&e.p===this.me)this.sn++,this.sv=0;else if(e.k==="save"||e.k==="block")this.sv=this.sv||this.t;else if(e.k==="post"){this.say("Ustun!","","#ffc400")}if(this.bk)return;if(e.k==="dgoal"){if(this.g.sim.b.x>0){this.ok++;this.say("GOOOL!","","#5fe08a");sfx.goal()}this.bk=this.t+1.3}else if(e.k==="dout")this.bk=this.t+.7},
/* ---------- fintlar ---------- */
init_feint(){this.max=FEINTS.length;this.er=0;this.o=this.g.sim.T[1].p[5];this.one=this.g.o.one;if(this.one)this.K={...this.K,t:FEINTS.find(f=>f.k===this.one).n,n:1e9,lb:["Bajarildi","Xato"]};this.sg=0},
fnow(){return V(this.one?FEINTS.find(f=>f.k===this.one):FEINTS[this.i])},
go_feint(){const f=this.fnow(),o=this.o,v=this.sg===1;this.fo=0;this.pf=0;this.g.sim.cmb=!!f.pre;this.lo=0;this.w=0;this.give(this.me,-4,0,0);this.place(o,v?6.5:f.k==="rain"?-1.4:-1.5,0,PI);o.stun=0;this.g.sim.inp.sprint=false;this.ui&&this.ui(f,v?`${f.n}: himoyachi yaqinlashganda bajaring va o'tib keting`:`${f.n}. ${TC?f.t:f.h}`,this.i)},
tick_feint(dt){const s=this.g.sim,b=s.b,m=this.me,o=this.o,f=this.fnow();m.st=1;s.T[0].fz=0;if(!f.pre)m.lk=null;if(!this.sg){o.stun=Math.max(o.stun,.5);if(f.pre&&this.fo&&this.t-this.fo>.9){this.g.o.mast&&this.g.o.mast(f.k);return this.end(1,"Ajoyib, ketma-ket chiqdi!",1)}if(this.fo&&this.t-this.fo>1.05){this.sg=1;this.say("Endi himoyachiga qarshi","","#19d3c8");this.flash();this.go_feint();return}}
else{const D=hy(o.x-m.x,o.y-m.y);o.hx=o.x;o.hy=o.y;if(!(o.stun>0)&&!o.act){o.tx=b.x+m.vx*.15;o.ty=b.y+m.vy*.15;o.sp=D>4?.6:.5}
if(this.fo&&this.t-this.fo>1.1&&(b.own===m||!b.own&&hy(b.x-m.x,b.y-m.y)<hy(b.x-o.x,b.y-o.y))){this.sg=0;this.g.o.mast&&this.g.o.mast(f.k);return this.end(1,"Aldab o'tdingiz!",1)}
this.lo=!this.fo&&D<1.05?this.lo+dt:0;if(b.own===o||b.last===o||this.lo>.55){if(this.lo>.55)this.g.sim.tackle(o);this.er++;return this.end(0,this.fo?"To'pni yo'qotdingiz. Yana bir marta":"Finti kech qoldi. Ertaroq boshlang",0)}
if(!this.fo&&o.x<m.x-3){this.er++;return this.end(0,"Fintsiz o'tdingiz. "+(TC?f.t:f.h),0)}}
if(!b.own&&b.last===m&&hy(b.x-m.x,b.y-m.y)>9){if(this.sg)this.er++;this.end(0,"To'p uzoqlashib ketdi. Yana bir marta",0)}},
ev_feint(e){if(this.st!=="go")return;if(e.k==="feint"&&e.p===this.me&&!this.fo){const f=this.fnow();if(e.kind===f.k){this.fo=this.t;return}if(f.pre&&e.kind===f.pre){this.say("Endi yana bir marta, darhol!","","#ffc400");return}const n=FEINTS.find(x=>x.k===e.kind);if(this.sg)this.er++;this.end(0,`Bu ${n?n.n.toLowerCase():"boshqa fint"}. ${TC?f.t:f.h}`,0)}else if(e.k==="dout"||e.k==="dgoal")this.end(0,"Yana bir marta",0)},
/* ---------- devor orqali o'ziga pas ---------- */
init_wall(){this.max=this.K.n;this.o=this.g.sim.T[1].p[5]},
go_wall(){const s=this.i%2?-1:1;this.kt=0;this.lo=0;this.give(this.me,-9,s*(W-4.5),0);this.place(this.o,-2.5,s*(W-4.2),PI);this.o.stun=0;this.ui&&this.ui({b:"pa",a:"d"},TC?"Raqib yaqinlashganda PAS ni bosib pastga suring va oldinga yuguring":"Raqib yaqinlashganda J ni ushlab, Alt + pastki strelka, keyin oldinga yuguring")},
tick_wall(dt){const b=this.g.sim.b,m=this.me,o=this.o;this.chase(o,0,dt);m.st=1;this.lo=b.own===m&&hy(o.x-m.x,o.y-m.y)<1?this.lo+dt:0;if(this.lo>.7)this.g.sim.tackle(o);if(b.own===o)return this.end(0,"To'pni oldirib qo'ydingiz. Ertaroq suring",0);if(!this.kt&&b.own===m&&m.x>o.x+1.5)return this.end(0,"Devorsiz o'tdingiz. PAS ni pastga suring",0);if(this.kt&&this.t-this.kt>3)this.end(0,"To'pga yetib olmadingiz",0)},
ev_wall(e){if(this.st!=="go")return;if(e.k==="dwall")this.end(1,"Devor orqali o'tdingiz!",1);else if(e.k==="kick"&&e.p===this.me){this.kt=this.t;const d=this.g.sim.dw;if(!d||d.p!==this.me)this.end(0,"Bu oddiy pas. PAS ni bosib, pastga suring",0)}else if(e.k==="dout")this.end(0,"Yana bir marta",0)},
/* ---------- penalti ---------- */
init_pen(){this.max=this.K.n},
sett(type,x,y){const s=this.g.sim;this.sv=0;this.sh=0;s.dead=0;s.setPiece(type,0,x,y);for(const p of s.all){if(p.off)continue;p.tx=p.hx=p.x;p.ty=p.hy=p.y;p.sp=.3;p.st=1;p.cue=null;sr(0,p)}const b=s.b;b.net=0;b.rk=null;b.ox_=b.x;b.oy_=b.y;b.oh_=0;this.g.buf.length=0;this.g.snap=true;this.g.pc=0;s.ev.length=0},
go_pen(){this.sett("pen",L-7,0);this.ui&&this.ui({b:"sh"},this.i%2?"Yashil joyda qo'yib yuboring: qizilda to'p ustidan ketadi":TC?"Joystik: nishon. ZARBA ni bosib turing, yashil joyda qo'yib yuboring":"W A S D: nishon. K ni bosib turing, yashil joyda qo'yib yuboring")},
shot(e){if(e.k==="shot"&&e.p===this.me){this.sh=this.t;this.ui&&this.ui({},"")}if(this.st!=="go")return;if(e.k==="dgoal")this.end(1,"GOOOL!",1),sfx.goal();else if(e.k==="dout")this.end(0,"Chetga ketdi",0);else if(e.k==="post")this.end(0,"Ustun!",0);else if(e.k==="wall")this.end(0,"Chetga ketdi",0);else if(e.k==="save"||e.k==="claim")this.sv=this.sv||this.t},
after(){const b=this.g.sim.b;if(b.own&&b.own.gk||this.sv&&this.t-this.sv>.7)return this.end(0,"Darvozabon oldi",0);if(this.sh&&this.t-this.sh>3.2)this.end(0,"Gol bo'lmadi",0)},
ev_pen(e){this.shot(e)},tick_pen(){this.after()}};
