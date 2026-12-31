/* Tribuna: nog'ora, qarsak, qo'shiq va hushtakbozlik vaziyatga qarab */
import{sfx}from"./audio.js";import{BIZ,NOM}from"./phrases.js";
const st_=(f,n)=>setTimeout(f,n),R=(a,b)=>a+Math.random()*(b-a),VOL={drum:.3,viking:.34,song1:.24,song2:.24,jeer:.2};
const vl=()=>{const F=window.__F&&window.__F();return F&&F.ar?F.ar.vol:1};
export const home=g=>g.o.home===false?1:0;
function big(g,n,k=1){const z=g.tb;if(z.cur&&z.cur.on()){if(z.pr>=2)return false;z.cur.stop(.5)}const h=sfx.tr(n,VOL[n]*k*vl());if(!h)return false;z.cur=h;z.last=n;z.pr=1;z.n=g.t+h.dur+R(9,24);return true}
const pick=(g,a)=>{const b=a.filter(x=>x!==g.tb.last);return b[Math.random()*b.length|0]};
export function start(g){g.tb={n:g.t+R(14,22),cur:null,j:0,last:null,pr:0,d:0};if(!g.o.st)sfx.trl();else{/* ko'cha: faqat jamoani qo'llash, stadion nog'orasi yo'q */g.tb.h={c:null,d:0,s:0,e:-99,at:g.t+5,k:0,g:false};sfx.trp([fnm(),"hq/_olga","hq/_gol"])}}
/* ---------- jamoa nomini aytib qo'llash ---------- */
/* nomi yozib olingan jamoalar o'z nomi bilan, o'yinchi o'ylab topgan boshqa nomlar "Biznikilar!" va "Olg'a!" bilan qo'llanadi */
const fnm=()=>{const n=window.__ktn?window.__ktn():"";return[...BIZ,...NOM].includes(n)?"hq/"+n.toLowerCase().replace(/'/g,"").replace(/ /g,"_"):"hq/_biz"};
const HV=.3,hv=d=>HV*(.42+.85*d)*vl();
function hq(g,n,d){const z=g.tb,q=z.h;if(z.cur&&z.cur.on()){if(q.c===z.cur)return false;z.cur.stop(.7)}const h=sfx.tr(n,hv(d));if(!h)return false;z.cur=q.c=h;z.pr=2;z.last=n;q.e=g.t+h.dur;z.n=Math.max(z.n,q.e+R(8,18));return true}
/* xavf darajasi: to'p biznikilarda va raqib darvozasiga qancha yaqin */
function xavf(s){const b=s.b,o=b.own||b.last;if(s.phase!=="play"||!o||o.t)return 0;const x=b.x*s.T[0].dir;return Math.max(0,Math.min(1,(x+3)/17))}
function hstep(g){const z=g.tb,s=g.sim,q=z.h;if(!q)return;const D=xavf(s),dt=Math.min(.25,Math.max(0,g.t-(q.t??g.t)));q.t=g.t;q.d+=(D-q.d)*(1-Math.exp(-dt*(D>q.d?2.6:.9)));if(q.c&&q.c.on()){if(g.t-(q.v||0)>.12){q.v=g.t;q.c.vol(hv(Math.max(q.d,q.k||0)))}return}if(q.c){q.c=null;z.pr=0;q.k=0}
if(q.at&&g.t>q.at){q.at=0;q.k=.75;if(hq(g,fnm(),.75))return}
q.s=q.d>.5?q.s+dt:0;const l=s.half-s.ht,late=s.T[0].score<=s.T[1].score&&l<40&&l>4;if(q.s>.7&&g.t-q.e>(late?6:q.g?9:17)){q.s=0;q.g=!q.g;hq(g,q.g||fnm()==="hq/_biz"&&Math.random()<.5?fnm():late?"hq/_gol":Math.random()<.45?"hq/_olga":fnm(),q.d)}}
export function stop(g,f=.6){if(g.tb&&g.tb.cur){g.tb.cur.stop(f);g.tb.cur=null}}
const jeer=(g,k=1,cd=24)=>{const z=g.tb;if(g.t<z.j)return;z.j=g.t+cd;sfx.tr("jeer",VOL.jeer*k*vl())};
export function ev(g,e){const z=g.tb,s=g.sim;if(!z||g.dr)return;if(z.h){if(e.k==="goal"){stop(g,.3);z.h.c=null;z.pr=0;z.h.e=g.t;if(e.t===0)z.h.at=g.t+4.2}else if(e.k==="full"){stop(g,1);z.h.off=1;if(s.T[0].score>s.T[1].score)st_(()=>hq(g,fnm(),.8),1100)}return}const H=home(g);switch(e.k){
case"goal":stop(g,.3);z.n=g.t+(e.t===H?5.5:16);z.after=e.t===H;break;
case"corner":if((e.t??e.team)===H&&(!z.cur||!z.cur.on()))big(g,"drum",1.1);break;
case"foul":if(e.p.t!==H&&(e.card||e.pen))jeer(g,1.1,10);else if(e.p.t===H&&(e.card||e.pen))jeer(g,1.3,10);break;
case"offside":if(e.p.t===H)jeer(g,.9,14);break;
case"so":stop(g,.3);z.n=g.t+99;break;
case"half":case"full":stop(g,1.2);z.n=g.t+(e.k==="half"?9:99);if(e.k==="full"&&s.T[H].score>s.T[1-H].score){z.pr=0;big(g,"song1")}}}
/* VAR gol yoki penaltini o'zgartirganda */
export function verdict(g,t,good){const H=home(g);if((t===H)===good)sfx.tr("goal",.5);else sfx.tr("jeer",.3)}
export function step(g){const z=g.tb,s=g.sim;if(!z||g.dr||s.so)return;if(z.h)return z.h.off?void 0:hstep(g);const H=home(g),b=s.b;if(g.ph==="half"||g.ph==="full"||g.ph==="var")return;
if(b.own&&b.own.t!==H&&s.phase==="play"){z.d+=1/30;if(z.d>7&&b.x*s.T[H].dir>-10){z.d=0;Math.random()<.5&&jeer(g,.75)}}else z.d=0;
if(g.t<z.n)return;const w=s.T[H].score-s.T[1-H].score;let n;if(z.after){z.after=false;n=pick(g,["song1","song2"])}else if(s.min>78&&w>0)n=pick(g,["viking","song1"]);else if(w<0)n=pick(g,["drum","song2","drum"]);else n=pick(g,["drum","song1","song2","viking"]);if(!big(g,n,g.ph==="walk"?1.15:1))z.n=g.t+6}
