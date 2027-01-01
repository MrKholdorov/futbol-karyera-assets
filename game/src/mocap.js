// Motion capture player animation. Clips: mocap.cs.cmu.edu (NSF EIA-0196217).
import*as T from"three";import{cad}from"./sim.js";import{mirror,feet,yotma}from"./feet.js";import{blend,drive,recv,trip,tumble,keep,kvar}from"./body.js";import{plan,strafe,resid,body,fallDir}from"./moves.js";import{leap,kicks,setp}from"./aksh.js";import{fpose,phase}from"./fint.js";import{nishon,hug,rung,KINDS}from"./nishon.js";import{hands}from"./qol.js";import{rost}from"./gavda.js";import{jon}from"./tirik.js";import{silliq}from"./silliq.js";import{O as OL,egil}from"./suyak.js";import{tepish,voley,tayyor,chiziq,qoyish}from"./standart.js";import{past as gpast,kuchq,otishT}from"./darv.js";import{gait as manner,rest,pose2}from"./uslub.js";
const NB=13,B=["hips","torso","head","armL","foreL","armR","foreR","legL","shinL","legR","shinR","footL","footR"];
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
const Y=new T.Vector3(0,1,0),DN=new T.Vector3(0,-1,0);
let C=null,D=null;
export const ready=fetch("/hero/mocap2.bin").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{const n=new DataView(b).getUint32(0,true);C=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))).c;D=new Int16Array(b,4+n);mend();return true}).catch(()=>false);
class Pose{constructor(){this.q=[];for(let i=0;i<NB;i++)this.q.push(new T.Quaternion);this.p=new T.Vector3}
copy(o){for(let i=0;i<NB;i++)this.q[i].copy(o.q[i]);this.p.copy(o.p);return this}
mix(o,t){if(t<=0)return this;for(let i=0;i<NB;i++)this.q[i].slerp(o.q[i],t);this.p.lerp(o.p,t);return this}}
/* yozuvdagi nuqsonlar: tez yugurish oxirida tos 19 sm sakraydi (ikkinchi yarim qadam birinchisiga teng), tik turishda bosh orqasigacha buriladi */
/* yozuvdagi titrash: davriy yurish kliplari vaqt bo'yicha tekislanadi. Ikki bosqichli (2S-S*S), shuning uchun qadam kengligi yo'qolmaydi */
function tekis(n,sg,J){const c=C[n],N=c.n,R=Math.ceil(sg*3),g=[];let W=0;for(let i=-R;i<=R;i++){const w=Math.exp(-i*i/(2*sg*sg));g.push(w);W+=w}
for(const j of J){const o=j<13?j*4:52+j-13,w=j<13?4:1,A=[];for(let i=0;i<N;i++){const x=c.o+i*S55+o,v=[];for(let k=0;k<w;k++)v.push(D[x+k]);if(w===4){const m=Math.hypot(...v)||1,p=A[i-1],s=p&&v.reduce((a,e,k)=>a+e*p[k],0)<0?-1:1;for(let k=0;k<4;k++)v[k]*=s*16384/m}A.push(v)}
const S=X=>X.map((v,i)=>v.map((_,k)=>{let a=0;for(let z=-R;z<=R;z++){const q=X[((i+z)%N+N)%N];const s=w===4&&q.reduce((e,t,y)=>e+t*v[y],0)<0?-1:1;a+=g[z+R]*q[k]*s}return a/W})),S1=S(A),S2=S(S1);for(let i=0;i<N;i++){const x=c.o+i*S55+o;for(let k=0;k<w;k++)D[x+k]=Math.round(cl(2*S1[i][k]-S2[i][k],-32767,32767))}}}
function mend(){const c=C.sprint,h=c.n/2;for(let i=Math.floor(c.n*.8);i<c.n;i++){const x=c.o+i*S55+53,y=c.o+(i-h)*S55+53;if(Math.abs(D[x]-D[y])>240)D[x]=D[y]}
tekis("sprint",1.7,[1,2,3,4,5,6,7,8,9,10,11,12]);tekis("sprint",1.2,[0,13,14,15]);for(const k of["run","jog"])tekis(k,1.3,[1,2,3,4,5,6,7,8,9,10,11,12]);tekis("walk",.9,[3,4,5,6,7,8,9,10,11,12]);for(const k of["idle2","joy"]){const c=C[k];if(!c)continue;for(let i=0;i<c.n;i++){const x=c.o+i*S55+8;qa.set(D[x],D[x+1],D[x+2],D[x+3]);const m=qa.length()||1;qa.normalize();if(qa.w<0)qa.set(-qa.x,-qa.y,-qa.z,-qa.w);const a=2*Math.acos(Math.min(1,qa.w));if(a>.8){qb.identity().slerp(qa,(.8+(a-.8)*.12)/a);D[x]=qb.x*m;D[x+1]=qb.y*m;D[x+2]=qb.z*m;D[x+3]=qb.w*m}}}}
const qa=new T.Quaternion,qb=new T.Quaternion,qc=new T.Quaternion,ea=new T.Euler,va=new T.Vector3,vb=new T.Vector3,vc=new T.Vector3;
const S55=55,HP=new T.Vector3(0,-.165,-.015);
function samp(name,t,out,ph){const c=C[name];let f=ph!==undefined?((ph%1)+1)%1*c.n:t*c.fps;let i,j,a;
if(c.l){f=((f%c.n)+c.n)%c.n;i=Math.floor(f);a=f-i;j=(i+1)%c.n}else{f=cl(f,0,c.n-1);i=Math.min(c.n-2,Math.floor(f));a=f-i;j=i+1}
const x=c.o+i*S55,y=c.o+j*S55;for(let k=0;k<NB;k++){const u=x+k*4,v=y+k*4;qa.set(D[u],D[u+1],D[u+2],D[u+3]).normalize();qb.set(D[v],D[v+1],D[v+2],D[v+3]).normalize();out.q[k].copy(qa).slerp(qb,a)}
out.p.set(lerp(D[x+52],D[y+52],a)/4e3,lerp(D[x+53],D[y+53],a)/4e3,lerp(D[x+54],D[y+54],a)/4e3);return out}
/* turganda tana o'yin yo'nalishidan uzoq burilib ketmasin */
function front(o){const q=o.q[0],y=2*Math.atan2(q.y,q.w),w=Math.atan2(Math.sin(y),Math.cos(y));if(Math.abs(w)>.05){qa.setFromAxisAngle(Y,-w*.75);q.premultiply(qa);o.p.applyQuaternion(qa)}return o}
const dur=n=>C[n].n/C[n].fps;
const P1=new Pose,P2=new Pose,P3=new Pose;
// read the pose the game code built by hand, folding root tilt into the hips
function read(a,out){for(let i=0;i<NB;i++){const b=a[B[i]];b?out.q[i].copy(b.quaternion):out.q[i].identity()}
out.p.set(0,a.hips.position.y,0);const r=a.root.rotation;if(r.x||r.z){qc.setFromEuler(ea.set(r.x,r.y,r.z));qb.setFromAxisAngle(Y,-r.y);qc.premultiply(qb);out.q[0].premultiply(qc);out.p.applyQuaternion(qc)}return out}
const GAIT=["walk","jog","run","sprint"];
/* "sprint" klipida ikki qadam sikli bor: yarim faza bilan olinadi. Qadam chastotasi tezlikka bog'liq (cad) */
const PH0=-.055,gs_=(n,ph,o)=>samp(n,0,o,n==="sprint"?ph/2:ph);
/* yugurish kuchi: yozuvlar sekin yugurishdan olingan, tezlik oshganda qo'l, son va tizza amplitudasi ham o'sadi, tana esa kamroq sakraydi */
const ORT={},ort=n=>{let m=ORT[n];if(m)return m;m=ORT[n]={q:{},y:0};const c=C[n],P=new Pose,N=c.n;for(const k of[3,5,7,9])m.q[k]=new T.Quaternion(0,0,0,0);for(let i=0;i<N;i++){samp(n,i/c.fps,P);m.y+=P.p.y/N;for(const k of[3,5,7,9]){const a=m.q[k],b=P.q[k],g=a.dot(b)<0?-1:1;a.set(a.x+b.x*g,a.y+b.y*g,a.z+b.z*g,a.w+b.w*g)}}for(const k in m.q)m.q[k].normalize();return m};
const katta=(q,m,g)=>{qa.copy(m);if(qa.dot(q)<0)qa.set(-qa.x,-qa.y,-qa.z,-qa.w);qb.copy(qa).invert().multiply(q);if(qb.w<0)qb.set(-qb.x,-qb.y,-qb.z,-qb.w);const n=Math.hypot(qb.x,qb.y,qb.z);if(n<1e-5)return 0;const h=Math.atan2(n,qb.w),t=Math.sin(Math.min(1.25,h*g))/n;const x=2*qb.x*h/n;qb.set(qb.x*t,qb.y*t,qb.z*t,Math.cos(Math.min(1.25,h*g)));q.copy(qa).multiply(qb);return x};
function kuch(o,s,v,n,dt){const sh=1-.75*(s.short||0),bl_=s.lk!=null?.55:1,ga=(.16*cl((v-1.6)/2)+.5*cl((v-4)/3.5))*sh,gl=(.13*cl((v-2.4)/1.6)+.21*cl((v-4.6)/3))*sh*bl_;if(ga<.01&&gl<.01)return;const m=ort(n);
for(const k of[3,5]){const x=katta(o.q[k],m.q[k],1+ga);o.q[k].premultiply(e(qa,0,0,(k<4?-1:1)*.09*cl((v-3)/4)));/* oldinda tirsak yig'iladi, orqada ochiladi */o.q[k+1].multiply(e(qa,cl(x*.55,-.3,.42)*Math.min(1,ga*2)))}
for(const k of[7,9]){katta(o.q[k],m.q[k],1+gl);const a=2*Math.acos(cl(Math.abs(o.q[k+1].w)));o.q[k+1].multiply(e(qa,.34*ss((a-.95)/.8)*Math.min(1,gl*3)))}
o.p.y=m.y+(o.p.y-m.y)*(1-.42*cl((v-3.5)/3)*sh)}
function gait(s,v,dt,out){if(s.loc&&s.loc!=="f"&&strafe(s,v,dt,out,C,samp,mirror,P3))return out;/* tormoz, keskin burilish va joyidan qo'zg'alishda qadam qisqaradi va tezlashadi */const v0=v,sh=s.short||0;v=v0*(1-.3*sh);let i=0;while(i<2&&v>C[GAIT[i+1]].v)i++;const a=C[GAIT[i]].v,b=C[GAIT[i+1]].v,w=cl((v-a)/(b-a));
const adv=dt*cad(v)*(v>.1?v0/v:1);s.ph+=adv*(s.rev?-1:1);/* to'pga yaqin oyoq tegadi (yarim sikl), tuzatish qadamni hech qachon to'xtatib qo'ymaydi */if(s.lk!=null&&!s.rev){let d=(s.lk+PH0-s.ph)*2;d=(d-Math.round(d))/2;s.ph+=cl(d*Math.min(1,dt*7),-.4*adv,.6*adv)}
if(s.fph!=null){let d=s.fph-s.ph;d-=Math.round(d);s.ph+=d*Math.min(1,dt*20)}
gs_(GAIT[i],s.ph,out);if(w>.01){gs_(GAIT[i+1],s.ph,P3);out.mix(P3,w)}kuch(out,s,v0,GAIT[w>.5?i+1:i],dt);return out}
const e=(q,x,y=0,z=0)=>q.setFromEuler(ea.set(x,y,z));
// goalkeeper dive. pr 0..1 take-off to full stretch, af = seconds after the reach
function dive(a,s,d,out){const{pr,af,dir,th,hy0,hx,hy,tgt}=d;samp("gk",0,out);const load=Math.sin(PI*cl(pr/.38)),g0_=cl((pr-.1)/.9),go=ss(g0_)*.55+g0_*.45*cl(g0_*5);
let ang=lerp(.12*load,th,go),y=lerp(out.p.y-.16*load,hy,Math.sin(go*PI/2)),x=lerp(0,hx,go);
if(af>0){const fall=y-3.6*af*af-.5*af,gr=.2;const k=cl((y-Math.max(gr,fall))/Math.max(.05,y-gr));y=Math.max(gr,fall);if(y<=gr+.001&&!s.lt)s.lt=af;ang=lerp(ang,Math.max(th,1.5),k);x+=dir*.42*(1-Math.exp(-4*af))*(th>.5?1:0);if(th<=.5){y=Math.max(.8,hy-2.5*af*af);ang=lerp(d.th,0,ss(af*3))}}
out.p.set(x,y,.0);const k=ss(go*1.3),kt=ss(pr*3.2);const tilt=e(new T.Quaternion,.06*go,dir*.25*go,-dir*ang);
out.q[0].slerp(tilt,kt);out.q[1].slerp(e(qa,.05,0,-dir*.18*go),k);out.q[2].slerp(e(qa,-.12,dir*.2,dir*.25*go),k);
const nr=dir>0?[9,10,12]:[7,8,11],fr=dir>0?[7,8,11]:[9,10,12],f=af>0?ss(af*2.5):0;
out.q[nr[0]].slerp(e(qa,lerp(-.12,-.55,f),0,dir*.1),k);out.q[nr[1]].slerp(e(qa,lerp(.25,.95,f)),k);out.q[nr[2]].slerp(e(qa,.7),k);
out.q[fr[0]].slerp(e(qa,lerp(-.85,-.6,f),0,-dir*.22),k);out.q[fr[1]].slerp(e(qa,lerp(1.25,1.05,f)),k);out.q[fr[2]].slerp(e(qa,.5),k);
// both hands to the ball
if(tgt){const w=ss((pr-.1)/.5),hug=d.hug?ss((af-.25)*3):0;for(const m of[-1,1]){const A=m<0?3:5;va.set(tgt.x+m*.09,tgt.y+(m*dir>0?-.03:.07),tgt.z);// in root space, metres of the rig
vb.set(m*.215,OL.sh,0).applyQuaternion(out.q[1]).applyQuaternion(out.q[0]).add(out.p);va.sub(vb);const L=va.length();qc.copy(out.q[0]).multiply(out.q[1]).invert();va.normalize().applyQuaternion(qc);qa.setFromUnitVectors(DN,va);const bend=Math.acos(cl(L/.62,.35,1));qa.multiply(e(qb,bend*.9));out.q[A].slerp(qa,w);out.q[A+1].slerp(e(qb,-bend*1.9-.06),w);
if(hug>0){out.q[A].slerp(e(qb,-.95,0,m*-.22),hug);out.q[A+1].slerp(e(qb,-1.75,0,-m*.35),hug)}}}
return out}
const hand=(a,m,o)=>o.set(0,-.33,0).applyMatrix4((m<0?a.foreL:a.foreR).matrixWorld);
const KM=["k3","k6","k11"];
const seqKick=.36;// seconds of wind-up before contact in passing play
function key(a,st,s,isK,i){const m=a.mode;if(m==="celebrate")return"c:"+(a.celeb||"hop");return m}
function target(a,st,s,dt,v,isK,i,out){const m=a.mode;read(a,out);s.kick&&m!=="kick"&&m!=="run"&&st.mode!=="replay"&&(s.kick=null);
if(s.kick){samp(s.kick.n,s.kick.t,out);out.p.x=out.p.z=0;if(s.kick.rf)mirror(out);if(s.kick.lv&&v>1.2){P2.copy(out);gait(s,v,dt,out);const w=cl(1-(v-2)*.09,.45,1)*Math.min(1,s.kick.w);out.mix(P2,w)}return out}
if(s.mv&&(m==="run"||m==="idle"||m==="ready")){samp(s.mv.n,s.mv.t,out);if(s.mv.mir)mirror(out);return out}
switch(m){
case"run":return v<.35?samp("idle",s.t+i*1.7,out):gait(s,v,dt,out);
case"airplane":{P2.copy(out);v<.35?samp("idle",s.t,out):gait(s,v,dt,out);const w=ss(s.mt*3);for(const k of[3,4,5,6])out.q[k].slerp(P2.q[k],w);return out}
case"idle":if(v>.35)return gait(s,v,dt,out);return front(samp(i%3===1?"idle2":"idle",s.t*(.92+i%5*.04)+i*1.7,out));
case"ready":{if(isK){samp("gk",s.t,out);for(const k of[-1,1]){const A=k<0?3:5;out.q[A].slerp(e(qa,-.5,0,k*.62),.75);out.q[A+1].slerp(e(qa,-.75),.7)}}else if(v>1.2)return gait(s,v,dt,out);else front(samp("ready",s.t+i*.9,out));
const vv=cl(s.vs/1.2,-1,1);if(Math.abs(vv)>.08){s.sp=(s.sp||0)+dt*1.9;const q=Math.sin(s.sp*2*PI),am=Math.abs(vv);out.q[7].premultiply(e(qa,-.16*am*Math.max(0,q),0,-.16*am*q));out.q[9].premultiply(e(qa,-.16*am*Math.max(0,-q),0,.16*am*q));out.q[8].multiply(e(qa,.35*am*Math.max(0,q)));out.q[10].multiply(e(qa,.35*am*Math.max(0,-q)))}return out}
case"kick":{const c=C[KM[i%3]];const t=c.k-seqKick+s.mt;samp(KM[i%3],t,out);out.p.x=out.p.z=0;return out}
case"celebrate":{const t=s.mt,c=a.celeb||"hop";if(KINDS.includes(c)){nishon(a,out,c,t,i,foot,a.lv===undefined);return out}if(a===st.actors.shooter||c!=="hop"){
if(c==="flip"){const L=dur("flip");if(t<L-.05){samp("flip",t,out);out.p.z*=.35;out.p.x*=.35;return out}samp("flip",L,P3);const zx=P3.p.z*.35;samp("yes",(t-L)%6<3?(t-L)%6+.35:6.35-(t-L)%6,out);P3.mix(out,ss((t-L+.05)/.35));out.copy(P3);out.p.z=zx+out.p.z*0;return out}
if(c==="siu"){const L=dur("spin");if(t<L-.42){samp("spin",t,out);out.p.x*=.3;out.p.z*=.3;return out}const u=t-L+.42,w=ss(u*6);samp("spin",t,out);e(P2.q[0],0);P2.copy(out);e(P2.q[0],-.05);e(P2.q[1],-.14);e(P2.q[2],-.22);for(const k of[-1,1]){const A=k<0?3:5,Lg=k<0?7:9;e(P2.q[A],.42,0,k*.62);e(P2.q[A+1],-.12);e(P2.q[Lg],-.05,0,k*.34);e(P2.q[Lg+1],.1);e(P2.q[k<0?11:12],0,k*.2,-k*.3)}P2.p.set(0,.83+Math.sin(u*2.2)*.006,0);return out.mix(P2,w)}
if(c!=="hop"){return out}}
const n=a===st.actors.shooter?"joy":i%2?"yes":"joy",L=dur(n),u=(t+(i%4)*.35)%(2*L);return samp(n,u<L?u:2*L-u,out),out.p.x*=.5,out.p.z*=.5,out}
case"sad":{const n=i%2||a===st.actors.shooter?"upset":"sad",L=dur(n),u=s.mt+i%3*.2;return u<L?samp(n,u,out):samp("idle",u,out)}
case"fall":{samp("roll",s.mt,out);out.p.x*=.4;out.p.z*=.55;return out}
case"wallJump":{P2.copy(out);samp("jump",.62+cl(a.k)*.78,out);for(const k of[3,4,5,6])out.q[k].slerp(P2.q[k],.85);out.p.x=out.p.z=0;return out}
case"slide":{const w=ss(s.mt*4);e(out.q[0],-.95,0,.28);out.p.set(0,lerp(.7,.27,w),0);e(out.q[1],.5,.25,0);e(out.q[2],.35);e(out.q[9],-.72,0,.06);e(out.q[10],.12);e(out.q[7],-1.05,0,-.3);e(out.q[8],1.65);e(out.q[11],.3);e(out.q[12],.25);e(out.q[3],.75,0,-.55);e(out.q[4],-.35);e(out.q[5],-.45,0,.95);e(out.q[6],-.5);return out}
default:return out}}
function keeperDive(a,st,s,dt,out){if(s.ld){s.dv=s.ld;if(s.ld.af<=0)s.lt=0;return dive(a,s,s.ld,out)}const f=st.mode==="fly"||s.f?st.flight||s.f:null;const sc=a.root.scale.x,bx=st.ball.position;let d;
if(st.mode==="replay"&&st._rp){const r=st._rp;s.f=r.f;const u=Math.min(1,r.t/r.f.dur);d=mk(r.f,u,Math.max(0,r.t-r.f.dur),r.ks.x)}
else if(f&&st.mode!=="seq"){if(st.flight)s.f=st.flight;const u=Math.min(1,f.t/f.dur);if(u>=1)s.af=(s.af||0)+dt;else s.af=0;d=mk(f,u,s.af,(st.keeperStart||a.root.position).x)}
else{const k=cl(a.k),dir=a.dir||1;if(k>=1)s.af=(s.af||0)+dt;else s.af=0;va.copy(bx).sub(a.root.position).divideScalar(sc);d={pr:k,af:s.af,dir,th:1.25-.35*(a.high||0),hx:dir*.25,hy:.62+.5*(a.high||0),tgt:{x:cl(va.x*Math.cos(a.root.rotation.y)-va.z*Math.sin(a.root.rotation.y),-1.6,1.6),y:cl(va.y,.1,2.2),z:.12},hug:0};s.rx=null}
function mk(f,u,af,x0){const save=f.result==="save",dx=f.kx-x0,dir=Math.sign(dx)||1,ad=Math.abs(dx);const th=ad<.45?.12:ad<.95&&ky>.7?.12+(ad-.45)*.72:cl(.45+(ad-.45)*.62+(f.ky<.7?.35:0)-(f.ky>1.5?.12:0),.3,1.52);const R=1.06;const hx=(dx-dir*R*sc*Math.sin(th)),hy=cl(f.ky/sc-R*Math.cos(th),.3,1.3);s.rx=x0;const pr=save?cl((u-.22)/.78):cl((u-.18)/.7);
const tg={x:dx/sc,y:f.ky/sc,z:.14};if(af>0){tg.x+=dir*.42*(1-Math.exp(-4*af));tg.y=Math.max(.12,tg.y-3.6*af*af-.5*af)}return{pr,af:save||u>=1?af:0,dir,th,hx:hx/sc,hy,tgt:tg,hug:save}}
s.dv=d;if(af0(d))s.lt=0;return dive(a,s,d,out)}
const af0=d=>d.af<=0;
function foot(a,p){let lo=9;for(let k=0;k<2;k++){const x=k?.092:-.092,L=k?9:7,F=k?12:11;va.set(x,-.05,0).applyQuaternion(p.q[0]).add(p.p);qa.copy(p.q[0]).multiply(p.q[L]);va.add(vb.set(0,-.4,0).applyQuaternion(qa));qa.multiply(p.q[L+1]);va.add(vb.set(0,-.37,0).applyQuaternion(qa));qa.multiply(p.q[F]);lo=Math.min(lo,va.y+vb.set(0,-.06,.155).applyQuaternion(qa).y,va.y+vb.set(0,-.06,-.05).applyQuaternion(qa).y)}return lo}
/* yugurishga qaytganda qadam fazasi hozirgi oyoq holatiga mos tanlanadi */
function match(s){let i=0;while(i<2&&s.v>C[GAIT[i+1]].v)i++;const n=GAIT[i];let m=9e9,b=s.ph;for(let z=0;z<16;z++){gs_(n,z/16,P3);let d=0;for(const k of[7,8,9,10])d+=1-Math.abs(P3.q[k].dot(s.o.q[k]));if(d<m){m=d;b=z/16}}s.ph=b}
const SW={kick:.12,fall:.12,slide:.14,dive:.07,celebrate:.22,run:.16,airplane:.2,wallJump:.12};
function step(a,st,i,dt,isK){let s=a._m;const R=a.root,p=R.position;if(!s){s=a._m={t:Math.random()*20,ph:Math.random(),mt:0,k:"",o:new Pose,fr:new Pose,tg:new Pose,b:1,bd:.2,lp:p.clone(),v:0,vs:0,yaw:R.rotation.y,fresh:1}}
s.t+=dt;s.mt+=dt;const dx=p.x-s.lp.x,dz=p.z-s.lp.z,ds=Math.hypot(dx,dz);const jump=ds>1.2;s.jmp=ds>3;if(dt>0){const v=a.lv!==undefined?a.lv/R.scale.x:jump?0:ds/dt/R.scale.x;s.v+=(Math.min(10,v)-s.v)*Math.min(1,dt*(a.lv!==undefined?22:14));const c=Math.cos(R.rotation.y),n=Math.sin(R.rotation.y);s.vs+=((jump?0:(dx*c-dz*n)/dt)-s.vs)*Math.min(1,dt*10)}s.lp.copy(p);
const isDive=isK&&(a.mode==="dive"||a.mode==="hold"&&s.f&&st.mode!=="seq"||st.mode==="replay"&&st._rp);let k=isDive?"dive":key(a,st,s,isK,i);if(s.kick)k="kick!"+s.kick.id;
if(k!==s.k){s.fr.copy(s.o);s.b=s.fresh||jump||st===LS?1:0;if(st===LS&&k==="run"&&s.k!=="run"&&s.v>1.2)match(s);s.bd=SW[k.split(":")[0]]||(s.kick?.2:.24);s.k=k;s.mt=0;s.af=0;s.fresh=0;if(!isDive)s.f=null}else if(jump)s.b=1;
isDive?keeperDive(a,st,s,dt,s.tg):target(a,st,s,dt,s.v,isK,i,s.tg);
s.b=Math.min(1,s.b+dt/s.bd);s.o.copy(s.tg);if(s.b<1){P1.copy(s.fr).mix(s.tg,ss(s.b));s.o.copy(P1)}
const o=s.o;if(!isDive&&a.mode!=="fall"&&a.mode!=="slide"){const lo=foot(a,o);if(lo<0)o.p.y-=lo}
/* yugurganda bosh tekis turadi: ko'krak tebranishi bo'yinda so'nadi */
if(!isDive&&dt>0){const on=(a.mode==="run"||a.mode==="ready"||a.mode==="idle")&&!s.kick?1:0;qc.copy(o.q[0]).multiply(o.q[1]).multiply(o.q[2]);const np=Math.asin(cl(va.set(0,0,1).applyQuaternion(qc).y,-1,1));if(!(Math.abs(s.np_)<9)||jump||!on&&!(s.nw_>.01))s.np_=np;s.np_+=(np-s.np_)*Math.min(1,dt*2.5);s.nw_=(s.nw_||0)+(on-(s.nw_||0))*Math.min(1,dt*6);if(s.nw_>.01){/* yozuvlarda bosh ~18 gradus osmonga qaragan: ufqqa tushiriladi, keyin nigoh to'pga buriladi */const up=Math.max(0,s.np_-.03);o.q[2].premultiply(e(qa,cl((np-s.np_)*.8+up,-.3,.6)*s.nw_))}}
// eyes on the ball
if(st.ball&&!["celebrate","airplane","fall","sad"].includes(a.mode)){const L=st===LS?a.lk:null,bx=(L?L.x:st.ball.position.x)-p.x,bz=(L?L.y:st.ball.position.z)-p.z,D_=Math.hypot(bx,bz);let y=Math.atan2(bx,bz)-R.rotation.y;y=Math.atan2(Math.sin(y),Math.cos(y));
if(st===LS){/* bosh 55, yelka 17 gradusgacha buriladi; to'p orqada qolsa yelka osha qarab-qarab oladi */const far=Math.abs(y)>2.1;if(far)y=(s.t+i*.37)%1.9<.8?Math.sign(y)*1.3:0;const h=cl(y*.74,-.96,.96),tw=isDive||s.kick||["slide","dive"].includes(a.mode)?0:cl(y-h,-.3,.3)*(D_<1?.4:1),z=Math.min(1,dt*(L?11:7));s.hy=(s.hy||0)+(h-(s.hy||0))*z;s.ty=(s.ty||0)+(tw-(s.ty||0))*Math.min(1,dt*6);const pt=far?0:cl(Math.atan2(1.55-(L?1.4:st.ball.position.y),Math.max(D_,.6)),-.3,.5)*(D_<1.5&&!s.kick&&(s.t*.9+i*.37)%2.4>1?.08:.5)-(s.v>4.5?.08:0);s.hp=(s.hp||0)+(pt-(s.hp||0))*Math.min(1,dt*6);if(!isDive){if(Math.abs(s.ty)>.01)o.q[1].premultiply(qa.setFromAxisAngle(Y,s.ty));o.q[2].premultiply(e(qa,s.hp,0)).premultiply(qa.setFromAxisAngle(Y,s.hy-s.ty*.2))}}
else{y=Math.abs(y)>2.2?0:cl(y,-.9,.9)*.6;s.hy=(s.hy||0)+(y-(s.hy||0))*Math.min(1,dt*5);if(!isDive)o.q[2].premultiply(qa.setFromAxisAngle(Y,s.hy))}}
let dy=R.rotation.y-s.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));s.yaw=jump||s.kick?R.rotation.y:s.yaw+dy*Math.min(1,dt*(a.lv!==undefined?20:11));
return s}
function write(a,s){const o=s.o;for(let i=0;i<NB;i++){const b=a[B[i]];b&&b.quaternion.copy(o.q[i])}a.hips.position.copy(o.p);va.copy(HP).applyQuaternion(o.q[2]);a.head.position.set(HP.x-va.x,.81-OL.d+HP.y-va.y,HP.z-va.z);egil(a,s)}
export function pose(a,st,dt,i=0){if(!D)return;const s=step(a,st,i,dt,false);write(a,s);a.root.rotation.x=a.root.rotation.z=0}
export function install(t){if(t._mc)return;t._mc=1;const r=t.renderer,rd=r.render.bind(r);let last=performance.now();const sv=[];
r.render=function(sc,cam){const now=performance.now();let dt=Math.min(.05,(now-last)/1e3);last=now;const A=t.actors;if(!D||!A||sc!==t.scene)return rd(sc,cam);if(window.__mcdt!==undefined)dt=window.__mcdt;
if(t.mode==="fly"&&t.ts<1)dt*=t.ts;sv.length=0;const L=[A.shooter,A.keeper,A.ref,A.chaser,...A.mates,...A.opps];const rp=t.mode==="replay"&&t._rp;
const ks=A.shooter._m;if(ks&&ks.kick)kickStep(t,A.shooter,ks,dt);
L.forEach((a,i)=>{if(!a||!a.root.visible)return;const R=a.root;if(rp&&i>3&&(t.cfg?.type!=="free"||i<7)){R.visible=!1;sv.push([a,1]);return}
try{const s=step(a,t,i,dt,i===1);const y=R.rotation.y,py=R.position.y,px=R.position.x;sv.push([a,0,y,px,py,R.position.z]);R.rotation.set(0,s.yaw,0);write(a,s);if(s.k==="dive"){R.position.y=0;R.rotation.y=t.mode==="seq"?s.yaw:0;if(s.rx!=null)R.position.x=s.rx}
if(rp&&i===0&&t._rk){const q=t._rk;samp(q.n,q.t,P1);place(t,a,q,P1);P1.p.x=P1.p.z=0;s.o.copy(P1);write(a,s);R.rotation.y=q.yaw}}catch(x){window.__mcerr=x}});
const ka=A.keeper,k=ka._m;if(k&&k.k==="dive"&&t.flight&&t.flight.result==="save"&&t.flight.done&&t.mode!=="replay"){ka.root.updateMatrixWorld(!0);hand(ka,-1,va);hand(ka,1,vb);t.ball.position.copy(va).add(vb).multiplyScalar(.5);t.ball.position.z+=.07;t.ball.position.y=Math.max(.115,t.ball.position.y)}
try{rd(sc,cam)}finally{for(const q of sv){const a=q[0],R=a.root;if(q[1]){R.visible=!0;continue}if(a===A.shooter&&a._m.kick){continue}R.rotation.y=q[2];R.position.set(q[3],q[4],q[5])}}}}
function place(t,a,q,P){const c=Math.cos(q.yaw),n=Math.sin(q.yaw),k=a.root.scale.x,x=P.p.x*k,z=P.p.z*k;a.root.position.set(q.bx+x*c+z*n,0,q.bz-x*n+z*c)}
let kid=0;const LEAD=.82,CT=.34+.58*.46;
export function startKick(t){const a=t.actors.shooter;if(!D||!t.pre||!a._m)return;const f=t.pre.flight,b=t.ballHome,ty=t.cfg?.type;const n=ty==="penalty"?"k6":ty==="free"?"k11":KM[kid%3];const s=a._m;s.kick={id:++kid,n,t:C[n].k-LEAD,yaw:Math.atan2(f.tx-b.x,-b.z),bx:b.x,bz:b.z,fx:a.root.position.x,fz:a.root.position.z,a:0};t._kk=s.kick}
function kickStep(t,a,s,dt){const q=s.kick,c=C[q.n];if(t.mode==="pre"&&t.pre)q.t=Math.max(q.t,c.k-Math.max(0,CT-t.pre.t)/CT*LEAD);else q.t+=dt;if(a.mode!=="kick"&&a.mode!=="run"||t.mode==="aim"||t.mode==="seq"){s.kick=null;return}
if(q.t>=dur(q.n)-.02){if(t.mode!=="replay"&&t.mode!=="pre"){a.mode="idle";s.kick=null;return}}samp(q.n,q.t,P1);place(t,a,q,P1);q.a=Math.min(1,q.a+dt/.28);const w=ss(q.a);a.root.position.x=lerp(q.fx,a.root.position.x,w);a.root.position.z=lerp(q.fz,a.root.position.z,w);a.root.rotation.y=q.yaw}
// called right after the original frame step
export function after(t,dt){if(t.mode==="pre"&&t.pre&&t.actors.shooter._m?.kick)t.pre.t-=dt*(1-CT/LEAD);const r=t._rp;if(!r)t._rk=null;else if(t._kk&&D){if(!t._rk){t._rk={...t._kk,t:C[t._kk.n].k-.55,k:C[t._kk.n].k};r.sp0=r.sp;r.sp=0}const q=t._rk;if(r.sp===0){q.t+=dt*.62;if(q.t>=C[q.n].k){r.sp=r.sp0}}else q.t+=dt*r.sp}}

