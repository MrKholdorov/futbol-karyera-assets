/* Jismoniy kurashning ko'rinishi: turtkidan butun tana tebranadi, podkat ustidan bir oyoqlab oshib o'tiladi,
   katta tezlikda yiqilgan futbolchi yelkasi orqali dumalab turib ketadi. O'qlar: +z oldinga, +x chap yelka tomonda. */
import*as T from"three";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const ea=new T.Euler,qa=new T.Quaternion,ax=new T.Vector3,e=(x,y=0,z=0)=>qa.setFromEuler(ea.set(x,y,z));
const set=(o,k,w,x,y=0,z=0)=>w>0&&o.q[k].slerp(e(x,y,z),cl(w)),add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z)),bend=(o,k,x)=>o.q[k].multiply(e(x));
/* Tebranish: oyoq ostidagi nuqtadan og'adigan teskari mayatnik. Turtki burchak tezligini beradi, tana bir necha qadamda muvozanatni topadi.
   Natija s.kp (old-orqa) va s.kr (yon) — butun tananing og'ishi, qo'l va oyoq shu og'ishga javob beradi */
export function chayqal(o,s,q,dt,off){const K=s.K||(s.K={x:0,z:0,a:0,b:0,p:0,n:0});const st=q.stm||0;
if(q.cut||off){K.x=K.z=K.a=K.b=0;K.p=st;s.kp=s.kr=0;return}
if(dt>0){if(st>K.p+.1){const L=cl((st-.3)/.48),J=.9+2.1*L,sn=Math.sin(s.yaw),cs=Math.cos(s.yaw),r=q.rv;let x=-(s.sg||1)*.9,z=.2;if(r&&r.d<1.8){const X=r.x*cs-r.z*sn,Z=r.x*sn+r.z*cs,n=Math.hypot(X,Z)||1;x=-X/n;z=-Z/n}else x=-x;
K.a+=x*J;K.b+=z*J*(z>0?1:.7);K.n=0}K.p=st;K.n+=dt;
const w2=52,c=3.9+2.2*cl(K.n/.8);for(let g=Math.min(4,Math.ceil(dt/.012)),h=dt/(g||1);g>0;g--){K.a+=(-w2*K.x-c*K.a)*h;K.b+=(-w2*K.z-c*K.b)*h;K.x+=K.a*h;K.z+=K.b*h}}
const x=cl(K.x,-.36,.36),z=cl(K.z,-.3,.36),a=Math.hypot(x,z);s.kp=z*.8;s.kr=-x*.8;if(a<.008)return;
/* gavda og'ishga qarshi bukiladi, bosh tik qoladi */add(o,1,-z*.35,0,x*.55);add(o,2,-z*.45,0,x*.35);
const w=cl(a*3.4),v=cl(Math.hypot(K.a,K.b)*.3),run=cl(q.v/5);
/* og'gan tomonga teskari qo'l balandga ko'tariladi, ikkinchisi pastroqda ochiladi */for(const g of[-1,1]){const A=g<0?3:5,up=cl(-g*x*4),f=cl(z*3)-cl(-z*3);set(o,A,w*.8,-.35-.35*f+.25*g*v,0,g*(.75+.75*up));set(o,A+1,w*.75,-.55-.35*(1-up))}
/* og'gan tomondagi oyoq keng qadam qo'yib tutib qoladi */const h=x>=0?9:7,wd=cl(Math.abs(x)*3.2);add(o,h,-.18*wd*(1-run*.5),0,Math.sign(x)*.5*wd);bend(o,h+1,.35*wd);bend(o,h===9?8:10,.22*w);o.p.y-=.07*w}
/* Podkat ustidan: oldingi oyoq tizzasi ko'kragiga, orqadagisi yonga yig'ilib oshib o'tadi, tushganda tizza zarbni yumshatadi */
export const SAKR=.46;
export function oshish(o,s,q,dt){const on=q.cue==="hop"&&!q.act;if(on&&!s.ho){s.ho=1;/* ayni paytda oldinga chiqayotgan oyoq yetakchi bo'ladi */const z=k=>ax.set(0,-1,0).applyQuaternion(o.q[k]).z;s.hl=z(9)>=z(7)?9:7;s.hs=q.v<1.8?1:0}
if(!on){if(s.ho){s.ho=0;s.hd=.26}if(s.hd>0){s.hd-=dt;const u=Math.sin(PI*cl(s.hd/.26));o.p.y-=.085*u;bend(o,8,.3*u);bend(o,10,.3*u);add(o,7,-.14*u);add(o,9,-.14*u);add(o,1,.13*u);add(o,2,-.1*u)}return}
const t=cl(q.cu/SAKR),u=Math.sin(PI*t),up=ss(t/.2)*(1-ss((t-.82)/.18));if(s.hs){/* joyida sakrash (devorda) */o.p.y+=.36*u;for(const k of[7,9]){set(o,k,u*.8,-.45,0,k<9?-.06:.06);set(o,k+1,u*.8,.75)}add(o,1,.1*u);return}
const L=s.hl,R=16-L,g=L===9?1:-1,A=L===9?5:3,B=8-A;o.p.y+=.4*Math.pow(u,.85);
/* yetakchi oyoq: ko'tariladi, oldinga yoziladi */const a=ss((t-.45)/.45);set(o,L,up*.95,lerp(-1.62,-.72,a),0,g*.06);set(o,L+1,up*.95,lerp(1.35,.3,a));set(o,L===9?12:11,up*.8,-.15);
/* orqadagi oyoq: itaradi, keyin yonga yig'ilib o'tadi */const b=ss((t-.18)/.3),c=ss((t-.66)/.34);set(o,R,up*.95,lerp(lerp(.62,-.45,b),-.25,c),0,-g*lerp(.08,.72,b*(1-c)));set(o,R+1,up*.95,lerp(lerp(.35,1.85,b),.95,c));
/* gavda oldinga, qarama-qarshi qo'l oldinda, ikkinchisi yonda */add(o,0,.12*u);add(o,1,.24*u,-g*.16*u,0);add(o,2,-.24*u,g*.1*u,0);set(o,B,up*.85,-1.05,0,-g*.45);set(o,B+1,up*.85,-.7);set(o,A,up*.85,.25,0,g*1.05);set(o,A+1,up*.85,-.65)}
/* Yelka orqali dumalash: qo'l yerga tegadi, yelka, bel, keyin oyoqqa turib yuguradi */
export const DUM=.95;export const dumal=q=>q.act==="fall"&&q.ad<1.05;
const qR=new T.Quaternion,qT=new T.Quaternion;
export function dumala(o,q,g){const t=q.at,A=q.ad,fl=ss(t/.13),out=ss((t-A+.27)/.27),W=fl*(1-out),m=(k,x,y=0,z=0)=>set(o,k,W,x,y,z);if(W<=0)return;
/* aylanish: egilish, yelkada yumalash, cho'kka holat */const r=t<.17?1.25*ss(t/.17):lerp(1.25,PI*2+.28,ss((t-.17)/.44)*.55+.45*cl((t-.17)/.44)),di=ss(t/.17)*(1-ss((t-.45)/.16)),tu=ss((t-.13)/.13)*(1-ss((t-.56)/.14)),dn=ss((t-.5)/.12);
ax.set(1,0,0);qR.setFromAxisAngle(ax,r);qT.setFromEuler(ea.set(0,g*.5*di,-g*.34*di));qR.premultiply(qT);if(W>.995)o.q[0].copy(qR);else{if(r>PI){qR.setFromAxisAngle(ax,r-PI*2).premultiply(qT)}o.q[0].slerp(qR,W)}
const y=t<.17?lerp(.84,.46,ss(t/.17)):lerp(lerp(.46,.13,ss((t-.19)/.15)),.53,ss((t-.45)/.17));o.p.y=lerp(o.p.y,y,W);o.p.x*=1-W;o.p.z*=1-W;
m(1,lerp(.15,.95,tu)*(1-.45*dn));m(2,lerp(.1,.75,tu)*(1-dn)-.25*dn);
/* oyoqlar: biri itaradi, ikkalasi ko'krakka yig'iladi, keyin bir-birining ortidan yerga */const n=g>0?[7,8,9,10]:[9,10,7,8];m(n[0],lerp(lerp(.5,-1.75,tu),-1.5,dn),0,g>0?-.1:.1);m(n[1],lerp(lerp(.25,1.9,tu),1.45,dn));m(n[2],lerp(lerp(-.5,-2,tu),-.75,dn),0,g>0?.1:-.1);m(n[3],lerp(lerp(.7,2.05,tu),1.75,dn));m(11,.3);m(12,.3);
/* qo'llar: yerga uzatiladi, tizzani quchadi, turishda oldinga */const h=g>0?[3,4,5,6]:[5,6,3,4],d=g>0?-1:1;m(h[0],lerp(lerp(-1.9,-.95,tu),-.8,dn),0,d*.3);m(h[1],lerp(lerp(-.35,-1.45,tu),-.6,dn));m(h[2],lerp(lerp(-1.6,-1,tu),-.3,dn),0,-d*.45);m(h[3],lerp(lerp(-.5,-1.35,tu),-.9,dn))}
