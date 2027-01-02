/* Jonli kamera: silliq kuzatish, vaziyatga qarab yaqinlashish, gol va xavfli zarbalar takrori */
import{L,W}from"./sim.js";const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),hy=Math.hypot;
const calm=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches}catch{return false}};
/* tezligini eslab qoladigan silliq kuzatish: boshlanishi ham, to'xtashi ham yumshoq */
export function follow(g,k,to,dt,T){const v="v_"+k;if(g.snap||!Number.isFinite(g[k])){g[v]=0;return g[k]=to}/* boshqa kamera (penalti, jarima) joyni o'zi qo'ygan bo'lsa, tezlik hali yo'q */if(!Number.isFinite(g[v]))g[v]=0;const w=2/T,x=w*dt,E=1/(1+x+.48*x*x+.235*x*x*x),c=g[k]-to,m=(g[v]+w*c)*dt;g[v]=(g[v]-w*m)*E;return g[k]=to+(c+m)*E}
/* 1 dan kichik: yaqinlashadi, katta: uzoqlashadi */
export function zoom(g,dt){const s=g.sim,b=s.b,o=b.own;let z=1;if(!g.dr&&s.phase!=="set"){if(o&&!b.held){const x=b.x*s.T[o.t].dir;z=g.st?1-.1*cl((x-L+13)/7):1-.13*cl((x-L+30)/14)}else if(b.h>2.5&&!b.shot)z=1+.07*cl((b.h-2.5)/4)}return follow(g,"zm",z,dt,1)}
/* kamera o'rni buzilsa (NaN), lerp uni tiklay olmaydi va ekran qora qoladi: shu kadrda qaytadan qo'yiladi */
export function sog(g,c){if(Number.isFinite(c.position.x+c.position.y+c.position.z+c.fov+c.quaternion.x+g.look.x+g.look.y+g.look.z))return true;c.position.set(0,12,26);c.quaternion.set(0,0,0,1);c.fov=38;g.look.set(0,0,0);g.fv=g.zk=undefined;g.ox=g.oy=g.shk=0;g.snap=true;return false}
export const kick=(g,a)=>{if(!calm())g.shk=Math.max(g.shk||0,a)};
export function shake(g,c,dt){const a=g.shk||0;if(a<.004)return;g.shk=a*Math.exp(-dt*5.5);const t=g.t*31;c.position.x+=Math.sin(t)*a;c.position.y+=Math.sin(t*1.37+1)*a*.7}
/* gol nishonlash: uch xil aylanish */
export function party(g,p,v){const n=(g.sim.goals.length||0)%3,t=g.pt-.9,[a0,a1,r,h]=[[.95,.3,6.2,1.7],[-.85,-.2,5.2,1.2],[.6,-.55,7,2.4]][n],a=p.f+a0+(a1-a0)*cl(t/5);return v.set(p.x+Math.cos(a)*r,h,p.y+Math.sin(a)*r)}
/* ---- takrorlar ---- */
const ANG=["post","net","low","top"];
/* ko'cha goli: avval keng plan, keyin vaziyatga mos eng yaxshi burchak sekin, chiroyli golda yana bittasi, oxirida golni urgan futbolchining yuzi */
const TEP={shot:1,long:1,bike:1,head:1,dhead:1,pass:1};
const YD=3.1;
/* yuz kadri uchun tomon: 16 yo'nalishdan eng ochiq va yuziga eng yaqini */
function yuzT(R,w,a,b){let bq=0,bv=1e9;for(let j=0;j<16;j++){const q=j*Math.PI/8,sx=Math.sin(q),sy=Math.cos(q);let v=0,m=0;for(let i=a;i<=b;i+=4){const z=R[i].p[w],X=z.x+sx*YD,Y=z.y+sy*YD;m++;v+=.9*(1-Math.cos(z.f-q));if(Math.abs(X)>L-.4||Math.abs(Y)>W-.4)v+=2.2;R[i].p.forEach((o,k)=>{if(k===w||o.off)return;const dx=o.x-z.x,dy=o.y-z.y,u=dx*sx+dy*sy,l=Math.abs(dx*sy-dy*sx);if(u>.1&&u<YD+1&&l<.35+u*.16)v+=1.6})}v/=m;if(v<bv){bv=v;bq=q}}return[bq,bv]}
function kochaR(g,n,gt){const R=g.rec,w=g.goal&&g.goal.p?g.sim.all.indexOf(g.goal.p):-1,LX=L;let k=Math.max(0,gt-24);if(w>=0)for(let i=gt;i>Math.max(1,gt-60);i--){const a=R[i].p[w],b=R[i-1].p[w];if(TEP[a.act]&&(!TEP[b.act]||b.at>a.at)){k=i+Math.round((a.w||.15)*30);break}}k=Math.min(k,gt-5);const kb=R[Math.max(0,k)].b,D=hy(LX-Math.abs(kb[0]),kb[1]),hi=kb[2]>.7,sk=w>=0?R[Math.min(n-1,k)].p[w].sk:"";
const P=D>11?["ball","low","net","post"]:hi?["low","post","net"]:["net","post","ball","low"],pick=x=>{const c=P.filter(a=>a!==x&&a!==g.ang_);return c[Math.random()*Math.min(2,c.length)|0]||P[0]},a1=pick();const a2=pick(a1);g.ang_=a1;
const best=hi||D>12||["tri","knuck","chip","volley","fin"].includes(sk),t=Math.min(n-1,gt+14),O=[{a:"side",f:Math.max(0,Math.min(k-26,gt-52)),e:gt+5,s:.95},{a:a1,f:Math.max(0,Math.max(k-11,gt-46)),e:t,s:gt-k>26?.55:.42}];
if(best)O.push({a:a2,f:Math.max(0,Math.max(k-5,gt-30)),e:t,s:.6});if(w>=0&&!g.goal.og&&n-gt>18&&!R[gt].p[w].off){const f=Math.max(gt+3,n-32),[q,v]=yuzT(R,w,f,n-1);g.yzq=q;if(v<2.4)O.push({a:"yuz",f,e:n-1,s:.6})}return O}
export function plan(g,chance){const n=g.rec.length,gt=g.gi??n-1,a=ANG[g.ang=((g.ang??Math.random()*4|0)+1)%4];g.rpi=0;g.rps=g.st&&g.goal?kochaR(g,n,gt):chance?[{a,f:gt-34,e:gt+16,s:.55}]:[{a:"side",f:gt-84,e:gt+7,s:.95},{a,f:gt-36,e:n-1,s:.42}];set(g)}
function set(g){const p=g.rps[g.rpi];g.ri=Math.max(0,p.f);g.rt=0;g.rcs=1;for(const a of g.ac)if(a._m){a._m.kick=null;a._m.fresh=1;a._m.gw=0;a._m.rg=null}}
export const cur=g=>g.rps&&g.rps[g.rpi];
export function next(g){if(!g.rps||g.rpi>=g.rps.length-1)return false;g.rpi++;set(g);return true}
export function shot(g,c,a,b,z,sd,C,dt){/* C: qarash nuqtasi; c: kamera */let x,y,h,f=42;
if(a==="net"){x=sd*(L+3.4);h=2.1;y=b[1]*.25+(b[1]>0?-1.4:1.4);f=46;C.set(b[0],Math.max(.7,b[2]*.7),b[1])}
else if(a==="low"&&z){const Z=g.rcs||!g.rc0?g.rc0=[z.x,z.y]:g.rc0,k=Math.min(1,dt*1.6);Z[0]+=(z.x-Z[0])*k;Z[1]+=(z.y-Z[1])*k;x=Z[0]-sd*4.6;y=Z[1]+(Z[1]>0?1.9:-1.9);h=1.05;f=44;C.set(b[0]*.55+sd*L*.45,Math.max(.8,b[2]*.6),b[1]*.7)}
else if(a==="ball"){/* to'p ortidan uchadi */const Z=g.rcs||!g.rc0?g.rc0=[b[0],b[1],b[2]]:g.rc0,k=1-Math.exp(-dt*9);for(let i=0;i<3;i++)Z[i]+=(b[i]-Z[i])*k;const an=Math.atan2(-Z[1],sd*(L+3)-Z[0]);x=cl(Z[0]-Math.cos(an)*4.1,-L+.6,L-.6);y=cl(Z[1]-Math.sin(an)*4.1-Math.cos(an)*sd*.9,-W+.5,W-.5);h=1.25+Z[2]*.55;f=48;C.set(Z[0]+Math.cos(an)*3.5,.75+Z[2]*.5,Z[1]+Math.sin(an)*3.5)}
else if(a==="yuz"&&z){/* golni urgan futbolchi yaqindan. Kamera tomoni oldindan tanlangan: to'siq yo'q va yuzi ko'rinadi */const Z=g.rcs||!g.rc0?g.rc0=[z.x,z.y]:g.rc0,k=1-Math.exp(-dt*9),q=g.yzq||0;Z[0]+=(z.x-Z[0])*k;Z[1]+=(z.y-Z[1])*k;x=cl(Z[0]+Math.sin(q)*YD,-L+.5,L-.5);y=cl(Z[1]+Math.cos(q)*YD,-W+.5,W-.5);h=1.5;f=34;C.set(Z[0],1.34,Z[1])}
else if(a==="top"){x=sd*(L-13);h=12.5;y=13;f=38;C.set(b[0]*.5+sd*(L-5)*.5,.4,b[1]*.6)}
else if(a==="side"){x=b[0]-sd*7;h=4.2;y=cl(b[1]+10.5,-20,40);f=34;C.set(b[0]+sd*2.6,.7,b[1])}
else{x=sd*(L-4.5);h=2.3;y=8.6;C.set(b[0]*.5+sd*(L-4)*.5,.9,b[1]*.7)}
c.position.set(x,h,y);c.fov=f;c.updateProjectionMatrix()}
/* xavfli lahza: darvozaga yaqin zarba gol bo'lmasa, qisqa takror */
export function note(g,k,p,x,w){if(!p||g.net||g.dr||g.sim.so||g.hlp)return;const s=g.sim,D=hy(x.x-s.T[p.t].dir*L,x.y);if(D>27)return;if(!g.chn||w>=g.chn.w)g.chn={t:s.t,p,w}}
export function due(g){const c=g.chn,s=g.sim;if(!c)return false;if(s.t-c.t>2.6||s.phase==="set"||g.ph){g.chn=null;return false}if(s.phase!=="dead"||!s.next||s.next[0]==="half"||s.next[0]==="end")return false;if((g.chc||0)>=3||g.t-(g.cht??-99)<28||g.buf.length<60){g.chn=null;return false}
if(!s.hold){s.hold=true;g.chw=0}return true}
