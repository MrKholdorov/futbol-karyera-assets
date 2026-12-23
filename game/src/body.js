/* Tana dinamikasi: harakatlarni tezligini saqlab ulash, tormoz, burilish, qabul, qoqilish, yiqilish, darvozabon turlari.
   o.q: 0 tos,1 gavda,2 bosh,3-4 chap qo'l,5-6 o'ng qo'l,7-8 chap oyoq,9-10 o'ng oyoq,11-12 kaftlar */
import*as T from"three";import{gkx}from"./aksh.js";
const N=13,PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const ea=new T.Euler,qa=new T.Quaternion,qb=new T.Quaternion,e=(x,y=0,z=0)=>qa.setFromEuler(ea.set(x,y,z)),V=()=>new T.Vector3,v1=V(),v2=V(),Y=new T.Vector3(0,1,0);
const set=(o,k,w,x,y=0,z=0)=>o.q[k].slerp(e(x,y,z),cl(w)),add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z)),bend=(o,k,x)=>o.q[k].multiply(e(x));
const bell=(t,a,b)=>t<=a||t>=b?0:Math.sin(PI*(t-a)/(b-a));
/* aylanish farqi vektor ko'rinishida */
function rv(a,b,out){qb.copy(b).invert().premultiply(a);if(qb.w<0){qb.x=-qb.x;qb.y=-qb.y;qb.z=-qb.z;qb.w=-qb.w}const n=Math.hypot(qb.x,qb.y,qb.z);if(n<1e-6)return out.set(0,0,0);const k=2*Math.atan2(n,qb.w)/n;return out.set(qb.x*k,qb.y*k,qb.z*k)}
const cap=(v,m)=>{const l=v.length();return l>m?v.multiplyScalar(m/l):v};
/* Inersiya bilan ulash: eski harakatning holati va tezligi yangisiga silliq so'nib o'tadi, hech narsa muzlamaydi */
export function blend(s,o,key,lam,dt,R,cut,nohop){let I=s.I;const mk=()=>Array.from({length:N},()=>new T.Quaternion);
if(!I)I=s.I={k:key,on:false,t:0,l:14,L0:mk(),L1:mk(),T0:mk(),x:Array.from({length:N},V),v:Array.from({length:N},V),w:Array.from({length:N},V),p0:V(),p1:V(),t0:V(),px:V(),pv:V(),pw:V(),r:V(),y:0,n:0};
if(cut||dt<=0&&!I.n){I.on=false;I.k=key;I.n=0}
/* kalit o'zgarmasa ham poza bir kadrda keskin sakrasa, shu yerdan silliq ulanadi */
let hop=0;if(I.n>1&&key===I.k&&dt>0&&!nohop){const c=Math.cos(Math.max(.4,dt*22)/2);for(let i=0;i<N;i++)if(Math.abs(o.q[i].dot(I.T0[i]))<c){hop=1;break}}
if(I.n>1&&(hop||key!==I.k)&&dt>0){if(hop)lam=Math.max(lam,18);I.on=true;I.t=0;I.l=lam;I.nv=1;for(let i=0;i<N;i++){cap(rv(I.L0[i],I.L1[i],I.w[i]).divideScalar(I.dt||dt),11);rv(I.L0[i],o.q[i],I.x[i])}
/* tos dunyodagi joyida qoladi (darvozabon turganda ildiz siljiydi) */
v1.copy(I.p0);const dx=I.r.x-R.position.x,dz=I.r.z-R.position.z;if(Math.hypot(dx,dz)>.35&&Math.hypot(dx,dz)<3){v2.copy(I.p0).applyAxisAngle(Y,I.y).multiplyScalar(R.scale.x);v2.x+=dx;v2.z+=dz;v2.divideScalar(R.scale.x).applyAxisAngle(Y,-s.yaw);v1.copy(v2);I.l=Math.min(lam,9)}
I.px.copy(v1).sub(o.p);cap(I.pw.copy(I.p0).sub(I.p1).divideScalar(I.dt||dt),2.5)}
else if(I.on&&dt>0){I.t+=dt;if(I.nv){I.nv=0;for(let i=0;i<N;i++){rv(o.q[i],I.T0[i],v1).divideScalar(dt);cap(I.v[i].copy(I.w[i]).sub(v1),11)}cap(I.pv.copy(I.pw).sub(v1.copy(o.p).sub(I.t0).divideScalar(dt)),2.5)}}
I.k=key;for(let i=0;i<N;i++)I.T0[i].copy(o.q[i]);I.t0.copy(o.p);
if(I.on){const l=I.l,E=Math.exp(-l*I.t),t=I.t;if(l*t>7)I.on=false;else{for(let i=0;i<N;i++){v1.copy(I.x[i]);if(!I.nv)v2.copy(I.v[i]).addScaledVector(I.x[i],l),v1.addScaledVector(v2,t);v1.multiplyScalar(E);const a=v1.length();if(a>1e-5)o.q[i].premultiply(qa.setFromAxisAngle(v1.divideScalar(a),a))}
v1.copy(I.px);if(!I.nv)v2.copy(I.pv).addScaledVector(I.px,l),v1.addScaledVector(v2,t);o.p.add(v1.multiplyScalar(E))}}
if(dt>0){for(let i=0;i<N;i++){I.L1[i].copy(I.L0[i]);I.L0[i].copy(o.q[i])}I.p1.copy(I.p0);I.p0.copy(o.p);I.r.copy(R.position);I.y=s.yaw;I.dt=dt;I.n++}}
/* Tormoz va keskin burilish: tos pastlaydi, tashqi oyoq keng tayanadi, gavda va bosh burilish tomonga qaraydi */
export function drive(o,s,q,fw,lt,dt,free){const v=q.v,B=free?cl((-fw-5)/13)*cl((v-1)/2.5):0,U=free?cl((Math.abs(lt)-5)/15)*cl((v-1.6)/2.6)*Math.sign(lt):0,S=free?cl((fw-5)/12)*cl((5.5-v)/3)*cl(v/.8):0;
const z=(n,x,r)=>s[n]=(s[n]||0)+(x-(s[n]||0))*Math.min(1,dt*r),br=z("br_",B,B>(s.br_||0)?15:8),tu=z("tu_",U,Math.abs(U)>Math.abs(s.tu_||0)?14:8),st=z("st_",S,10);
if(br>.02){/* oldingi oyoq to'g'rilanib tayanadi, orqadagisi bukiladi */v1.set(0,-1,0).applyQuaternion(o.q[7]);v2.set(0,-1,0).applyQuaternion(o.q[9]);const f=cl((v1.z-v2.z)*2.2+.5),A=(H,K,F,w)=>{add(o,H,lerp(.05,-.34,w)*br);bend(o,K,lerp(.5,-.05,w)*br);bend(o,F,lerp(0,-.22,w)*br)};A(7,8,11,f);A(9,10,12,1-f);o.p.y-=.075*br;add(o,1,-.13*br);add(o,2,.12*br);set(o,3,br*.5,-.1,0,-.75);set(o,4,br*.5,-.75);set(o,5,br*.5,-.1,0,.75);set(o,6,br*.5,-.75)}
const w=Math.abs(tu);if(w>.02){const g=Math.sign(tu),[H,K]=g>0?[7,8]:[9,10],[h,k]=g>0?[9,10]:[7,8];/* H tashqi oyoq */add(o,H,0,0,-g*.3*w);bend(o,K,.14*w);add(o,h,-.12*w,0,-g*.08*w);bend(o,k,.34*w);o.p.y-=.07*w;add(o,1,.1*w,g*.28*w,g*.09*w);add(o,2,0,g*.32*w,0);const[a,b]=g>0?[3,4]:[5,6],[c,d]=g>0?[5,6]:[3,4];set(o,a,w*.6,-.25,0,-g*1.05);set(o,b,w*.5,-.6);set(o,c,w*.45,.3,0,g*.45);set(o,d,w*.4,-1.05)}
if(st>.02){/* birinchi qadamlar: gavda oldinga, qo'llar kuchli */add(o,1,.16*st);add(o,2,-.14*st);o.p.y-=.035*st;for(const h of[7,9])add(o,h,-.12*st);for(const h of[8,10])bend(o,h,.14*st)}}
/* To'p qabul qilish: tovon osti, oyoq tashqarisi, cho'zilib olish */
export function recv(o,q){const u=bell(q.cu,-.04,.4),R=q.rf?-1:1,[H,K,F]=R>0?[9,10,12]:[7,8,11],[h,k]=R>0?[7,8]:[9,10],arm=w=>{set(o,3,w,-.2,0,-.8);set(o,4,w,-.6);set(o,5,w,-.2,0,.8);set(o,6,w,-.6)};
if(q.cue==="sole"){set(o,H,u*.95,-.95,0,R*.05);set(o,K,u*.95,.85);set(o,F,u*.8,-.28);bend(o,k,.22*u);add(o,h,-.1*u);o.p.y-=.05*u;add(o,1,.12*u);add(o,2,.22*u);arm(u*.6)}
else if(q.cue==="out"){const c=q.cs||1;set(o,H,u*.85,-.5,-R*.35,R*.42);set(o,K,u*.8,.5);bend(o,k,.3*u);o.p.y-=.085*u;add(o,1,.1*u,-c*.25*u,c*.14*u);arm(u*.7)}
else if(q.cue==="reach"){set(o,H,u*.95,-.95,R*.25,R*.3);set(o,K,u*.95,.1);set(o,F,u*.7,-.1);set(o,h,u*.7,.1,0,-R*.12);set(o,k,u*.75,1.05);o.p.y-=.2*u;add(o,1,.12*u,-R*.2*u,0);add(o,2,.1*u);arm(u*.9)}}
/* Turtilib muvozanat yo'qotish: oldinga qoqilish, yonga tentirash, burilib ketish */
export function trip(o,s,q,i){if(q.stm>(s.pstm||0)+.1){s.sn=(s.sn||0)+1;const r=q.rv;let sv=(i+(q.aid||0)+s.sn)%3,g_=0;if(r&&r.d<1.7){/* turtki qayerdan kelgan bo'lsa, o'shandan teskari tomonga tentiraydi */const n=Math.sin(s.yaw),c=Math.cos(s.yaw),x=r.x*c-r.z*n,z=r.x*n+r.z*c;sv=z<-Math.abs(x)*.8?0:z>Math.abs(x)*1.2?3:s.sn%3?1:2;g_=x>=0?1:-1}s.sv=sv;s.sg=g_?-g_:Math.abs(q.du)>.05?-Math.sign(q.du):s.sn%2?1:-1}s.pstm=q.stm;s.tw=0;if(!(q.stm>0))return;const t=1-cl(q.stm/.55),u=Math.sin(PI*t),c=Math.sin(t*PI*3),g=s.sg||1,n=s.sv||0;
if(n===0){add(o,1,.52*u);add(o,2,-.3*u);set(o,3,u*.8,-1.15,0,-.45);set(o,4,u*.7,-.5);set(o,5,u*.8,-1.0,0,.5);set(o,6,u*.7,-.6);add(o,7,-.3*u*Math.max(0,c));add(o,9,-.3*u*Math.max(0,-c));o.p.y-=.08*u}
else if(n===3){/* oldindan urilish: orqaga tisariladi */add(o,0,-.2*u);add(o,1,-.24*u);add(o,2,.34*u);set(o,3,u*.85,-1,0,-.6);set(o,4,u*.7,-.55);set(o,5,u*.85,-.9,0,.65);set(o,6,u*.7,-.6);add(o,7,.4*u*Math.max(0,c));add(o,9,.4*u*Math.max(0,-c));bend(o,8,.2*u);bend(o,10,.2*u);o.p.y-=.07*u}
else if(n===1){add(o,0,0,0,-g*.24*u);add(o,1,.12*u,0,-g*.2*u);const[H,K,a,b]=g>0?[9,10,3,4]:[7,8,5,6];add(o,H,-.1*u,0,g*.42*u);bend(o,K,.3*u);set(o,a,u*.9,-.2,0,-g*1.35);set(o,b,u*.7,-.45);o.p.y-=.075*u}
else{s.tw=g*.75*u;add(o,1,.22*u,g*.55*u,g*.12*u);set(o,3,u*.8,-.15,0,-1.2);set(o,4,u*.7,-.5);set(o,5,u*.8,-.25,0,1.15);set(o,6,u*.7,-.5);o.p.y-=.07*u;bend(o,8,.22*u);bend(o,10,.22*u)}}
/* Yiqilish: 1 orqaga o'tirib qolish, 2 yonboshga sirpanib tushish. (0 oldinga: mocap.js ichida) */
export function tumble(o,q,n,g){const t=q.at,A=Math.max(1,q.ad||1.3),up=ss((t-A+.6)/.6),w=ss(t/.3)*(1-up),rise=ss((t-A+.6)/.32)*(1-ss((t-A+.22)/.22)),m=(k,x,y=0,z=0)=>o.q[k].slerp(e(x,y,z),w),lie=ss((t-.3)/.4)*(A>2?1:.35),rk=A>2?Math.sin(t*4.5)*.07*lie:0;o.p.x*=1-w;o.p.z*=1-w;
if(n===1){o.p.y=lerp(o.p.y,.17,w);m(0,-.5-.35*lie+rk);m(1,.22+.25*lie);m(2,.2);m(3,.95,0,-.42);m(4,-.12);m(5,.95,0,.42);m(6,-.12);m(7,-1.55-.2*lie,0,-.14);m(8,1.25+.3*lie);m(9,-1.12-.35*lie*(A>2?1:0),0,.16);m(10,.42+.75*lie*(A>2?1:0));m(11,.1);m(12,.1)}
else{o.p.y=lerp(o.p.y,.17,w);m(0,.18,0,g*(1.42+rk));m(1,.12,0,-g*.2);m(2,0,0,-g*.3);const[a,b,c,d]=g>0?[3,4,5,6]:[5,6,3,4];m(a,-1.6,0,g*.2);m(b,-.9);m(c,-.6,0,-g*.25);m(d,-1.1);m(7,-.55-.45*lie,0,-.05);m(8,.85+.5*lie);m(9,-.3-.75*lie,0,.05);m(10,.55+.8*lie)}
if(rise>0){/* bir tizzaga tayanib turadi */const r=(k,x,y=0,z=0)=>set(o,k,rise*.9,x,y,z);r(0,.3);r(1,.35);r(2,-.3);r(7,-1.6,0,-.1);r(8,1.5);r(9,-.1,0,.08);r(10,1.75);r(3,-.9,0,-.3);r(4,-.5);r(5,-.3,0,.5);r(6,-.7);o.p.y=lerp(o.p.y,.47,rise*.9)}}
/* Darvozabon: past to'pga tiz cho'kish, oyoq bilan qaytarish, bir qo'llab qaytarish, sakrab ushlash */
export const kvar=(ad,h,hold,dur)=>h<.08?"smo":h<.8&&ad<.8?"kneel":!hold&&h<.6&&ad<1.5&&dur<.42?"foot":!hold&&dur<.34&&h<1.65&&ad<1.3?"star":h>1.45&&ad<.6?"high":!hold&&ad>1.35?"one":"dive";
export function keep(o,s,d,sc){const n=d.vr,{pr,af,dir}=d,w=ss(pr*1.5),R=dir>0,off=1;const stand=()=>{const u=ss((af-.52)/.45);if(u<=0)return;const m=(k,x,y=0,z=0)=>set(o,k,u,x,y,z);o.p.y=lerp(o.p.y,.77,u);o.p.z*=1-u;m(0,.12);m(1,.2);m(2,-.2);m(7,-.42,0,-.14);m(8,.62);m(9,-.42,0,.14);m(10,.62);m(11,-.18);m(12,-.18);for(const g of[-1,1]){const a=g<0?3:5;m(a,d.hug?-.6:-.35,0,g*(d.hug?-.26:.35));m(a+1,d.hug?-1.45:-.7)}};
if(gkx(o,d,stand))return true;
if(n==="kneel"){const W=w*off,m=(k,x,y=0,z=0)=>set(o,k,W,x,y,z);o.p.x=lerp(o.p.x,cl(d.tgt.x*.55,-.3,.3),W);o.p.y=lerp(.8,.44,W);o.p.z=lerp(0,-.12,W);m(0,.34);m(1,.62);m(2,-.35);m(7,-1.75,0,-.12);m(8,1.55);m(9,.02,-.25,.22);m(10,1.62);m(11,.2);m(12,.6);const c=af>0&&d.hug?ss(af*3.2):0;for(const g of[-1,1]){const a=g<0?3:5;m(a,lerp(-1.0,-1.15,c),0,-g*lerp(.12,.3,c));m(a+1,lerp(-.12,-1.5,c),0,0)}stand();return true}
if(n==="foot"){const W=w*off,m=(k,x,y=0,z=0)=>set(o,k,W,x,y,z),[H,K,F]=R?[9,10,12]:[7,8,11],[h,k]=R?[7,8]:[9,10],r=cl(Math.abs(d.tgt.x)-.35,.1,.95);o.p.x=lerp(0,dir*r*.45,W);o.p.y=lerp(.8,lerp(.66,.42,r),W);o.p.z=0;m(0,.05,0,-dir*.12);m(1,.32,0,dir*.18);m(2,-.1,dir*.35,0);m(H,-.25,0,dir*lerp(.8,1.32,r));m(K,.06);m(F,0,0,-dir*.2);m(h,-1.05,0,-dir*.42);m(k,1.75);for(const g of[-1,1]){const a=g<0?3:5;m(a,-.35,0,g*.95);m(a+1,-.45)}stand();return true}
if(n==="high"){/* tik sakrash, ikki qo'l tepada, keyin to'p ko'krakka */const j=Math.sin(PI*cl((pr*d.dur+af)/(d.dur+.34)))*cl(d.tgt.y0-1.88,0,.6),W=w*off,m=(k,x,y=0,z=0,q=W)=>set(o,k,q,x,y,z),c=af>.12?ss((af-.12)*4):0;o.p.x=lerp(0,cl(d.tgt.x*.6,-.35,.35),W);o.p.y=.82+j-.1*bell(af,.3,.6);m(0,.02);m(1,-.08+.25*c);m(2,-.35+.5*c);m(9,-.95*(1-c)-.1*c,0,.1);m(10,1.25*(1-c)+.15*c);m(7,.08);m(8,.2);const y=d.hug?c:0;for(const g of[-1,1]){const a=g<0?3:5;const up=ss(pr*1.9);m(a,lerp(lerp(-.4,-2.75,up),-.6,y),0,-g*lerp(lerp(-.3,.12,up),.26,y),ss(pr*5));m(a+1,lerp(lerp(-1.2,-.2,up),-1.45,y),0,0,ss(pr*5))}stand();return true}
if(n==="one"){/* yaqin qo'l to'liq cho'ziladi, ikkinchisi tanani muvozanatlaydi */const a=R?3:5;set(o,a,w*.85,-.5,0,(R?-1:1)*.75);set(o,a+1,w*.8,-.7)}
/* yotgandan keyin turish: yonbosh, tizza, tik */
if(af>.42){const a=ss((af-.42)/.3),b=ss((af-.72)/.33),m=(k,x,y=0,z=0)=>set(o,k,a,x,y,z),h=d.hug;o.p.y=lerp(o.p.y,lerp(.45,.78,b),a);m(0,lerp(.32,.1,b),0,-dir*lerp(.25,0,b));m(1,lerp(.45,.12,b));m(2,-.25);const[H,K,k,l]=R?[7,8,9,10]:[9,10,7,8];m(H,lerp(-1.65,-.35,b),0,(R?-1:1)*.14);m(K,lerp(1.5,.6,b));m(k,lerp(-.2,-.25,b),0,(R?1:-1)*.14);m(l,lerp(1.85,.55,b));m(R?5:3,h?-.6:lerp(-.35,-.4,b),0,h?(R?-.28:.28):(R?1:-1)*.55);m(R?6:4,h?-1.35:-.35);m(R?3:5,-.75,0,(R?1:-1)*(h?.28:-.3));m(R?4:6,h?-1.35:-.7)}
return false}
