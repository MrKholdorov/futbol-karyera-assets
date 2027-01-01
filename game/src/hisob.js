/* Kunlik hisob: nechta odam kirdi va nima o'ynaldi. Faqat sonlar yuboriladi, kimligi va telefon raqami yo'q. Egasi ko'radigan sahifa: hisobot.html */
import{rpc}from"./net.js";
const KEY="fk-hs",DAY=864e5,today=()=>Math.floor((Date.now()+5*36e5)/DAY),get=()=>{let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch{}return o&&typeof o==="object"&&o.q?o:null},put=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch{}};
const add=(k,n=1)=>{const o=get()||{d0:0,d:0,q:{}};o.q[k]=Math.min(300,(o.q[k]|0)+n);put(o)};
/* token bilan olingan buyum */export const olindi=i=>{const k="i:"+String(i).replace(/^([a-z]):.*?([A-Za-z0-9_#-]{1,16})$/,"$1:$2");add(k)};
function kun(){const t=today();let o=get();if(!o){/* eski o'yinchi yangi deb sanalmaydi */const old=!!localStorage.getItem("fk-kocha");o={d0:old?0:t,d:0,q:old?{}:{new:1}}}if(o.d===t)return;o.d=t;o.q.open=1;if(o.d0&&t-o.d0===1)o.q.d1=1;if(o.d0&&t-o.d0===7)o.q.d7=1;if(matchMedia("(display-mode:standalone),(display-mode:fullscreen)").matches)o.q.app=1;o.q["l:"+(window.__til||"uz")]=1;o.q["v:"+(window.__ver||"0.0.0")]=1;put(o)}
let fb=false;async function flush(){const o=get();if(fb||!o||!Object.keys(o.q).length)return;fb=true;const s={...o.q};try{await rpc("fk_st",{p:s});const h=get();for(const k in s){h.q[k]-=s[k];if(!(h.q[k]>0))delete h.q[k]}put(h)}catch{}fb=false}
const tur=o=>o.net?o.tag==="reyt"?"reyt":"onlayn":o.tag||"tez";
export function init(){/* eski o'yinchi ismi hozir bormi: versiya raqami esa keyinroq yuklanadi */if(!get()&&!localStorage.getItem("fk-kocha"))put({d0:today(),d:0,q:{new:1}});const st=window.__raw?window.__raw.st:setTimeout;st(()=>{kun();flush()},4e3);let m=0;const f=()=>{if(!document.hidden){kun();add("min");if(++m%5===0)flush()}st(f,6e4)};st(f,6e4);document.addEventListener("fk-oyin",e=>{add("g:"+tur(e.detail.o));flush()});document.addEventListener("visibilitychange",()=>{if(!document.hidden){kun();flush()}})}
window.__hs={get,flush,kun,tur};