/* vaziyatga munosabat: faqat qo'l va gavda, oyoqlar yuguraveradi */
function gest(o,q,s,i,k,dt,ball,R){const g=k||q.cue||q.hold?null:q.gs;if(g&&g!==s.gn){s.gn=g;s.gt=0}s.gw=(s.gw||0)+((g?1:0)-(s.gw||0))*Math.min(1,dt*9);s.gt=(s.gt||0)+dt;const w=s.gw,n=s.gn;if(w<.02||k)return;const A=(z,x,y,r,f,c=0)=>{o.q[z].slerp(e(qa,x,y,r),w);o.q[z+1].slerp(e(qb,f,0,c),w)},t=s.gt;
if(n==="head"){/* qo'llar boshda */A(3,-2.5,.75,-.25,-2.25);A(5,-2.5,-.75,.25,-2.25);o.q[1].premultiply(e(qa,-.12*w));o.q[2].premultiply(e(qa,-.18*w))}
else if(n==="arm"){const z=i%2?3:5,r=i%2?-1:1;A(z,-2.95,0,r*.12,-.08)}
else if(n==="shrug"){const u=.75+.25*Math.sin(t*5);A(3,-.55*u,0,-.95*u,-.75);A(5,-.55*u,0,.95*u,-.75);o.q[2].premultiply(e(qa,.05,0,.12*Math.sin(t*3)*w))}
else if(n==="clap"){const u=Math.abs(Math.sin(t*9))*.3;A(3,-.95,0,.2-u*.6,-.75,.62-u);A(5,-.95,0,-.2+u*.6,-.75,-.62+u)}
else if(n==="fist"){const u=Math.sin(t*10)*.18;A(5,-1.15+u,0,.25,-1.75);o.q[1].premultiply(e(qa,.08*w))}
else if(n==="adv"||n==="ear"||n==="tv"||n[0]==="f"&&n!=="fist"||n==="whis"||n==="point"||n==="wave"||n==="shin"||n==="thumb"||n==="gclap")pose2(o,n,t,w,i,s,ball,R);
else if(n==="hips"){A(3,.3,0,-.78,-.35,1.5);A(5,.3,0,.78,-.35,-1.5)}
else if(n==="knees"){o.q[1].premultiply(e(qa,.62*w));o.q[2].premultiply(e(qa,-.4*w));A(3,-1.2,0,-.22,-.15,.1);A(5,-1.2,0,.22,-.15,-.1);o.p.y-=.05*w;for(const z of[7,9])o.q[z].premultiply(e(qa,-.22*w));for(const z of[8,10])o.q[z].multiply(e(qa,.3*w))}}
/* Uzluksiz o'yin uchun: holat simulyatordan keladi. q={f,v,rev,act,at,ad,w,aid,celeb,dive,hold,ball} */
let LD=null;/* tegish fazasida qaysi oyoq oldinda */const lead=()=>{if(LD===null){samp("run",0,P3,PH0);const z=l=>va.set(0,-1,0).applyQuaternion(qa.copy(P3.q[0]).multiply(P3.q[l])).z;LD=z(7)>z(9)?0:1}return LD};
const LS={mode:"play",ball:null,actors:{shooter:null}};
export function live(a,q,dt,i,ball,hero){if(!D)return;const R=a.root;LS.ball=ball;a.lk=q.lk||null;LS.actors.shooter=hero;a.lv=q.v;let s=a._m,m="run",dv=false;if(s&&dt>0){const w=q.act||q.cut?0:Math.max(cl((-(s.dc||0)-5)/8)*cl(q.v/1.5),cl((Math.abs(s.om||0)-2.4)/4)*cl((q.v-1.5)/2),cl(((s.dc||0)-6)/7)*cl((5-q.v)/2.5));s.short=(s.short||0)+(w*(q.tk!=null?.35:1)-(s.short||0))*Math.min(1,dt*(w>(s.short||0)?12:5))}
const k=q.act,kk=k==="pass"||k==="shot"||k==="long";
if(s){s.rev=q.rev;s.lk=q.tk!=null&&!k?q.tk:null;s.ld=null;s.fph=k==="feint"?phase(q,lead(),cad(q.v)):null;if(kk&&q.sk!=="heel"&&s.aid!==q.aid){s.aid=q.aid;const n=k==="pass"?"k3":KM[(q.aid+i)%3],w=Math.max(.1,q.w);s.kick={id:++kid,n,t:C[n].k-w-.03,lv:1,w:k==="pass"?.85:1,rf:q.rf,e:C[n].k+(k==="pass"?.2:.42)}}
if(s.kick){s.kick.t+=dt*(s.kick.t<C[s.kick.n].k?1:1.25);if(s.kick.t>s.kick.e)s.kick=null}}
if(k==="cele")m="celebrate",a.celeb=q.celeb||"hop";else if(k==="sad")m="sad";else if(k==="fall")m="idle";else if(k==="slide")m="slide";
else if(k==="dive"&&q.dive){m="dive";dv=true}else if(q.v<1.15&&!kk&&!(s&&s.kick))m=q.guard?"ready":"idle";
a.mode=m;R.rotation.set(0,q.f,0,"YXZ");if(s&&!dv)plan(s,q,dt,k,C,P1,samp,match,i);else if(s)s.mv=null,s.loc="f";
if(s&&dv){const d=q.dive,sc=R.scale.x,R0=1.06,dx=d.dy,dir=Math.sign(dx)||1,ad=Math.abs(dx),ky=d.h,th=ad<.45?.12:ad<.95&&ky>.7?.12+(ad-.45)*.72:cl(Math.min(.45+(ad-.45)*.62+(ky<.7?.35:0)-(ky>1.5?.12:0),.34+3.1*d.dur*(ky<.7?1.25:1)),.3,1.52),pr=cl(d.t/d.dur),af=Math.max(0,d.t-d.dur);const tg={x:dx/sc,y:ky/sc,z:.14};if(af>0){tg.x+=dir*.42*(1-Math.exp(-4*af));tg.y=Math.max(.12,tg.y-3.6*af*af-.5*af)}
s.ld={pr,af,dir,th,hx:(dx-dir*R0*sc*Math.sin(th))/sc,hy:cl(ky/sc-R0*Math.cos(th),.3,1.3),tgt:tg,hug:d.hold,dur:d.dur,vr:kvar(ad,ky,d.hold,d.dur),dx,dh:ky};s.ld.tgt.y0=ky/sc}
s=step(a,LS,i,dt,dv);const o=s.o;const mir=q.rf&&(kk||k==="tackle"||!k&&(q.cue==="cush"||q.cue==="thigh"));if(mir)mirror(o);
const fk=k==="feint"?q.fk:"",fu=cl(q.at/(q.ad||.42));
if(k==="gthrow"&&q.sk==="put")qoyish(o,q);else if(k==="gthrow"&&(q.sk==="roll"||q.sk==="jav"||q.sk==="over"))otishT(o,q);else if(k==="gthrow"){const u=ss(q.at/.26),w=q.at>.34?1-ss((q.at-.34)/.16):1;o.q[3].slerp(e(qa,lerp(.75,-2.1,u),0,-.45),w);o.q[4].slerp(e(qa,lerp(-.9,-.15,u)),w);o.q[5].slerp(e(qa,lerp(-1.2,.25,u),0,.2),w*.8);o.q[1].premultiply(e(qa,lerp(-.12,.3,u)*w,lerp(-.55,.35,u)*w,0));o.q[9].slerp(e(qa,-.45,0,.05),w*.5)}
else if(k==="throwp"||k==="throw"){const u=k==="throw"?ss((q.at-q.w+.08)/.3):0;o.q[0].slerp(e(qa,0),.6);o.q[1].slerp(e(qa,0),.5);for(const z of[3,5]){const g=z<4?-1:1;o.q[z].slerp(e(qa,lerp(-3.02,-1.5,u),0,-g*.22),.95);o.q[z+1].slerp(e(qa,lerp(-1.05,-.15,u)),.95)}o.q[1].premultiply(e(qa,lerp(-.2,.26,u)))}
else if(q.hold){const w=.95;for(const z of[3,5]){const g=z<4?-1:1;o.q[z].slerp(e(qa,-.75,0,-g*.28),w);o.q[z+1].slerp(e(qa,-1.35,0,0),w)}}
else if(k==="tackle"){const u=Math.sin(PI*cl(q.at/.45));o.q[0].premultiply(e(qa,-.12*u));o.q[9].slerp(e(qa,-1.05,0,.12),u*.9);o.q[10].slerp(e(qa,.12),u*.9);o.q[7].slerp(e(qa,-.35,0,-.1),u*.6);o.q[8].slerp(e(qa,.9),u*.6);o.p.y-=.12*u}
else if(k==="feint")fpose(o,q);
/* to'p qabul qilish, kurash, zarba turlari */
const wide=w=>{o.q[3].slerp(e(qa,-.25,0,-1),w);o.q[4].slerp(e(qa,-.6),w);o.q[5].slerp(e(qa,-.25,0,1),w);o.q[6].slerp(e(qa,-.6),w)};
if(q.cue&&!k){const u=Math.sin(PI*cl(q.cu/(q.cue==="chest"?.5:.4)));if(q.cue==="chest"){o.q[0].premultiply(e(qa,-.22*u));o.q[1].premultiply(e(qa,-.72*u));o.q[2].premultiply(e(qa,.6*u));o.p.y-=.05*u;o.q[8].slerp(e(qa,.5),u*.6);o.q[10].slerp(e(qa,.5),u*.6);wide(u*.95)}
else if(q.cue==="thigh"){o.q[9].slerp(e(qa,-1.35,0,.1),u);o.q[10].slerp(e(qa,1.3),u);o.q[1].premultiply(e(qa,-.12*u));wide(u*.8)}
else if(q.cue==="cush"){o.q[9].slerp(e(qa,-.6,.9,.15),u*.85);o.q[10].slerp(e(qa,.35),u*.8);o.p.y-=.05*u;wide(u*.5)}
else if(q.cue==="hop"){/* podkat ustidan sakrash */o.p.y+=.36*u;for(const z of[7,9])o.q[z].slerp(e(qa,z<9?-1.25:-.75),u*.85);for(const z of[8,10])o.q[z].slerp(e(qa,z<9?1.35:1.5),u*.85);o.q[1].premultiply(e(qa,.22*u));wide(u*.9)}
else if(q.cue==="turn"&&!s.mv){o.p.y-=.1*u;o.q[0].premultiply(e(qa,.05,0,(q.cs||1)*.28*u));o.q[1].premultiply(e(qa,.1*u,(q.cs||1)*-.3*u,0));wide(u*.75)}}
if(q.sh>.05&&!k&&!q.cue){const w=q.sh;o.p.y-=.11*w;o.q[1].premultiply(e(qa,-.1*w));o.q[7].slerp(e(qa,-.5,0,-.22),w*.75);o.q[8].slerp(e(qa,.85),w*.75);o.q[9].slerp(e(qa,-.45,0,.22),w*.75);o.q[10].slerp(e(qa,.8),w*.75);wide(w*.9)}
if(k==="pass"&&q.sk==="heel"){const f=cl(q.at/q.w),a1=Math.sin(PI*cl(f*.62)),a2=q.at>q.w*.6?Math.sin(PI*cl((q.at-q.w*.6)/(q.ad-q.w*.6))):0;o.q[9].slerp(e(qa,-.55*a1+.6*a2,0,.06),Math.max(a1,a2)*.95);o.q[10].slerp(e(qa,.35*a1+1.25*a2),Math.max(a1,a2)*.95);o.q[7].slerp(e(qa,-.25),.6*a2);o.q[8].slerp(e(qa,.5),.6*a2);o.q[1].premultiply(e(qa,.2*a2,-.25*a2,0));o.q[2].premultiply(e(qa,0,-.4*a2,0));wide(.7*Math.max(a1,a2))}
/* yugurayotgan sherik qo'l ko'tarib to'p so'raydi */
s.ask=(s.ask||0)+((q.ask?1:0)-(s.ask||0))*Math.min(1,dt*7);if(s.ask>.03&&!k){o.q[3].slerp(e(qa,-2.75,0,-.3),s.ask*.92);o.q[4].slerp(e(qa,-.25),s.ask*.9)}
if(q.jk&&!k&&!q.cue){o.p.y-=.075;o.q[1].premultiply(e(qa,.13));for(const z of[8,10])o.q[z].multiply(e(qa,.16));for(const z of[7,9])o.q[z].premultiply(e(qa,-.1,0,z<9?-.07:.07));wide(.45)}
if(k==="shot"&&q.sk){const u=Math.sin(PI*cl((q.at-q.w+.14)/.46));if(q.sk==="volley"){o.q[0].premultiply(e(qa,-.12*u,0,.5*u));o.q[9].slerp(e(qa,-.95,0,.95),u);o.q[10].slerp(e(qa,.3),u);wide(u*.9)}
else if(q.sk==="fin"){o.q[1].premultiply(e(qa,-.05*u,-.4*u,.26*u));o.q[9].slerp(e(qa,-.75,.75,.35),u*.8);wide(u*.8)}
else if(q.sk==="chip"){o.q[1].premultiply(e(qa,-.3*u));o.q[9].slerp(e(qa,-.7,0,.05),u);o.q[10].slerp(e(qa,.45),u);wide(u*.6)}
else if(q.sk==="power"){o.p.y+=.09*u;o.q[9].slerp(e(qa,-1.45,0,-.15),u*.85);o.q[1].premultiply(e(qa,.3*u,.25*u,0));wide(u)}}
if(q.std&&k==="shot")tepish(o,q);else if(k==="shot"&&(!q.sk||q.sk==="drive"||q.sk==="power"||q.sk==="low"||q.sk==="fin"||q.sk==="knuck"))tepish(o,q,.94);else if(q.sk==="gvol")voley(o,q);else if((kk)&&q.sk)kicks(o,q);
if(k==="prot"){const u=ss(q.at/.25)*(1-ss((q.at-1.9)/.4)),w=Math.sin(q.at*7)*.16;o.q[1].slerp(e(qa,-.1),u*.9);o.q[3].slerp(e(qa,-.35+w,0,-1.25),u);o.q[4].slerp(e(qa,-.75-w),u);o.q[5].slerp(e(qa,-.35+w,0,1.25),u);o.q[6].slerp(e(qa,-.75-w),u);for(const z of[7,9])o.q[z].slerp(e(qa,-.05,0,z<9?-.1:.1),u*.7);for(const z of[8,10])o.q[z].slerp(e(qa,.08),u*.7);o.q[2].premultiply(e(qa,0,Math.sin(q.at*8)*.22*u))}
if(mir)mirror(o);if(s&&i%11===0&&i<22&&!dv){/* xavf yaqinlashgani sari darvozabon pastroq turadi */s.gdw=(s.gdw||0)+(((!k&&!q.hold&&!q.cue?q.gd:0)||0)-(s.gdw||0))*Math.min(1,dt*7);gpast(o,s.gdw,s.t,q.v)}if(s&&!dv){/* standart vaziyat: tepuvchi va chiziqdagi darvozabon */const z=!k&&q.std?q.std:null,tk=z&&z.tk&&!z.ru?1:0,gk=z&&z.gk?1:0,f=Math.min(1,dt*6);s.stk=(s.stk||0)+(tk-(s.stk||0))*Math.min(1,dt*(tk?5:12));s.sgk=(s.sgk||0)+(gk-(s.sgk||0))*Math.min(1,dt*(k?20:6));if(z){s.srr=(s.srr||0)+((z.ru?1:0)-(s.srr||0))*f;s.stt=z.t;s.spn=z.pen}if(!k){tayyor(o,s.stk,s.stt||0,s.spn);chiziq(o,s.sgk,s.t,s.srr||0)}}if(!k)setp(o,q);if(!k||k==="head"){const g=i%11===0&&i<22;leap(o,s,q,ball,R.scale.x,g)}else s.hj=null;if(!k&&(q.cue==="sole"||q.cue==="out"||q.cue==="reach"))recv(o,q);if(dv&&s.ld){keep(o,s,s.ld,R.scale.x);/* uchishdan oldin: cho'kadi, to'p tomondagi oyoq qisqa kuch qadamini tashlaydi, keyin ikkala oyoqdan itariladi */const d=s.ld;if(d.af<=0&&(d.vr==="dive"||d.vr==="one"||d.vr==="high")&&d.dur>.13)kuchq(o,d.pr,d.dir,cl((Math.abs(d.dx)-.35)/.8)*cl(d.dur/.32),cl((.9-d.dh)/.8));s.gdw=0}gest(o,q,s,i,k,dt,ball,R);rest(o,s,q,i,k,dt,ball,R);jon(o,s,q,i,k,dt,ball,R);
/* safda tik turish */
if(q.att){const w=Math.sin(s.t*.9+i)*.5+.5;for(let z=0;z<NB;z++)o.q[z].slerp(e(qa,0),.985);for(const g of[-1,1]){const A=g<0?3:5,Lg=g<0?7:9;o.q[A].slerp(e(qa,.06,0,g*(.13+i%3*.02)),.99);o.q[A+1].slerp(e(qa,-.16),.99);o.q[Lg].slerp(e(qa,0,0,g*.05),.99);o.q[g<0?11:12].slerp(e(qa,0,g*.22,-g*.05),.99)}o.q[2].slerp(e(qa,-.03+(i%4===1?.12:0),Math.sin(s.t*.35+i*1.7)*.22),.97);o.q[1].slerp(e(qa,-.02-.012*w),.97);o.p.set(0,.832+.002*w,0)}
if(k==="fall"){if(s.fq!==q.aid||q.at<.03){s.fq=q.aid;fallDir(s,q)}}const fv=k==="fall"?s.fn??(q.aid+i)%3:0;if(fv)tumble(o,q,fv,s.fg||(i%2?1:-1));else if(k==="fall"){const t=q.at,A=Math.max(1,q.ad||1.3),up=ss((t-A+.55)/.55),fl=ss(t/.34),w=fl*(1-up),lie=ss((t-.4)/.35),lg=A>2?1:0,rk=Math.sin(t*5)*.09*lie*lg,sd=i%2?1:-1;o.p.x*=1-w;o.p.z*=1-w;o.p.y=lerp(o.p.y,.2,w);o.q[0].slerp(e(qa,1.25,0,0).premultiply(e(qb,0,0,sd*lie*(.95+rk))),w);o.q[1].slerp(e(qa,.25*lie,0,0),w);o.q[2].slerp(e(qa,-.25),w);
o.q[7].slerp(e(qa,-.35-.5*lie*lg,0,-.08),w);o.q[8].slerp(e(qa,.6+.7*lie*lg),w);o.q[9].slerp(e(qa,-.15-1*lie*lg,0,.08),w);o.q[10].slerp(e(qa,.4+1*lie*lg),w);o.q[3].slerp(e(qa,-1.35+.35*lie*lg,0,-.35),w);o.q[4].slerp(e(qa,-.5),w);o.q[5].slerp(e(qa,-1.45+.5*lie*lg,0,.3),w);o.q[6].slerp(e(qa,-.4),w)}
{const r=q.cele&&!k&&q.v>1.6&&q.celeb?1:0;s.rgw=(s.rgw||0)+(r-(s.rgw||0))*Math.min(1,dt*6);if(s.rgw>.02&&!k){if(r)s.rc=q.celeb;rung(o,s.t,s.rc,s.rgw)}s.hgw=(s.hgw||0)+((k==="cele"&&q.hug?1:0)-(s.hgw||0))*Math.min(1,dt*5);if(s.hgw>.02)hug(o,s.t,i,s.hgw)}
if(k==="card"){const u=ss(q.at/.25);o.q[5].slerp(e(qa,-2.95,0,.12),u);o.q[6].slerp(e(qa,-.1),u)}
if(k==="bike"||k==="dhead"){const t=q.at,bk=k==="bike",u=ss(t/.18),/* yerga tushgach tabiiy turish: tumble() (1 = orqadan, 3 = ko'krakdan) */tv=ss((t-(bk?.62:.56))/.26),tp=tv>0?{q:o.q.map(v=>v.clone()),p:o.p.clone()}:null,w=u;if(tp)tumble(tp,{at:t,ad:q.ad||1.8},bk?1:3,i%2?1:-1);const fl=ss((t-.28)/.34),y=lerp(bk?1.12:.8,.17,fl);o.q[0].slerp(e(qa,bk?-1.6:lerp(1.1,1.5,fl)),w);o.p.y=lerp(o.p.y,y,w);o.q[1].slerp(e(qa,bk?.15:-.15),w);o.q[2].slerp(e(qa,bk?.35:-.55),w);
if(bk){const c=Math.sin(PI*cl((t-.05)/.42));o.q[9].slerp(e(qa,lerp(-.35,-2,c),0,.05),w);o.q[10].slerp(e(qa,lerp(.7,.08,c)),w);o.q[7].slerp(e(qa,lerp(-.4,-.2,c),0,-.1),w);o.q[8].slerp(e(qa,.9),w);wide(w*.9)}else{o.q[7].slerp(e(qa,.25,0,-.12),w);o.q[8].slerp(e(qa,.5),w);o.q[9].slerp(e(qa,.1,0,.12),w);o.q[10].slerp(e(qa,.7),w);o.q[3].slerp(e(qa,-1.3,0,-.7),w);o.q[4].slerp(e(qa,-.7),w);o.q[5].slerp(e(qa,-1.3,0,.7),w);o.q[6].slerp(e(qa,-.7),w)}if(tp){for(let j=0;j<13;j++)o.q[j].slerp(tp.q[j],tv);o.p.lerp(tp.p,tv)}}
/* podkatdan keyin turish: tizza orqali */
if(k==="slide"&&q.at>.62){const u=ss((q.at-.62)/.3),v=ss((q.at-.88)/.27);const m=(z,x,y,r)=>{o.q[z].slerp(e(qa,x,y,r),u)};m(0,lerp(.45,.12,v),0,0);m(1,lerp(.4,.12,v),0,0);m(2,-.2,0,0);m(7,lerp(-1.75,-.5,v),0,-.12);m(8,lerp(1.75,.7,v),0,0);m(9,lerp(-.35,-.15,v),0,.1);m(10,lerp(1.9,.55,v),0,0);m(3,-.3,0,-.5);m(4,-.7,0,0);m(5,-.4,0,.6);m(6,-.6,0,0);o.p.y=lerp(o.p.y,lerp(.46,.8,v),u);const lo=foot(a,o);if(lo<0)o.p.y-=lo}
/* yonga yurish: oyoqlar harakat tomonga, ko'krak to'pga qaragan */
const mv=(!k||k==="tackle")&&q.v>(s.mv&&s.mv.n==="go"?.4:1.1)&&(!s.mv||s.mv.n==="go");let sd=0;if(mv&&s.loc&&s.loc!=="f")sd=resid(s,C);else if(mv){sd=Math.PI/2-Math.atan2(q.vy,q.vx)-s.yaw;sd=Math.atan2(Math.sin(sd),Math.cos(sd));if(q.rev)sd=Math.atan2(Math.sin(sd+PI),Math.cos(sd+PI));sd=cl(sd,-1.15,1.15)}
s.sd=(s.sd||0)+(sd-(s.sd||0))*Math.min(1,dt*12);if(Math.abs(s.sd)>.02){o.q[0].premultiply(e(qa,0,s.sd));o.q[1].premultiply(e(qa,0,-s.sd*.85))}
/* egilish: tezlanishda oldinga, tormozda orqaga, burilishda ichkariga */
if(dt>0){const jm=s.lx===undefined||q.cut;const ax=jm?0:(q.vx-s.lx)/dt,az=jm?0:(q.vy-s.lz)/dt,w=Math.min(1,dt*9),m=Math.hypot(ax,az),c=m>26?26/m:1;s.ax=(s.ax||0)+(ax*c-(s.ax||0))*w;s.az=(s.az||0)+(az*c-(s.az||0))*w}s.lx=q.vx;s.lz=q.vy;
const still=k==="head"||q.cue==="leap"||q.cue==="set"||k==="bike"||k==="dhead"||k==="dive"||k==="slide"||k==="fall"||k==="cele"||k==="sad"||k==="throw"||k==="throwp"||k==="gthrow",sn=Math.sin(s.yaw),cs=Math.cos(s.yaw),fw=s.ax*sn+s.az*cs,lt=s.ax*cs-s.az*sn,lp=still?0:cl(fw*.019*(fw<0?s.mv&&s.mv.n[0]==="s"?.2:.55:1)+Math.max(0,q.v-5)*.018,-.27,.36),lr=still?0:cl(-lt*.02,-.29,.29);if(dt>0)drive(o,s,q,fw,lt,dt,!still&&!q.cue&&!s.mv&&s.loc!=="s"&&s.loc!=="b"&&(!k||k==="tackle"));
s.lp_=(s.lp_||0)+(lp-(s.lp_||0))*Math.min(1,dt*10);s.lr_=(s.lr_||0)+(lr-(s.lr_||0))*Math.min(1,dt*10);
manner(o,s,q,dt,!still&&!k&&!q.cue&&!q.hold&&!q.att&&(!s.mv||s.mv.n==="x")&&s.loc!=="b");body(o,s,q,dt,k,R.scale.x,still||s.mv&&s.mv.n==="x"||!!q.hold||!!q.att);
/* turtilganda muvozanatni yo'qotish */
if(!still)trip(o,s,q,i);else s.tw=0;
if(k!=="dive"&&(s.lp_||s.lr_)){o.q[1].premultiply(e(qa,0,0,-s.lr_*.3));o.q[2].premultiply(e(qa,-s.lp_*.6,0,-s.lr_*.45))}
const spin=(fk==="roul"?q.fx*PI*2*ss(fu):0)+(s.tw||0);R.rotation.order="YXZ";R.rotation.set(k==="dive"?0:s.lp_,s.yaw+spin,k==="dive"?0:s.lr_);{const kk_=s.kick?s.kick.id:0,key=s.k+m+kk_+(k||"")+(k?q.aid:"")+(k?"":q.cue||"")+(q.hold?1:0)+(k?"":(s.mv?s.mv.id:"")+(s.loc||"")+(s.loc==="s"?s.lg:""));blend(s,o,key,kk?cl(4/Math.max(.08,q.w),16,34):k==="dive"||k==="fall"||k==="slide"?20:k==="feint"||k==="tackle"||q.cue?19:11,dt,R,q.cut||s.jmp,!!kk);if(k!=="dive"&&k!=="bike"&&k!=="dhead"&&k!=="slide"||dv&&s.ld&&(s.ld.vr!=="dive"&&s.ld.vr!=="one"||s.ld.af>.55)){if(k==="fall"&&!fv){const u=ss(q.at/.25)*(1-ss((q.at-q.ad+.7)/.35));o.q[11].slerp(e(qa,1.15,0,0),u);o.q[12].slerp(e(qa,1.15,0,0),u)}const lo=k==="fall"?0:foot(a,o);if(lo<-.015)o.p.y-=lo+.015}}
if(!still&&i<22)rost(o,s,q,k,dt,i,ball&&ball.position,R);if(k!=="cele"&&k!=="sad")feet(a,s,q,dt,ball&&ball.position);
/* yiqilgan, sakrab tushgan va turayotgan tana yer ustida qoladi */{const y=k==="fall"||k==="slide"||(k==="bike"||k==="dhead")&&q.at>.3||dv&&s.ld&&s.ld.af>0;s.yt=q.cut?0:y?.45:Math.max(0,(s.yt||0)-dt);if(s.yt>0)yotma(o,dv&&s.ld&&s.ld.hug?0:1)}
hands(a,s,q,dt,k,ball&&ball.position);if(!window.__nosil)silliq(s,k,dt,q.cut||s.jmp);write(a,s)}
export const hasClips=()=>!!D;
