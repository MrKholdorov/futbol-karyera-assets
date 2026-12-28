/* Ko'cha chempionatlari mantig'i: Shahar ligasi (uch daraja, 8 jamoa, 7 tur) va Ko'cha kubogi (16 jamoa). Ekranlar: turnirui.js */
export const DIV=["Oliy liga","Birinchi liga","Ikkinchi liga"],CR=["1/8 final","Chorak final","Yarim final","Final"],ME=-1;
/* mukofot: har darajada 1-, 2- va 3-o'rin; kubokda: 1/8, chorak, yarim, final yutqazgani va g'olib */
export const LP=[[400,220,120],[260,140,70],[160,80,40]],CP=[0,20,50,100,260],AW=80;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* K: {str(id), names(id) -> [{s,n}], me: ism} jamoa kuchi va tarkibi kocha.js dan keladi */
let K=null;export const init=k=>{K=k};
const KEY="fk-tur";let T=null;
/* daraja jamoalari kuchi bo'yicha: eng zaiflari Ikkinchi ligada, siz ham o'sha yerdan boshlaysiz */
const fresh=()=>{const a=Array.from({length:24},(_,i)=>i).sort((x,y)=>K.str(x)-K.str(y));return{v:1,sea:1,pool:[a.slice(16),a.slice(8,16),[ME,...a.slice(1,8)]],lg:null,cup:null,hon:{lg:[0,0,0],cup:0,sc:0,mvp:0,up:0}}};
const okPool=p=>Array.isArray(p)&&p.length===3&&p.every(x=>Array.isArray(x)&&x.length===8)&&new Set(p.flat()).size===24&&p.flat().includes(ME)&&p.flat().every(x=>Number.isInteger(x)&&x>=ME&&x<24);
export function load(){if(T)return T;let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}const d=fresh();T=o&&okPool(o.pool)?{...d,...o,hon:{...d.hon,...o.hon}}:d;return T}
export const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(T))}catch{}};export const reload=()=>{T=null;return load()};
export const myDiv=()=>load().pool.findIndex(p=>p.includes(ME));
/* ---------- o'yin natijasini hisoblash ---------- */
const poi=l=>{let k=0,p=1;const e=Math.exp(-l);do{k++;p*=Math.random()}while(p>e);return k-1};
/* 5 ta gol o'yinni tugatadi; kubokda durang bo'lmaydi */
export function sim(a,b,ko){const d=(K.str(a)-K.str(b))*.045;let x=Math.min(5,poi(2.5*Math.exp(d/2))),y=Math.min(5,poi(2.5*Math.exp(-d/2)));if(x===5&&y===5)Math.random()<.5+d*.2?y=4:x=4;if(ko&&x===y)Math.random()<.5+cl(d,-.35,.35)?x++:y++;return[x,y]}
/* gollarni futbolchilarga taqsimlash. st: {"jamoa|ism":[gol,pas,ochko]} */
const W={9:.42,8:.24,10:.24,3:.1,0:0},pick=(L,no)=>{const q=L.filter(p=>p!==no).map(p=>[p,(W[p.s]||0)+(p.b&&p.s?.22:0)]),t=q.reduce((a,x)=>a+x[1],0);let r=Math.random()*t;for(const[p,w]of q)if((r-=w)<=0)return p;return q[0][0]};
const add=(st,t,n,g,a,p)=>{const k=t+"|"+n,v=st[k]||(st[k]=[0,0,0]);v[0]+=g;v[1]+=a;v[2]+=p};
function spread(st,t,gf,ga){const L=K.names(t);for(let i=0;i<gf;i++){const p=pick(L);add(st,t,p.n,1,0,3);if(Math.random()<.6)add(st,t,pick(L,p).n,0,1,2)}for(const p of L)add(st,t,p.n,0,0,(gf>ga?1:0)+(p.s===0||p.s===3?ga===0?2:ga===1?1:0:0))}
/* mening o'yinim: R - playMatch natijasi */
function mineStat(st,op,R){for(const p of R.players||[])add(st,ME,p.n,p.g,p.a,p.g*3+p.a*2+(R.my>R.opp?1:0));const L=K.names(op),g=(R.list||[]).filter(x=>x.t===1&&!x.og);for(const x of g){const p=L.find(z=>z.n===x.p.n)||L.find(z=>z.s===9);add(st,op,p.n,1,0,3)}if(R.left)for(let i=0;i<R.opp;i++)add(st,op,pick(L).n,1,0,3);for(const p of L)add(st,op,p.n,0,0,R.opp>R.my?1:0);const gk=(R.players||[])[0];if(gk)add(st,ME,gk.n,0,0,R.opp===0?3:R.opp===1?2:0)}
export const rank=(st,by)=>Object.entries(st||{}).map(([k,v])=>{const i=k.indexOf("|");return{t:+k.slice(0,i),n:k.slice(i+1),g:v[0],a:v[1],p:v[2]}}).sort((x,y)=>by==="p"?y.p-x.p||y.g-x.g||y.a-x.a:y.g-x.g||y.a-x.a||y.p-x.p||x.t-y.t);
/* ---------- liga ---------- */
/* doira usuli: har kim har kim bilan bir marta; uy va safar almashadi */
function rounds(ids){const a=shuf([...ids]),n=a.length,R=[];for(let r=0;r<n-1;r++){const m=[];for(let i=0;i<n/2;i++){const x=a[i],y=a[n-1-i];m.push((i?i+r:r)%2?[y,x]:[x,y])}R.push(m);a.splice(1,0,a.pop())}return R}
export function lgStart(){load();const d=myDiv();T.lg={d,r:0,m:rounds(T.pool[d]),res:[],pre:null,st:{},end:null};save();return T.lg}
const mineIn=m=>m.find(x=>x.includes(ME));
export const lgGame=l=>{const m=l&&l.r<7?mineIn(l.m[l.r]):null;return m?{op:m[0]===ME?m[1]:m[0],home:m[0]===ME}:null};
export function table(l,extra){const Q=l.m[0].flat().map(id=>({id,p:0,w:0,d:0,l:0,f:0,a:0,pt:0})),by=i=>Q.find(q=>q.id===i),R=[...l.res];if(extra)R.push(extra);R.forEach((S,r)=>S.forEach((s,i)=>{const[x,y]=l.m[r][i],a=by(x),b=by(y);a.p++;b.p++;a.f+=s[0];a.a+=s[1];b.f+=s[1];b.a+=s[0];if(s[0]>s[1]){a.w++;b.l++;a.pt+=3}else if(s[0]<s[1]){b.w++;a.l++;b.pt+=3}else{a.d++;b.d++;a.pt++;b.pt++}}));
const h2h=(x,y)=>{let v=0;R.forEach((S,r)=>S.forEach((s,i)=>{const[a,b]=l.m[r][i];if(a===x&&b===y)v=s[1]-s[0];else if(a===y&&b===x)v=s[0]-s[1]}));return v};return Q.sort((x,y)=>y.pt-x.pt||(y.f-y.a)-(x.f-x.a)||y.f-x.f||h2h(x.id,y.id)||x.id-y.id)}
/* turning boshqa o'yinlari oldindan hisoblanadi: oxirgi turda chempion bo'lganimiz o'yin tugashi bilan ma'lum bo'lsin */
export function lgPre(l){if(!l.pre||l.pre.r!==l.r){l.pre={r:l.r,s:l.m[l.r].map(m=>m.includes(ME)?null:sim(m[0],m[1]))};save()}return l.pre.s}
const fill=(l,my,op)=>lgPre(l).map((s,i)=>s||(l.m[l.r][i][0]===ME?[my,op]:[op,my]));
export const lgWins=(l,my,op)=>l.r===6&&table(l,fill(l,my,op))[0].id===ME;
export function lgDone(l,R){const g=lgGame(l),S=fill(l,R.my,R.opp);S.forEach((s,i)=>{const[a,b]=l.m[l.r][i];if(a===ME||b===ME)return;spread(l.st,a,s[0],s[1]);spread(l.st,b,s[1],s[0])});mineStat(l.st,g.op,R);l.res.push(S);l.pre=null;l.r++;if(l.r===7)lgEnd(l);save()}
/* mavsum yakuni: ikki jamoa yuqoriga, ikkitasi pastga. Boshqa darajalarda o'rinlar kuchga qarab aniqlanadi */
function lgEnd(l){const P=T.pool.map((p,d)=>d===l.d?table(l).map(x=>x.id):[...p].sort((x,y)=>K.str(y)+(Math.random()-.5)*14-K.str(x)-(Math.random()-.5)*14)),pos=P[l.d].indexOf(ME)+1,N=P.map(p=>[...p]);for(const d of[0,1]){const dn=P[d].slice(6),up=P[d+1].slice(0,2);N[d]=N[d].filter(x=>!dn.includes(x)).concat(up);N[d+1]=N[d+1].filter(x=>!up.includes(x)).concat(dn)}
T.pool=N;const nd=N.findIndex(p=>p.includes(ME)),sc=rank(l.st,"g")[0],mv=rank(l.st,"p")[0];l.end={pos,mv:nd<l.d?1:nd>l.d?-1:0,sc,mvp:mv,c:prize(LP[l.d][pos-1]||0,sc,mv)};if(pos===1)T.hon.lg[l.d]++;if(nd<l.d)T.hon.up++;T.sea++}
/* o'yinni tashlab chiqish: 0:3 */
export const quit=R=>R.left?{...R,my:0,opp:3,goals:0,list:[],players:[]}:R;
const isMe=p=>p&&p.t===ME&&p.n===K.me();
function prize(c,sc,mv){if(isMe(sc)){c+=AW;T.hon.sc++}if(isMe(mv)){c+=AW;T.hon.mvp++}return c}
/* ---------- kubok ---------- */
/* s: 16 o'rin. Kuchli jamoalar bir-biridan uzoqroq turadi, siz tasodifiy o'rindasiz */
export function cupStart(){load();const L=shuf(Array.from({length:24},(_,i)=>i)).slice(0,15).sort((a,b)=>K.str(b)-K.str(a)),Q=[0,8,4,12,2,10,6,14],s=Array(16).fill(null),rest=[...L.slice(8),ME];Q.forEach((q,i)=>{s[q]=L[i]});shuf(rest);for(let i=0;i<16;i++)if(s[i]===null)s[i]=rest.pop();if(!s.includes(ME))s[1]=ME;T.cup={s:[s],r:0,res:[],st:{},alive:true,end:null};save();return T.cup}
export const cupPairs=(c,r)=>{const s=c.s[r];return s?Array.from({length:s.length/2},(_,i)=>[s[i*2],s[i*2+1]]):[]};
export const cupGame=c=>{if(!c||!c.alive||c.r>3)return null;const m=mineIn(cupPairs(c,c.r));return m?{op:m[0]===ME?m[1]:m[0]}:null};
function cupRound(c,my){const S=cupPairs(c,c.r).map(([a,b])=>{if(my&&(a===ME||b===ME))return a===ME?[my.my,my.opp]:[my.opp,my.my];const s=sim(a,b,true);spread(c.st,a,s[0],s[1]);spread(c.st,b,s[1],s[0]);return s});c.res.push(S);c.s.push(cupPairs(c,c.r).map((m,i)=>S[i][0]>S[i][1]?m[0]:m[1]));c.r++}
export function cupDone(c,R){const g=cupGame(c),win=R.my>R.opp,r=c.r;mineStat(c.st,g.op,R);cupRound(c,R);if(!win){c.alive=false;c.out=r;while(c.r<4)cupRound(c)}if(c.r===4){const sc=rank(c.st,"g")[0],mv=rank(c.st,"p")[0];c.end={champ:c.s[4][0],sc,mvp:mv,c:prize(CP[win?4:r]||0,sc,mv)};if(win)T.hon.cup++;c.alive=false}save()}
