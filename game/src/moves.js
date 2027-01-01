/* Haqiqiy yozuvlardan harakat tanlash: keskin to'xtash, joyidan qo'zg'alish, burilib ketish, yonga siljish, orqaga yurish.
   Va jismoniy kurash: turtki prujina kabi tanaga o'tadi, qo'l raqib yelkasiga tiraladi. */
import*as T from"three";import{O as OL}from"./suyak.js";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,wr=a=>Math.atan2(Math.sin(a),Math.cos(a));
const ea=new T.Euler,qa=new T.Quaternion,qb=new T.Quaternion,qc=new T.Quaternion,V=()=>new T.Vector3,v1=V(),v2=V(),DN=new T.Vector3(0,-1,0),e=(x,y=0,z=0)=>qa.setFromEuler(ea.set(x,y,z));
/* boshlanish: qaysi oyoq oldinda bo'lsa, o'shanga mos (ko'zguli yoki oddiy) yozuv olinadi */
const SW={7:9,8:10,9:7,10:8},MQ=[7,8,9,10];
function side(s,P,samp,n,t){samp(n,t,P);let a=0,b=0;for(const k of MQ){const q=s.o.q[k];a+=1-Math.abs(P.q[k].dot(q));const m=P.q[SW[k]];b+=1-Math.abs(m.x*q.x-m.y*q.y-m.z*q.z+m.w*q.w)}return b<a}
export function plan(s,q,dt,k,C,P,samp,match,i){
/* zarbadan keyin oyoq havoda qotib qolmaydi: yozuvning oxirgi, sekin qismi kesiladi */{const K=s.kick;if(K&&K.lv&&K.k===undefined){K.k=C[K.n].k;if(K.n!=="k3")K.e=Math.min(K.e,K.k+.29)}}
const vh=Math.atan2(q.vx,q.vy),v=q.v,pv=s.v_??v;if(dt<=0)return;const jm=q.cut||s.jmp||Math.abs(v-pv)>4;
const z=Math.min(1,dt*20),dv=jm?0:(v-pv)/dt,om=jm||v<1.2||pv<1.2?0:cl(wr(vh-(s.vh??vh))/dt,-18,18);s.dc=(s.dc||0)+(cl(dv,-45,45)-(s.dc||0))*z;s.om=(s.om||0)+(om-(s.om||0))*z;s.v_=v;s.vh=vh;s.slow=v<1?(s.slow||0)+dt:v>2.2?0:s.slow||0;s.mr=(s.mr||0)-dt;s.pk=v>(s.pk||0)?v:Math.max(v,s.pk-dt*5);
/* yo'nalish: tana to'pga qaragan holda yonga yoki orqaga */
const rel=wr(vh-q.f),ar=Math.abs(rel);s.rel=rel;s.lt_=(s.lt_||0)+dt;const L0=s.loc||"f",can=(!k||k==="tackle")&&!q.cue&&q.tk==null&&!q.hold&&!q.att&&v>.55;
let L=!can||v>5.4?"f":ar>(L0==="b"?2.15:2.45)?"b":ar>(L0==="s"?.62:.85)&&v<4.9?"s":"f";/* joyidan otilganda yonlab siljimaydi: tana burilib, qisqa qadam bilan chopib ketadi */if(L==="s"&&i%11&&(s.dc>(L0==="s"?9:5.5)))L="f";const g=Math.sign(rel)||1;
if(L!==L0||L==="s"&&g!==s.lg){if(s.lt_>.16||!can){s.loc=L;s.lg=g;s.lt_=0;if(L!=="f")s.q2=0;else if(L0!=="f"&&v>1.2)match(s)}}else s.loc=L;
/* bir martalik harakatlar */
let m=s.mv;const ok=!k&&!q.hold&&!q.att&&!jm&&!s.kick&&(!q.cue||q.cue==="turn")&&!(q.sh>.25)&&!(q.stm>0);
if(m){const c=C[m.n],e_=(c.n-1)/c.fps;if(!ok)m=s.mv=null;
else if(m.n[0]==="s"){/* to'xtash: yozuv vaqti haqiqiy tezlikka bog'lanadi */const S=c.s,r=v*S[0]/Math.max(S[0],m.v0);let j=0;while(j<S.length-1&&S[j]>r)j++;const tm=j/c.fps;m.t=v<.35?m.t+dt*1.15:cl(tm,m.t+dt*.55,m.t+dt*2.3);if(s.dc>-2&&v>1.6)m.h=(m.h||0)+dt;else m.h=0;if(m.h>.07||s.dc>7||m.t>=(m.n==="stop"?.9:1.15)||v>m.v0+.6){m=s.mv=null;if(v>1.2)match(s)}}
else{m.t+=dt*m.r;if(m.t>=m.e||v<.5||s.dc<-14){m=s.mv=null;if(v>1.2)match(s)}}}
if(!m&&ok&&s.loc==="f"&&s.mr<=0){const lat=s.om*v;
if(Math.abs(lat)>11.5&&v>2.2&&Math.abs(s.om)>1.5){const n=i%2?"cutL":"cutL2";m={n,t:.2,e:.7,r:lerp(1.25,1.75,cl((v-2.5)/5)),mir:lat<0}}
else if(s.dc<-7.5&&v>1.4&&s.pk>3.4&&v<s.pk*.86&&Math.abs(s.om)<3){const n="stop";const S=C[n].s;let j=0;while(j<S.length-1&&S[j]>v)j++;const t=Math.max(0,j/C[n].fps-.05);m={n,t,v0:Math.max(pv,2.4)};s.pk=v;m.mir=side(s,P,samp,n,t)}
else if(s.dc>5.5&&v>.5&&v<3&&s.slow>.12&&q.tk==null){m={n:"go",t:.4,e:.98,r:1.6};m.mir=side(s,P,samp,"go",.46);s.slow=0}
if(m){s.nn=(s.nn||0)+1;m.id=s.nn;s.mv=m;s.mr=m.n==="go"?.5:.42}}}
/* yonga va orqaga yurish sikli; true qaytarsa poza tayyor */
export function strafe(s,v,dt,out,C,samp,mirror,P){if(s.loc==="s"){const c=C.shuf,d=c.n/c.fps;s.q2+=dt/d*Math.pow(v/c.v,.92);samp("shuf",0,out,s.q2);if(s.lg<0)mirror(out);const w=1-ss((v-.3)/1.7);if(w>.02){samp("ready",s.t,P);out.mix(P,w*.75)}return true}
if(s.loc==="b"){const c=C.back,d=c.n/c.fps;s.q2+=dt/d*Math.pow(v/c.v,.85);samp("back",0,out,s.q2);const w=cl((v-.8)/2.2);/* past turib, oldinga egilib chekinadi */out.p.y-=.085*w;out.q[1].premultiply(e(.34*w));out.q[2].premultiply(e(-.28*w));for(const z of[7,9])out.q[z].premultiply(e(-.36*w,0,(z<9?-1:1)*.1*w));for(const z of[8,10])out.q[z].multiply(e(.56*w));for(const z of[11,12])out.q[z].premultiply(e(-.16*w));for(const g of[-1,1]){const a=g<0?3:5;out.q[a].slerp(e(-.25,0,g*.55),.6*w);out.q[a+1].slerp(e(-.95),.6*w)}return true}return false}
/* qoldiq burchak: siljish yozuvi ~80 gradusga, orqaga yurish 180 ga mos */
export const resid=(s,C)=>s.loc==="s"?cl(wr(s.rel-s.lg*C.shuf.r),-.6,.6):s.loc==="b"?cl(wr(s.rel-PI),-.75,.75):0;
/* qo'l nishonga (ildizga nisbatan) cho'ziladi */
export function arm(o,m,x,y,z,w){const A=m<0?3:5;y-=OL.d*cl((y-o.p.y-.05)/.35);v1.set(x,y,z);v2.set(m*.215,OL.sh,0).applyQuaternion(o.q[1]).applyQuaternion(o.q[0]).add(o.p);v1.sub(v2);const L=v1.length();qc.copy(o.q[0]).multiply(o.q[1]).invert();v1.normalize().applyQuaternion(qc);if(v1.z<-.35){v1.z=-.35;v1.normalize()}qa.setFromUnitVectors(DN,v1);const b=Math.acos(cl(L/.6,.3,1));qa.multiply(qb.setFromEuler(ea.set(b*.9,0,0)));o.q[A].slerp(qa,w);o.q[A+1].slerp(qb.setFromEuler(ea.set(-b*1.85-.05,0,0)),w)}
/* yozuv va zarba pozalariga sayqal: gavda juda egilib ketmaydi, qo'llar yuzni to'smaydi */
function sayqal(o,s,q,k){const K=s.kick,A=(z,w,x,y,r,f)=>{o.q[z].slerp(e(x,y,r),w);o.q[z+1].slerp(e(f),w)};
/* zarba yakuni: qarshi qo'l ko'krak oldidan pastda o'tadi, zarba tomondagisi orqaga ketadi */
if(K&&K.lv&&K.k!==undefined&&(k==="shot"||k==="long")){const w=ss((K.t-K.k-.05)/.15),m=K.rf?-1:1;if(w>0){A(m>0?3:5,.72*w,-.65,0,-m*.12,-.7);A(m>0?5:3,.55*w,.55,0,m*.5,-.4)}}
/* joyidan otilish: gavda ~35 gradusdan oshmaydi, bosh oldinga qaraydi */
if(s.mv&&s.mv.n==="go"){const w=ss((s.mv.t-.48)/.16);o.q[0].premultiply(e(-.1*w));o.q[1].premultiply(e(-.34*w));o.q[2].premultiply(e(.2*w))}
/* ko'krak bilan qabul: orqaga yengil yoy, tizzalar yumshoq */
if(q.cue==="chest"&&!k){const u=Math.sin(PI*cl(q.cu/.5));o.q[1].premultiply(e(.36*u));o.q[2].premultiply(e(-.2*u));for(const z of[7,9])o.q[z].premultiply(e(-.14*u));for(const z of[8,10])o.q[z].multiply(e(.2*u));o.p.y-=.03*u}
/* podkat: sirpanish davomida gavda ochilib boradi, orqa qo'l maysada sudraladi, oldingi qo'l muvozanatda */
if(k==="slide"&&q.at<.75){const t=q.at,u=ss((t-.12)/.42)*(1-ss((t-.6)/.15)),j=Math.sin(t*31)*.025*u;o.q[1].premultiply(e(.17*u+j,-.2*u,0));o.q[2].premultiply(e(-.1*u-j,.16*u,0));o.q[3].premultiply(e(.22*u,0,-.12*u));o.q[5].premultiply(e(.12*u,0,.1*u))}
/* bosh bilan zarba: bel bukilmaydi, bo'yin va ko'krak uradi, ko'z to'pda */
if(k==="head"&&s.hj){const h=Math.sin(PI*cl((q.at-.2)/.23)),j=s.hj.j;o.q[1].premultiply(e((j?-.12:-.4)*h));o.q[2].premultiply(e(-.16*h));if(!j)for(const g of[-1,1]){const z=g<0?3:5;o.q[z].slerp(e(.35,0,g*.7),.8*h);o.q[z+1].slerp(e(-1),.8*h)}}
/* to'p olish: qarama-qarshi yelka oldinga chiqadi */
if(k==="tackle"){const u=Math.sin(PI*cl(q.at/.45)),m=q.rf?-1:1;o.q[1].premultiply(e(.14*u,m*.3*u,0));o.q[2].premultiply(e(.06*u,-m*.22*u,0));A(m>0?3:5,.7*u,-.75,0,-m*.4,-.75);A(m>0?5:3,.7*u,.4,0,m*.75,-.5)}}
/* rv: eng yaqin raqib {x,z: dunyo farqi, d: masofa, c: yaqinlashish tezligi} */
export function body(o,s,q,dt,k,sc,off){sayqal(o,s,q,k);const r=q.rv,H=s.H||(s.H={x:0,z:0,a:0,b:0,w:0,sd:1,p:0,c:0});const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw);let lx=0,lz=0;if(r){lx=(r.x*cs-r.z*sn)/sc;lz=(r.x*sn+r.z*cs)/sc}
const n=Math.hypot(lx,lz)||1,st=q.stm||0;H.c-=dt;
if(dt>0&&!off&&r){/* turtki: raqibdan teskari tomonga */let J=0;if(st>(H.p||0)+.1)J=2.2+5*cl((st-.3)/.48);else if(r.d<.82&&r.c>1.6&&H.c<=0)J=Math.min(3.4,r.c*.75);if(J){H.c=.55;H.a-=lx/n*J;H.b-=lz/n*J;H.dx=lx/n;H.dz=lz/n}}H.p=st;
if(q.cut){H.x=H.z=H.a=H.b=H.w=0}for(let g=Math.min(4,Math.ceil(dt/.012)),h=dt/(g||1);g>0;g--){H.a+=(-120*H.x-12.5*H.a)*h;H.b+=(-120*H.z-12.5*H.b)*h;H.x+=H.a*h;H.z+=H.b*h}
/* yelkama-yelka: raqib tomonga suyanadi, yaqin qo'l uni ushlab turadi */
const du=Math.abs(q.du||0),bt=!off&&r&&r.d<1.2&&lz>-.75*n&&(du>.08||q.sh>.1)?Math.max(cl(du*1.4),q.sh||0):0;H.w+=(bt-H.w)*Math.min(1,dt*(bt>H.w?11:6));if(off){H.w=0;return}
if(H.w>.03&&r){const w=H.w,g=lx>=0?1:-1;if(bt>.3&&Math.abs(lx)>.12)H.sd=g;const m=H.sd,ln=cl(Math.abs(lx)/n);
o.q[0].premultiply(e(.05*w,0,-m*.21*ln*w));o.q[1].premultiply(e(.13*w,m*.16*ln*w,-m*.14*ln*w));o.q[2].premultiply(e(-.06*w,0,m*.26*ln*w));o.p.y-=.05*w;
const D=Math.max(.24,n-.2);arm(o,m,lx/n*D+(-lz/n)*.03,o.p.y+.36,lz/n*D+.05,w*.9);const z=m>0?3:5;o.q[z].slerp(e(-.35,0,-m*.95),w*.55);o.q[z+1].slerp(e(-.75),w*.55)}
const a=Math.hypot(H.x,H.z);if(a>.006){const f=a>.5?.5/a:1,x=H.x*f,z=H.z*f;o.q[0].premultiply(e(z*.55,0,-x*.55));o.q[1].premultiply(e(z*.75,x*.5,-x*.75));o.q[2].premultiply(e(-z*.55,0,x*.5));const w=cl(a*2.6);o.p.y-=.05*w;/* muvozanat uchun qo'llar ochiladi, oyoq turtki tomonga qadam qo'yadi */for(const g of[-1,1]){const A=g<0?3:5;if(!(H.w>.3&&g===H.sd)){o.q[A].slerp(e(-.3-z,0,g*1.05),w*.6);o.q[A+1].slerp(e(-.6),w*.6)}}const h=x>=0?9:7;o.q[h].premultiply(e(-z*.7,0,x*.95));o.q[h+1].multiply(e(.25*w))}}
/* yiqilish yo'nalishi: orqadan turtilsa oldinga, oldindan bo'lsa orqaga, yondan bo'lsa yonboshga. 1 orqaga, 2 yonga, 3 oldinga */
export function fallDir(s,q){const r=q.rv;let n=null,g=0;if(r&&r.d<2){const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw),x=r.x*cs-r.z*sn,z=r.x*sn+r.z*cs;n=z<-Math.abs(x)*.9?3:z>Math.abs(x)*1.1?1:2;g=x>=0?-1:1}s.fc=(s.fc||0)+1;if(n===null)n=1+((q.aid||0)+s.fc)%3;s.fn=n;s.fg=g}
