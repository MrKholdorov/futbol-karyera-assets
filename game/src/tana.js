/* Tana, qo'llar va kiyim (v0.9.29).
   Shakl: MakeHuman (CC0) anatomik tanasi o'yin skeletiga moslangan; futbolka va shortik haqiqiy mato hisobi bilan "kiydirilgan".
   Burmalar uch holat uchun (tik / qo'l ko'tarilgan / engashgan) teksturada; suyaklarning burilishiga qarab shader ularni jonli aralashtiradi.
   Bitta futbolchi = bitta to'r, bitta chizish. Raqam matoga bosilgan: burma bilan birga egiladi. */
import*as EM from"./emblema.js";import{bootx}from"./maxsus.js";import*as T from"three";import{soft,teri}from"./yuz.js";import{O,ulash,nisbat,HW,FK}from"./suyak.js";
const LOW=(()=>{try{return JSON.parse(localStorage.getItem("fk-cfg")||"{}").gfx==="low"}catch{return!1}})();
const lim=(p,ms=9e3)=>Promise.race([p,new Promise((a,b)=>setTimeout(b,ms))]);
let D=null,TA=null,TB=null;
const img=u=>new Promise((a,b)=>{const i=new Image;i.onload=()=>a(i);i.onerror=b;i.src=u});
/* 2x2 kulrang kataklar -> bitta RGBA tekstura */
function tex(im,z){const w=im.width/2,h=im.height/2,W=w/z,H=h/z,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d",{willReadFrequently:!0}),o=new Uint8Array(W*H*4);for(let k=0;k<4;k++){x.drawImage(im,k%2*w,(k>>1)*h,w,h,0,0,W,H);const d=x.getImageData(0,0,W,H).data;for(let i=0,n=W*H;i<n;i++)o[i*4+k]=d[i*4]}const t=new T.DataTexture(o,W,H,T.RGBAFormat);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=!0;t.anisotropy=LOW?2:4;t.needsUpdate=!0;return t}
export const ready=lim(Promise.all([fetch("/hero/body2.bin").then(r=>r.ok?r.arrayBuffer():Promise.reject()),img("/hero/tana1a.webp"),LOW?null:img("/hero/tana1b.webp")]).then(([b,a,c])=>{const n=new DataView(b).getUint32(0,!0),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let p=4+n;const g=(A,k)=>{const r=new A(b,p,k);p+=r.byteLength;return r},v=h.v;D={h,q:g(Int16Array,v*4),m:g(Int8Array,v*4),uv:g(Uint16Array,v*2),bi:g(Uint8Array,v*4),bw:g(Uint8Array,v*4)};D.t=h.t.map(k=>{const r=g(Uint16Array,k);return r});TA=tex(a,LOW?2:1);TB=c&&tex(c,1);nisbat();return!0})).catch(()=>(D=null,!1));
export const has=()=>!!D;
/* --- to'r: har LOD uchun bir marta yig'iladi (o'ng tomon ko'zguda takrorlanadi) */
/* erkin bichim: futbolka yelkadan pastga keng tushadi, yeng qo'ldan qochadi. Qaytadi: siljish [dx,dz] */
const c01=v=>v<0?0:v>1?1:v;
function keng(x,y,z,ar,l){let dx=0,dz=0;if(ar<1){const u=c01((1.335-y)/.53),X=x/.17,Z=(z-.015)/.12,q=Math.hypot(X,Z)||1,th=Math.atan2(X,Z),sd=Math.abs(X/q),st=c01(u*3.2),am=l>1?0:.0065*Math.pow(u,1.4);
const f=.5*Math.sin(th*7+1.3+y*2.2)+.32*Math.sin(th*12-.7-y*3.1)+.18*Math.sin(th*19+2.1),e=(.0045*st*st*(3-2*st)+.008*Math.pow(u,1.15))*(1-.38*sd)+am*f;let a=X/q/.17,b=Z/q/.12;const h=Math.hypot(a,b)||1;dx+=(1-ar)*e*a/h;dz+=(1-ar)*e*b/h}
if(ar>0){const g=x<0?-1:1,X=x-g*.215,v=c01((1.31-y)/.29),q=Math.hypot(X,z)||1,o=.5+.5*g*X/q,ph=Math.atan2(X*g,z),e=Math.pow(v,1.1)*(.003+.006*o)+(l>1?0:.0028*v*Math.sin(ph*5+.8+y*6));dx+=ar*e*X/q;dz+=ar*e*z/q}return[dx,dz]}
/* shortik: beldan pastga har oyoq atrofida keng tushadi, tashqi va orqa tomoni ko'proq, chotida kam */
function kengS(x,y,z,l){const u=c01((.865-y)/.40),k=c01((.80-y)/.13),t=k*k*(3-2*k),g=Math.tanh(x*60),X=x-g*.092,Z=z-.012,q=Math.hypot(X,Z)||1,o=.5+.5*g*X/q,ph=Math.atan2(X*g,Z),am=l>1?0:.0065*Math.pow(u,1.3);
const f=.55*Math.sin(ph*4+.9+y*5)+.3*Math.sin(ph*7-1.1-y*7)+.15*Math.sin(ph*11+2.),e=t*(.011*Math.pow(u,1.05)*(.30+.70*o)+am*f*(.35+.65*o));
/* tos: yonboshdan silliq o'tish */const A=x/.165,B=(z-.012)/.12,Q=Math.hypot(A,B)||1;let a=A/Q/.165,b=B/Q/.12;const h=Math.hypot(a,b)||1,w=(1-t)*(.003+.008*u);return[e*X/q+w*a/h,e*Z/q+w*b/h]}
/* yoqa: halqa bo'yin asosiga ko'tariladi va torayadi. YR = eski halqa [burchak, radius, balandlik] */
const YR=[[0,.096,1.315],[.30,.095,1.319],[.60,.097,1.335],[.85,.095,1.355],[1.1,.093,1.38],[1.35,.092,1.402],[1.57,.092,1.408],[1.8,.094,1.402],[2.05,.095,1.388],[2.4,.087,1.379],[2.75,.067,1.373],[3.15,.058,1.37]];
function yoqa(x,y,z){const q=Math.hypot(x,z)||1e-4,th=Math.abs(Math.atan2(x,z));let k=1;while(k<YR.length-1&&YR[k][0]<th)k++;const a=YR[k-1],b=YR[k],t=c01((th-a[0])/(b[0]-a[0])),R=a[1]+(b[1]-a[1])*t,H=a[2]+(b[2]-a[2])*t,c=Math.cos(th),f=c>0?c*c:0,o=c<0?c*c:0,s=1-c*c,d=Math.max(0,Math.hypot(q-R,y-H)-.022)/(.07+.05*f),m=c01(1-d),w=m*m*(3-2*m);
if(w<=0)return[0,0,0];const dr=-(YK[0]*f+YK[1]*o+YK[2]*s)*w;return[dr*x/q,(YK[3]*f+YK[4]*o+YK[5]*s)*w,dr*z/q]}
const YK=[.025,.009,.019,.033,.026,.008];
const TP=[],MB=[0,1,4,5,2,3,8,9,6,7,11,10];
function tmpl(l){if(TP[l])return TP[l];const{h,q,m,uv,bi,bw}=D,t=D.t[l],mp=new Map,P=[],N=[],V=[],B=[],W=[],K=[],ix=[];
const add=(i,z)=>{const k=i*2+z;let r=mp.get(k);if(r!==void 0)return r;r=K.length/4;mp.set(k,r);const s=z?-1:1,f=q[i*4+3],rg=f>>2,sd=f>>1&1,u=uv[i*2]/65535,w=uv[i*2+1]/65535;P.push(s*q[i*4]/h.s,q[i*4+1]/h.s,q[i*4+2]/h.s);N.push(s*m[i*4]/127,m[i*4+1]/127,m[i*4+2]/127);V.push(u,w);for(let j=0;j<4;j++){B.push(z?MB[bi[i*4+j]]:bi[i*4+j]);W.push(bw[i*4+j]/255)}
const M=rg===1?h.mat[sd]:null;K.push(rg,M?M.sx*u+M.ox:0,M?M.sy*w+M.oy:q[i*4+1]/h.s,sd);return r};
for(let i=0;i<t.length;i+=3){ix.push(add(t[i],0),add(t[i+1],0),add(t[i+2],0));if(q[t[i]*4+3]&1)ix.push(add(t[i],1),add(t[i+2],1),add(t[i+1],1))}
/* gavda qisqaradi (oyoqlar nisbatan uzun), og'irliklar egiluvchan suyaklarga bo'linadi */
const n=K.length/4,SI=new Uint8Array(n*4),SW=new Float32Array(n*4),yw=.8919+O.sh-.27-HW,yf=yw-FK-.036;for(let i=0;i<n;i++){const w={};for(let k=0;k<4;k++)if(W[i*4+k])w[B[i*4+k]]=(w[B[i*4+k]]||0)+W[i*4+k];/* futbolka etagi: son o'rtasigacha emas, chanoqqacha tushadi */if(K[i*4]===1){const sq=v=>{const d=1.08-v;if(d<=0)return v;const e=Math.min(1,d/.2);return 1.08-d*(1-.36*e*e*(3-2*e))};const p0=P[i*3+1];P[i*3+1]=sq(p0);K[i*4+2]+=P[i*3+1]-p0;{const u=Math.max(0,Math.min(1,(P[i*3+1]-.95)/.12)),f=.82+.18*u;for(const b of[6,8])if(w[b]){w[0]=(w[0]||0)+w[b]*f;w[b]*=1-f}}}const ar=(w[2]||0)+(w[3]||0)+(w[4]||0)+(w[5]||0),y=P[i*3+1],r=Math.max(0,Math.min(1,(y-.9)/.36));P[i*3+1]=y-O.d*(ar+(1-ar)*r);const x=P[i*3],Y=P[i*3+1];
ulash(x,Y,P[i*3+2],w).forEach((q,k)=>{SI[i*4+k]=q[0];SW[i*4+k]=q[1]});if(K[i*4]===1&&Y<1.12){/* mato keng yoy bo'lib egiladi: tos va bel orasidagi o'tish yumshoq */const v={};for(let k=0;k<4;k++)if(SW[i*4+k])v[SI[i*4+k]]=(v[SI[i*4+k]]||0)+SW[i*4+k];const t=(v[0]||0)+(v[12]||0),u=c01((Y-.79)/.27),f=u*u*(3-2*u);v[0]=t*(1-f);v[12]=t*f;const e=Object.entries(v).filter(q=>q[1]>1e-3).sort((a,b)=>b[1]-a[1]).slice(0,4),m=e.reduce((a,b)=>a+b[1],0);for(let k=0;k<4;k++){SI[i*4+k]=e[k]?+e[k][0]:0;SW[i*4+k]=e[k]?e[k][1]/m:0}}
if(K[i*4]===1){const z=P[i*3+2],a=Math.min(1,ar),h=.003,o=keng(x,Y,z,a,l),q=[keng(x+h,Y,z,a,l),keng(x,Y+h,z,a,l),keng(x,Y,z+h,a,l)].map(v=>[(v[0]-o[0])/h,(v[1]-o[1])/h]);
/* normal: J^-T n, J=I+grad; siljish faqat x,z bo'yicha */const A=1+q[0][0],Bz=q[2][0],Cx=q[0][1],E=1+q[2][1],dt=Math.max(.2,A*E-Bz*Cx),nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],mx=(E*nx-Cx*nz)/dt,mz=(A*nz-Bz*nx)/dt,my=ny-q[1][0]*mx-q[1][1]*mz,L=Math.hypot(mx,my,mz)||1;N[i*3]=mx/L;N[i*3+1]=my/L;N[i*3+2]=mz/L;/* bel ustidagi zinapoyani to'ldiramiz */const X=x/.17,Z=(z-.015)/.12,q0=Math.hypot(X,Z)||1,sd=X*X/q0/q0,t=c01((1.17-Y)/.215),fl=(1-a)*c01((Y-.944)/.016)*t*t*(3-2*t)*(.0045+.0085*sd);P[i*3]=x+o[0]+fl*X/q0;P[i*3+2]=z+o[1]+fl*Z/q0}
if(K[i*4]===1&&P[i*3+1]>1.16&&ar<.75){const p=[P[i*3],P[i*3+1],P[i*3+2]],h=.002,o=yoqa(...p),J=[0,1,2].map(k=>{const v=p.slice();v[k]+=h;return yoqa(...v).map((e,j)=>(e-o[j])/h+(j===k?1:0))}),X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],A=X(J[1],J[2]),B2=X(J[2],J[0]),C=X(J[0],J[1]),n0=[N[i*3],N[i*3+1],N[i*3+2]],m=[0,1,2].map(k=>A[k]*n0[0]+B2[k]*n0[1]+C[k]*n0[2]),L=Math.hypot(...m)||1;for(let k=0;k<3;k++){P[i*3+k]=p[k]+o[k];N[i*3+k]=m[k]/L}K[i*4+2]+=o[1]}
if(K[i*4]===2){const z=P[i*3+2],h=.003,o=kengS(x,Y,z,l),q=[kengS(x+h,Y,z,l),kengS(x,Y+h,z,l),kengS(x,Y,z+h,l)].map(v=>[(v[0]-o[0])/h,(v[1]-o[1])/h]);const A=1+q[0][0],Bz=q[2][0],Cx=q[0][1],E=1+q[2][1],dt=Math.max(.2,A*E-Bz*Cx),nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],mx=(E*nx-Cx*nz)/dt,mz=(A*nz-Bz*nx)/dt,my=ny-q[1][0]*mx-q[1][1]*mz,L=Math.hypot(mx,my,mz)||1;N[i*3]=mx/L;N[i*3+1]=my/L;N[i*3+2]=mz/L;P[i*3]=x+o[0];P[i*3+2]=z+o[1]}
/* shortik ostidagi son ingichkaroq: mato bosilganda teri teshib chiqmaydi */if(ar<.5&&Y>.475&&Y<.9&&K[i*4]===0){const t=c01((Y-.475)/.075),e=1-.17*t*t*(3-2*t),g=x<0?-.092:.092;P[i*3]=g+(x-g)*e;P[i*3+2]=.004+(P[i*3+2]-.004)*e}
/* yeng ichida qo'l yelkagacha davom etadi: kesilgan uchi ko'rinmaydi */if(ar>.5&&Y>1.1&&K[i*4]===0){const s=x<0?-1:1,t=c01((Y-1.1)/.098),y2=1.1+t*.165,e=1-.85*c01((t-.55)/.45);P[i*3]=s*(.215-.012*t)+(x-s*.215)*e;P[i*3+1]=y2;P[i*3+2]*=e}
/* barmoq uchlari tabiiy bukilgan */if(ar>.5&&Y<yf+.02&&K[i*4]===0){const s=x<0?-1:1,t=Math.min(1,(yf+.02-Y)/.04)*.6,cx=s*.178,dx=x-cx,dy=Y-yf,c=Math.cos(t),z=Math.sin(t)*-s;P[i*3]=cx+dx*c-dy*z;P[i*3+1]=yf+dx*z+dy*c}}
return TP[l]={P,N,V,B,W,K,ix,n,s:{tc:new T.BufferAttribute(new Float32Array(V),2),mk:new T.BufferAttribute(new Float32Array(K),4),skinIndex:new T.BufferAttribute(SI,4),skinWeight:new T.BufferAttribute(SW,4),ix:new T.BufferAttribute(new Uint16Array(ix),1)}}}
const GC=new Map;
export function geo(l,bw,lw,gl){bw=Math.round(bw*50)/50;lw=Math.round(lw*50)/50;const key=l+"|"+bw+"|"+lw+"|"+(gl?1:0);let g=GC.get(key);if(g)return g;const t=tmpl(l),n=t.n,p=new Float32Array(n*3),nr=new Int8Array(n*4),ba=(bw+1)/2,bz=1+(bw-1)*.6;
for(let i=0;i<n;i++){const x=t.P[i*3],y=t.P[i*3+1],z=t.P[i*3+2];let dx=0,dz=0,ax=0;for(let k=0;k<4;k++){const b=t.B[i*4+k],v=t.W[i*4+k];if(!v)continue;if(b<2){dx+=v*(bw-1)*x;dz+=v*(bz-1)*z}else if(b<6){const c=b<4?-.215:.215;dx+=v*((ba-1)*(x-c)+(bw-1)*c*.35);dz+=v*(ba-1)*z;ax+=v}else if(b<10){const c=b<8?-.092:.092;dx+=v*(lw-1)*(x-c);dz+=v*(lw-1)*z}}
let e=0;if(gl&&t.K[i*4]===0&&ax>.5)e=y<.885-O.d?.0042:.0022;p[i*3]=x+dx+e*t.N[i*3];p[i*3+1]=y+e*t.N[i*3+1]*.6;p[i*3+2]=z+dz+e*t.N[i*3+2];for(let k=0;k<3;k++)nr[i*4+k]=Math.round(t.N[i*3+k]*127)}
g=new T.BufferGeometry;g.setAttribute("position",new T.BufferAttribute(p,3));g.setAttribute("normal",new T.BufferAttribute(nr,4,!0));for(const k of["tc","mk","skinIndex","skinWeight"])g.setAttribute(k,t.s[k]);g.setIndex(t.s.ix);g.userData.tana=1;GC.set(key,g);return g}
/* --- material */
const PAT={stripes:1,hoops:2,pin:3,band:4,half:5,chevron:6,sash:7,check:8,slv:9,mid:10};
const VH=`uniform vec4 uW;attribute vec2 tc;attribute vec4 mk;varying vec2 vT;varying vec4 vM;varying vec3 vF;varying float vB;
`,VS=`#include <skinbase_vertex>
vT=tc;vM=mk;vF=vec3(0.);vB=dot(vec4(greaterThan(skinIndex,vec4(1.5)))*vec4(lessThan(skinIndex,vec4(5.5)))+vec4(greaterThan(skinIndex,vec4(16.5))),skinWeight);
#ifdef FOLD
if(mk.x>.5&&mk.x<2.5){mat3 H=mat3(getBoneMatrix(0.));H/=length(H[0]);
if(mk.x<1.5){mat3 Tm=mat3(getBoneMatrix(1.));Tm/=length(Tm[0]);vec3 dl=-(mat3(getBoneMatrix(2.))[1]),dr=-(mat3(getBoneMatrix(4.))[1]);float l=1.-dot(normalize(dl),-Tm[1]),r=1.-dot(normalize(dr),-Tm[1]);float s=smoothstep(-.09,.09,position.x);vF.x=smoothstep(.03,.75,mix(l,r,s));vF.y=smoothstep(.0,.075,(1.-dot(H[1],Tm[1]))+(1.-dot(H[0],Tm[0]))*.8);}
else{vec3 d=normalize(-(mat3(getBoneMatrix(position.x<0.?6.:8.))[1]));float c=1.-dot(d,-H[1]),f=dot(d,H[2]);float w=smoothstep(.02,.42,c);float k=smoothstep(-.05,.25,f);vF.x=w*(1.-k);vF.y=w*k;}}
#endif
`;
/* mato og'irligi: gavda egilsa yoki qo'l ko'tarilsa futbolka pastga osiladi, yugurganda orqasi shamolda hilpiraydi */
const VB=`#include <begin_vertex>
if(mk.x>.5&&mk.x<1.5){vec3 P0=position;float ar=clamp(vB,0.,1.),u=1.-smoothstep(.82,1.3,P0.y);
{mat3 M=mat3(getBoneMatrix(1.));vec3 g=-vec3(M[0].y,M[1].y,M[2].y)/length(M[0]);float up=smoothstep(.3,.85,-g.y);g.y=0.;float s=length(g);vec3 d=g/max(s,1e-3),r=normalize(vec3(P0.x,0.,P0.z*1.7+1e-4));
float w=min(uW.y/8.,1.);vec3 o=d*(.05*min(s,.5)*max(0.,dot(r,d))*u);o+=r*(u*w*(.009*max(0.,-r.z)+.0045*(sin(uW.x*19.+P0.x*24.+P0.y*13.)+.6*sin(uW.x*31.-P0.x*37.+P0.y*21.))));transformed+=o*up*(1.-ar);}
if(ar>.01){float k=P0.x<0.?-1.:1.,v=1.-smoothstep(1.03,1.27,P0.y);mat3 M=mat3(getBoneMatrix(P0.x<0.?2.:4.));vec3 g=-vec3(M[0].y,M[1].y,M[2].y)/length(M[0]);g.y=0.;float s=length(g);vec3 d=g/max(s,1e-3),r=normalize(vec3(P0.x-k*.215,0.,P0.z+1e-4));transformed+=ar*v*(d*(s*(.012+.008*max(0.,dot(r,d))))+r*(.004*min(uW.y/8.,1.)*sin(uW.x*23.+P0.z*30.+k)));}}
/* shortik: son ko'tarilganda ostidan osilib turadi, yugurganda etagi orqaga hilpiraydi */
else if(mk.x>1.5&&mk.x<2.5){vec3 P0=position;float k=P0.x<0.?-1.:1.,v=1.-smoothstep(.50,.80,P0.y);if(v>0.){mat3 M=mat3(getBoneMatrix(P0.x<0.?6.:8.));vec3 g=-vec3(M[0].y,M[1].y,M[2].y)/length(M[0]);g.y=0.;float s=length(g);vec3 d=g/max(s,1e-3),r=normalize(vec3(P0.x-k*.092,0.,P0.z-.012+1e-4));float w=min(uW.y/8.,1.),o=.45+.55*smoothstep(-.6,.5,r.x*k);
/* oldinga ko'tarilgan sonda ustki mato teriga yotadi */transformed+=v*(d*(min(s,.85)*(.006*smoothstep(-.35,.35,dot(r,d))+.028*max(0.,dot(r,d))+.034*max(0.,-dot(r,d))*smoothstep(.2,.6,-d.z)*smoothstep(.35,.7,s)))+r*o*w*(.007*max(0.,-r.z)+.0038*(sin(uW.x*21.+P0.z*28.+k*1.7)+.6*sin(uW.x*33.-P0.z*41.+P0.y*25.))));}}
`;
/* qatlamlar tartibi: teri < shortik < futbolka. Kiyim ostidagi qism chuqurlikda sal orqaga suriladi, shunda keskin harakatda ham teshib chiqmaydi */
const VP=`#include <project_vertex>
{float y=mk.x>.5&&mk.x<1.5?0.:position.y,o=0.;if(mk.x<.5)o=vB>.5?.08*smoothstep(1.09,1.13,y):(y<.8?.095*smoothstep(.54,.62,y):.004+.075*smoothstep(1.2,1.26,y));else if(mk.x>1.5&&mk.x<2.5)o=.075*smoothstep(.79,.87,y);else if(mk.x>.5&&mk.x<1.5&&position.z<.0&&abs(position.x)<.1&&dot(transformedNormal,mvPosition.xyz)<0.)o=-.05*smoothstep(1.35,1.38,position.y);
if(o!=0.){vec4 q=projectionMatrix*vec4(mvPosition.xyz*(1.+o/max(.1,length(mvPosition.xyz))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}}
`;
const FH=`varying vec2 vT;varying vec4 vM;varying vec3 vF;varying float vB;uniform sampler2D tA,tB,tN;uniform vec3 uC[9],uD[5];uniform float uPt,uNy;uniform vec3 uNc;
#ifdef EMB
uniform sampler2D tE;
#endif
uniform vec4 uKr;float tRg,tSw;vec4 tA0;
float kh(vec2 p){p=fract(p*vec2(127.1,311.7));p+=dot(p,p+19.19);return fract(p.x*p.y);}
float kn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kh(i),kh(i+vec2(1,0)),f.x),mix(kh(i+vec2(0,1)),kh(i+vec2(1,1)),f.x),f.y);}
`,FC=`#include <color_fragment>
{tA0=texture2D(tA,vT);float rg=floor(vM.x+.5),m=0.;tRg=rg;vec3 c;float d=tA0.a,ao=min(tA0.b*1.1,1.05);if(rg>1.5&&rg<2.5)ao=mix(ao,1.,.85*smoothstep(.62,.72,vM.z));
if(rg<.5){c=uC[0]*(.55+.9*d)*vec3(.9,.87,.85);if(uC[5].x>=0.&&vB>.5){float gl=1.-step(.8855,vM.z);float cf=step(.868,vM.z)*gl;c=mix(uC[1],mix(uC[5],uC[6],cf),gl);tRg=1.;}}
else if(rg<1.5){float bk=vM.w,x=bk>.5?-vM.y:vM.y,y=vM.z,s=smoothstep(.48,.52,vB);s=step(.5,s);vec2 q=vec2(x,y);if(s>.5){vec2 e=vec2(abs(x)-.197,y-1.39);q=vec2(e.x*.717356+e.y*.696707+.2,1.39-(e.x*.717356-e.y*.696707));q.x=(e.x*.696707+e.y*.717356)+.2;}
float aw=max(fwidth(vM.y),fwidth(vM.z));
#define ST(a) smoothstep(.5-min(.45,aw*7.),.5+min(.45,aw*7.),(a))
if(uPt<.5){}else if(uPt<1.5)m=ST(abs(fract(q.x/.088)-.5)*2.);else if(uPt<2.5)m=ST(abs(fract(q.y/.105)-.5)*2.);else if(uPt<3.5)m=smoothstep(.72,.8,abs(fract(q.x/.042)-.5)*2.)*.7;else if(uPt<4.5)m=(1.-s)*(1.-smoothstep(.044,.046,abs(y-1.17)));else if(uPt<5.5)m=smoothstep(-.001,.001,x);else if(uPt<6.5)m=ST(abs(fract((q.y+abs(q.x)*.9*(1.-s))/.115)-.5)*2.);else if(uPt<7.5)m=(1.-s)*(1.-smoothstep(.054,.056,abs(x+(y-1.1)*.9)));else if(uPt<8.5)m=mod(floor(q.x/.062)+floor(q.y/.062),2.);else if(uPt<9.5)m=s;else m=1.-smoothstep(.054,.056,abs(x));
if(bk>.5&&uPt<9.5)m*=max(smoothstep(.100,.102,abs(x)),max(smoothstep(uNy+.137,uNy+.139,y),1.-smoothstep(uNy-.125,uNy-.123,y)));c=mix(uC[1],uD[1],m);vec3 tr=uD[1];if(length(tr-uC[1])<.05)tr=uC[1]*.6+.02;if(bk<.5&&s<.5&&y<1.345&&length(tr-c)<.08)tr=uC[1];c=mix(c,tr,d);
#ifdef NUM
if(bk>.5){vec2 n=vec2(.5-x/.27,.5+(y-uNy)/.27);if(n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){c=mix(c,uNc,smoothstep(.12,.88,texture2D(tN,n).a));}}
#endif
#ifdef EMB
/* jamoa emblemasi: yurak ustida */if(bk<.5&&s<.5){vec2 n=vec2(.5+(x-EMX)/EMZ,.5+(y-EMY)/EMZ);if(n.x>0.&&n.x<1.&&n.y>0.&&n.y<1.){vec4 e=texture2D(tE,n);c=c*(1.-e.a)+e.rgb*1.02;}}
#endif
float f=1.-smoothstep(.0004,.0012,aw);c*=1.-.07*f*(sin(q.x*2800.)*sin(q.y*2800.)*.5+.5);}
else if(rg<2.5)c=mix(uC[2],uD[2],d);else if(rg<3.5){c=mix(uC[3],uD[3],d);
#ifdef KST
c=mix(c,uC[0]*(.55+.9*d)*vec3(.9,.87,.85),smoothstep(.172,.176,vM.z));
#endif
}else if(rg<4.5)c=mix(uC[4],uD[4],d);else c=uC[8];
tSw=0.;
if(uKr.x+uKr.y+uKr.z>.02){float yy=vM.z,ax=abs(vM.y),bk=vM.w;vec2 kp=vec2(vM.y+bk*3.,yy)+uKr.w;float n1=kn(kp*9.),n2=kn(kp*27.),n=n1*.62+n2*.38;
/* ter: ko'krak, qo'ltiq va umurtqa bo'ylab */
if(rg>.5&&rg<1.5){float z=max((1.-smoothstep(.02,.13,ax))*smoothstep(1.02,1.12,yy)*(1.-smoothstep(1.36,1.46,yy)),(1.-smoothstep(.0,.13,abs(yy-1.27)))*smoothstep(.12,.2,ax)*.9);tSw=smoothstep(.62-uKr.z*.55,.98-uKr.z*.45,z*.75+n*.35)*uKr.z;c*=1.-.26*tSw;}else if(rg<.5)tSw=uKr.z;
/* kir: shortik, tizza, paypoq va futbolkaning pasti */
float k=0.;if(rg>1.5&&rg<2.5)k=uKr.x*(.75+.25*smoothstep(.02,.16,ax));else if(rg>2.5&&rg<3.5)k=uKr.x*.8;else if(rg<.5)k=uKr.x*.7*(1.-smoothstep(.5,.66,yy))*(1.-vB);else if(rg<1.5)k=uKr.y*(.45+.55*(1.-smoothstep(1.,1.36,yy)));
k=smoothstep(.92-k*.74,1.04-k*.46,n+k*.18);/* mato rangi saqlanadi: dog' uni to'qlashtiradi, ustiga ozgina loy va o't rangi qo'shiladi */c=mix(c,c*mix(vec3(.56,.45,.32),vec3(.44,.52,.3),n2)+mix(vec3(.05,.026,.005),vec3(.022,.036,.005),n2),k*.8);tSw*=1.-k;}
/* matoning ichki tomoni soyada */if(rg>.5&&rg<2.5&&!gl_FrontFacing){ao=mix(ao,1.,.8);c=mix(c*.55,uC[0]*vec3(.9,.87,.85)*.85,rg>1.5?.6*smoothstep(.02,.45,dot(uC[2],vec3(.3,.6,.1))):.2);}diffuseColor.rgb=c*mix(1.,ao,rg<.5?.8:.9);}`,
FR=`float roughnessFactor=roughness*(tRg<.5?.80:tRg<2.5?1.:tRg<3.5?1.25:tRg<4.5?.55:.7)*(1.-.34*tSw*step(tRg,.5));`,
FN=`{vec3 ep=-vViewPosition,q0=dFdx(ep),q1=dFdy(ep);vec2 s0=dFdx(vT),s1=dFdy(vT);vec3 a=cross(q1,normal),b=cross(normal,q0);vec3 Tt=a*s0.x+b*s1.x,Bt=a*s0.y+b*s1.y;float dt=max(dot(Tt,Tt),dot(Bt,Bt));float sc=dt==0.?0.:inversesqrt(dt);vec2 n=tA0.rg*2.-1.0039;
#ifdef FOLD
if(tRg>.5&&tRg<2.5&&vF.x+vF.y>.01){vec4 g=texture2D(tB,vT)*2.-1.0039;n=n*(1.-.65*max(vF.x,vF.y))+g.rg*vF.x+g.ba*vF.y;}
#endif
n*=tRg<.5?.8:1.5;float l=dot(n,n);n*=l>.8?sqrt(.8/l):1.;normal=normalize(Tt*sc*n.x*faceDirection+Bt*sc*n.y*faceDirection+normal*sqrt(1.-min(.8,l)));}`;
const col=(c,k=1)=>new T.Color(c).multiplyScalar(k),lum=c=>c.r*.3+c.g*.6+c.b*.1;
const EMT=new Map,emt=c=>{let t=EMT.get(c);if(!t){t=new T.CanvasTexture(EM.canvas(c,128));t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.premultiplyAlpha=true;EMT.set(c,t);if(EMT.size>12){const[k,o]=EMT.entries().next().value;EMT.delete(k);o.dispose()}}return t};
export function mat(look,kit,boot,num){const bt=boot||"#14161a",bx=bootx(bt),tr=kit.trim||"#eeeeee",m=new T.MeshStandardMaterial({roughness:.72,metalness:0,side:T.DoubleSide});const none=new T.Color(-1,-1,-1);
const U={uW:{value:new T.Vector4()},uKr:{value:new T.Vector4(0,0,0,Math.random()*50)},tA:{value:TA},tB:{value:TB},tN:{value:num||null},uNy:{value:D.h.num},uNc:{value:(t=>Math.abs(lum(t)-lum(col(kit.shirt)))<.05?col(lum(col(kit.shirt))>.35?"#14161c":"#ffffff"):t)(col(tr))},uPt:{value:PAT[kit.pat]||0},uC:{value:[col(teri(look.skin)),col(kit.shirt),col(kit.shorts),col(kit.socks||kit.shirt),col(bt),kit.glove?col(kit.glove):none,col("#1b1d22"),none,bx?col(bx.s):lum(col(bt))>.4?col("#1b1d22"):col("#d9dadd")]},uD:{value:[none,col(tr),col(kit.trim&&kit.trim!==kit.shorts?kit.trim:kit.shirt),col(tr),bx?col(bx.d):lum(col(bt))>.4?col("#1b1d22"):col("#f2f2f2")]}};
if(num)m.defines={...m.defines,NUM:1};if(kit.em){U.tE={value:emt(kit.em)};m.defines={...m.defines,EMB:1,EMX:".082",EMY:"1.345",EMZ:".1"}}if(TB)m.defines={...m.defines,FOLD:1};if(kit.st)m.defines={...m.defines,KST:1};
m.onBeforeCompile=a=>{Object.assign(a.uniforms,U);a.vertexShader=a.vertexShader.replace("#include <common>","#include <common>\n"+VH).replace("#include <skinbase_vertex>",VS).replace("#include <begin_vertex>",VB).replace("#include <project_vertex>",VP);a.fragmentShader=a.fragmentShader.replace("#include <common>","#include <common>\n"+FH).replace("#include <color_fragment>",FC).replace("#include <roughnessmap_fragment>",FR).replace("#include <normal_fragment_maps>",FN)};
m.customProgramCacheKey=()=>"tana14"+(kit.st?"s":"");soft(m,.22);m.userData.own=1;m.userData.nm=num;m.userData.kr=U.uKr;m.userData.uW=U.uW;return m}
export const lods=()=>D.t.length;
