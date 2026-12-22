import{Stadium as ST}from"./game3d.js";import*as S from"./store.js";import*as C from"./career.js";
/* ---- yangi to'plar (do'kon) ---- */
try{[{id:"galaxy",name:"Galaktika",price:700,c1:"#b48cff",c2:"#1a0a4a"},{id:"emerald",name:"Zumrad",price:600,c1:"#5dffb0",c2:"#003d22"},{id:"rose",name:"Pushti olov",price:480,c1:"#ff7ac8",c2:"#4a0030"},{id:"plat",name:"Platina",price:900,c1:"#e8eef7",c2:"#3a4a63"}].forEach(b=>{if(!S.BALLS.some(x=>x.id===b.id))S.BALLS.push(b)})}catch(e){}
/* ---- UI uslubi ---- */
const css=document.createElement("style");css.textContent=``;
document.head.appendChild(css);
function say(t,c){let b=document.getElementById("x2b");if(!b){b=document.createElement("div");b.id="x2b";document.body.appendChild(b)}const d=document.createElement("div");d.textContent=t;if(c)d.className=c;b.appendChild(d);setTimeout(()=>d.remove(),3100)}
const coinUI=()=>{const v=S.getMeta().coins;document.querySelectorAll(".coin-val").forEach(e=>e.textContent=v);const h=document.getElementById("hudCoins");if(h)h.textContent=v};
/* ---- moment boshlanganda darvozabon va burchak xabari ---- */
const P=ST.prototype,sm=P.startMoment;
P.startMoment=function(cfg){try{if(cfg){if(cfg.corner)say("BURCHAK ZARBASI \u2014 kallak bilan zarba");if(cfg.kp)say(cfg.kp)}}catch(e){}return sm.apply(this,arguments)};
/* ---- kombo ---- */
let streak=0;const fn=P.finish;
P.finish=function(r){try{if(r==="goal"){streak++;const m=S.getMeta();if(streak>(m.stats.maxCombo||0)){m.stats.maxCombo=streak;S.saveMeta()}if(streak>=2){const b=streak===2?10:streak===3?20:streak===4?35:50;S.addCoins(b);coinUI();say("KOMBO \u00d7"+streak+"  +"+b+" tanga","cb")}}else streak=0}catch(e){}return fn.apply(this,arguments)};
/* ---- mavsum maqsadlari ---- */
const SG=[
{id:"g12",t:"Mavsumda 12 gol",rw:120,v:s=>s.goals,n:12},
{id:"g25",t:"Mavsumda 25 gol",rw:300,v:s=>s.goals,n:25},
{id:"a8",t:"8 ta assist",rw:100,v:s=>s.assists||0,n:8},
{id:"w10",t:"10 ta g'alaba",rw:150,v:s=>(s.tally&&s.tally.wins)||0,n:10},
{id:"cup",t:"Ichki kubokda yarim finalga chiqing",rw:140,v:s=>{const c=(s.cups||[]).find(x=>x.id==="dom");return c?(c.won?3:c.idx):0},n:2}];
function sg(s){if(!s.sg||s.sg.season!==s.season)s.sg={season:s.season,done:{}};return s.sg}
function perksHTML(s){const pk=s.perks||{};return`<h4><span>Mahorat daraxti</span><span>${s.sp} ball</span></h4>`+C.PERKS.map(p=>{const l=pk[p.id]||0,mx=l>=p.max,c=C.perkCost(l),ok=!mx&&s.sp>=c;return`<div class="lr"><span><b>${p.name}</b> ${l}/${p.max}<small>${p.desc}</small></span><button data-x2="pk" data-v="${p.id}" class="${mx?"dn":ok?"":"no"}">${mx?"Eng yuqori":c+" ball"}</button></div>`}).join("")}
function sgHTML(s){const g=sg(s);return`<h4><span>Mavsum maqsadlari</span><span>${s.season}-mavsum</span></h4>`+SG.map(o=>{const v=Math.min(o.n,o.v(s)),done=g.done[o.id],rdy=!done&&v>=o.n;return`<div class="lr"><span><b>${o.t}</b> ${v}/${o.n}<div class="bar"><i style="width:${v/o.n*100}%"></i></div></span><button data-x2="sg" data-v="${o.id}" class="${done?"dn":rdy?"":"no"}">${done?"\u2713":rdy?"Olish +"+o.rw:"+"+o.rw}</button></div>`}).join("")}
function inject(){const sc=document.querySelector('[data-screen="skills"]');if(!sc||sc.querySelector("#x2pk"))return;const a=sc.querySelector("#lvl-panel")||(sc.querySelectorAll(".skrow").length?[...sc.querySelectorAll(".skrow")].pop():null);if(!a)return;const s=window.__game&&window.__game.s;if(!s)return;
const anchor=a.id==="lvl-panel"?a:a;const p1=document.createElement("div");p1.id="x2pk";p1.className="x2p";p1.innerHTML=perksHTML(s);const p2=document.createElement("div");p2.id="x2sg";p2.className="x2p";p2.innerHTML=sgHTML(s);anchor.insertAdjacentElement("afterend",p1);p1.insertAdjacentElement("afterend",p2)}
new MutationObserver(inject).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-x2]");if(!b)return;const g=window.__game,s=g&&g.s;if(!s)return;let ok=false;
if(b.dataset.x2==="pk")ok=C.buyPerk(s,b.dataset.v);
else{const o=SG.find(x=>x.id===b.dataset.v),q=sg(s);if(o&&!q.done[o.id]&&o.v(s)>=o.n){q.done[o.id]=1;S.addCoins(o.rw);ok=true;say("Maqsad bajarildi! +"+o.rw+" tanga","cb")}}
if(ok){try{g.C.save(s)}catch(_){}coinUI()}try{g.A.skills()}catch(_){}},true);
