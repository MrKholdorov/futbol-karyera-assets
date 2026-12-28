import{shape}from"./clubs.js";import{PLANS}from"./sim.js";import{sfx}from"./audio.js";import{gest}from"./bench.js";
/* Murabbiy buyruqlari, almashtirishlar, standart holat sxemalari va penalti ekrani */
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
export const MAXS=5;
const OR=[["atk","Hujum","Jamoa oldinga chiqdi, himoyada bo'sh joy ko'payadi",'<path d="M4 18L12 7l8 11"/><path d="M8 20l4-6 4 6"/>'],["def","Himoya","Jamoa orqada qoldi, raqibga joy kam",'<path d="M12 3l7 3v6c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/>'],["prs","Bosim","To'p yo'qolsa darhol olamiz, kuch tez sarflanadi",'<path d="M3 12h6M9 12L6 9M9 12l-3 3M21 12h-6M15 12l3-3M15 12l3 3M12 3v5M12 21v-5"/>']];
const css=document.createElement("style");css.textContent=`
#mc .od{position:absolute;right:calc(env(safe-area-inset-right,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 10px);display:flex;gap:6px;pointer-events:auto;touch-action:manipulation}
#mc .od button{position:relative;width:56px;height:44px;border:0;border-radius:0;background:rgba(21,22,24,.82);color:#c8c5bb;font:700 condensed 12px/1 KF,KB,sans-serif;display:grid;place-items:center;align-content:center;gap:2px;padding:0}
#mc .od svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
#mc .od button[aria-pressed=true]{background:#ffc400;color:#1b1c1e}
#mc .od .al.w::after{content:"";position:absolute;right:5px;top:5px;width:9px;height:9px;border-radius:50%;background:#ff6b7c}
#mc .od button:focus-visible,#mc .pl button:focus-visible,#mc .sb button:focus-visible{outline:3px solid #19d3c8;outline-offset:2px}
#mc.cut .od,#mc.cut .pl,#mc.gkp .p,#mc.pen .p button:not(.sh){visibility:hidden}
#mc .pl{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 62px);transform:translateX(-50%);display:flex;gap:6px;pointer-events:auto;touch-action:manipulation}
#mc .pl[hidden],#mc .so[hidden]{display:none}
#mc .pl button{height:40px;padding:0 12px;border:0;border-radius:0;background:rgba(21,22,24,.86);color:#fff;font:700 semi-condensed 14px/1 KF,KB,sans-serif;white-space:nowrap}
#mc .pl button[aria-pressed=true]{background:#ffc400;color:#1b1c1e}
#mc.pls .cm{opacity:0!important}#mc.pls .hp{top:calc(env(safe-area-inset-top,0px) + 108px)}#mc.pls .bn{top:calc(env(safe-area-inset-top,0px) + 112px)!important}
#mc .so{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 62px);transform:translateX(-50%);display:grid;grid-template-columns:auto auto auto;gap:5px 12px;align-items:center;background:rgba(21,22,24,.86);padding:8px 14px;border-radius:0;font:700 13.500px/1 KF,KB,sans-serif;pointer-events:none}
#mc .so i{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:4px;border:2px solid rgba(255,255,255,.45)}#mc .so i.y{background:#5fe08a;border-color:#5fe08a}#mc .so i.n{background:#ff6b7c;border-color:#ff6b7c}#mc .so b{font-size:17px}
#mc.sot .cm{display:none}
#mc .sb{width:min(680px,calc(100% - 136px))!important}
#mc .sb .cols{display:grid;grid-template-columns:1.25fr 1fr;gap:14px}
#mc .sb h4{margin:6px 0 4px;font:700 13px/1.2 KF,KB,sans-serif;color:#5c5a53}
#mc .sb .rw{position:static;display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:8px;width:100%;height:34px;margin:0 0 4px;padding:0 9px;border-radius:0;background:#e0ddd2;color:#1b1c1e;font:600 13.500px/1 KB,sans-serif;text-align:left}
#mc .sb .rw em{font-style:normal;color:#5c5a53;font-size:12px}#mc .sb .rw span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;line-height:1.3}
#mc .sb .rw[aria-pressed=true]{background:#33363a;color:#fff}#mc .sb .rw[aria-pressed=true] em{color:#c8c5bb}
#mc .sb .rw[disabled]{opacity:.45}
#mc .sb .rw u{display:block;width:44px;height:6px;border-radius:0;background:rgba(11,20,55,.18);overflow:hidden}#mc .sb .rw u i{display:block;height:100%;background:#0fa7a2}#mc .sb .rw u i.lo{background:#e5482e}
#mc .sb .ft{position:sticky;bottom:0;display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#f3f1ea;padding-top:4px}#mc .sb .ft button{position:static;margin:0}#mc .sb .ft .g{background:#dcd9cf}#mc .sb .ft button[disabled]{opacity:.45}
#mc:has(.bn.on) .hp{opacity:0}#mc.pen .rd,#mc.pen .nm,#mc.pen .se,#mc.pen .od,#mc.sbo .od{visibility:hidden}#mc.pen .hp,#mc.wk .hp{top:auto;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);opacity:1}#mc.pen .hp{max-width:44%}#mc.pen .bn,#mc.wk .bn{top:calc(env(safe-area-inset-top,0px) + 118px)}#mc.pen.sot .bn{top:calc(env(safe-area-inset-top,0px) + 128px)}
@media (max-width:700px){#mc .od button{width:48px;height:40px;font-size:11px}#mc .od{gap:4px}#mc .pl button{padding:0 9px;font-size:13px}}`;document.head.append(css);
const mk=(c,h="")=>{const d=document.createElement("div");d.className=c;d.innerHTML=h;return d};
let od,pl,so,EL,api_;const svg=p=>`<svg viewBox="0 0 24 24">${p}</svg>`;
export function mount(el,api){EL=el;api_=api;od=mk("od",OR.map(([k,n,,p])=>`<button data-o="${k}" aria-pressed="false">${svg(p)}${n}</button>`).join("")+`<button class="al" aria-label="Almashtirish">${svg('<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>')}Almash</button>`);pl=mk("pl");pl.hidden=true;so=mk("so");so.hidden=true;el.append(pl,so,od);
const tap=f=>e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();e.stopPropagation();f(b)};
od.addEventListener("pointerdown",tap(b=>{const g=api.G();if(!g||g.cut||g.ph)return;b.dataset.o?order(g,api,b.dataset.o):subs(g,api)}));
od.addEventListener("click",e=>{if(e.detail===0)tap(b=>{const g=api.G();if(!g||g.cut||g.ph)return;b.dataset.o?order(g,api,b.dataset.o):subs(g,api)})(e)});
pl.addEventListener("pointerdown",tap(b=>choose(api.G(),b.dataset.k)));pl.addEventListener("click",e=>{if(e.detail===0)tap(b=>choose(api.G(),b.dataset.k))(e)});
addEventListener("keydown",e=>{const g=api.G();if(!g||g.cut||g.ph||e.repeat)return;const n=+(/^Digit([1-4])$/.exec(e.code)||[])[1];if(e.code==="KeyQ")return subs(g,api);if(!n)return;if(!pl.hidden){const b=pl.children[n-1];b&&choose(g,b.dataset.k)}else if(n<4)order(g,api,OR[n-1][0])})}
export function begin(g){g.sub={q:[],n:0,on:g.o.mySubs||[],op:(g.o.oppSubs||[]).slice(),ow:0};od.querySelectorAll("[data-o]").forEach(b=>b.setAttribute("aria-pressed","false"));od.lastElementChild.classList.remove("w");pl.hidden=so.hidden=true;EL.classList.remove("gkp","pls","sot","pen","sbo","wk")}
export function end(){pl.hidden=so.hidden=true;EL.classList.remove("gkp","pls","sot","pen","sbo","wk")}
export function order(g,api,k){const T=g.sim.T[0];T.ment=T.ment===k?null:k;sfx.click();od.querySelectorAll("[data-o]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.o===T.ment)));const o=OR.find(x=>x[0]===T.ment);api.hint(o?o[2]:"Odatdagi o'yin",2600);gest(api.F(),0,"card",1.4);if(o)g.cm.say("o_"+k,{},2,{cd:25})}
function choose(g,k){if(!g)return;const s=g.sim;sfx.click();if(s.set.plan&&s.set.plan.k===k){for(const p of s.T[0].p){p.wk=p.dc=null}s.set.plan=null}else s.plan(k);sync(g)}
function sync(g){const P=g.sim.set&&g.sim.set.plan;for(const b of pl.children)b.setAttribute("aria-pressed",String(!!P&&P.k===b.dataset.k))}
/* har kadrda */
export function frame(g){const s=g.sim,S=s.set,mine=s.phase==="set"&&S.team===0&&!S.tk.k,ty=mine&&!g.st&&!s.drill&&(S.type==="corner"?"corner":S.type==="kick"&&52.5-S.x*s.T[0].dir<42&&52.5-S.x*s.T[0].dir>17?"kick":null)||"",cur=pl.hidden?"":pl.dataset.t;if(ty!==cur){pl.hidden=!ty;pl.dataset.t=ty;EL.classList.toggle("pls",!!ty);if(ty){pl.innerHTML=Object.entries(PLANS[ty]).map(([k,v])=>`<button data-k="${k}" aria-pressed="false">${v[0]}</button>`).join("")}}
const pn=penOn(g),kp=pn&&S.team===1;EL.classList.toggle("gkp",kp);EL.classList.toggle("pen",pn);if((g._w=(g._w||0)+1)%40===0){const w=!g.st&&!s.drill&&!!(g.sub.n<MAXS&&g.sub.on.length>g.sub.n&&s.min>50&&s.T[0].p.some(p=>!p.off&&!p.gk&&!p.me&&p.st<.42)),b4=EL.classList.contains("b4"),z=document.getElementById("pzb");od.lastElementChild.classList.toggle("w",w);z&&z.classList.toggle("w",w&&b4);if(w&&b4&&!g._wh){g._wh=1;api_&&api_.hint("Charchagan futbolchi bor: pauzada almashtiring",3600)}}}
export const fkOn=g=>{const s=g.sim,S=s.set,r=!!S&&S.type==="kick"&&S.team===0&&!g.net&&!g.ph&&s.fkd(S)&&(s.phase==="set"||S.kt!==undefined&&s.t-S.kt<1.7&&!s.b.own);if(!r)g.pf=0;return r};
export const penOn=g=>{const s=g.sim,S=s.set;return!!S&&S.type==="pen"&&!g.ph&&(s.phase==="set"||S.kt!==undefined&&s.t-S.kt<(s.so?2.2:1.5))};
/* seriya hisobi */
export function soHud(g){const s=g.sim.so,o=g.o;if(!s){so.hidden=true;EL.classList.remove("sot");return}so.hidden=false;EL.classList.add("sot");so.innerHTML=[0,1].map(t=>{const a=s.k[t],n=Math.max(5,s.k[0].length,s.k[1].length),fr=Math.max(0,n-5);return`<span>${esc(t?o.oppName:o.myName)}</span><span>${Array.from({length:n},(_,i)=>`<i class="${i<a.length?a[i]?"y":"n":""}"></i>`).slice(fr).join("")}</span><b>${a.reduce((x,y)=>x+y,0)}</b>`}).join("")}
/* ---------- almashtirish ---------- */
const PN=["GK","LB","CB","CB","RB","DM","CM","CM","LW","ST","RW"];
export function subs(g,api){if(g.ph==="subs")return;const s=g.sim,T=s.T[0],S=g.sub,o=g.o,back=g.ph,d=api.q(".st");api.relAll();EL.classList.add("sbo");const prev=back?{cut:g.cut,html:d.innerHTML,fn:d._re}:null;g.ph="subs";let a=null,b=null;
const used=()=>S.n+S.q.length,taken=k=>S.q.some(x=>x.k===k)||S.on[k].used;
return new Promise(res=>{const draw=()=>{const y=d.firstElementChild?d.firstElementChild.scrollTop:0;d.innerHTML=`<div class="sb"><h3>Almashtirish: ${MAXS-used()} ta qoldi</h3><div class="cols"><div><h4>Maydonda, kuchi</h4>${T.p.map((p,i)=>{if(p.off)return"";const qd=S.q.some(x=>x.i===i),me=p.me||i===9&&!g.entered&&g.o.enter<900;return`<button class="rw" data-i="${i}" aria-pressed="${a===i}" ${me||qd?"disabled":""}><em>${PN[i]}</em><span>${esc(p.me?o.name:p.n)}${me?p.me?" (siz)":" (o'rniga siz kirasiz)":qd?" (chiqadi)":""}</span><u><i class="${p.st<.42?"lo":""}" style="width:${Math.round(p.st*100)}%"></i></u></button>`}).join("")}</div><div><h4>Zaxirada, bali</h4>${S.on.map((p,k)=>`<button class="rw" data-k="${k}" aria-pressed="${b===k}" ${taken(k)?"disabled":""}><em>${p.pos}</em><span>${esc(p.n)}</span><b>${p.ovr}</b></button>`).join("")||"<p>Zaxira bo'sh</p>"}</div></div><div class="ft"><button class="g" data-x="0">${prev?"Orqaga":"O'yinga qaytish"}</button><button data-x="1" ${a===null||b===null||used()>=MAXS?"disabled":""}>Almashtirish</button></div></div>`;d.hidden=false;d.firstElementChild.scrollTop=y};
const click=e=>{const x=e.target.closest("button");if(!x||x.disabled)return;sfx.click();if(x.dataset.i!==undefined)a=a===+x.dataset.i?null:+x.dataset.i;else if(x.dataset.k!==undefined)b=b===+x.dataset.k?null:+x.dataset.k;else if(x.dataset.x==="1"){S.q.push({i:a,k:b});s.nq=true;a=b=null}else{d.removeEventListener("click",click);EL.classList.remove("sbo");g.ph=back;if(prev){d.innerHTML=prev.html;prev.fn&&prev.fn()}else{d.hidden=true;if(S.q.length)if(s.phase==="set")apply(g,api);else api.hint("To'p o'yindan chiqishi bilan almashadi",2600)}return res()}draw()};d.addEventListener("click",click);draw()})}
function put(g,api,t,i,o){const s=g.sim,p=s.T[t].p[i],out=p.n;const nw={n:o.n,ovr:cl(62+(o.ovr-g.o.mean)*.62,34,95),at:shape(o,cl(62+(o.ovr-g.o.mean)*.62,34,95)),num:o.num||12+(o.i??0)%20};s.subIn(t,i,nw);const x=g.ac.findIndex(a=>a._i===p.id);api.dispose(g.ac[x]);const lk=api.lookOf(p.n,p.num),a=api.actor(g,p,p.gk?g.kits[2+t]:g.kits[t],lk);a._i=p.id;a._lk=lk;g.ac[x]=a;return out}
export function apply(g,api){const S=g.sub;if(!S.q.length)return false;const L=[];for(const{i,k}of S.q){if(g.sim.T[0].p[i].off||S.n>=MAXS)continue;const o=S.on[k];o.used=1;S.n++;L.push([put(g,api,0,i,o),o.n])}S.q=[];if(!L.length)return false;setTimeout(()=>{api.say("Almashtirish",L.map(([a,b])=>`${a} o'rniga ${b}`).join(", "),"#19d3c8",2600);g.cm.say("sub",{t:0},3,{q:4})},250);return true}
/* raqib murabbiyi ham almashtiradi */
export function onCut(g,api,e){const s=g.sim,S=g.sub;if(s.so||s.drill||e.q)return;apply(g,api);s.nq=false;const T=s.T[1],m=s.min,L=[60,70,78];if(S.ow<3&&m>L[S.ow]&&S.op.length&&e.type!=="kick"&&e.type!=="pen"&&e.type!=="corner"&&(e.type!=="kickoff"||m<90)){const c=T.p.map((p,i)=>({p,i})).filter(x=>!x.p.off&&!x.p.gk&&x.p!==s.set.tk).sort((a,b)=>a.p.st-b.p.st)[0];if(c){const want=PN[c.i],G=x=>/B$/.test(x)?0:/M$/.test(x)?1:2;let k=S.op.findIndex(o=>o.pos===want);if(k<0)k=S.op.findIndex(o=>o.pos!=="GK"&&G(o.pos)===G(want));if(k<0)k=S.op.findIndex(o=>o.pos!=="GK");if(k>=0){const o=S.op.splice(k,1)[0],out=put(g,api,1,c.i,o);S.ow++;setTimeout(()=>api.say("Raqibda almashtirish",`${out} o'rniga ${o.n}`,"#ff6b7c",2000),300)}}}
/* hisobga qarab raqib uslubi o'zgaradi */
const df=T.score-s.T[0].score;T.ment=m>65?df<0?"atk":df>0&&m>75?"def":null:null}
