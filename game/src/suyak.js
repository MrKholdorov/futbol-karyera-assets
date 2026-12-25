/* Egiluvchan suyak qatlami (v0.9.33).
   O'yin mantig'i 13 suyak bilan ishlaydi; bu qatlam shu pozadan haqiqiy tanani hosil qiladi:
   umurtqa egiladi (bel va ko'krak alohida), yelka kamari qo'l bilan birga siljiydi, bilak, barmoqlar va oyoq uchi bukiladi.
   Qo'shimcha suyaklar burilmasa tana avvalgidek qattiq turadi, shuning uchun boshqa modullar o'zgarmaydi. */
import*as T from"three";
/* sh: yelka balandligi (tosdan), d: gavda qancha qisqargan, k: ildiz o'lchami. Oyoqlar nisbatan uzayadi */
export const O={sh:.5,d:0,k:1};
export const nisbat=()=>{O.d=.085;O.sh=.415;O.k=1.075};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},V=()=>new T.Vector3,Q=()=>new T.Quaternion,X=new T.Vector3(1,0,0),I=Q();
/* bind holatidagi joylar: SP bel, CL yelka kamari, HD bilak, FG barmoq asosi, TO oyoq uchi */
export const SP=.17,HW=.236,FK=.082,TZ=.088,CX=.045;
export const NAMES=["spine","clavL","clavR","toeL","toeR","handL","handR","finL","finR"];
export function qur(a){const g=(p,x,y,z)=>{const b=new T.Group;b.position.set(x,y,z);p.add(b);return b};
a.chest=g(a.torso,0,0,0);a.spine=g(a.hips,0,SP,0);for(const[s,n]of[[-1,"L"],[1,"R"]]){a["clav"+n]=g(a.chest,s*CX,O.sh-.01,0);a["toe"+n]=g(a["foot"+n],0,-.045,TZ);const h=a["hand"+n]=g(a["fore"+n],0,-HW,0);a["fin"+n]=g(h,-s*.022,-FK,0)}return NAMES.map(n=>a[n])}
/* to'r og'irliklarini yangi suyaklarga taqsimlash. x,y,z: qisqargan tanadagi joy, w: eski {suyak: og'irlik} */
const Y0=.8919;
export function ulash(x,y,z,w){const h=y-Y0,o={};const put=(b,v)=>{if(v>1e-3)o[b]=(o[b]||0)+v};for(const k in w){const b=+k,v=w[k];if(b===1){const ch=ss((h-.13)/.17),lo=1-ch,hp=lo*(1-ss((h+.05)/.15))*.6,ax=Math.abs(x),cv=ch*ss((ax-.05)/.1)*ss((h-(O.sh-.17))/.12)*.85;put(0,v*hp);put(12,v*(lo-hp));put(1,v*(ch-cv));put(x<0?13:14,v*cv)}
else if(b===3||b===5){const L=b===3,yw=Y0+O.sh-.27-HW,wr=1-ss((y-yw+.022)/.044),yf=yw-FK,fg=1-ss((y-yf+.014)/.028);put(b,v*(1-wr));put(L?17:18,v*(wr-fg*wr));put(L?19:20,v*wr*fg)}
else if(b===10||b===11){const t=ss((z-TZ+.022)/.044);put(b,v*(1-t));put(b===10?15:16,v*t)}else put(b,v)}
const e=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,4),s=e.reduce((a,b)=>a+b[1],0);return e.map(q=>[+q[0],q[1]/s])}
const q1=Q(),q2=Q(),qe=Q(),v1=V(),v2=V(),v3=V(),d=V(),e=new T.Euler;
/* har kadr: tayyor pozadan qo'shimcha suyaklar. s.o poza, s.t vaqt */
export function egil(a,s){if(!a.chest)return;const o=s.o,q=o.q,B=s.sk||(s.sk={t:s.t,e:0,f:[.5,.5],l:[0,0],p:[null,null],tw:[0,0]});if(!(B.e+B.f[0]+B.f[1]+B.l[0]+B.l[1]+B.tw[0]+B.tw[1]<1e9)){B.e=0;B.f=[.5,.5];B.l=[0,0];B.tw=[0,0];B.p=[null,null]}let dt=s.t-B.t;B.t=s.t;if(!(dt>=0&&dt<.2))dt=0;if(a._uW===void 0){a._uW=null;a.root.traverse(m=>{const u=m.material&&m.material.userData&&m.material.userData.uW;if(u)a._uW=u.value})}a._uW&&(a._uW.x=s.t%600,a._uW.y+=((s.v||0)-a._uW.y)*Math.min(1,dt*5));const S=O.sh,k=s.k||"",v=s.v||0,z=r=>dt?1-Math.exp(-dt*r):1;
/* ko'krak: gavda oldinga egilsa yuqori qismi ko'proq bukiladi, orqaga ketsa bel yoyiladi */
const T1=q[1],p=2*Math.atan2(T1.x,T1.w),w=p>Math.PI?p-2*Math.PI:p,br=Math.sin(s.br||s.t*1.7)*.012;B.e+=(cl(w*.42+.03,-.2,.38)-B.e)*z(22);qe.setFromAxisAngle(X,B.e+br);a.chest.quaternion.copy(qe);v1.set(0,S,0).applyQuaternion(qe);a.chest.position.set(-v1.x,S-v1.y,-v1.z);
/* bo'yin ko'krakka ergashadi, yoqadan chiqib ketmaydi */const H=a.head.position;H.y-=S;H.applyQuaternion(qe);H.y+=S;
/* bel: tos bilan ko'krak orasidagi yoy */
q1.copy(T1).multiply(qe);v1.set(0,SP+.1,0).applyQuaternion(qe).add(a.chest.position).applyQuaternion(T1);v2.set(0,SP-.1,0);a.spine.position.copy(v1).add(v2).multiplyScalar(.5);a.spine.quaternion.copy(I).slerp(q1,.5);
/* yelka kamari va bilak */
const ball=Math.max(s.hd_||0,s.dh_||0,k==="dive"||s.yt>0?1:0),fist=k==="dive"||s.hd_>.3?.12:s.yt>0?.04:cl(.42+v*.075,.42,.95);
for(let i=0;i<2;i++){const m=i?1:-1,n=i?"R":"L",A=q[i?5:3],F=q[i?6:4];d.set(0,-1,0).applyQuaternion(A);const el=Math.acos(cl(-d.y,-1,1)),u=ss((el-.45)/1.9),f=1-ball*.85;
v3.set(-m*.026*u*f,(.05*u-.008)*f,(d.z*.036*Math.min(1,el*1.2))*f);const arm=a["arm"+n];arm.position.set(m*.215+v3.x,S+v3.y,v3.z);
v1.set(m*(.215-CX),.01,0);v2.copy(v1).add(v3).normalize();v1.normalize();a["clav"+n].quaternion.setFromUnitVectors(v1,v2);
/* qo'l siltanganda kaft ortda qoladi */const g=d.z;if(B.p[i]===null)B.p[i]=g;const sp=dt?(g-B.p[i])/dt:0;B.p[i]=g;B.l[i]+=(cl(sp*.05,-.38,.38)-B.l[i])*z(16);const fx=2*Math.atan2(F.x,F.w),bent=cl(-fx/1.6);
a["hand"+n].quaternion.setFromEuler(e.set(B.l[i]*(1-ball),0,-m*(.1+.1*bent)*(1-ball)));B.f[i]+=(fist-B.f[i])*z(s.yt>0?16:6);a["fin"+n].quaternion.setFromEuler(e.set(0,0,-m*B.f[i]*1.15))}
/* oyoq uchi: tovon ko'tarilganda maysada tekis qoladi */
for(let i=0;i<2;i++){const L=i?9:7,n=i?"R":"L";q1.copy(q[0]).multiply(q[L]);v1.set(i?.092:-.092,-.05,0).applyQuaternion(q[0]).add(o.p).add(v2.set(0,-.4,0).applyQuaternion(q1));q1.multiply(q[L+1]);v1.add(v2.set(0,-.37,0).applyQuaternion(q1));q1.multiply(q[i?12:11]);v2.set(0,0,1).applyQuaternion(q1);const pt=Math.asin(cl(-v2.y,-1,1)),hy=v1.y+v3.set(0,-.06,.1).applyQuaternion(q1).y,w=1-ss((hy-.02)/.07);const t=cl(pt,0,.75)*w-.06*(1-w);B.tw[i]+=(t-B.tw[i])*z(40);a["toe"+n].quaternion.setFromAxisAngle(X,-B.tw[i])}}
