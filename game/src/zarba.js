/* Nishonli zarbalar: penalti, 10 metrlik va darvozaga yaqin jarima. Kocha shu sinf ustiga quriladi.
   Nishon darvoza tekisligida {y, h} metrda. Tepuvchi ortga chekinib turadi, yugurib kelib tepadi. */
import{Sim,ballStep}from"./sim.js";
const X=21,GY=1.75,GZ=2.15,hy=Math.hypot,cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sg=Math.sign;
/* kuch: shu oraliqda qo'yib yuborilsa zarba aniq, undan ko'pi to'pni baland ko'taradi */
export const ZN=[.48,.8];
export const KIND={"":"drive",fin:"fin",chip:"chip",low:"low"};
/* yo'lni topish: tezlik, aylanish va nishon berilgan, tepish burchagi izlanadi */
export function sol(B,gx,ty,th,v,sp,lf){const d=sg(gx-B.x)||1,D=hy(gx-B.x,ty-B.y);let a=Math.atan2(ty-B.y,gx-B.x),e=Math.atan2(th-B.h+4.9*(D/v)*(D/v),D),q;for(let i=0;i<8;i++){q={x:B.x,y:B.y,h:B.h,vx:Math.cos(a)*Math.cos(e)*v,vy:Math.sin(a)*Math.cos(e)*v,vh:Math.sin(e)*v,spin:sp,lift:lf,bn:0};let g=0;while((gx-q.x)*d>0&&g++<260)ballStep(q,.0125);a-=(q.y-ty)/Math.max(3,D)*d;e=cl(e-(q.h-th)/Math.max(3,D)*.9,-.12,1.1)}return{vx:Math.cos(a)*Math.cos(e)*v,vy:Math.sin(a)*Math.cos(e)*v,vh:Math.sin(e)*v}}
/* zarba turi bo'yicha to'liq yechim. Ekrandagi chiziq ham, haqiqiy zarba ham shundan */
export function plan(B,gx,A,sk,pw,pen){const D=hy(gx-B.x,A.y-B.y),d=sg(gx-B.x)||1;let v=pen?14.5+13*pw:16+11*pw,sp=0,lf=-.03,th=A.h;
if(sk==="low"){v+=1.5;th=.16}else if(sk==="fin"){/* devorning chetidan aylanib, darvozaga qayriladi */const s=pen?-sg(A.y||1):Math.abs(B.y)>1?-sg(A.y-B.y*.45||1):-sg(A.y||1);v=pen?13+10*pw:14.5+8*pw;sp=s*d*(pen?.35:.62)}
if(sk==="chip"){if(pen){v=9.2+2*pw;lf=0;th=cl(A.h,.9,1.75)}else{/* devor ustidan: eng tez, lekin 2.25 metrdan o'tadigan yo'l */lf=-.17;let R=null;for(v=19;v>9;v-=.7){R=sol(B,gx,A.y,th,v,0,lf);if(hAt(B,R,lf,WD)>2.25)break}return{...R,sp:0,lf,v}}}
const R=sol(B,gx,A.y,th,v,sp,lf);if(sk==="low"&&!pen)R.vh=.25;return{...R,sp,lf,v}}
export const WD=3.7;
const hAt=(B,R,lf,s)=>{const q={x:B.x,y:B.y,h:B.h,vx:R.vx,vy:R.vy,vh:R.vh,spin:0,lift:lf,bn:0};let g=0;while(hy(q.x-B.x,q.y-B.y)<s&&g++<200)ballStep(q,.0125);return q.h};
export class Zarba extends Sim{
/* devor quriladigan, to'g'ri tepsa bo'ladigan jarima */
fkd(s){if(!s||s.type!=="kick"||s.ten||this.drill)return false;const D=hy(X-s.x*this.T[s.team].dir,s.y);return D>5.5&&D<17&&Math.abs(s.y)<10.5}
aimd(s){return!!s&&!s.pas&&(s.type==="pen"||this.fkd(s))}
/* joylashuv: tepuvchi orqada, jarimada ikki yoki uch kishilik devor, darvozabon ochiq burchakda */
prep(T,O,tk){const S=this.set,d=T.dir,gx=d*X;if(!this.aimd(S))return;const pen=S.type==="pen",R=pen?2.5:1.7,a=Math.atan2(-S.y,gx-S.x),side=pen?.36*(tk.i%2?1:-1):.3*(sg(S.y)||1);S.aim=1;S.a0=a;tk.f=a+side;tk.x=cl(S.x-Math.cos(a+side)*R,-X+.5,X-.5);tk.y=cl(S.y-Math.sin(a+side)*R,-12,12);tk.f=Math.atan2(S.y-tk.y,S.x-tk.x);if(pen)return;S.wait=1.3;
const D=hy(gx-S.x,S.y),n=2,ns=sg(S.y)||(this.rnd()<.5?1:-1),L=O.p.filter(p=>!p.off&&!p.gk).sort((p,q)=>hy(p.x-S.x,p.y-S.y)-hy(q.x-S.x,q.y-S.y)),k=Math.min(n,Math.max(1,L.length-1),L.length),ta=a,w=Math.min(WD,D-2.2);/* devor yaqin yarmini yopadi, darvozabon uzoq yarmida turadi */
for(let i=0;i<k;i++){const p=L[i],o=ns*d*(.43+i*.52);p.x=p.hx=S.x+Math.cos(ta)*w-Math.sin(ta)*o;p.y=p.hy=S.y+Math.sin(ta)*w+Math.cos(ta)*o;p.f=ta+Math.PI;p.wl=1;p.wj=0;p.stay=1}S.wall=[S.x+Math.cos(ta)*w,S.y+Math.sin(ta)*w,k];S.ns=ns;
const K=O.p[0];if(!K.off){K.x=K.hx=d*(X-.55);K.y=K.hy=-ns*.42;K.f=Math.atan2(S.y-K.y,S.x-K.x)}for(const p of O.p)if(!p.off&&!p.gk&&!p.wl&&hy(p.x-S.x,p.y-S.y)<3.9){const b=Math.atan2(p.y-S.y,p.x-S.x);p.x=p.hx=cl(S.x+Math.cos(b)*4.2,-X+1,X-1);p.y=p.hy=cl(S.y+Math.sin(b)*4.2,-11.5,11.5)}
/* to'p bilan darvoza orasi ochiq: qolganlar chetga suriladi */const ux=Math.cos(a),uy=Math.sin(a);for(const p of this.all){if(p.off||p.gk||p.wl||p===tk)continue;const f=(p.x-S.x)*ux+(p.y-S.y)*uy,l=(p.y-S.y)*ux-(p.x-S.x)*uy;if(f<-1||Math.abs(l)>2.7)continue;const m=(l?sg(l):p.i%2?1:-1)*(p.t===tk.t?2.9:3.5);let nx=S.x+ux*f-uy*m,ny=S.y+uy*f+ux*m;if(Math.abs(ny)>11.5){nx=S.x+ux*f+uy*m;ny=S.y+uy*f-ux*m}p.x=p.hx=cl(nx,-X+1,X-1);p.y=p.hy=cl(ny,-11.5,11.5);p.f=Math.atan2(S.y-p.y,S.x-p.x)}}
/* yugurib kelish */
run(p,t,a,fn){const S=this.set;S.ru={p,T:t,t:0,x:p.x,y:p.y,a,fn}}
step(dt){const S=this.set,R=this.phase==="set"&&S&&S.ru;if(R){R.t+=dt;if(R.t>=R.T){const p=R.p;S.ru=null;p.f=R.a;p.x=S.x-Math.cos(R.a)*.55;p.y=S.y-Math.sin(R.a)*.55;R.fn()}}super.step(dt);const Q=this.phase==="set"&&this.set&&this.set.ru;if(Q){const p=Q.p,k=cl(Q.t/Q.T),e=k*k*(1.6-.6*k),x=S.x-Math.cos(Q.a)*.55,y=S.y-Math.sin(Q.a)*.55,nx=Q.x+(x-Q.x)*e,ny=Q.y+(y-Q.y)*e;p.vx=(nx-p.x)/dt;p.vy=(ny-p.y)/dt;p.x=nx;p.y=ny;p.f=Math.atan2(S.y-ny,S.x-nx)}}
/* foydalanuvchi tugmasi. true: shu yerda hal bo'ldi */
aimAct(k,pw,mod,tm){const S=this.set,p=this.cp(tm),U=this.U[tm];if(this.phase!=="set"||!S.aim||!this.aimd(S)||S.tk!==p||this.b.own!==p)return false;if(S.ru||p.k||p.act)return true;if(k==="skill")return true;if(S.t<.35){U.q2={k,pw,mod,t:this.t};return true}
if(S.type==="pen"||k==="shoot"||k==="long"){const j=U.inp.y,A=U.aim||{y:Math.abs(j)>.22?cl(j*1.25,-1,1)*(GY-.35):0,h:.35+.9*cl(pw)};this.go(p,cl(k==="shoot"?pw:Math.max(.5,pw),.12,1),{y:cl(A.y,-GY,GY),h:cl(A.h,.12,GZ)},KIND[mod]?mod:"");return true}
const i=U.inp,x=i.x,y=i.y;this.run(p,.24,S.a0,()=>{S.pas=1;const a=i.x,b=i.y;i.x=x;i.y=y;this.act(k,pw,false,mod,tm);i.x=a;i.y=b});return true}
go(p,pw,A,mod){const S=this.set,a=Math.atan2(A.y-S.y,this.T[p.t].dir*X-S.x);this.emit("runup",{p});this.run(p,S.type==="pen"?.5:.42,a,()=>this.aimShot(p,pw,A,KIND[mod||""]))}
/* kompyuter tepadi */
aimAI(p){const S=this.set;if(S.ru||p.k)return;const pen=S.type==="pen",k=.5+.5*this.diff,r=this.rnd(),s=r<.5?-1:1;let A,m="";if(pen){const c=this.rnd();if(c<.09){A={y:0,h:1.3};m=this.rnd()<.5?"chip":""}else A={y:s*(.75+.7*this.rnd()*k),h:this.rnd()<.6?.2+.4*this.rnd():1+.8*this.rnd()*k}}else{const o=S.ns?-S.ns:s,z=this.rnd();if(z<.4)A={y:o*(.8+.65*this.rnd()),h:.3+1.3*this.rnd()};else if(z<.65){A={y:-o*(.7+.7*this.rnd()),h:1.2+.6*this.rnd()};m="chip"}else if(z<.88){A={y:(this.rnd()<.6?-o:o)*(.9+.5*this.rnd()),h:.5+1.1*this.rnd()};m="fin"}else{A={y:-o*(.5+.8*this.rnd()),h:.16};m="low"}}
this.go(p,cl(.62+this.gs()*(.13-.06*this.diff),.3,1),A,m)}
aimShot(p,pw,A,sk){const S=this.set,pen=S.type==="pen",T=this.T[p.t],gx=T.dir*X;p.pa=p.f;p.sof=0;const ok=this.kick(p,"shot",.13,B=>{const D=hy(gx-B.x,A.y-B.y),ov=Math.max(0,pw-ZN[1])/(1-ZN[1]),un=Math.max(0,ZN[0]-pw)/ZN[0],e=(.012+.026*(1-p.sho))*(1+ov*2.2+un*.5)*(sk==="chip"||sk==="fin"?1.15:1)*(sk==="low"?.85:1),ty=A.y+this.gs()*e*D,th=Math.max(.12,A.h+this.gs()*e*D*.7+(sk==="low"?.35:1)*Math.pow(ov,1.3)*(.35+.95*this.rnd())*(.7+D/16)),P=plan(B,gx,{y:ty,h:th},sk,pw,pen);
if(sk==="low"&&ov)P.vh+=ov*.8;B.vx=P.vx;B.vy=P.vy;B.vh=P.vh;B.spin=P.sp;B.lift=P.lf;const on=Math.abs(ty)<GY&&th<GZ;B.shot={p,t:this.t,set:S.type,on,aim:1,y:ty,h:th,pw,sk,hq:0,chip:pen&&sk==="chip",g:pen?this.guess(p.t,ty,pw,sk):null};T.s.shots++;if(on)T.s.on++;this.cr={t:p.t,at:this.t};this.emit("shot",{p,on,D,sk,pw:Math.round(pw*100)/100,set:S.type})});if(ok)p.sk=sk==="low"||sk==="chip"||sk==="fin"?sk:pw>.85?"power":"drive";return ok}
/* darvozabon qaysi tomonni kutadi: avvalgi zarbalarni eslab qoladi. -1 chap, 0 o'rta, 1 o'ng */
guess(t,y){const H=(this.ph_||(this.ph_=[[],[]]))[t],z=Math.abs(y)<.5?0:sg(y),n=H.slice(-3).filter(v=>v===z).length,K=this.T[1-t].p[0];H.push(z);const r=(z?.38:.24)+.12*(this.drill?.4:this.hu(1-t)?.5:this.diff)+.12*((K.def||.6)-.6)+.13*n;if(this.rnd()<r)return z;return z?this.rnd()<.8?-z:0:this.rnd()<.5?-1:1}
/* darvozabon bu zarbani oladimi. Natija zarba boshida bir marta aniqlanadi */
svs(p,hit,dy,can,hu){const b=this.b,S=b.shot,R=b.rk,ay=Math.abs(hit.y),v=hy(b.vx,b.vy);if(R.pr===undefined)R.pr=this.rnd();if(S.set==="pen"){const c=.65*cl((ay-.6)/.95)+.35*cl((hit.h-.7)/1.2),z=ay<.5?0:sg(hit.y);if(hu){const j=this.pad(p).inp.y;R.dr=Math.abs(j)>.3?sg(j):0;R.kd=R.dr*2;return R.dr===z?R.pr<1.02-.42*c:R.dr===0&&ay<.8&&R.pr<.6}
const g=S.g;R.kd=g===z?dy*.82:g*1.9;return g===z&&R.pr<(z?1-.62*c-.16*cl((v-19)/8)+.3*cl((20-v)/3):.95)}
const c=.7*cl((Math.abs(dy)-.45)/1.6)+.3*cl((hit.h-.8)/1.2),q=1-Math.abs(S.pw-.66)/.4;return can&&R.pr<.86-.8*c*cl(.4+.7*q)-(S.sk==="fin"?.06:0)}
}
