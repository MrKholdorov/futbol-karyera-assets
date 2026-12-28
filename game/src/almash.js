/* Ko'cha o'yinida almashtirish: charchagan sherik o'rniga zaxiradagisi tushadi, chiqqani dam olib qaytib kira oladi */
import{sfx}from"./audio.js";
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const SN={3:"Himoyachi",8:"Chap qanot",10:"O'ng qanot",9:"Hujumchi"},mt=()=>window.__mt&&window.__mt(),en=f=>cl(1-f*1.5);
const css=document.createElement("style");css.textContent=`
#mc .alm{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 4px);transform:translateX(-50%);height:44px;padding:0;border:0;background:none;color:#0b1437;font:700 semi-condensed 13px/1 Archivo,system-ui,sans-serif;z-index:4;touch-action:manipulation;white-space:nowrap}
#mc .alm[hidden]{display:none}#mc .alm span{display:flex;align-items:center;gap:7px;height:32px;padding:0 11px 0 9px;border-radius:4px;background:#ffc21a}#mc .alm svg{width:17px;height:17px;fill:none;stroke:#0b1437;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
#mc.cut .alm{display:none}#mc .alm:focus-visible span{outline:3px solid #fff}
#pz .al2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:0 0 10px}#pz .al2 h4{margin:0 0 5px;font:700 13px/1.2 Archivo,system-ui,sans-serif;color:#46527c}
#pz .al2 button{display:grid;grid-template-columns:minmax(0,1fr) 54px auto;gap:2px 9px;align-items:center;width:100%;min-height:46px;margin:0 0 5px;padding:5px 10px;border:0;border-radius:5px;background:#e3e8f3;color:#0b1437;text-align:left;font:700 14px/1.15 Archivo,system-ui,sans-serif}
#pz .al2 button strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pz .al2 small{grid-column:1;font:500 11.5px/1.1 Archivo,system-ui,sans-serif;color:#56628a;margin:0}#pz .al2 u{grid-row:1/3;grid-column:2;height:8px;background:rgba(11,20,55,.16);border-radius:2px;overflow:hidden}#pz .al2 u i{display:block;height:100%;background:#12a59e}#pz .al2 u i.lo{background:#e0313c}#pz .al2 b{grid-row:1/3;grid-column:3;font-variant-numeric:tabular-nums}
#pz .al2 button[aria-pressed=true]{background:#17309a;color:#fff}#pz .al2 [aria-pressed=true] small{color:#c3cdf5}#pz .al2 [aria-pressed=true] u{background:rgba(255,255,255,.28)}#pz .al2 button[disabled]{opacity:.5}
#pz .ft [data-al=x]{background:#dfe5f4}#pz .aln{margin:0 0 9px;font-size:13px;line-height:1.35;color:#3d4870}@media (max-height:350px){#pz .aln{display:none}}`;document.head.append(css);
const IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/></svg>';
const B=document.createElement("button");B.className="alm";B.hidden=true;let offer=null,till=0,next=0,a=null,b=null;
const on=()=>{const g=mt();return!!(g&&g.st&&!g.net&&!g.o.bench&&g.sim.bk&&g.sim.bk[0].length&&!g.sim.over)};
/* o'yin payti: charchagan sherik bo'lsa, bir bosishda almashtirish taklifi chiqadi */
const hide=()=>{if(!B.hidden)B.hidden=true;offer=null};
function tick(g){if(!g.sim.bk||g.net||g.o.bench)return hide();const s=g.sim,t=g.t;if(offer){if(g.ph||s.phase!=="play"||t>till||s.T[0].p[offer.i].n!==offer.n)return hide();return}
if(t<next||g.ph||s.phase!=="play"||s.tick%30>3)return;const p=s.tired(0);if(!p)return;const k=s.fresh(0);if(k<0||s.half-s.ht<8)return;offer={i:p.i,k,n:p.n};till=t+7;next=t+24;B.innerHTML=`<span>${IC}<em style="font-style:normal">${esc(p.n)} charchadi: almashtirish</em></span>`;B.hidden=false}
const go=e=>{e.preventDefault();e.stopPropagation();const g=mt();if(!offer||!g)return;sfx.click();const q=g.sim.bk[0][offer.k];if(g.sim.ask5(0,offer.i,offer.k))window.__say&&window.__say("",`${q.src.n} tayyor, ${offer.n} chiqyapti`,"#19d3c8",1700);hide()};
B.addEventListener("pointerdown",go);B.addEventListener("click",e=>{if(e.detail===0)go(e)});
/* pauza oynasi */
const row=(d,sel,dis,n,sm,f,o)=>`<button data-al="${d}" aria-pressed="${sel}" ${dis?"disabled":""}><strong>${esc(n)}</strong><small>${sm}</small><u><i class="${en(f)<.5?"lo":""}" style="width:${Math.round(en(f)*100)}%"></i></u><b>${o}</b></button>`;
function html(){const g=mt(),s=g.sim,Q=s.sq[0];return`<div class="bx"><h3>Almashtirish</h3><p class="aln">Avval maydondagi, keyin zaxiradagi o'yinchini tanlang. Chiqqan o'yinchi dam oladi va qaytib kirishi mumkin.</p><div class="al2"><div><h4>Maydonda</h4>${s.men(s.T[0]).map(p=>{const z=Q.some(v=>v.i===p.i);return row("f"+p.i,a===p.i,p.me||z,p.me?g.o.name:p.n,p.me?"Siz":z?"Chiqyapti":SN[p.i],p.fat,p.me?"":p.src.show)}).join("")}</div><div><h4>Zaxirada</h4>${s.bk[0].map((q,k)=>{const z=Q.some(v=>v.k===k);return row("b"+k,b===k,z,q.src.n,z?"Kiryapti":en(q.fat)<.5?"Dam olyapti":"Tetik",q.fat,q.src.show)}).join("")}</div></div><div class="ft"><button data-al="x">Orqaga</button><button class="p" data-al="ok" ${a===null||b===null?"disabled style=\"opacity:.45\"":""}>Almashtirish</button></div></div>`}
/* qaytadi: false - oyna yopildi */
function tap(v){if(v==="x"){a=b=null;return false}if(v==="ok"){const g=mt();if(a!==null&&b!==null&&g)g.sim.ask5(0,a,b);a=b=null;sfx.click();return true}const n=+v.slice(1);sfx.click();if(v[0]==="f")a=a===n?null:n;else b=b===n?null:n;return true}
window.__alm={on,tick,hide,html,tap,reset(){B.isConnected||document.getElementById("mc").append(B);offer=null;next=20;B.hidden=true;a=b=null}};
