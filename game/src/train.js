import*as C from"./career.js";import*as S from"./store.js";import{sfx}from"./audio.js";import{icon}from"./icons.js";import{KIND}from"./drill.js";import{OPP_KITS}from"./characters.js";
/* Mashq ekrani: haftalik (o'ynab bajariladigan) va mavsum yig'ini */
const X=()=>window.__ctx,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const css=document.createElement("style");css.textContent=`
.train .wk3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.train .wk3 .card{min-height:104px;flex-direction:column}.train .wk3 .card .hd3{display:flex;align-items:center;gap:9px}.train .wk3 .card h3{font-size:18px}.train .wk3 .meta b{color:var(--fg);font:800 condensed 17px/1 var(--disp)}
.train h4{margin:4px 0 0;font:700 14px/1.2 var(--disp);color:#fff;display:flex;justify-content:space-between;gap:10px}.train h4 span{font-weight:500;color:var(--mu)}
.train .ys5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.train .ys5 button{border:0;border-radius:var(--r);background:var(--deep);color:#fff;min-height:52px;padding:8px 10px;text-align:left;font:700 semi-condensed 14px/1.2 var(--disp)}.train .ys5 small{display:block;font:500 11.500px/1.25 var(--sans);color:var(--mu);margin-top:2px}.train .ys5 button{display:flex;flex-direction:column;justify-content:center}.train button[disabled]{opacity:.5}
@media (max-height:400px){.train .rowhead{margin-bottom:-6px}.train .wk3 .card{min-height:0;padding:8px 10px;gap:4px}.train .wk3 .card p{font-size:12px;line-height:1.25}.train .ys5 button{min-height:44px;padding:5px 9px;font-size:13px}.train .ys5 small{display:none}.train .col{gap:7px}}
.train .tip{background:var(--saffron);color:var(--ink);font:700 11.500px/1 var(--sans);padding:4px 7px;border-radius:4px;margin-left:auto}`;document.head.append(css);
const LB={shooting:"Zarba",pace:"Tezlik",passing:"Pas"},IC={shooting:"boot",pace:"bolt",passing:"target"};
export const wkey=s=>`${s.season??s.age}-${s.lg?s.lg.round:0}`;
const st=s=>s.drl||(s.drl={k:"",acc:{},best:{}});
export const ready=s=>st(s).k!==wkey(s);
/* natijaga qarab o'sish: butun ballar darhol, qoldig'i yig'ilib boradi */
export function gainOf(s,id,pct){const top=s.stats[id],hard=top>=90?.35:top>=80?.6:1,tip=s.st&&s.st.tip===id?1.5:1;return(pct>=85?2:pct>=65?1.4:pct>=40?.9:.4)*hard*tip}
function award(s,id,pct){const d=st(s),g=gainOf(s,id,pct),a=(d.acc[id]||0)+g,n=Math.floor(a+1e-6);d.acc[id]=a-n;d.k=wkey(s);d.best[id]=Math.max(d.best[id]||0,pct);if(s.st&&s.st.tip===id)s.st.tip=null;if(n)s.stats[id]=cl(s.stats[id]+n,1,99);s.fit=cl((s.fit??100)-3,0,100);if(pct>=65)s.coach=cl(s.coach+1.5,0,100);const c=pct>=85?20:pct>=65?12:5;S.addCoins(c);C.save(s);X().refreshCoins();return{n,rest:d.acc[id],c}}
const msg=(id,r)=>`${r.n?`${LB[id]} +${r.n}`:`${LB[id]} o'sishi yig'ildi: ${Math.round(r.rest*100)}%`}, +${r.c} tanga`;
let busy=false;
async function go(id){const s=X().s();if(!s||busy||!ready(s))return;const w=window.__game.stadium,m=S.getMeta(),nz=q=>cl((38+q*.62)/100+.05,.3,.99);let r=null,rw=null;busy=true;try{if(w&&w.playDrill){try{w.setTheme(m.sel.stad)}catch{}try{w.setBall(S.itemOf("ball"))}catch{}const kit=X().kit(),T=s.stats;r=await w.playDrill({kind:id,name:s.name,look:s.look,kit,oppKit:OPP_KITS.find(k=>k.shirt!==kit.shirt)||OPP_KITS[0],lv:cl(48+C.ovr(s)*.35,50,84),meAt:{sho:nz(T.shooting),pace:nz(T.pace),pas:nz(T.passing),dri:nz((T.pace+T.shooting)/2),sta:.95},reward:p=>msg(id,rw=award(s,id,p))})}}catch(e){console.error(e)}busy=false;
if(!r){rw=award(s,id,45+Math.random()*25|0);X().toast(KIND[id].t,msg(id,rw))}train()}
function train(){const c=X(),s=c.s();if(!s)return c.home();const rd=ready(s),d=st(s);c.setScreen("train",`<div class="col scroll" style="flex:1;min-width:0"><div class="rowhead"><div><h2>Mashq</h2></div><button class="iconbtn" data-act="hub" aria-label="Orqaga">${icon("back")}</button></div>
<div style="display:flex;gap:8px"><button class="btn sm" data-act="learn" style="width:auto">Boshqaruv darsi</button><button class="btn sm" data-act="maydon" style="width:auto">Mashg'ulot maydoni</button></div><h4>Haftalik mashq <span>${rd?"Bittasini tanlang va o'ynang":"Bu hafta bajarildi. Keyingi o'yindan so'ng yana ochiladi"}</span></h4>
<div class="wk3">${Object.keys(LB).map(k=>`<button class="card" data-act="drill" data-v="${k}" ${rd?"":"disabled"}><div class="hd3"><div class="ico">${icon(IC[k])}</div><h3>${LB[k]} <span class="mut">${s.stats[k]}</span></h3>${s.st&&s.st.tip===k?'<span class="tip">Murabbiy tavsiyasi</span>':""}</div><p>${KIND[k].d}</p><div class="meta">Eng yaxshi natija <b>${d.best[k]?d.best[k]+"%":"yo'q"}</b></div></button>`).join("")}</div>
<h4>Mavsum yig'ini <span>${s.trained?"Bu mavsum bajarildi":"Mavsumda bir marta, darhol"}</span></h4>
<div class="ys5">${C.TRAINING.map(t=>`<button data-act="do-train" data-v="${t.id}" ${s.trained?"disabled":""}>${t.title}<small>${t.desc}</small></button>`).join("")}</div></div>`,"full")}
export function init(){const A=window.__game.A;A.train=train;A.drill=go}
