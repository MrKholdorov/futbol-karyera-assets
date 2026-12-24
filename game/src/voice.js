import{sfx,isMuted}from"./audio.js";import{pid}from"./phrases.js";
/* Sharh ovozi. Umumiy to'plam: gaplar, jamoalar, foydalanuvchi ismlari. Futbolchi ismlari har jamoa uchun alohida
   faylda, ikki ohangda: c_ xotirjam, h_ hayajonli. Gap bo'laklari jimliksiz, tabiiy pauza bilan ulanadi. */
const FILE="/snd/comm8",ND="/snd/n8/";let base=null,st=0,seq=0;const buf=new Map,tm=new Map;
export const key=n=>String(n||"").trim().split(/\s+/)[0].toLowerCase().replace(/[‘’ʻʼ`´]/g,"'");
const nid=n=>String(n||"").toLowerCase().replace(/[‘’ʻ`]/g,"'").trim();
/* fayl: 4 bayt sarlavha uzunligi, JSON {id:[o,n,s]}, keyin mp3lar */
const pack=async u=>{const r=await fetch(u);if(!r.ok||/html/.test(r.headers.get("content-type")||""))throw 0;const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true);return{ix:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,o:4+n,u}};
const team=t=>{const i=base&&base.ix._t[t];if(i===undefined||tm.has(i))return;tm.set(i,null);pack(ND+i+".bin").then(p=>tm.set(i,p)).catch(()=>tm.delete(i))};
const find=id=>{if(base.ix[id])return[base,id];for(const p of tm.values())if(p&&p.ix[id])return[p,id];return null};
/* mp3 boshidagi va oxiridagi jimlik har brauzerda har xil: o'zimiz o'lchaymiz */
const trim=b=>{const x=b.getChannelData(0),q=.006;let i=0,j=x.length-1;while(i<j&&Math.abs(x[i])<q)i++;while(j>i&&Math.abs(x[j])<q)j--;const s=b.sampleRate;i=Math.max(0,i-s*.008);j=Math.min(x.length,j+s*.02);return{b,on:i/s,len:(j-i)/s}};
let want=[];
export const V={on:()=>(window.__cfg||{}).voc!==false&&!isMuted(),
load(T){if(T){want=T;for(const[i]of tm)if(!T.some(t=>base&&base.ix._t[t]===i))tm.delete(i)}if(st===2)return want.forEach(team);if(st===1)return;st=1;pack(FILE+".bin").then(p=>{base=p;st=2;want.forEach(team)}).catch(()=>{st=0})},
get([p,id]){const k=p.u+id;let b=buf.get(k);if(b){buf.delete(k);buf.set(k,b);return b}const[o,n]=p.ix[id];b=Promise.resolve(sfx.dec(p.b.slice(p.o+o,p.o+o+n))).then(trim);buf.set(k,b);if(buf.size>60)buf.delete(buf.keys().next().value);return b},
play(l,me){if(!V.on()||st!==2||!l.parts)return 0;const a=[],m=l.hot?"h_":"c_";let pv=null,dur=.05;
for(const[c,t]of l.parts){let f;if(c==="x")f=find(pid(t));else if(c==="g"){f=find(t);const n=t+"b";if(base.ix[n]&&Math.random()<.5)f=[base,n]}else if(c==="t")f=find("t_"+String(t).toLowerCase());else f=t===null?find(m+me)||find(m+"#me"):find(m+nid(t))||find((l.hot?"c_":"h_")+nid(t));
if(!f){if(c==="x"||c==="g")return 0;continue}
/* pauza: gap tugagan bo'lsa nafas, vergulda silliq ulanish */
const end=pv&&(pv[0]==="x"?/[.!?]$/.test(pv[1]):pv[0]==="g"),low=c==="x"&&/^[a-z]/.test(t),gap=!pv?0:end?.13:low||c!=="x"&&pv[0]==="x"?.02:c==="g"?.02:.15;
a.push([f,gap]);dur+=gap+f[0].ix[f[1]][2];pv=[c,t]}
if(!a.length)return 0;const q=++seq;Promise.all(a.map(x=>V.get(x[0]))).then(B=>{if(q===seq&&V.on())sfx.talk(B.map((b,i)=>({...b,gap:a[i][1]})))}).catch(()=>{});return dur},
stop(){seq++;sfx.talk(null)}};
window.__voice=()=>({st,n:base&&Object.keys(base.ix).length,t:[...tm].map(([k,p])=>[k,p&&Object.keys(p.ix).length])});
