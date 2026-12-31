/* Raqib o'yinchining odatini o'rganadi: qaysi burchakka tepadi, qaysi fintni takrorlaydi, qaysi qanotdan hujum qiladi.
   Faqat kompyuterga qarshi o'yinda. Odat takrorlansa foydasi kamayadi, kutilmagan qaror esa ko'proq foyda beradi.
   Xotira {z:[[tomon, uzoq/yaqin]...], f:{fint:soni}, q:qanot} o'yinlar orasida qisman saqlanadi */
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,sg=v=>v>0?1:v<0?-1:0;
export const yangi=o=>({z:Array.isArray(o&&o.z)?o.z.filter(a=>Array.isArray(a)&&a.length===2).slice(-8).map(a=>[sg(+a[0]),sg(+a[1])]):[],f:Object.fromEntries(Object.entries(o&&o.f||{}).filter(([k,v])=>/^[a-z]{2,8}$/.test(k)&&v>0&&v<99)),q:cl(+(o&&o.q)||0,-1,1)});
/* keyingi raqib oldingi o'yinni qancha eslaydi: sardorlar yaxshi eslaydi */
export const esla=(h,k)=>{const r=yangi(h),n=Math.round(r.z.length*k);r.z=n?r.z.slice(-n):[];for(const a in r.f){r.f[a]=+(r.f[a]*k).toFixed(2);if(r.f[a]<.3)delete r.f[a]}r.q*=k;return r};
export class Organ{
constructor(s,h){this.s=s;this.h=h;/* oson raqib deyarli o'rganmaydi */this.sk=cl((s.diff-.1)/.55,.1,1);this.told={};this.n={z:0,f:0};this.lz=null}
/* zarba: d - hujum yo'nalishi, y - to'p turgan joy, ty - nishon */
zarba(d,y,ty){const a=Math.abs(ty)<.45?0:sg(ty*d),b=a&&Math.abs(y)>1.6?(sg(y*d)===a?-1:1):0;this.n.z++;this.h.z.push([a,b]);if(this.h.z.length>8)this.h.z.shift();this.h.x=this.xulosa();this.say("g",this.z(d,y))}
/* shu joydan qaysi burchak kutiladi: {s: tomon (y belgisi), v: ishonch 0..1, r: uzoq/yaqin odati} */
z(d,y){let A=0,R=0,N=0,w=1;const L=this.h.z;for(let i=L.length-1;i>=0;i--,w*=.86){const[a,b]=L[i];N+=w;A+=w*a;R+=w*(b&&Math.abs(y)>1.6?b>0?-sg(y*d):sg(y*d):a)}const rel=Math.abs(R)>Math.abs(A)+.01,m=rel?R:A,c=cl((N-1.7)/2.3)*cl((Math.abs(m)/(N||1)-.42)/.45);return{s:sg(m)*d,v:c*this.sk,r:rel?-sg(R)*sg(y*d):0,a:sg(m)}}
/* darvozabon yetadigan masofa: kutgan burchagida uzunroq, kutmaganida qisqaroq */
qol(d,y,ty){const q=this.z(d,y);if(!q.s||q.v<.05)return 1;const t=Math.abs(ty)<.45?0:sg(ty);return t===q.s?1+.15*q.v:t?1-.07*q.v:1-.02*q.v}
/* darvozabon odat burchagiga suriladi */
og(d,y){const q=this.z(d,y);return q.s*q.v*.17}
/* fint kuchi: takror kamayadi, yangisi oshadi */
fint(k){const f=this.h.f;let N=0;for(const a in f)N+=f[a];const n=f[k]||0,m=n>1?1-.62*cl((n-1)/2.4)*cl(n/(N||1)*1.7)*this.sk:N>2.5&&n<.5?1+.22*this.sk:1;for(const a in f)f[a]*=.87;f[k]=(f[k]||0)+1;this.n.f++;this.h.x=this.xulosa();this.say("f",{v:(1-m)/.62});return m}
qanot(d,x,y,dt){if(x*d>2)this.h.q+=(cl(y*d/6,-1,1)-this.h.q)*Math.min(1,dt*.045)}
yon(d){const v=Math.abs(this.h.q);return v<.3?0:sg(this.h.q)*d*cl((v-.3)/.35)*this.sk}
say(k,q){if(this.told[k]){if(q.v<.15)this.told[k]=0;return}if(q.v>(k==="g"?.62:.5)*Math.min(1,this.sk+.25)&&this.s.t-(this.tl||-99)>14){this.told[k]=1;this.tl=this.s.t;this.s.emit("organ",{w:k,a:q.a||0,r:q.r||0})}}
soniya(d){this.say("q",{v:Math.abs(this.yon(d)),a:sg(this.h.q)})}
/* natija ekrani uchun maslahat */
xulosa(){const L=this.h.z.slice(-this.n.z||99);if(this.n.z>3){for(const[i,v,t]of[[0,-1,"chap"],[0,1,"o'ng"],[1,1,"uzoq"],[1,-1,"yaqin"]]){const n=L.filter(a=>a[i]===v).length;if(n/L.length>=.74)return{w:"g",n,m:L.length,t}}}const f=Object.entries(this.h.f).sort((a,b)=>b[1]-a[1]);if(this.n.f>4&&f[0]&&f[0][1]>3)return{w:"f"};return null}
}
