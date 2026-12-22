import{sfx,isMuted}from"./audio.js";
/* Sharh ovozi: barcha gaplar bitta faylda, keraklisi so'ralganda ochiladi */
const FILE="/snd/comm1";let ix=null,bin=null,st=0,seq=0;const buf=new Map;
export const key=n=>String(n||"").trim().split(/\s+/)[0].toLowerCase().replace(/[‘’ʻʼ`´]/g,"'");
/* ovoz to'plami bo'lmasa, eski qisqa yozuvlar ishlaydi */
const OLD={goal:"goal",goalme:"goal",start:"start",save:"save",savem:"save",hold:"save",near:"miss",wide:"miss",over:"miss",tack:"tackle",slide:"tackle",duel:"tackle",thr:"pass",cross:"pass",box:"attack",one:"attack",counter:"attack",win:"end",lose:"end",draw:"end",bike:"wow",roul:"wow",combo:"wow"};
export const V={on:()=>(window.__cfg||{}).voc!==false&&!isMuted(),
load(){if(st)return;st=1;Promise.all([fetch(FILE+".json").then(r=>{if(!r.ok||!/json/.test(r.headers.get("content-type")||""))throw 0;return r.json()}),fetch(FILE+".bin").then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})]).then(([j,b])=>{ix=j;bin=b;st=2}).catch(()=>{st=3})},
get(id){let b=buf.get(id);if(b){buf.delete(id);buf.set(id,b);return b}const[o,n]=ix[id];b=sfx.dec(bin.slice(o,o+n));buf.set(id,b);if(buf.size>40)buf.delete(buf.keys().next().value);return b},
play(l,names){if(!V.on())return 0;if(st!==2){const k=OLD[l.k];if(k&&st===3)sfx.vo(k,-1);return 0}
if(!ix[l.id])return 0;const a=[],n=l.who&&names[l.who]&&"n_"+names[l.who];if(n&&ix[n])a.push(n);a.push(l.id);const me=++seq;Promise.all(a.map(V.get)).then(B=>{if(me===seq&&V.on())sfx.talk(B,/^goal(me)?$/.test(l.k)?1.05:1)}).catch(()=>{});return a.reduce((s,i)=>s+ix[i][2],.05)},
stop(){seq++;sfx.talk(null)}};
window.__voice=()=>({st,n:ix&&Object.keys(ix).length});
