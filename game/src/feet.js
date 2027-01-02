/* Oyoq aniqligi: tayanch oyoq maysada qotadi, tegish paytida oyoq to'pga yetadi, o'ng/chap oyoq. */
import*as T from"three";import{contacts}from"./fint.js";import{O as OL}from"./suyak.js";
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),V=()=>new T.Vector3,Q=()=>new T.Quaternion,A=.4,B=.37;
const SW=[[3,5],[4,6],[7,9],[8,10],[11,12]],tq=Q();const fl=q=>{q.y=-q.y;q.z=-q.z};
/* pozani chapga-o'ngga ag'darish (o'zi ustiga ikki marta qo'llansa asl holiga qaytadi) */
export function mirror(o){for(const[a,b]of SW){tq.copy(o.q[a]);o.q[a].copy(o.q[b]);o.q[b].copy(tq)}for(const q of o.q)fl(q);o.p.x=-o.p.x;return o}
const L=[{x:-.092,a:7,b:8,f:11},{x:.092,a:9,b:10,f:12}];
const h=V(),kn=V(),an=V(),g1=Q(),g2=Q(),g3=Q(),t1=V(),t2=V(),d=V(),pv=V(),r=Q(),i1=Q();
function chain(o,k){const l=L[k];h.set(l.x,-.05,0).applyQuaternion(o.q[0]).add(o.p);g1.copy(o.q[0]).multiply(o.q[l.a]);kn.set(0,-A,0).applyQuaternion(g1).add(h);g2.copy(g1).multiply(o.q[l.b]);an.set(0,-B,0).applyQuaternion(g2).add(kn);g3.copy(g2).multiply(o.q[l.f])}
let SF=0;
/* ikki bo'g'inli IK: to'piqni t nuqtaga olib boradi, tizza yo'nalishi va oyoq kafti burchagi saqlanadi */
function leg(o,k,t){chain(o,k);const l=L[k];d.copy(t).sub(h);let n=cl(d.length(),.2,SF?.9:A+B-.004);/* tayanchda tizza oxirigacha qulflanmaydi: tik oyoqda tizza burchagi keskin sakraydi */if(SF&&n>.715)n=.715+.047*(1-Math.exp(-(n-.715)/.047));if(n<1e-4)return;d.normalize();
pv.copy(kn).sub(h);/* tizza hech qachon orqaga bukilmasin */t1.set(0,0,.05).applyQuaternion(o.q[0]);pv.add(t1);pv.addScaledVector(d,-pv.dot(d));if(pv.lengthSq()<4e-4){pv.set(0,0,1).applyQuaternion(o.q[0]);pv.addScaledVector(d,-pv.dot(d))}pv.normalize();
const c=cl((A*A+n*n-B*B)/(2*A*n),-1,1),s=Math.sqrt(1-c*c);t1.copy(kn).sub(h).normalize();t2.copy(d).multiplyScalar(c).addScaledVector(pv,s);const K=t2.clone().multiplyScalar(A).add(h);
r.setFromUnitVectors(t1,t2);g1.premultiply(r);const E=d.multiplyScalar(n).add(h);t1.copy(an).sub(kn).normalize();t2.copy(E).sub(K).normalize();r.setFromUnitVectors(t1,t2);g2.premultiply(r);
o.q[l.a].copy(i1.copy(o.q[0]).invert().multiply(g1));o.q[l.b].copy(i1.copy(g1).invert().multiply(g2));o.q[l.f].copy(i1.copy(g2).invert().multiply(g3))}
/* kaftni kerakli burchakka qo'yish (leg() dan keyin) */
const ez=new T.Euler,q9=Q();function sole(o,k,p,y,w){ez.set(p,y,0,"YXZ");q9.setFromEuler(ez);i1.copy(g2).invert().multiply(q9);o.q[L[k].f].slerp(i1,w)}
const wp=V(),lp=V(),tg=V(),iq=Q(),bl=V(),PT=[V(),V(),V()],PZ=[-.05,.03,.1];
/* baquvvat gavdali o'yinchida chanoq kattalashtirilgan: skelet nuqtasi <-> haqiqiy joy */
let HS=null;const hq=Q(),out_=(v,o)=>{if(HS){hq.copy(o.q[0]).invert();v.sub(o.p).applyQuaternion(hq).multiply(HS).applyQuaternion(o.q[0]).add(o.p)}return v},vin=(v,o)=>{if(HS){hq.copy(o.q[0]).invert();v.applyQuaternion(hq).divide(HS).applyQuaternion(o.q[0])}return v},in_=(v,o)=>HS?vin(v.sub(o.p),o).add(o.p):v;
const OFF={bike:1,dhead:1,dive:1,slide:1,fall:1,head:1};
/* a: aktyor, s: holat, q: simulyator kadri, bw: to'pning dunyo joyi */
export function feet(a,s,q,dt,bw){const o=s.o,R=a.root,sc=R.scale.x;const F=s.ft||(s.ft=[0,1].map(()=>({on:false,x:0,z:0,ox:0,oz:0,px:null,pz:0})));
if(OFF[q.act]||q.cut||q.cue==="hop"||q.cue==="leap"){for(const f of F){f.on=false;f.ox=f.oz=0;f.px=null}s.jn=undefined;return}
{const h=a.hips&&a.hips.scale;HS=h&&(h.x!==1||h.y!==1||h.z!==1)?h:null}iq.copy(R.quaternion).invert();const kick=q.act==="pass"||q.act==="shot"||q.act==="long",hl=q.sk==="heel",vo=q.sk==="volley";let kw=0,kl=-1;
if(bw){bl.copy(bw).sub(R.position).applyQuaternion(iq).divideScalar(sc)}
if(kick&&bw){const e=q.at-q.w;kw=e<0?cl(1+e/.1):cl(1-e/.07);kl=q.rf?0:1;if(e<=0||!s.kb)s.kb=(s.kb||V()).copy(bl);else bl.copy(s.kb);kw=kw*kw*(3-2*kw)}
else{s.kb=null;/* dribling: to'p oyoqqa eng yaqin paytda */
if(q.tk!=null&&!q.act&&(!q.cue||q.cue==="turn")&&bw&&q.v>1.2&&bl.y<.3){const e=Math.abs(q.tk-Math.round(q.tk));kw=cl(1-e/.13)*.9;if(kw>0){if(s.dk==null){chain(o,0);const z0=an.z;chain(o,1);s.dk=an.z>z0?1:0}kl=s.dk}}if(kw<=0)s.dk=null}
/* zarba paytida tana to'p yoniga keladi: tayanch oyoq to'p yonida turadi */
if(kick){const e=q.at-q.w,u=e<0?cl(1+e/(hl?.24:.16)):cl(1-e/.24),w=u*u*(3-2*u);if(s.kb||bw){const c=s.kb||bl;s.ax_=cl(c.x+(q.rf?1:-1)*(vo?.3:hl?.1:.18),-.95,.95);/* tovon bilan: tana to'pdan oldinga o'tadi */s.az_=cl(c.z-(hl?-.2:vo?.42:.32),-.3,hl?.95:.85)}o.p.x+=(s.ax_||0)*w;o.p.z+=(s.az_||0)*w}
/* yugurishda ham tegishdan oldin tana to'p tomonga qadam tashlaydi */
else if(q.tk!=null&&!q.act&&bw&&q.v>1.2&&bl.y<.3&&(!q.cue||q.cue==="turn")){const e=Math.abs(q.tk-Math.round(q.tk)),u=cl(1-e/.34),ex=Math.abs(bl.x)>.28?bl.x-Math.sign(bl.x)*.28:0,ez=bl.z>.7?bl.z-.7:bl.z<.15?bl.z-.15:0,z=dt>0?Math.min(1,dt*16):0;s.bx_=(s.bx_||0)+(cl(ex,-.5,.5)*u-(s.bx_||0))*z;s.bz_=(s.bz_||0)+(cl(ez,-.3,.45)*u-(s.bz_||0))*z;o.p.x+=s.bx_;o.p.z+=s.bz_}else if(s.bx_||s.bz_){const z=Math.exp(-dt*12);s.bx_*=z;s.bz_*=z;o.p.x+=s.bx_;o.p.z+=s.bz_}
const FC=q.act==="feint"&&bw?contacts(q,bl):null;if(FC){/* tana to'pga yetadigan joyga suriladi */let mx=0,mz=0;for(let k=0;k<2;k++){const c=FC[k];if(c.w<.01)continue;h.set(L[k].x,-.05,0).applyQuaternion(o.q[0]).add(o.p);const n=Math.sqrt(Math.max(.01,.755*.755-(h.y-c.y)**2)),dx=c.x-h.x,dz=c.z-h.z,D=Math.hypot(dx,dz),x=Math.min(.4,Math.max(0,D-n*.94))*c.w;if(x>0){mx+=dx/D*x;mz+=dz/D*x}}s.fx_=mx;s.fz_=mz;o.p.x+=mx;o.p.z+=mz;s.fe_=0}else if(s.fx_||s.fz_){const z=Math.exp(-dt*12);s.fx_*=z;s.fz_*=z;if(Math.abs(s.fx_)+Math.abs(s.fz_)<.004)s.fx_=s.fz_=0;o.p.x+=s.fx_;o.p.z+=s.fz_}
const rcv=!q.act&&bw&&(q.cue==="toe"||q.cue==="cush")?q.cue==="toe"?cl(q.cu/.08)*cl((.34-q.cu)/.08):cl(q.cu/.07)*cl((.32-q.cu)/.1)*.9:0,free=kick?-1:q.cue==="sole"||q.cue==="out"||q.cue==="reach"||q.cue==="thigh"&&q.cu<.42||rcv>0?q.rf?0:1:-1;
const cy0=q.v>1.2&&!q.cue&&!q.act&&!s.mv,sm=!!s.mv,sl=s.loc==="s"||s.loc==="b",vL=sm?1.6+q.v*1.05:sl?1.3+q.v*.85:1.1+q.v*.55,DL=cy0?.44:q.act==="tackle"||q.cue&&q.cue!=="turn"?.14:sm?.46:.36,vU=sm?3+q.v*1.5:sl?2.4+q.v*1.2:2.2+q.v*.9;
/* burilish va tormozda oyoq tezroq qotadi, yetmay qolsa sudralmaydi: qisqa qadam qo'yadi */
const tz=q.act&&q.act!=="tackle"?0:Math.max(cl((Math.abs(s.om||0)-1.2)/2.5)*cl(q.v/1.5),cl((-(s.dc||0)-3)/5)*cl(q.v/.6)),vl_=vL*(1+.9*tz),vu_=vU*(1+1.1*tz);
/* yer: gavda qiyshayganda ham har qadamda tag maysaga tegadi (eng past nuqta kuzatib boriladi) */
{let lo=9;for(let k=0;k<2;k++){chain(o,k);for(let z=0;z<3;z++)lo=Math.min(lo,out_(wp.set(0,-.06,PZ[z]).applyQuaternion(g3).add(an),o).multiplyScalar(sc).applyQuaternion(R.quaternion).y)}if(s.gm===undefined||q.cut)s.gm=0;s.gm=Math.min(lo,s.gm+dt*.07);const g=s.gm>.02?Math.min(.14,s.gm-.02):s.gm<-.01?Math.max(-.12,s.gm+.01):0;s.gd=(s.gd||0)+(g-(s.gd||0))*(dt>0?Math.min(1,dt*(g<(s.gd||0)?40:14)):0);o.p.y-=s.gd/sc}
/* tayanch: tovon, kaft yoki oyoq uchi, qaysi biri yerda bo'lsa o'sha nuqta qotadi. Qulf tanaga tortilmaydi: siljish oldindan, oyoq havodaligida yarmi hisobga olinadi */
const cy=q.v>1.2&&!q.cue&&(!q.act||q.act==="tackle"),ivx=q.vx||0,ivz=q.vy||0;
for(let k=0;k<2;k++){const f=F[k];f.go=0;if(k===free){/* qabul: oyoq to'pni kutib oladi va u bilan birga orqaga yumshoq tortiladi */if(rcv>.01&&bl.y<.95){chain(o,k);const tu=q.cue==="toe",w=rcv*rcv*(3-2*rcv);tg.set(bl.x*(tu?1:.85),tu?Math.max(.075,bl.y-.15):Math.max(.08,bl.y-.03),bl.z-(tu?.1:.17));in_(tg,o);const m=tg.distanceTo(an);tg.lerpVectors(an,tg,w*(m>.6?.6/m:1));leg(o,k,tg)}f.on=false;f.ox=f.oz=0;f.px=null;continue}chain(o,k);let lo=9,pi=1;for(let z=0;z<3;z++){const w=out_(PT[z].set(0,-.06,PZ[z]).applyQuaternion(g3).add(an),o).multiplyScalar(sc).applyQuaternion(R.quaternion).add(R.position);if(w.y<lo-.004){lo=w.y;pi=z}}
const mid=PT[1];
if(FC&&FC[k].w>.01){const c=FC[k];f.on=false;f.px=mid.x;f.pz=mid.z;f.ox=f.oz=0;in_(tg.set(c.x,c.y,c.z),o).sub(an).multiplyScalar(c.w).add(an);leg(o,k,tg);sole(o,k,c.p,c.r,c.w);continue}
if(k===kl&&kw>.01){f.on=false;f.px=mid.x;f.pz=mid.z;f.ox=f.oz=0;/* kaft to'pning orqa tomoniga tegadi */tg.set(0,-.045,.1).applyQuaternion(g3);const D=q.act==="shot"||q.act==="long"?.13:.12;if(hl)tg.set(bl.x,.13,bl.z+.17);else tg.set(bl.x-tg.x*.6,Math.max(.07,bl.y-tg.y-.02),bl.z-tg.z-D);in_(tg,o);const m=tg.distanceTo(an),w=kw*(m>.75?.75/m:1);tg.lerpVectors(an,tg,w);leg(o,k,tg);continue}
const vx=f.px===null||dt<=0?99:(mid.x-f.px)/dt,vz=f.px===null||dt<=0?0:(mid.z-f.pz)/dt,v=Math.hypot(vx,vz);f.px=mid.x;f.pz=mid.z;
f.v=v>90?0:v;const w=PT[pi];if(!f.on&&lo<.035&&v<vl_&&!(f.lu>.05)){f.on=true;f.pi=pi;f.x=w.x+f.ox;f.z=w.z+f.oz;f.sx=f.ox;f.sz=f.oz;f.t=0;f.re=0}
if(f.on){f.t+=dt;if(f.pi!==pi&&f.d){/* og'irlik tovondan uchga o'tdi: yangi nuqta turgan joyida qotadi */f.pi=pi;f.x=f.d[pi*2];f.z=f.d[pi*2+1]}f.ox=f.x-w.x;f.oz=f.z-w.z;const D=Math.hypot(f.ox,f.oz);
const br=lo>.05||D>DL||v>vu_;/* avval ko'tariladi, keyin suriladi */if(br&&lo<.034&&lo+(f.oy||0)<.037&&D<.62&&(f.re||0)<4)f.re=(f.re||0)+1;else if(br){f.on=false;if(lo<.05)f.lu=.12;/* bu tayanishda yig'ilgan siljishning yarmi keyingi qadamga oldindan beriladi */if(cy&&f.t>.03){f.bx=-(f.ox-f.sx)*.5;f.bz=-(f.oz-f.sz)*.5;f.bh=Math.atan2(ivx,ivz)}else f.bx=f.bz=f.bh=0}
else if(!cy&&D>.2&&q.v<1.6&&!(F[1-k].lu>.04)){/* turgan joyida oyog'ini sudramaydi: kichik qadam qo'yadi */f.on=false;f.lu=.22}}f.lu=Math.max(0,(f.lu||0)-dt);
if(!f.on){const z=1-Math.exp(-dt*14);let bx=0,bz=0;if(cy&&f.bx!==undefined){const a=Math.atan2(ivx,ivz)-f.bh,c=Math.cos(a),n=Math.sin(a);bx=f.bx*c+f.bz*n;bz=f.bz*c-f.bx*n}f.ox+=(bx-f.ox)*z;f.oz+=(bz-f.oz)*z}
{const d=f.d||(f.d=[]);for(let z=0;z<3;z++){d[z*2]=PT[z].x+f.ox;d[z*2+1]=PT[z].z+f.oz}}
/* havodagi oyoq maysani sidirmaydi */
{const c=f.on&&f.re?.065-lo:f.on||v>90?0:Math.max(f.lu>.03?.06-lo:0,FC?0:.05*cl((v-.8)/.5)-lo,Math.min(.09,.075*cl((v-1.6)/3.5)-lo),0);f.oy=(f.oy||0)+(c-(f.oy||0))*Math.min(1,dt*(c>(f.oy||0)?f.re?55:45:30))}
{const c=f.on&&f.t<.5?Math.max(-.05,-Math.max(0,lo-.004)):0;f.dy=(f.dy||0)+((lo<.05?c:0)-(f.dy||0))*Math.min(1,dt*(f.on?28:60))}
if(Math.abs(f.ox)+Math.abs(f.oz)+f.oy-f.dy>.003){tg.set(f.ox,0,f.oz).applyQuaternion(iq).divideScalar(sc);tg.y=(f.oy+f.dy)/sc;vin(tg,o);SF=q.v>.6?1:0;leg(o,k,tg.add(an));SF=0}chain(o,k);(f.ta||(f.ta=V())).copy(an);f.go=1}
/* bo'g'im bir kadrda inson uddalay olmaydigan burchakka burilmaydi */
{const J=s.jl||(s.jl=[7,8,9,10,11,12].map(()=>Q())),fr=q.act&&q.act!=="tackle"||s.jn===undefined||dt<=0;s.jb=q.tk!=null||kw>0?.15:Math.max(0,(s.jb||0)-dt);const mx=dt*(s.jb>0?48:25);for(let i=0;i<6;i++){const c=o.q[7+i];if(!fr){const g=J[i].angleTo(c);if(g>mx)c.copy(J[i].clone().slerp(c,mx/g))}J[i].copy(c)}s.jn=1;
/* chegara oyoqni ortda qoldirsa: tayanch oyoq joyiga qaytariladi, havodagisi maysaga botmaydi */
if(!fr)for(let k=0;k<2;k++){const f=F[k];if(!f.go)continue;chain(o,k);if(f.on){const D=f.ta.distanceTo(an);if(D>.004){SF=q.v>.6?1:0;leg(o,k,tg.copy(f.ta));SF=0}}else{let lo=9;for(let z=0;z<3;z++)lo=Math.min(lo,out_(wp.set(0,-.06,PZ[z]).applyQuaternion(g3).add(an),o).multiplyScalar(sc).applyQuaternion(R.quaternion).y);const n=.045*cl(((f.v||0)-.8)/.5)-lo;if(n>.002){tg.set(0,n/sc,0).applyQuaternion(iq);vin(tg,o);leg(o,k,tg.add(an))}}for(const i of[k*2,k*2+1,4+k]){const c=o.q[7+i],g=J[i].angleTo(c),m=dt*12;if(g>m)c.copy(J[i].clone().slerp(c,m/g));J[i].copy(c)}}}}

