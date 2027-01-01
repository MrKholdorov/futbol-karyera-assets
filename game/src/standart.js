/* Penalti va shtraf harakatlari, darvozabonning oyoq bilan oshirishi. Barchasi asl, kod bilan yozilgan pozalar.
   Zarba kalit pozalardan silliq (Hermite) o'tadi: so'nggi qadam, tayanch va orqaga siltash, tegish, baland yakun, qo'nish. O'ng oyoq uchun yozilgan, chap oyoqda ko'zgu */
import*as T from"three";import{yer}from"./aksh.js";
const PI=Math.PI,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ss=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t,ea=new T.Euler,q1=new T.Quaternion;
const e=(x,y=0,z=0)=>q1.setFromEuler(ea.set(x,y,z)),set=(o,k,w,x,y=0,z=0)=>{w>.001&&o.q[k].slerp(e(x,y,z),cl(w))},add=(o,k,x,y=0,z=0)=>o.q[k].premultiply(e(x,y,z)),bell=(t,a,b)=>Math.sin(PI*cl((t-a)/(b-a)));
/* kalit: [vaqt, tos balandligi, {bo'g'im:[x,y,z]}] */
const N=40,mkf=F=>{const K=F.map(([t,y,J])=>{const v=new Float32Array(N);v[39]=y;for(const k in J)J[k].forEach((x,i)=>v[k*3+i]=x);return{t,v}});K.forEach((k,i)=>{const a=K[Math.max(0,i-1)],b=K[Math.min(K.length-1,i+1)];k.m=k.v.map((_,j)=>i===0||i===K.length-1?0:(b.v[j]-a.v[j])/(b.t-a.t))});return K},out=new Float32Array(N);
const at=(K,t)=>{let i=0;while(i<K.length-2&&t>K[i+1].t)i++;const a=K[i],b=K[i+1],h=b.t-a.t,u=cl((t-a.t)/h),w=u*u,c=w*u;for(let j=0;j<N;j++)out[j]=(2*c-3*w+1)*a.v[j]+(c-2*w+u)*h*a.m[j]+(3*w-2*c)*b.v[j]+(c-w)*h*b.m[j];return out};
const ZR=mkf([
[-.26,.8,{0:[.08,.2,0],1:[.08,.25,0],2:[.16,-.25,0],3:[.2,0,-.5],4:[-.8],5:[-.55,0,.3],6:[-1],7:[-.85],8:[.6],9:[.5],10:[.75],11:[-.15],12:[.5]}],
[-.1,.765,{0:[-.02,.42,.04],1:[-.1,.42,0],2:[.36,-.62,0],3:[-.2,0,-1.42],4:[-.25],5:[.5,0,.5],6:[-.55],7:[-.5,0,-.08],8:[.36],9:[.74,0,.16],10:[1.72],11:[.05],12:[.6]}],
[0,.77,{0:[-.05,.02,.13],1:[.2,0,.05],2:[.22,-.05,0],3:[-.55,0,-1.3],4:[-.32],5:[.55,0,.58],6:[-.35],7:[-.14,0,-.13],8:[.42],9:[-.36,0,.04],10:[.36],11:[-.05],12:[.68]}],
[.14,.835,{0:[-.14,-.3,.1],1:[.24,-.34,.03],2:[.02,.36,0],3:[-1.05,0,-.7],4:[-.6],5:[.78,0,.52],6:[-.3],7:[.08,0,-.1],8:[.14],9:[-1.6,.1,-.16],10:[.2],11:[.38],12:[.55]}],
[.3,.825,{0:[-.05,-.34,.04],1:[.2,-.24,0],2:[-.02,.32,0],3:[-.8,0,-.45],4:[-.85],5:[.38,0,.45],6:[-.65],7:[.22],8:[.24],9:[-1.12,0,-.1],10:[.85],11:[.42],12:[.2]}],
[.5,.8,{0:[.05,-.1,0],1:[.12,-.04,0],2:[-.06,.08,0],3:[-.1,0,-.32],4:[-.75],5:[-.25,0,.32],6:[-.8],7:[.34],8:[.45],9:[-.52],10:[.36],11:[.4],12:[-.12]}],
[.68,.81,{0:[.03],1:[.08],2:[-.04],3:[-.2,0,-.28],4:[-.6],5:[-.1,0,.28],6:[-.6],7:[-.1],8:[.35],9:[-.15],10:[.3]}]]);
/* yon voley: gavda tayanch oyoq tomonga yotadi, oyoq yerga yotiq aylanadi */
const VL=mkf([
[-.34,.8,{0:[.05,.1,0],1:[.12,.2,0],2:[.2],3:[-.75,0,.05],4:[-.9],5:[-.75,0,-.05],6:[-.9],7:[-.35],8:[.4],9:[.1],10:[.5]}],
[-.13,.77,{0:[0,.55,.16],1:[.02,.4,.12],2:[.25,-.5,-.1],3:[-.25,0,-1.45],4:[-.3],5:[-.55,0,.6],6:[-.35],7:[-.3,0,-.18],8:[.35],9:[.45,0,.75],10:[1.6],12:[.55]}],
[0,.78,{0:[-.04,.12,.3],1:[.1,.05,.2],2:[.12,-.1,-.22],3:[-.35,0,-1.55],4:[-.2],5:[.3,0,.85],6:[-.4],7:[-.1,0,-.32],8:[.32],9:[-.62,0,.68],10:[.35],12:[.65]}],
[.15,.82,{0:[-.1,-.42,.22],1:[.12,-.4,.1],2:[0,.5,-.14],3:[-.8,0,-1],4:[-.4],5:[.7,0,.7],6:[-.4],7:[.06,0,-.22],8:[.15],9:[-1.45,.2,.1],10:[.2],11:[.3],12:[.5]}],
[.34,.82,{0:[-.02,-.3,.06],1:[.12,-.2,.02],2:[0,.3,0],3:[-.6,0,-.5],4:[-.7],5:[.3,0,.45],6:[-.6],7:[.15],8:[.25],9:[-.95],10:[.7],11:[.3]}],
[.6,.81,{0:[.03],1:[.1],3:[-.2,0,-.3],4:[-.6],5:[-.2,0,.3],6:[-.6],7:[-.1],8:[.35],9:[-.2],10:[.35]}]]);
const qo=(o,v,W)=>{for(let j=0;j<13;j++)set(o,j,W,v[j*3],v[j*3+1],v[j*3+2]);o.p.y=lerp(o.p.y,v[39],W);o.p.x*=1-W;o.p.z*=1-W};
/* to'xtagan to'pga zarba */
/* g: o'yin ichidagi zarbada yugurish ritmi biroz qoladi */export function tepish(o,q,g=1){const w=Math.max(.1,q.w),u=q.at-w,k=q.sk,W=ss((q.at+.02)/.09)*(1-ss((u-(g<1?.36:.5))/.17))*g;if(W<=0)return;const v=at(ZR,Math.max(-.26,u*(u<0?.26/w:1)));qo(o,v,W);
const b=ss((u+.16)/.14)*(1-ss((u-.3)/.2))*W,f=ss((u-.0)/.1)*(1-ss((u-.26)/.2))*W;
if(k==="power"){add(o,1,.12*b);o.p.y+=.09*bell(u,.02,.3)*W;set(o,9,f*.6,-1.95,0,-.1);set(o,11,f*.7,.55)}
else if(k==="fin"){/* burama: gavda yonga yotadi, oyoq tanani kesib o'tib yakunlanadi */add(o,0,0,.1*b,.09*b);add(o,1,-.06*b,-.2*f,.12*b);set(o,9,f*.75,-1.35,.42,-.5);set(o,3,b*.5,-.35,0,-1.6)}
else if(k==="chip"){/* paxta zarba: yumshoq, qisqa yakun */add(o,1,-.3*b);set(o,9,f*.9,-.72,0,.02);set(o,10,f*.9,.7);set(o,12,b*.7,-.35)}
else if(k==="low"){add(o,1,.16*b);set(o,9,f*.7,-.95,0,-.1);set(o,10,f*.6,.12)}}
/* darvozabon yon voleyi */
export function voley(o,q){const w=Math.max(.1,q.w),u=q.at-w,W=ss((q.at-.04)/.12)*(1-ss((u-.32)/.2));if(W>0)qo(o,at(VL,Math.max(-.34,u*(u<0?.34/w:1))),W)}
/* zarba oldidan: oyoqlar ochiq, chuqur nafas, bir to'pga, bir darvozaga qaraydi */
export function tayyor(o,w,t,pen){if(w<.02)return;const n=Math.sin(PI*cl((t-.35)/1.5)),br=t>1.9?Math.sin(t*2.3)*.18:n,lk=t%2.6<1.05?1:0;o.lk_=(o.lk_??1)+(lk-(o.lk_??1))*.12;const z=pen?.1:.2,k=w*.92;o.p.y=lerp(o.p.y,pen?.822:.8,k);o.p.x*=1-k;set(o,0,k,.0);set(o,1,k,.05-.09*br,0,0);set(o,2,k,.05+.38*o.lk_+.05*br);
for(const g of[-1,1]){const l=g<0?7:9,a=g<0?3:5;set(o,l,k,-.04,g*.12,g*z);set(o,l+1,k,.1);set(o,g<0?11:12,k,-.06,0,-g*z*.8);set(o,a,k,.08-.05*br,0,g*(.3+.09*br));set(o,a+1,k,-.24-.06*br)}yer(o)}
/* penaltini kutayotgan darvozabon: chiziqda yonma-yon tebranadi, qo'llar keng. Tepuvchi yugurganda past o'tirib qotadi. r yugurish 0..1 */
export function chiziq(o,w,t,r){if(w<.02)return;const c=Math.sin(t*4.1)*(1-r),b=Math.abs(Math.cos(t*4.1))*(1-r),k=w*.95;o.p.x=lerp(o.p.x,.15*c,k);o.p.y=lerp(o.p.y,.775+.03*b-.055*r,k);set(o,0,k,.12+.08*r,0,-.05*c);set(o,1,k,.26+.16*r,0,.07*c);set(o,2,k,-.3-.16*r);
for(const g of[-1,1]){const l=g<0?7:9,a=g<0?3:5,h=Math.max(0,-g*c);set(o,l,k,-.55-.25*r-.18*h,g*.12,g*(.25+.03*r)-.1*c);set(o,l+1,k,.78+.26*r+.34*h);set(o,g<0?11:12,k,-.24,0,-g*.18);set(o,a,k,-.48-.25*r,0,g*(.98+.22*c*g-.26*r));set(o,a+1,k,-.5-.25*r)}yer(o)}
/* to'pni yerga qo'yish */
export function qoyish(o,q){const w=Math.max(.1,q.w),t=q.at,d=ss(t/(w*.95)),W=ss(t/.1)*(1-ss((t-w-.02)/.26)),m=(k,x,y=0,z=0)=>set(o,k,W,x,y,z);o.p.y=lerp(o.p.y,lerp(.82,.6,d),W);o.p.z=lerp(o.p.z,-.12*d,W);m(0,.32*d);m(1,.78*d);m(2,-.35*d);m(7,-1.35*d,0,-.1);m(8,1.35*d);m(11,-.32*d);m(9,-.62*d,0,.12);m(10,1.4*d);m(12,.25*d);yer(o)}
