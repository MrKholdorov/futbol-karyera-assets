/* Guruh o'yini: har jamoani 1-5 kishi boshqaradi, 10 kishigacha. Faqat mezbon telefonida hisoblanadi.
   us: [{t, h, i, on}] - jamoasi, o'z futbolchisi, hozir boshqarayotgani, aloqada yoki yo'q. us[0] - mezbon.
   Jamoada 3 va undan ko'p o'rin bo'lsa har kim faqat o'z futbolchisini o'ynaydi, 1-2 o'rinda boshqaruv to'pga qarab o'tadi */
import{Kocha}from"./kochasim.js";
const hy=Math.hypot,pad=()=>({inp:{x:0,y:0,sprint:false,pass:false,long:false},buf:null,q2:null,swT:0,lastSw:null,ot:null});
/* o'rinlar tartibi: hujumchi, chap qanot, o'ng qanot, himoyachi, darvozabon */
export const SEAT=[9,8,10,3,0];
export class Guruh extends Kocha{
ini(o){this.co=true;this.gn=o.mp.n;this.us=o.mp.us.map(q=>({t:q.t,h:q.i,i:q.i,on:true}));this.U0=pad();this.pr=[0,0]}
fx(){return this.gn>2}
usr(p){const L=this.us;for(let k=0;k<L.length;k++)if(L[k].i===p.i&&L[k].t===p.t&&L[k].on)return k;return-1}
hm(p){return this.usr(p)>=0}
hh(p){return this.hm(p)}
hu(t){for(const q of this.us)if(q.t===t&&q.on)return true;return false}
pad(p){const k=this.usr(p);return k<0?this.U0:this.U[k]}
cp(u){const q=this.us[u];return q?this.T[q.t].p[q.i]:null}
tu(u){return this.T[this.us[u]?this.us[u].t:0]}
ul(){return this.us.map((_,i)=>i)}
p2(t){return this.us.some((q,k)=>q.t===t&&q.on&&this.U[k].inp.long)}
syn(){for(const t of[0,1]){const q=this.us.find(q=>q.t===t&&q.on);if(q)this.T[t].ctl=q.i}}
who(p){let b=-1,e=1e9;this.us.forEach((q,k)=>{if(q.t!==p.t||!q.on)return;const z=this.cp(k),v=z.off?-9:z.gk&&this.b.own!==z?-5:hy(z.x-p.x,z.y-p.y);if(v<e){e=v;b=k}});return b}
ctl(p,u){if(this.drill||p.off||p.gk&&this.b.own!==p||this.hm(p)||this.fx())return;const q=this.us[u];if(!q||q.t!==p.t||!q.on)u=this.who(p);if(u<0)return;this.us[u].i=p.i;this.U[u].swT=this.t;this.syn()}
autoSwitch(){if(this.drill||this.fx())return;this.us.forEach((q,k)=>q.on&&this.auto1(k))}
swap(u){if(!this.fx())super.swap(u)}
/* kimdir maydondan chiqdi, qaytdi yoki aloqasi uzildi: boshqaruv qayta taqsimlanadi */
fixC(){if(!this.us||!this.T)return;const L=this.us;for(const q of L){if(!q.on)continue;const T=this.T[q.t],fr=i=>!T.p[i].off&&!L.some(z=>z!==q&&z.on&&z.t===q.t&&z.i===i);if(this.fx()&&q.i!==q.h&&fr(q.h)){q.i=q.h;continue}if(!T.p[q.i].off&&fr(q.i))continue;const n=SEAT.find(fr);if(n!==undefined)q.i=n}this.syn()}
live(u,on){const q=this.us[u];if(!q||q.on===on)return;q.on=on;Object.assign(this.U[u],pad());this.fixC()}
ret(t,i){super.ret(t,i);this.fixC()}
/* to'xtagan to'pni odam tepadi: navbat bilan yoki eng yaqini */
hk(T,av,type,x,y){if(!this.fx())return null;const L=av.filter(p=>this.hm(p));if(!L.length)return null;return type==="pen"?L[this.pr[T.t]++%L.length]:L.reduce((a,p)=>hy(p.hx-x,p.hy-y)<hy(a.hx-x,a.hy-y)?p:a)}
put(T,p){if(this.fx()||this.hm(p))return this.syn();const L=[];this.us.forEach((q,k)=>q.t===T.t&&q.on&&L.push(k));if(!L.length){T.ctl=p.i;return}const id=L.filter(k=>{const z=this.cp(k);return z.gk||z.off}),u=id.length===1?id[0]:L[(this.alt=(this.alt|0)+1)%L.length];this.us[u].i=p.i;this.syn()}
act(k,pw=0,bf,mod,u=0){const p=this.cp(u),b=this.b;if(!p||p.off||!this.us[u].on)return;
/* to'p kompyuter o'ynayotgan sherikda: PAS bosilsa, u to'pni beradi */const o=b.own;if(k==="pass"&&o&&o!==p&&o.t===p.t&&!this.hm(o)&&!o.act&&this.phase==="play"&&this.t-(p.aq||-9)>1.2){p.aq=this.t;this.emit("ask",{p});b.held?this.doHand(o,p):this.doPass(o,p,{fast:1});return}
return super.act(k,pw,bf,mod,u)}}
