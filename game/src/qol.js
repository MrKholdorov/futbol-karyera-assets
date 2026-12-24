/* Qo'l aniqligi: ikki bo'g'inli IK. Kurashda kaft raqib yelkasiga yoki beliga tegadi, darvozabonning qo'li to'pga aniq yetadi va ushlagan to'pi qo'lida turadi. */
import*as T from"three";import{O as OL}from"./suyak.js";import{yer}from"./aksh.js";
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},V=()=>new T.Vector3,Q=()=>new T.Quaternion;
/* U yelka-tirsak, F tirsak-kaft o'rtasi: haqiqiy suyak uzunligi */const U=.27,F=.285,GR=.138,sh=V(),el=V(),hd=V(),d=V(),pv=V(),t1=V(),t2=V(),g0=Q(),g1=Q(),g2=Q(),r=Q(),a1=Q(),a2=Q(),hq=Q(),iq=Q(),A=V(),B=V(),C=V(),W=V(),X=V();
function chain(o,m){const k=m<0?3:5;g0.copy(o.q[0]).multiply(o.q[1]);sh.set(m*.215,OL.sh,0).applyQuaternion(g0).add(o.p);g1.copy(g0).multiply(o.q[k]);el.set(0,-U,0).applyQuaternion(g1).add(sh);g2.copy(g1).multiply(o.q[k+1]);hd.set(0,-F,0).applyQuaternion(g2).add(el);return k}
/* t: ildizga nisbatan nuqta, w: kuch. Tirsak pastga va tashqariga qaraydi */
export function reach(o,m,t,w){const k=chain(o,m);d.copy(t).sub(sh);const n=cl(d.length(),.14,U+F-.006);if(w<=0||d.lengthSq()<1e-6)return;d.normalize();pv.copy(el).sub(sh).normalize().multiplyScalar(.6);t1.set(m*.45,-1,-.45).applyQuaternion(g0);pv.add(t1);pv.addScaledVector(d,-pv.dot(d));if(pv.lengthSq()<1e-4){pv.set(m,0,0).applyQuaternion(g0);pv.addScaledVector(d,-pv.dot(d))}pv.normalize();
const c=cl((U*U+n*n-F*F)/(2*U*n),-1,1),s=Math.sqrt(1-c*c);t1.copy(el).sub(sh).normalize();t2.copy(d).multiplyScalar(c).addScaledVector(pv,s);X.copy(t2).multiplyScalar(U).add(sh);r.setFromUnitVectors(t1,t2);const o1=a1.copy(o.q[k]),o2=a2.copy(o.q[k+1]);t1.copy(hd).sub(el).applyQuaternion(r).normalize();g1.premultiply(r);g2.premultiply(r);d.multiplyScalar(n).add(sh);t2.copy(d).sub(X).normalize();r.setFromUnitVectors(t1,t2);g2.premultiply(r);
o.q[k+1].copy(iq.copy(g1).invert().multiply(g2));o.q[k].copy(iq.copy(g0).invert().multiply(g1));if(w<1){o.q[k].slerp(o1,1-w);o.q[k+1].slerp(o2,1-w)}}
const T4=[Q(),Q(),Q(),Q()],TH=V(),eu=new T.Euler;let HS=null;const inn=(v,o)=>{if(HS){hq.copy(o.q[0]).invert();v.sub(o.p).applyQuaternion(hq).divide(HS).applyQuaternion(o.q[0]).add(o.p)}return v},out=(v,o)=>{if(HS){hq.copy(o.q[0]).invert();v.sub(o.p).applyQuaternion(hq).multiply(HS).applyQuaternion(o.q[0]).add(o.p)}return v};
const wq=Q(),loc=(v,R,o)=>inn(v.sub(R.position).applyQuaternion(wq).divideScalar(R.scale.x),o),wor=(v,R,o)=>out(v,o).multiplyScalar(R.scale.x).applyQuaternion(R.quaternion).add(R.position);
const VR={dive:1,one:1,high:1,kneel:1};
/* a: aktyor, s: holat, q: kadr, bw: to'p. s.hb: qo'ldagi to'pning dunyo joyi (bo'lmasa null) */
export function hands(a,s,q,dt,k,bw){const o=s.o,R=a.root,h=a.hips&&a.hips.scale;HS=h&&(h.x!==1||h.y!==1||h.z!==1)?h:null;wq.copy(R.quaternion).invert();
const D=k==="dive"?s.ld:null;let held=null;
if(D&&D.vr&&D.vr!=="foot"&&D.vr!=="smo"){const sc=R.scale.x,one=D.vr==="one"||D.vr==="star",dir=D.dir;
if(!D.hug||D.af<=0){/* to'p bilan uchrashuv nuqtasi: tana yetmagan masofani o'zi qoplaydi */
const w=D.af<=0?ss((D.pr-.3)/.5):1-ss(D.af/.22);if(w>.01){A.set(D.dx/sc,(D.dh+.1)/sc,.2/sc);if(D.af>0){A.x+=dir*.25*D.af;A.y=Math.max(.12,A.y-3*D.af*D.af)}
const m=dir;chain(o,m);C.copy(inn(B.copy(A),o)).sub(sh);const n=C.length(),e=Math.min(.55,Math.max(0,n-(U+F-.05)));if(D.af<=0||s.gx_){const z=D.af<=0?e*w/Math.max(n,.01):0;if(D.af<=0)s.gx_=[C.x*z,C.y*z,C.z*z];const u=D.af<=0?1:w;o.p.x+=s.gx_[0]*u;o.p.y+=s.gx_[1]*u;o.p.z+=s.gx_[2]*u;past(o,dir)}
for(const g of[-1,1]){if(one&&g!==dir)continue;B.copy(A);B.x+=g*(one?0:.075);B.y+=one?-.02:g===dir?-.04:.05;reach(o,g,inn(B,o),w)}}}
else{/* ushladi: to'p ko'krakka tortiladi. Cho'zilish birdan emas, asta yo'qoladi */if(s.gx_){const z=1-ss(D.af/.26);o.p.x+=s.gx_[0]*z;o.p.y+=s.gx_[1]*z;o.p.z+=s.gx_[2]*z;past(o,dir)}const u=ss((D.af-.05)/.34);g0.copy(o.q[0]).multiply(o.q[1]);B.set(0,.24,.27).applyQuaternion(g0).add(o.p);A.set(D.dx/sc+dir*.42*(1-Math.exp(-4*D.af))*(D.th>.5?1:0),Math.max(.13,(D.dh+.1)/sc-3.6*D.af*D.af-.5*D.af),.2/sc);inn(A,o);A.lerp(B,u);/* yetib bo'ladigan masofada */C.copy(A).sub(B);const lm=.36+.5*(1-ss(D.af/.2));if(C.length()>lm)A.copy(B).addScaledVector(C.normalize(),lm);grip(o,A,1);held=mid(o)}}
else s.gx_=null;
/* qo'l bir kadrda sakramaydi: burchak tezligi cheklangan, ushlagan to'p kaftlar orasida qoladi */
if(D){const P_=s.aq||(s.aq=[Q(),Q(),Q(),Q()]);if(s.aqt!==undefined&&s.t-s.aqt<.1&&dt>0)for(let i=0;i<4;i++){const g=P_[i].angleTo(o.q[3+i]),m=dt*(held?40:27);if(g>m)o.q[3+i].copy(r.copy(P_[i]).slerp(o.q[3+i],m/g))}for(let i=0;i<4;i++)P_[i].copy(o.q[3+i]);s.aqt=s.t;if(held)held=mid(o)}
/* qo'lda ushlab turish */
s.hd_=(s.hd_||0)+((q.hold&&k!=="dive"&&k!=="gthrow"?1:0)-(s.hd_||0))*Math.min(1,dt*14);if(s.hd_>.02&&k!=="gthrow"){g0.copy(o.q[0]).multiply(o.q[1]);A.set(0,.2+Math.sin(s.t*2)*.004,.29).applyQuaternion(g0).add(o.p);const dr=k==="long"?cl((q.at/Math.max(.05,q.w)-.25)/.3):0;/* oyoq bilan uzoqqa: to'p qo'ldan tashlanadi */grip(o,A,s.hd_*(1-dr));if(q.hold&&dr<=0)held=mid(o)}
if(k==="gthrow"){/* qo'l bilan uloqtirish: to'p quloq ortiga olinadi, tirsak oldinda keladi, kaft to'pni tepadan yuboradi, keyin qo'l pastga ergashadi */
const t=q.at,a=ss(t/.13),b=ss((t-.12)/.14),c=ss((t-.26)/.17),w=1-ss((t-.36)/.14),mx=(x,y,z,v)=>{let n=x+(y-x)*a;n=n+(z-n)*b;return n+(v-n)*c};
for(let i=0;i<4;i++)T4[i].copy(o.q[3+i]);g0.copy(o.q[0]).multiply(o.q[1]);A.set(0,.2,.29).applyQuaternion(g0).add(o.p);grip(o,A,1);const H0=TH.copy(mid(o));
const S=(i,u,x,y,z)=>o.q[i].slerp(r.setFromEuler(eu.set(x,y,z)),u);S(3,a,mx(-2.3,-2.75,-3,-1.05),0,mx(-.5,-.62,-.3,.12));S(4,a,mx(-1.2,-1.75,-.22,-.35),0,0);S(5,ss(t/.16),mx(-1.25,-1.35,.1,.35),0,mx(.2,.25,.3,.25));S(6,ss(t/.16),mx(-.5,-.35,-1.1,-.7),0,0);
o.q[4].multiply(r.setFromAxisAngle(t1.set(0,1,0),1.2*a*(1-c)));for(let i=0;i<4;i++)o.q[3+i].slerp(T4[i],1-w);
if(q.hold){chain(o,-1);A.set(GR,-F-.015,.012).applyQuaternion(g2).add(el);held=A.lerp(H0,1-ss(t/.07))}}
/* autdan otish: to'p bosh orqasida ikki kaft orasida */if(k==="throwp"||k==="throw"&&q.at<q.w){s.tp_=Math.min(1,(s.tp_||0)+dt*9);g0.copy(o.q[0]).multiply(o.q[1]);A.set(0,.93,k==="throw"?-.05+.3*q.at/q.w:-.05).applyQuaternion(g0).add(o.p);grip(o,A,ss(s.tp_));if(s.tp_>.5)held=mid(o)}else s.tp_=0;s.hb=held?wor((s.hb||V()).copy(held),R,o):null;
/* kurash: yaqin qo'l raqibning yelkasi yoki beliga tiraladi */
const H=s.H,v=q.rv;if(H&&v&&!q.hold&&(!k||k==="tackle")&&H.w>.08){W.set(v.x,0,v.z).normalize();const n=v.d,sc=R.scale.x;
A.set(R.position.x+v.x-W.x*.17,0,R.position.z+v.z-W.z*.17);A.y=(H.c>0?1.24:1.16)*sc;loc(A,R,o);const f=A.z/Math.max(.01,Math.hypot(A.x,A.z));/* yonma-yon: yelka, orqadan: bel */A.y-=.12*cl(f);const m=H.sd;chain(o,m);const L=C.copy(A).sub(sh).length();const w=cl(H.w*2.6)*cl((.92-L)/.14)*cl((f+.75)/.3);s.dh_=(s.dh_||0)+(w-(s.dh_||0))*Math.min(1,dt*14);
if(L>.53&&s.dh_>.05){/* qo'l yetishi uchun yelka oldinga chiqadi */const y=cl((L-.53)*2.2,0,.3)*s.dh_;o.q[1].premultiply(r.setFromAxisAngle(t1.set(0,1,0),-m*y));const z=cl((L-.53)*.7,0,.12)*s.dh_*(1-Math.abs(cl(f,-1,1))*.6);o.q[1].premultiply(r.setFromAxisAngle(t2.set(0,0,1),-m*z));o.q[1].premultiply(r.setFromAxisAngle(t2.set(1,0,0),cl(f)*cl((L-.53)*1.2,0,.28)*s.dh_));o.q[2].premultiply(r.setFromAxisAngle(t1,m*y*.8))}
if(s.dh_>.02)reach(o,m,A,s.dh_)}else s.dh_=(s.dh_||0)*Math.exp(-dt*10)}
/* past to'p: tana maysaga cho'kmaydi, tos atrofida yotiqroq buriladi (yelka pastga, oyoq yuqoriga) */
function past(o,dir){const y=o.p.y;yer(o);const l=o.p.y-y;if(l<.004)return;o.p.y=y+l*.35;o.q[0].premultiply(r.setFromAxisAngle(t1.set(0,0,1),-dir*cl(l*1.4,0,.42)));yer(o)}
function grip(o,t,w){t2.set(1,0,0).applyQuaternion(g0);const c=t.clone(),x=t2.clone();for(const g of[-1,1]){B.copy(c).addScaledVector(x,g*GR);reach(o,g,B,w)}}
const P=V(),P2=V();function mid(o){chain(o,-1);P.copy(hd);chain(o,1);P2.copy(hd);return A.copy(P).add(P2).multiplyScalar(.5)}
