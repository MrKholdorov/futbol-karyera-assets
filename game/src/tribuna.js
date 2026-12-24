/* Tribuna: nog'ora, qarsak, qo'shiq va hushtakbozlik vaziyatga qarab */
import{sfx}from"./audio.js";
const R=(a,b)=>a+Math.random()*(b-a),VOL={drum:.3,viking:.34,song1:.24,song2:.24,jeer:.2};
const vl=()=>{const F=window.__F&&window.__F();return F&&F.ar?F.ar.vol:1};
export const home=g=>g.o.home===false?1:0;
function big(g,n,k=1){const z=g.tb;if(z.cur&&z.cur.on()){if(z.pr>=2)return false;z.cur.stop(.5)}const h=sfx.tr(n,VOL[n]*k*vl());if(!h)return false;z.cur=h;z.last=n;z.pr=1;z.n=g.t+h.dur+R(9,24);return true}
const pick=(g,a)=>{const b=a.filter(x=>x!==g.tb.last);return b[Math.random()*b.length|0]};
export function start(g){g.tb={n:g.t+R(14,22),cur:null,j:0,last:null,pr:0,d:0};sfx.trl()}
export function stop(g,f=.6){if(g.tb&&g.tb.cur){g.tb.cur.stop(f);g.tb.cur=null}}
const jeer=(g,k=1,cd=24)=>{const z=g.tb;if(g.t<z.j)return;z.j=g.t+cd;sfx.tr("jeer",VOL.jeer*k*vl())};
export function ev(g,e){const z=g.tb,s=g.sim;if(!z||g.dr)return;const H=home(g);switch(e.k){
case"goal":stop(g,.3);z.n=g.t+(e.t===H?5.5:16);z.after=e.t===H;break;
case"corner":if((e.t??e.team)===H&&(!z.cur||!z.cur.on()))big(g,"drum",1.1);break;
case"foul":if(e.p.t!==H&&(e.card||e.pen))jeer(g,1.1,10);else if(e.p.t===H&&(e.card||e.pen))jeer(g,1.3,10);break;
case"offside":if(e.p.t===H)jeer(g,.9,14);break;
case"so":stop(g,.3);z.n=g.t+99;break;
case"half":case"full":stop(g,1.2);z.n=g.t+(e.k==="half"?9:99);if(e.k==="full"&&s.T[H].score>s.T[1-H].score){z.pr=0;big(g,"song1")}}}
/* VAR gol yoki penaltini o'zgartirganda */
export function verdict(g,t,good){const H=home(g);if((t===H)===good)sfx.tr("goal",.5);else sfx.tr("jeer",.3)}
export function step(g){const z=g.tb,s=g.sim;if(!z||g.dr||s.so)return;const H=home(g),b=s.b;if(g.ph==="half"||g.ph==="full"||g.ph==="var")return;
if(b.own&&b.own.t!==H&&s.phase==="play"){z.d+=1/30;if(z.d>7&&b.x*s.T[H].dir>-10){z.d=0;Math.random()<.5&&jeer(g,.75)}}else z.d=0;
if(g.t<z.n)return;const w=s.T[H].score-s.T[1-H].score;let n;if(z.after){z.after=false;n=pick(g,["song1","song2"])}else if(s.min>78&&w>0)n=pick(g,["viking","song1"]);else if(w<0)n=pick(g,["drum","song2","drum"]);else n=pick(g,["drum","song1","song2","viking"]);if(!big(g,n,g.ph==="walk"?1.15:1))z.n=g.t+6}