/* Yotgan va turayotgan tana maysaga botmaydi: gavda ko'tariladi, qo'l-oyoq bo'g'imlari yer ustida bukiladi. ar: qo'llar ham tekshirilsin */
const c0=V(),c1=V(),yo=V(),ya=Q(),YP=[[0,0,.02,.11],[0,-.02,0,.095,.095],[0,-.02,0,.095,-.095],[1,.2,0,.105],[1,.34,.01,.105],[1,.66,.02,.1]];
const seg=(a,l,r,out)=>{/* a: bo'g'im, c1: yo'nalish; uchi r dan past bo'lsa gorizontalga yaqinlashtiriladi */const y=a.y+c1.y*l;if(y>=r)return false;const ny=cl((r-a.y)/l,-1,.55);yo.set(c1.x+out.x*.35,0,c1.z+out.z*.35);if(yo.lengthSq()<1e-5)yo.set(out.x,0,out.z);yo.normalize().multiplyScalar(Math.sqrt(1-ny*ny));yo.y=ny;return true};
export function yotma(o,ar=1){let up=0;g1.copy(o.q[0]).multiply(o.q[1]);for(const[t,y,z,r,x=0]of YP){c0.set(x,y,z).applyQuaternion(t?g1:o.q[0]);up=Math.max(up,r-(c0.y+o.p.y))}if(up>0)o.p.y+=Math.min(up,.3);
for(let k=0;k<2;k++){chain(o,k);if(an.y<.066){tg.set(an.x,.066,an.z);leg(o,k,tg);chain(o,k)}if(kn.y<.066){const l=L[k],m=k?1:-1;c1.copy(kn).sub(h).divideScalar(A);c0.set(m,0,0).applyQuaternion(o.q[0]);if(seg(h,A,.066,c0)){r.setFromUnitVectors(c1,yo);g1.premultiply(r);o.q[l.a].copy(ya.copy(o.q[0]).invert().multiply(g1));o.q[l.b].copy(ya.copy(g1).invert().multiply(g2));chain(o,k);if(an.y<.066){c1.copy(an).sub(kn).divideScalar(B);if(seg(kn,B,.066,c0)){r.setFromUnitVectors(c1,yo);g2.premultiply(r);o.q[l.b].copy(ya.copy(g1).invert().multiply(g2))}}}}
/* oyoq uchi: yuztuban yotganda orqaga cho'ziladi */chain(o,k);c1.set(0,-.06,.155).applyQuaternion(g3).divideScalar(.1662);c0.copy(an).sub(kn).divideScalar(B);if(seg(an,.1662,.004,c0)){r.setFromUnitVectors(c1,yo);g3.premultiply(r);o.q[L[k].f].copy(ya.copy(g2).invert().multiply(g3))}}
if(ar)for(let k=0;k<2;k++){const m=k?1:-1,z=k?5:3;g3.copy(o.q[0]).multiply(o.q[1]);c0.set(m*.215,OL.sh,0).applyQuaternion(g3).add(o.p);an.set(m,0,.3).applyQuaternion(g3);g1.copy(g3).multiply(o.q[z]);g2.copy(g1).multiply(o.q[z+1]);c1.set(0,-1,0).applyQuaternion(g1);let ch=0;if(seg(c0,.27,.05,an)){r.setFromUnitVectors(c1,yo);g1.premultiply(r);ch=1;c1.copy(yo)}kn.copy(c0).addScaledVector(c1,.27);c1.set(0,-1,0).applyQuaternion(g2);if(seg(kn,.41,.03,an)){r.setFromUnitVectors(c1,yo);g2.premultiply(r);ch=1}if(ch){o.q[z].copy(ya.copy(g3).invert().multiply(g1));o.q[z+1].copy(ya.copy(g1).invert().multiply(g2))}}}
