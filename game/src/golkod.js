/* Gol klipini ixcham saqlash: 30 kadr/s holatlar butun sonlarga yaxlitlanadi, oldingi kadrdan farqi yoziladi va siqiladi.
   Havola orqali begona odamdan ham kelishi mumkin, shuning uchun ochishda hamma qiymat tekshiriladi */
const FR=1/30,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),MAXF=300,MAXB=6e5;
/* silliq ustunlar: nom, aniqlik */
const CX=[["x",.01],["y",.01],["vx",.05],["vy",.05],["f",.02]];
/* matnli/mantiqiy ustunlar va vaqtga bog'liq sonlar */
const TX=["act","fk","sk","cue","gs","celeb"],BL=["rev","hold","off","cele","ask","jk","guard","hug","rf"],NU=["at","cu","du","sh","stm","tk","fx","cs","ad","w","aid","lkx"],RQ={du:.1,sh:.1,stm:.05},DV=["t","dur","dy","h"];
const vi=(o,n)=>{n=n<0?-n*2-1:n*2;while(n>127){o.push(n&127|128);n=Math.floor(n/128)}o.push(n)};
const rd=(u,p)=>{let n=0,m=1,b;do{if(p.i>=u.length)throw new Error("qisqa");b=u[p.i++];n+=(b&127)*m;m*=128;if(m>1e10)throw new Error("son")}while(b&128);return n%2?-(n+1)/2:n/2};
/* o'zgarish ro'yxati: [kadr farqi, qiymat, nishab] */
function seg(v){const o=[];let s=null,l=0;for(let i=0;i<v.length;i++){const x=v[i];if(typeof x==="number"){if(s&&typeof s.v==="number"){const d=(i-s.i)*FR;if(s.k===undefined&&i===s.i+1)s.k=Math.abs(x-s.v)<.006?0:Math.abs(x-s.v-d)<.02?1:Math.abs(x-s.v+d)<.02?-1:9,s.e[2]=s.k===9?0:s.k;if(s.k!==9&&s.k!==undefined&&Math.abs(x-s.v-s.k*d)<(s.k?.02:.006))continue}s={i,v:Math.round(x*100)/100,k:undefined};s.e=[i-l,s.v];o.push(s.e);l=i}else{if(s&&s.v===x)continue;s={i,v:x,e:[i-l,x]};o.push(s.e);l=i}}return o.flatMap(e=>[e[0],e[1],e[2]||0])}
function uns(o,n,ok){if(!Array.isArray(o)||o.length%3||o.length>n*3+3)throw new Error("ro'yxat");const v=Array(n).fill(null);let i=0,c=null,k=0,a=0,j=0;const nx=()=>j<o.length?i+(o[j]|0):n;let t=nx();for(let f=0;f<n;f++){while(f===t&&j<o.length){c=ok(o[j+1]);k=typeof c==="number"?Math.sign(o[j+2])||0:0;a=f;i=f;j+=3;t=nx();if(j<o.length&&(o[j]|0)<1)throw new Error("tartib")}v[f]=k?c+k*(f-a)*FR:c}return v}
async function pipe(u,s,max){const r=new Blob([u]).stream().pipeThrough(s).getReader(),L=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(max&&n>max){r.cancel();throw new Error("katta")}L.push(value)}const o=new Uint8Array(n);n=0;for(const x of L){o.set(x,n);n+=x.length}return o}
/* {m: ma'lumot, f: kadrlar} -> baytlar */
export async function enc({m,f}){const n=f.length,P=f[0].p.length,H=[],o=[];const num=(v,q)=>Math.round((v||0)/q);
for(let k=0;k<3;k++){let a=0,b=0;for(const z of f){const v=num(z.b[k],.01);vi(o,v-2*a+b);b=a;a=v}}
for(let i=0;i<P;i++){let vx=0,vy=0,x=0,y=0,F=0,u=0;const A=f.map(z=>z.p[i]);for(let j=0;j<n;j++){const z=A[j];const a=num(z.vx,.05),b=num(z.vy,.05);vi(o,a-vx);vi(o,b-vy);vx=a;vy=b;const X=num(z.x,.01),Y=num(z.y,.01);vi(o,X-x-(j?Math.round(a*5*FR):0));vi(o,Y-y-(j?Math.round(b*5*FR):0));x=X;y=Y;if(j)u+=Math.atan2(Math.sin(z.f-F),Math.cos(z.f-F));else u=z.f;F=z.f;const q=num(u,.02);vi(o,q-(A._q||0));A._q=q}
const S={};for(const k of TX){const v=A.map(z=>z[k]||null);if(v.some(Boolean))S[k]=seg(v)}for(const k of BL){const v=A.map(z=>z[k]?1:null);if(v.some(Boolean))S[k]=v.map((x,j)=>x!==v[j-1]&&(j||x)?j:-1).filter(x=>x>=0)}
for(const k of NU){const v=k==="lkx"?A.map(z=>z.lk&&z.lk.id!==undefined?z.lk.id+1:null):A.map(z=>typeof z[k]==="number"&&isFinite(z[k])?RQ[k]?Math.round(z[k]/RQ[k])*RQ[k]:z[k]:null);if(v.some(x=>x!==null&&x!==0))S[k]=seg(v)}
if(A.some(z=>z.dive)){S.D=DV.map(k=>seg(A.map(z=>z.dive?+z.dive[k]||0:null)));S.Dh=A.some(z=>z.dive&&z.dive.hold)?A.findIndex(z=>z.dive&&z.dive.hold):-1}if(Array.isArray(A[0].tr))S.tr=A[0].tr.map(x=>Math.round(x*100)/100);S.ft=Math.round((A[n>>1].ft||0)*50)/50;H.push(S)}
const js=new TextEncoder().encode(JSON.stringify({v:1,n,P,m,H})),u=new Uint8Array(4+js.length+o.length);new DataView(u.buffer).setUint32(0,js.length,true);u.set(js,4);u.set(o,4+js.length);return pipe(u,new CompressionStream("deflate"))}
const W=/^[A-Za-z_]{1,14}$/,tx=x=>x===null?null:typeof x==="string"&&W.test(x)?x:null,nm=x=>x===null?null:typeof x==="number"&&isFinite(x)?cl(x,-999,99999):null;
export async function dec(b){const u=await pipe(b,new DecompressionStream("deflate"),MAXB),l=new DataView(u.buffer).getUint32(0,true);if(l>u.length-4)throw new Error("bosh");const J=JSON.parse(new TextDecoder().decode(u.subarray(4,4+l))),{n,P,H}=J;if(J.v!==1||!(n>=20&&n<=MAXF)||P!==22||!Array.isArray(H)||H.length!==P||!J.m)throw new Error("tur");const p={i:4+l},f=Array.from({length:n},(_,j)=>({b:[0,0,0],p:Array(P),t:j*FR}));
for(let k=0;k<3;k++){let a=0,c=0;for(let j=0;j<n;j++){const v=rd(u,p)+2*a-c;c=a;a=v;f[j].b[k]=cl(v*.01,-70,70)}}
for(let i=0;i<P;i++){let vx=0,vy=0,x=0,y=0,q=0;for(let j=0;j<n;j++){vx+=rd(u,p);vy+=rd(u,p);x+=rd(u,p)+(j?Math.round(vx*5*FR):0);y+=rd(u,p)+(j?Math.round(vy*5*FR):0);q+=rd(u,p);const VX=cl(vx*.05,-14,14),VY=cl(vy*.05,-14,14);f[j].p[i]={x:cl(x*.01,-62,62),y:cl(y*.01,-45,45),vx:VX,vy:VY,v:Math.hypot(VX,VY),f:q*.02,ft:cl(+H[i].ft||0,0,1),stm:0,w:.15,aid:0,sh:0,cs:0,cu:0,at:0,lk:null,tk:null,dive:null}}
const S=H[i];if(Array.isArray(S.tr)&&S.tr.length<=8){const tr=S.tr.map(x=>cl(+x||0,-2,2));for(let j=0;j<n;j++)f[j].p[i].tr=tr}for(const k of TX)if(S[k]){const v=uns(S[k],n,tx);for(let j=0;j<n;j++)f[j].p[i][k]=v[j]}for(const k of BL){let c=false,z=0;const L=Array.isArray(S[k])?S[k]:[];for(let j=0;j<n;j++){while(L[z]===j){c=!c;z++}f[j].p[i][k]=c}}
for(const k of NU)if(S[k]){const v=uns(S[k],n,nm);for(let j=0;j<n;j++)if(v[j]!==null){if(k==="lkx"){const d=(v[j]|0)-1;if(d>=0&&d<P)f[j].p[i].lk=d}else f[j].p[i][k]=v[j]}}
if(Array.isArray(S.D)&&S.D.length===4){const v=S.D.map(z=>uns(z,n,nm));for(let j=0;j<n;j++)if(v[1][j])f[j].p[i].dive={t:v[0][j]||0,dur:cl(v[1][j],.1,3),dy:cl(v[2][j]||0,-6,6),h:cl(v[3][j]||0,0,3),hold:S.Dh>=0&&j>=S.Dh}}}
for(const z of f)for(const a of z.p){if(typeof a.lk==="number")a.lk=z.p[a.lk]||null;/* sho'ng'ish ma'lumotisiz yoki noma'lum harakat bo'lmasin */if(a.act==="dive"&&!a.dive)a.act=null}
return{m:J.m,f}}
export const b64=u=>{let s="";for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
