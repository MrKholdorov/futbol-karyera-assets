/* Darvozabon: turish holati, uloqtirishning uch turi va sakrashga tayyorlanish. Barchasi asl, kod bilan yozilgan pozalar.
   O'lchovlar biomexanika ishlaridan: kutish holatida tizza ~62, tos ~63 gradus bukiladi, sakrashdan oldin to'p tomondagi oyoq qisqa kuch qadamini tashlaydi. */
import*as T from"three";import{yer}from"./aksh.js";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,ea=new T.Euler,q1=new T.Quaternion;
const e=(x,y=0,z=0)=>q1.setFromEuler(ea.set(x,y,z)),set=(o,k,w,x,y=0,z=0)=>{w>.001&&o.q[k].slerp(e(x,y,z),cl(w))},add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z));
/* past turish: w kuch (0..1), v yonga yurish tezligi, t vaqt */
export function past(o,w,t,v=0){if(w<.02)return;const b=Math.sin(t*5.2)*.5+.5,k=w*(1-cl(v/3.2)*.75);o.p.y=lerp(o.p.y,.735+.014*b,k*.95);set(o,0,k,.2);set(o,1,k*.95,.42,0,0);set(o,2,k*.9,-.5);for(const g of[-1,1]){const l=g<0?7:9,a=g<0?3:5;set(o,l,k*.95,-.86-.03*b,g*.12,g*.2);set(o,l+1,k*.95,1.02+.05*b);set(o,g<0?11:12,k*.9,-.34,0,-g*.17);const m=w*.92;set(o,a,m,-.72-.04*b,0,g*.5);set(o,a+1,m,-.95+.06*b)}if(k>.2)yer(o)}
/* sakrash oldidan cho'kish va kuch qadami: pr 0..1, dir tomoni, far uzoqligi 0..1 */
export function kuchq(o,pr,dir,far,low){const c=Math.sin(PI*cl(pr/.44)),st=Math.sin(PI*cl((pr-.02)/.5))*far;if(c>.01){for(const g of[-1,1]){const l=g<0?7:9,n=g===dir;set(o,l,c*.75,n?-.62:-.95,0,g*(n?.34+.3*far:.2));set(o,l+1,c*.75,n?.78:1.25);set(o,g<0?11:12,c*.7,-.3,0,-g*.16)}o.p.y=lerp(o.p.y,.7-.08*low,c*.8);add(o,1,.2*c,0,-dir*.12*c)}
if(st>.01)o.p.x+=dir*.24*st;yer(o)}
/* uloqtirish. k: roll dumalatish, jav elkadan tez, over uzoqqa baland. u: otishgacha 0..1, f: keyingi soniyalar */
const mix3=(a,b,c,u,v)=>{const x=a+(b-a)*u;return x+(c-x)*v};
export function otishT(o,q){const w=Math.max(.1,q.w),t=q.at,u=t/w,f=Math.max(0,t-w),k=q.sk,on=ss(t/.12),off=1-ss((f-.1)/.24),W=on*off,m=(i,x,y=0,z=0,p=1)=>set(o,i,W*p,x,y,z);
if(k==="roll"){/* oldinga keng qadam, tizza yerga yaqin, qo'l pastdan dumalatadi */const d=ss(u*1.25),r=ss(f/.16);o.p.y=lerp(o.p.y,lerp(.82,.56,d),W);o.p.z=lerp(o.p.z,.1*d,W);m(0,.3*d,0,0);m(1,.72*d+.06*r,mix3(-.1,-.32,.2,ss(u*2),ss((u-.5)*2)),0);m(2,-.62*d);m(9,-1.32*d,0,.1);m(10,1.42*d);m(12,-.36*d);m(7,.34*d,0,-.1);m(8,.95*d);m(11,.55*d)}
else if(k==="over"){/* yon turadi, qo'l orqadan katta aylana bilan tepadan o'tadi, oyoq almashadi */const a=ss(u*1.7),b=ss((u-.5)/.5),r=ss(f/.2);m(0,.06*b,0,0);m(1,mix3(-.12,-.2,.38,a,b),mix3(-.35,-.72,.42,a,b),mix3(0,.16,-.06,a,b));m(2,mix3(0,.05,-.3,a,b),mix3(.3,.62,-.25,a,b));m(9,mix3(-.3,-.78,-.5,a,b),0,.1);m(10,mix3(.2,.62,.34,a,b));m(7,mix3(.05,.1,.42,a,b),0,-.12);m(8,mix3(.2,.32,.6,a,b)+.3*r);m(11,.4*b);o.p.y=lerp(o.p.y,lerp(.82,.76,Math.max(a*.6,b)),W)}
else{/* jav: quloq yonidan, tirsak oldinda, tez */const a=ss(u*1.8),b=ss((u-.45)/.55);m(0,.05*b);m(1,mix3(-.05,-.16,.34,a,b),mix3(-.2,-.5,.34,a,b),0);m(2,mix3(0,0,-.28,a,b),mix3(.18,.42,-.2,a,b));m(9,mix3(-.25,-.68,-.55,a,b),0,.08);m(10,mix3(.2,.5,.5,a,b));m(7,mix3(.05,.12,.34,a,b),0,-.1);m(8,mix3(.2,.3,.45,a,b));m(11,.35*b);o.p.y=lerp(o.p.y,.78,W)}
yer(o)}
/* qo'l burchaklari: otayotgan qo'l [yelka x, y, z, tirsak], ikkinchi qo'l shu tartibda */
export function otishQ(k,u,f){const r=ss(f/.18);if(k==="roll"){const a=ss(u*2),b=ss((u-.48)/.52);return[[mix3(-.5,.95,-1,a,b)-.35*r,0,-.1,mix3(-.9,-.12,-.06,a,b)-.3*r],[mix3(-.9,-.35,.35,a,b),0,.35,-.7+.35*b]]}
if(k==="over"){/* pastdan orqaga, keyin tepadan oldinga: burchak uzluksiz */const a=ss(u*2.1),b=ss((u-.4)/.6);return[[mix3(-.6,1.35,3.02,a,b)+1.6*r,0,mix3(-.1,-.55,-.18,a,b),mix3(-1.1,-.18,-.08,a,b)-.3*r],[mix3(-.8,-1.55,.45,a,b),0,mix3(.15,.35,.4,a,b),mix3(-.9,-.15,-.8,a,b)]]}
const a=ss(u*2),b=ss((u-.45)/.55);return[[mix3(-1.1,-1.95,-2.2,a,b)+1*r,0,mix3(-.15,-.62,-.2,a,b),mix3(-1.3,-2.05,-.18,a,b)-.25*r],[mix3(-.8,-1.35,.25,a,b),0,mix3(.1,.25,.35,a,b),mix3(-.8,-.35,-.95,a,b)]]}
