/* Havodan kelgan to'pni tinchitish: ko'krak, son, oyoq uchi. To'p yo'li sim.js havo() da, tana shu yo'lga moslanadi.
   q.cu — to'p olinganidan beri o'tgan vaqt; to'p tanaga ~.1 soniyada tegadi */
import*as T from"three";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const ea=new T.Euler,qa=new T.Quaternion,iq=new T.Quaternion,bl=new T.Vector3,e=(x,y=0,z=0)=>qa.setFromEuler(ea.set(x,y,z));
const set=(o,k,w,x,y=0,z=0)=>w>0&&o.q[k].slerp(e(x,y,z),cl(w)),add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z)),bend=(o,k,x)=>o.q[k].multiply(e(x));
export const HAVO={chest:.62,thigh:.56,toe:.4};
const hug=(o,w,x,z,f)=>{set(o,3,w,x,0,-z);set(o,4,w,f);set(o,5,w,x,0,z);set(o,6,w,f)};
export function havodan(o,s,q,ball,R){const D=HAVO[q.cue];
/* to'p uchib kelyapti: qo'llar ochiladi, tana to'pga to'g'rilanadi */
const pr=!q.act&&!q.cue?cl(q.kut||0):0;s.kw=(s.kw||0)+(pr-(s.kw||0))*.2;if(s.kw>.02&&!q.act){const w=s.kw;hug(o,w*.55,-.3,.75,-.75);add(o,1,-.07*w);add(o,2,-.12*w);o.p.y-=.03*w}
if(!D||q.act)return;const t=q.cu,i_=ss(t/.1),o_=1-ss((t-D+.14)/.14),w=i_*o_,hit=t<.1?0:Math.exp(-(t-.1)*9),dn=ss((t-.14)/.26);
/* to'pning tanaga nisbatan joyi */let by=.9,bz=.4,bx=0;if(ball){iq.copy(R.quaternion).invert();bl.copy(ball.position).sub(R.position).applyQuaternion(iq).divideScalar(R.scale.x);bx=bl.x;by=bl.y;bz=bl.z}
add(o,2,(.2+.5*dn)*w,cl(bx,-.3,.3)*w,0);
if(q.cue==="chest"){/* ko'krak to'pga ochiladi, tegishda ichga tortiladi va tizza yumshaydi, keyin to'p ustiga egiladi */const op=w*(1-dn);add(o,0,-.1*op);add(o,1,-.3*op+.2*hit*w+.34*dn*w);add(o,2,.12*op);hug(o,w*lerp(.95,.55,dn),lerp(.25,-.3,dn),lerp(1.15,.7,dn),lerp(-.95,-.6,dn));const k=w*(.16+.34*hit);bend(o,8,k);bend(o,10,k);add(o,7,-k*.55);add(o,9,-k*.45);o.p.y-=.03*w+.06*hit*w;o.p.z-=.05*hit*w}
else if(q.cue==="thigh"){/* son to'p ostiga ko'tariladi, tegishda pasayadi */const r=q.rf?[7,8,9,10]:[9,10,7,8],g=q.rf?-1:1,u=i_*(1-ss((t-.2)/.2));const a=lerp(-1.02,-1.5,cl((by-.78)/.22));set(o,r[0],u,a+.34*hit*cl((t-.1)*30),0,g*.1);set(o,r[1],u,1.35);bend(o,r[3],.18*w);add(o,r[2],-.1*w);add(o,1,-.08*u+.2*dn*w);hug(o,w*.8,-.25,1,-.55);o.p.y-=.035*w+.03*hit*w}
else{/* oyoq uchi: to'pni havoda kutib oladi va u bilan birga yerga tushadi (oyoq feet.js da to'pga olib boriladi) */const r=q.rf?[7,8,9,10]:[9,10,7,8],u=i_*(1-ss((t-.26)/.12));set(o,r[0],u*.9,-.85,0,q.rf?-.06:.06);set(o,r[1],u*.9,.55);bend(o,r[3],.26*w);add(o,r[2],-.13*w);add(o,1,.14*w);hug(o,w*.75,-.15,.9,-.5);o.p.y-=.055*w}}
