/* Chempionlar kubogi: 16 klub, 4 guruh, chorak final, yarim final, final. Karyera ichida ishlaydi. */
import{CLUBS,clubById,leagueById,lambdas,poisson}from"./leagues.js";
export const NAME="Chempionlar kubogi";
export const RN=["1-tur","2-tur","3-tur","Chorak final","Yarim final","Final"];
const PAIR=[[[0,1],[2,3]],[[2,0],[1,3]],[[3,0],[1,2]]],G=["A","B","C","D"],SEAT=[["en",3],["es",3],["it",2],["de",2],["fr",2],["tr",2],["uz",1]],QF=[[0,1],[2,3],[1,0],[3,2]];
const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},rank=L=>[...L].sort((a,b)=>b.str-a.str||a.id-b.id);
const need=t=>t>=3?4:t===2?2:t===1?1:0;
/* Kim qatnashadi: o'tgan mavsumdagi o'rin, yangi klubda esa klubning kuchi */
export function ok(s){const c=s.club,n=need(c.tier);if(!n)return false;const l=(s.log||[])[s.log.length-1];if(l&&l.club===c.name)return l.pos<=n;const r=rank(CLUBS.filter(x=>x.league===c.league)).findIndex(x=>x.id===c.id)+1;return r>0&&r<=(c.tier>=3?4:1)}
export const rule=s=>{const n=need(s.club.tier),L=leagueById(s.club.league);return n?n===1?`${L.name}da chempion bo'ling`:`${L.name}da mavsumni birinchi ${n} o'rinda tugating`:"Katta ligadagi klubga o'ting"};
export function make(s,from=0){const me=s.club.id,L=s.lg.sched.length,T=[];for(const[l,n]of SEAT)T.push(...rank(CLUBS.filter(c=>c.league===l&&c.id!==me)).slice(0,n));
/* savatlar bo'yicha qur'a: bir liga vakillari imkon qadar ajratiladi */
const all=rank([...T,clubById(me)]);
let g,best=99;for(let k=0;k<60&&best;k++){const q=[[],[],[],[]];for(let p=0;p<4;p++)shuf(all.slice(p*4,p*4+4)).forEach((c,i)=>q[i].push(c));let bad=0;for(const x of q)bad+=4-new Set(x.map(c=>c.league)).size;if(bad<best){best=bad;g=q.map(x=>shuf(x).map(c=>c.id))}}
const t=[];for(let i=0;i<6;i++)t.push(Math.min(L-1,from+Math.floor((L-from)*(i+1)/7)+1));
return{id:"cl",name:NAME,rounds:RN,idx:0,alive:true,opps:[],me,g,res:{},ko:[],trig:t,champ:0,pz:0}}
const gi=c=>c.g.findIndex(x=>x.includes(c.me)),of=(c,g,r)=>PAIR[r].map(([a,b],i)=>({k:G[g]+r+i,a:c.g[g][a],b:c.g[g][b]}));
export const grp=c=>c.idx<3;
/* mening navbatdagi o'yinim */
export function mine(c,r=c.idx){if(r<3)return of(c,gi(c),r).find(m=>m.a===c.me||m.b===c.me);const L=c.ko[r-3],i=L?L.findIndex(m=>m.a===c.me||m.b===c.me):-1;return i<0?null:L[i]}
export const oppId=c=>{const m=mine(c);return m?m.a===c.me?m.b:m.a:c.g[0][0]};
export const home=c=>{const m=mine(c);return!m||c.idx===5||m.a===c.me};
const str=id=>clubById(id).str;
function sim(m,ko){const[x,y]=lambdas(str(m.a),str(m.b));let a=poisson(x),b=poisson(y);const r=[a,b];if(ko&&a===b){let p=0,q=0;for(let i=0;i<5||p===q;i++){p+=Math.random()<.76;q+=Math.random()<.76}r.push(p,q)}return r}
export const wn=(m,r)=>r[0]>r[1]||r[0]===r[1]&&r[2]>r[3]?m.a:m.b;
export function table(c,g){const T=c.g[g].map(id=>({id,p:0,gf:0,ga:0,pt:0})),by=id=>T.find(t=>t.id===id),R=[];for(let r=0;r<3;r++)for(const m of of(c,g,r)){const s=c.res[m.k];if(!s)continue;R.push([m,s]);const a=by(m.a),b=by(m.b);a.p++;b.p++;a.gf+=s[0];a.ga+=s[1];b.gf+=s[1];b.ga+=s[0];s[0]>s[1]?a.pt+=3:s[0]<s[1]?b.pt+=3:(a.pt++,b.pt++)}
return T.sort((a,b)=>b.pt-a.pt||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||(()=>{const x=R.find(([m])=>(m.a===a.id&&m.b===b.id)||(m.a===b.id&&m.b===a.id));if(!x)return 0;const d=x[1][0]-x[1][1];return x[0].a===a.id?-d:d})()||str(b.id)-str(a.id))}
function next(c){const r=c.idx-1;if(r===2){const T=[0,1,2,3].map(g=>table(c,g));c.ko=[QF.map(([a,b],i)=>({k:"Q"+i,a:T[a][0].id,b:T[b][1].id}))]}else if(r>2&&r<5){const L=c.ko[r-3],W=L.map(m=>wn(m,c.res[m.k]));c.ko.push(W.length===4?[{k:"S0",a:W[0],b:W[1]},{k:"S1",a:W[2],b:W[3]}]:[{k:"F",a:W[0],b:W[1]}])}else if(r===5)c.champ=wn(c.ko[2][0],c.res.F)}
const round=c=>{const r=c.idx;for(const m of r<3?[0,1,2,3].flatMap(g=>of(c,g,r)):c.ko[r-3])if(!c.res[m.k])c.res[m.k]=sim(m,r>2);c.idx++;next(c)};
/* natijani yozish: 'next' | 'out' | 'champion' */
export function advance(s,c,my,op,pens,win){const m=mine(c),A=m.a===c.me,r=c.idx,v=A?[my,op]:[op,my];if(r>2&&pens)v.push(...(A?[pens.my,pens.opp]:[pens.opp,pens.my]));c.res[m.k]=v;c.rn=r;
round(c);s.clb={s:s.season,k:Math.max(r,s.clb&&s.clb.s===s.season?s.clb.k:0)};let o;
if(r<3){c.pz=my>op?25:my===op?8:0;o=r<2?"next":mine(c)?"next":"out";if(r===2&&o==="next"){c.pz+=60;s.fame+=10;s.clb.k=3}}
else if(!win){c.pz=0;o="out"}else if(r<5){c.pz=[90,140][r-3];s.fame+=[15,25][r-3];s.clb.k=r+1;o="next"}else{c.pz=500;c.won=true;c.alive=false;s.trophies+=1;s.fame+=80;s.clb.k=6;return"champion"}
if(o==="out"){c.alive=false;c.outAt=r;while(c.idx<6)round(c)}return o}
