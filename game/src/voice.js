import{sfx,isMuted}from"./audio.js";import{pid}from"./phrases.js";
/* Sharh ovozi. Bitta to'plam: gaplar va foydalanuvchi ismlari, ikki ohangda: c_ xotirjam, h_ hayajonli. Gap bo'laklari jimliksiz, tabiiy pauza bilan ulanadi. */
const FILE="/snd/comm11";let base=null,st=0,seq=0;const buf=new Map;
export const key=n=>String(n||"").trim().split(/\s+/)[0].toLowerCase().replace(/[‘’ʻʼ`´]/g,"'");
const nid=n=>String(n||"").toLowerCase().replace(/[‘’ʻ`]/g,"'").trim();
/* fayl: 4 bayt sarlavha uzunligi, JSON {id:[o,n,s]}, keyin mp3lar */
const pack=async u=>{const r=await fetch(u);if(!r.ok||/html/.test(r.headers.get("content-type")||""))throw 0;const b=await r.arrayBuffer(),n=new DataView(b).getUint32(0,true);return{ix:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),b,o:4+n,u}};
const find=id=>{if(base.ix[id])return[base,id];return null};
/* mp3 boshidagi va oxiridagi jimlik har brauzerda har xil: o'zimiz o'lchaymiz */
const trim=b=>{const x=b.getChannelData(0),q=.006;let i=0,j=x.length-1;while(i<j&&Math.abs(x[i])<q)i++;while(j>i&&Math.abs(x[j])<q)j--;const s=b.sampleRate;i=Math.max(0,i-s*.008);j=Math.min(x.length,j+s*.02);return{b,on:i/s,len:(j-i)/s}};
export const V={on:()=>(window.__cfg||{}).voc!==false&&!isMuted(),
load(){if(st)return;st=1;pack(FILE+".bin").then(p=>{base=p;st=2}).catch(()=>{st=0})},
get([p,id]){const k=p.u+id;let b=buf.get(k);if(b){buf.delete(k);buf.set(k,b);return b}const[o,n]=p.ix[id];b=Promise.resolve(sfx.dec(p.b.slice(p.o+o,p.o+o+n))).then(trim);buf.set(k,b);if(buf.size>60)buf.delete(buf.keys().next().value);return b},
play(l,me){if(!V.on()||st!==2||!l.parts)return 0;/* ohang guruhi va zo'riqish: ovoz biroz tezlashadi, balandlashadi */const a=[],m=l.hot?"h_":"c_",H=l.H||0,st_=l.st||0;let pv=null,dur=.05,nn=0;
for(const[c,t,sd]of l.parts){let f;if(c==="x")f=find(pid(t));else if(c==="g"){f=find(t);const n=t+"b";if(base.ix[n]&&Math.random()<.5)f=[base,n]}else if(c==="j"){const g=sd?"j:raqib":"j:biznikilar";f=find(m+"j:"+nid(t))||find(m+g)}else f=t===null?find(m+me)||find(m+"#me"):find(m+nid(t))||find((l.hot?"c_":"h_")+nid(t));
if(!f){if(c==="x"||c==="g")return 0;continue}
/* pauza: gap tugagan bo'lsa nafas, vergulda silliq ulanish */
const end=pv&&(pv[0]==="x"?/[.!?]$/.test(pv[1]):pv[0]==="g"),low=c==="x"&&/^[a-z]/.test(t),gap=!pv?0:end?l.hot?.05:.12:low||c!=="x"&&pv[0]==="x"?.02:c==="g"?.02:l.hot?.04:.12,r=st_===1||st_===2?1+.05*H:c==="n"&&st_===3?1+.06*nn++:1;
a.push([f,gap,r]);dur+=gap+f[0].ix[f[1]][2]/r;pv=[c,t]}
if(!a.length)return 0;const q=++seq;Promise.all(a.map(x=>V.get(x[0]))).then(B=>{if(q===seq&&V.on())sfx.talk(B.map((b,i)=>({...b,gap:a[i][1],rate:a[i][2],vol:st_===3?1.6:st_===2?1.5:1.25+.2*H})))}).catch(()=>{});return dur},
stop(){seq++;sfx.talk(null)}};
window.__voice=()=>({st,n:base&&Object.keys(base.ix).length});
