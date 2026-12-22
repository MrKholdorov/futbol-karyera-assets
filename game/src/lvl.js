import*as S from"./store.js";
const lvPrice=l=>80+30*l,stPrice=v=>12+2*v,KEYS=[["shooting","Zarba"],["pace","Tezlik"],["passing","Pas va ko'rish"],["stamina","Chidamlilik"]];
const css=document.createElement("style");css.textContent=``;
document.head.appendChild(css);
function build(){
 const g=window.__game,s=g&&g.s;if(!s)return"";const m=S.getMeta();
 const rows=KEYS.map(([k,n])=>{const v=s.stats[k],p=stPrice(v),ok=m.coins>=p&&v<99;return`<div class="lr"><span>${n} <b>${v}</b></span><button data-xl="st" data-v="${k}" class="${ok?"":"no"}">+1 · ${p} tanga</button></div>`}).join("");
 const p=lvPrice(s.level),ok=m.coins>=p;
 return`<h4><span>Tanga bilan kuchaytirish</span><span>${m.coins} tanga</span></h4><div class="lr"><span>Daraja <b>${s.level}</b> → <b>${s.level+1}</b> (+2 ball)</span><button data-xl="lv" class="${ok?"":"no"}">${p} tanga</button></div>${rows}`}
function inject(){
 const sc=document.querySelector('[data-screen="skills"]');if(!sc||sc.querySelector("#lvl-panel"))return;
 const r=sc.querySelectorAll(".skrow");if(!r.length)return;
 const h=build();if(!h)return;const d=document.createElement("div");d.id="lvl-panel";d.innerHTML=h;r[r.length-1].parentNode.appendChild(d)}
new MutationObserver(inject).observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",e=>{
 const b=e.target.closest&&e.target.closest("[data-xl]");if(!b)return;
 const g=window.__game,s=g&&g.s;if(!s)return;let ok=false;
 if(b.dataset.xl==="lv"){const p=lvPrice(s.level);if(S.spend(p)){s.level++;s.sp+=2;ok=true}}
 else{const k=b.dataset.v,v=s.stats[k],p=stPrice(v);if(v<99&&S.spend(p)){s.stats[k]=v+1;ok=true}}
 if(ok){try{g.C.save(s)}catch(_){}}
 try{g.A.skills()}catch(_){}
},true);
