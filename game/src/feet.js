/* Oyoq aniqligi: tayanch oyoq maysada qotadi, tegish paytida oyoq to'pga yetadi, o'ng/chap oyoq. */
import*as T from"three";import{contacts}from"./fint.js";
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),V=()=>new T.Vector3,Q=()=>new T.Quaternion,A=.4,B=.37;
const SW=[[3,5],[4,6],[7,9],[8,10],[11,12]],tq=Q();const fl=q=>{q.y=-q.y;q.z=-q.z};
/* pozani chapga-o'ngga ag'darish (o'zi ustiga ikki marta qo'llansa asl holiga qaytadi) */
export function mirror(o){for(const[a,b]of SW){tq.copy(o.q[a]);o.q[a].copy(o.q[b]);o.q[b].copy(tq)}for(const q of o.q)fl(q);o.p.x=-o.p.x;return o}
const L=[{x:-.092,a:7,b:8,f:11},{x:.092,a:9,b:10,f:12}];
const h=V(),kn=V(),an=V(),g1=Q(),g2=Q(),g3=Q(),t1=V(),t2=V(),d=V(),pv=V(),r=Q(),i1=Q();
function chain(o,k){const l=L[k];h.set(l.x,-.05,0).applyQuaternion(o.q[0]).add(o.p);g1.copy(o.q[0]).multiply(o.q[l.a]);kn.set(0,-A,0).applyQuaternion(g1).add(h);g2.copy(g1).multiply(o.q[l.b]);an.set(0,-B,0).applyQuaternion(g2).add(kn);g3.copy(g2).multiply(o.q[l.f])}
/* ikki bo'g'inli IK: to'piqni t nuqtaga olib boradi, tizza yo'nalishi va oyoq kafti burchagi saqlanadi */
function leg(o,k,t){chain(o,k);const l=L[k];d.copy(t).sub(h);const n=cl(d.length(),.2,A+B-.004);if(n<1e-4)return;d.normalize();
pv.copy(kn).sub(h);/* tizza hech qachon orqaga bukilmasin */t1.set(0,0,.05).applyQuaternion(o.q[0]);pv.add(t1);pv.addScaledVector(d,-pv.dot(d));if(pv.lengthSq()<4e-4){pv.set(0,0,1).applyQuaternion(o.q[0]);pv.addScaledVector(d,-pv.dot(d))}pv.normalize();
const c=cl((A*A+n*n-B*B)/(2*A*n),-1,1),s=Math.sqrt(1-c*c);t1.copy(kn).sub(h).normalize();t2.copy(d).multiplyScalar(c).addScaledVector(pv,s);const K=t2.clone().multiplyScalar(A).add(h);
r.setFromUnitVectors(t1,t2);g1.premultiply(r);const E=d.multiplyScalar(n).add(h);t1.copy(an).sub(kn).normalize();t2.copy(E).sub(K).normalize();r.setFromUnitVectors(t1,t2);g2.premultiply(r);
o.q[l.a].copy(i1.copy(o.q[0]).invert().multiply(g1));o.q[l.b].copy(i1.copy(g1).invert().multiply(g2));o.q[l.f].copy(i1.copy(g2).invert().multiply(g3))}
/* kaftni kerakli burchakka qo'yish (leg() dan keyin) */
const ez=new T.Euler,q9=Q();function sole(o,k,p,y,w){ez.set(p,y,0,"YXZ");q9.setFromEuler(ez);i1.copy(g2).invert().multiply(q9);o.q[L[k].f].slerp(i1,w)}
const wp=V(),lp=V(),tg=V(),iq=Q(),bl=V();
const OFF={bike:1,dhead:1,dive:1,slide:1,fall:1,head:1};
/* a: aktyor, s: holat, q: simulyator kadri, bw: to'pning dunyo joyi */
export function feet(a,s,q,dt,bw){const o=s.o,R=a.root,sc=R.scale.x;const F=s.ft||(s.ft=[0,1].map(()=>({on:false,x:0,z:0,ox:0,oz:0,px:null,pz:0})));
if(OFF[q.act]||q.cut||q.cue==="hop"||q.cue==="leap"){for(const f of F){f.on=false;f.ox=f.oz=0;f.px=null}return}
iq.copy(R.quaternion).invert();const kick=q.act==="pass"||q.act==="shot"||q.act==="long",kb=q.sk==="heel"||q.sk==="volley";let kw=0,kl=-1;
if(bw){bl.copy(bw).sub(R.position).applyQuaternion(iq).divideScalar(sc)}
if(kick&&!kb&&bw){const e=q.at-q.w;kw=e<0?cl(1+e/.1):cl(1-e/.07);kl=q.rf?0:1;if(e<=0||!s.kb)s.kb=(s.kb||V()).copy(bl);else bl.copy(s.kb);kw=kw*kw*(3-2*kw)}
else{s.kb=null;/* dribling: to'p oyoqqa eng yaqin paytda */
if(q.tk!=null&&!q.act&&(!q.cue||q.cue==="turn")&&bw&&q.v>1.2&&bl.y<.3){const e=Math.abs(q.tk-Math.round(q.tk));kw=cl(1-e/.13)*.9;if(kw>0){if(s.dk==null){chain(o,0);const z0=an.z;chain(o,1);s.dk=an.z>z0?1:0}kl=s.dk}}if(kw<=0)s.dk=null}
/* zarba paytida tana to'p yoniga keladi: tayanch oyoq to'p yonida turadi */
if(kick&&!kb){const e=q.at-q.w,u=e<0?cl(1+e/.16):cl(1-e/.24),w=u*u*(3-2*u);if(s.kb||bw){const c=s.kb||bl;s.ax_=cl(c.x+(q.rf?.18:-.18),-.75,.75);s.az_=cl(c.z-.32,-.3,.75)}o.p.x+=(s.ax_||0)*w;o.p.z+=(s.az_||0)*w}
/* yugurishda ham tegishdan oldin tana to'p tomonga qadam tashlaydi */
else if(q.tk!=null&&!q.act&&bw&&q.v>1.2&&bl.y<.3&&(!q.cue||q.cue==="turn")){const e=Math.abs(q.tk-Math.round(q.tk)),u=cl(1-e/.34),ex=Math.abs(bl.x)>.28?bl.x-Math.sign(bl.x)*.28:0,ez=bl.z>.7?bl.z-.7:bl.z<.15?bl.z-.15:0,z=dt>0?Math.min(1,dt*16):0;s.bx_=(s.bx_||0)+(cl(ex,-.5,.5)*u-(s.bx_||0))*z;s.bz_=(s.bz_||0)+(cl(ez,-.3,.45)*u-(s.bz_||0))*z;o.p.x+=s.bx_;o.p.z+=s.bz_}else if(s.bx_||s.bz_){const z=Math.exp(-dt*12);s.bx_*=z;s.bz_*=z;o.p.x+=s.bx_;o.p.z+=s.bz_}
const FC=q.act==="feint"&&bw?contacts(q,bl):null;if(FC){/* tana to'pga yetadigan joyga suriladi */let mx=0,mz=0;for(let k=0;k<2;k++){const c=FC[k];if(c.w<.01)continue;h.set(L[k].x,-.05,0).applyQuaternion(o.q[0]).add(o.p);const n=Math.sqrt(Math.max(.01,.755*.755-(h.y-c.y)**2)),dx=c.x-h.x,dz=c.z-h.z,D=Math.hypot(dx,dz),x=Math.min(.4,Math.max(0,D-n*.94))*c.w;if(x>0){mx+=dx/D*x;mz+=dz/D*x}}s.fx_=mx;s.fz_=mz;o.p.x+=mx;o.p.z+=mz;s.fe_=0}else if(s.fx_||s.fz_){const z=Math.exp(-dt*12);s.fx_*=z;s.fz_*=z;if(Math.abs(s.fx_)+Math.abs(s.fz_)<.004)s.fx_=s.fz_=0;o.p.x+=s.fx_;o.p.z+=s.fz_}
const free=q.cue==="sole"||q.cue==="out"||q.cue==="reach"?q.rf?0:1:-1;
const sm=!!s.mv,sl=s.loc==="s"||s.loc==="b",vL=sm?1.6+q.v*1.05:sl?1.3+q.v*.85:1.1+q.v*.55,DL=q.act==="tackle"||q.cue&&q.cue!=="turn"?.14:sm?.46:.36,vU=sm?3+q.v*1.5:sl?2.4+q.v*1.2:2.2+q.v*.9;
for(let k=0;k<2;k++){const f=F[k];if(k===free){f.on=false;f.ox=f.oz=0;f.px=null;continue}chain(o,k);wp.set(0,-.06,.05).applyQuaternion(g3).add(an);const y=wp.y;wp.multiplyScalar(sc).applyQuaternion(R.quaternion).add(R.position);
if(FC&&FC[k].w>.01){const c=FC[k];f.on=false;f.px=wp.x;f.pz=wp.z;f.ox=f.oz=0;tg.set(c.x,c.y,c.z).sub(an).multiplyScalar(c.w).add(an);leg(o,k,tg);sole(o,k,c.p,c.r,c.w);continue}
if(k===kl&&kw>.01){f.on=false;f.px=wp.x;f.pz=wp.z;f.ox=f.oz=0;/* kaft to'pning orqa tomoniga tegadi */tg.set(0,-.045,.1).applyQuaternion(g3);const D=q.act==="shot"||q.act==="long"?.13:.12;tg.set(bl.x-tg.x*.6,Math.max(.07,bl.y-tg.y-.02),bl.z-tg.z-D);const m=tg.distanceTo(an),w=kw*(m>.6?.6/m:1);tg.lerpVectors(an,tg,w);leg(o,k,tg);continue}
const vx=f.px===null||dt<=0?99:(wp.x-f.px)/dt,vz=f.px===null||dt<=0?0:(wp.z-f.pz)/dt,v=Math.hypot(vx,vz);f.px=wp.x;f.pz=wp.z;
if(!f.on&&y<.05&&v<vL){f.on=true;f.x=wp.x+f.ox;f.z=wp.z+f.oz}
if(f.on){f.ox=f.x-wp.x;f.oz=f.z-wp.z;const D=Math.hypot(f.ox,f.oz);if(y>.085||D>DL||v>vU)f.on=false;else if(D>(sm?.34:.2)){const z=Math.min(1,dt*5);f.x-=f.ox*z;f.z-=f.oz*z}}
if(!f.on){const z=Math.exp(-dt*15);f.ox*=z;f.oz*=z}
if(Math.abs(f.ox)+Math.abs(f.oz)>.004){tg.set(f.ox,0,f.oz).applyQuaternion(iq).divideScalar(sc);tg.y=0;leg(o,k,tg.add(an))}}}
