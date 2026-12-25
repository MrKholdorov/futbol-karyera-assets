import{Stadium as ST}from"./game3d.js";import*as S from"./store.js";
const P=ST.prototype,F0=P.finish;
/* yangi topshiriq/yutuq turlari */
try{
if(!S.QUESTS.some(q=>q.id==="q-fk")){
S.QUESTS.push(
{id:"q-fk",stat:"fkGoals",text:n=>`Erkin zarbadan ${n} gol uring`,d:[1,2],w:[4,6],rd:45,rw:190},
{id:"q-pen",stat:"penGoals",text:n=>`Penaltidan ${n} gol uring`,d:[1,2],w:[3,5],rd:40,rw:170},
{id:"q-top",stat:"topGoals",text:n=>`Darvozaning yuqori burchagiga ${n} gol uring`,d:[1,2],w:[3,5],rd:55,rw:210},
{id:"q-one",stat:"oneGoals",text:n=>`Yakkama-yakka vaziyatdan ${n} gol uring`,d:[1,2],w:[3,5],rd:45,rw:180});
S.ACHS.push(
{id:"fk5",name:"Erkin zarba ustasi",desc:"Erkin zarbadan 5 gol",reward:90,test:m=>(m.stats.fkGoals||0)>=5},
{id:"pen10",name:"Penalti qiroli",desc:"Penaltidan 10 gol",reward:140,test:m=>(m.stats.penGoals||0)>=10},
{id:"top10",name:"To'qqizlik ovchisi",desc:"Yuqori burchakka 10 gol",reward:180,test:m=>(m.stats.topGoals||0)>=10},
{id:"one10",name:"Sovuqqon",desc:"Yakkama-yakkadan 10 gol",reward:140,test:m=>(m.stats.oneGoals||0)>=10},
{id:"qd10",name:"Vazifa ijrochisi",desc:"10 ta kundalik topshiriq bajaring",reward:120,test:m=>(m.stats.questsDone||0)>=10})}
}catch(e){}
/* gol turini sanash */
P.finish=function(r,e){try{if(r==="goal"){const m=S.getMeta(),c=this.cfg||{},t=c.type||"open",s=m.stats;e=e||{};if(t==="free"||t==="knuckle")s.fkGoals=(s.fkGoals||0)+1;if(t==="penalty")s.penGoals=(s.penGoals||0)+1;if(t==="one")s.oneGoals=(s.oneGoals||0)+1;if(Math.abs(e.tx||0)>2.4&&(e.ty||0)>1.55)s.topGoals=(s.topGoals||0)+1;S.saveMeta()}}catch(x){}return F0.apply(this,arguments)};
/* 3D o'yindagi gollar ham turi bo'yicha sanaladi: jarima, penalti, yakkama-yakka, yuqori burchak */
let wrp=0;const wrap=()=>{if(wrp||typeof P.playMatch!=="function")return;wrp=1;const F=P.playMatch;P.playMatch=function(o){if(!o||o.net||o.bench||o.drill)return F.apply(this,arguments);let last=null,info=null;const sim=()=>{const g=window.__mt&&window.__mt();return g&&g.sim};
const look=()=>{try{const s=sim(),h=s&&s.b.shot;if(!h||h===last||!h.p||h.p.t!==0)return;last=h;const p=h.p,X=52.5*s.T[0].dir,dx=X-p.x,dy=-p.y,D=Math.hypot(dx,dy)||1;let k=h.set==="pen"?"penalty":h.set==="kick"?"free":"open";if(k==="open"&&D<22&&!s.T[1].p.some(q=>{if(q.gk||q.off)return false;const u=((q.x-p.x)*dx+(q.y-p.y)*dy)/D,w=Math.abs((q.x-p.x)*dy-(q.y-p.y)*dx)/D;return u>.6&&w<3.5}))k="one";info={p,k}}catch{}};
const iv=setInterval(look,90),on=o.onGoal,oo={...o,onGoal(e,mine){try{look();window.__gk={kind:"open"};if(mine&&e&&!e.og){const k=info&&info.p===e.p?info.k:"open",st=S.getMeta().stats,b=sim().b,f={penalty:"penGoals",free:"fkGoals",one:"oneGoals"}[k];window.__gk.kind=f?k:null;f&&(st[f]=(st[f]||0)+1);Math.abs(b.y)>2.4&&b.h>1.55&&(st.topGoals=(st.topGoals||0)+1);S.saveMeta()}}catch{}return on&&on.call(o,e,mine)}};
const r=F.call(this,oo);Promise.resolve(r).catch(()=>{}).then(()=>clearInterval(iv));return r}};setInterval(wrap,700);
/* ---- UI ---- */
const css=document.createElement("style");css.textContent=``;document.head.appendChild(css);
const T=document.createElement("div");T.id="dqt";document.body.appendChild(T);
const A=document.createElement("div");A.id="dqa";document.body.appendChild(A);
let tq=[],tb=0;const toast=(a,b)=>{tq.push([a,b]);if(!tb)nx()};
const nx=()=>{const q=tq.shift();if(!q){tb=0;return}tb=1;T.innerHTML=`<span style="font-size:22px">🎯</span><div><b>${q[0]}</b>${q[1]}</div>`;T.classList.add("on");setTimeout(()=>{T.classList.remove("on");setTimeout(nx,400)},3000)};
let aq=[],ab=0;const ach=(a)=>{aq.push(a);if(!ab)an()};
const an=()=>{const a=aq.shift();if(!a){ab=0;A.classList.remove("on");return}ab=1;A.innerHTML=`<div class="cd"><small>Yutuq ochildi</small><h2>🏆 ${a.name}</h2><p>${a.desc}</p><div class="rw">+${a.reward} tanga</div><div class="tp">davom etish uchun bosing</div></div>`;A.classList.add("on");const go=()=>{A.removeEventListener("click",go);clearTimeout(tm);an()};const tm=setTimeout(go,4200);A.addEventListener("click",go)};
/* kuzatuv */
let seenQ=null,seenA=null,lastDay=null;const D=()=>{try{const m=S.getMeta(),q=S.quests();const r=[...q.daily,...q.weekly].filter(x=>x.ready).map(x=>x.kind+x.id);
const dn=[...q.daily,...q.weekly].filter(x=>x.done).length;
if(seenQ===null){seenQ=new Set(r)}else{for(const k of r)if(!seenQ.has(k)){seenQ.add(k);const it=[...q.daily,...q.weekly].find(x=>x.kind+x.id===k);toast("Topshiriq bajarildi!",`${it.text} · Ko'proq → Vazifalar bo'limidan +${it.reward} tangani oling`)}}
const ak=Object.keys(m.ach||{}).filter(k=>m.ach[k]);if(seenA===null){seenA=new Set(ak)}else{for(const k of ak)if(!seenA.has(k)){seenA.add(k);const a=S.ACHS.find(x=>x.id===k);a&&ach(a)}}
/* kunlik sovg'a: 7-kun bonusi */
if(lastDay===null)lastDay=m.lastDaily;else if(m.lastDaily!==lastDay){lastDay=m.lastDaily;if(m.streak>0&&m.streak%7===0){m.coins+=200;m.stats.earned+=200;const pool=S.BALLS.filter(b=>b.price>0&&!b.yol&&!S.ownsItem("ball",b.id));const b=pool[0];if(b){m.own.ball.push(b.id)}S.saveMeta();toast("7-kun bonusi!",`+200 tanga${b?" va yangi to'p: "+b.name:""}`)}}
/* sinash: bajarilgan kundalik topshiriqlar soni */
const dd=q.daily.filter(x=>x.done).length;if(dd>(m._dqd||0)){m.stats.questsDone=(m.stats.questsDone||0)+(dd-(m._dqd||0));m._dqd=dd;S.saveMeta()}
if(dd<(m._dqd||0)){m._dqd=dd}
chips(q)}catch(e){}};
const chips=q=>{const hero=document.querySelector(".hero"),col=hero&&hero.closest(".col");let el=document.getElementById("dq-chips");if(!col||!document.querySelector("[data-act=new]")){el&&el.remove();return}
const html=`<div class="dqh"><span>Bugungi topshiriqlar</span><span>${q.daily.filter(x=>x.done).length}/${q.daily.length}</span></div>`+q.daily.map(x=>`<div class="dqc ${x.done?"dn":x.ready?"ok":""}" data-act="x-quests">${x.text}<b>${x.done?"olingan ✓":x.ready?"mukofotni oling +"+x.reward:x.cur+"/"+x.n+" · +"+x.reward}</b><i style="width:${Math.round(100*x.cur/x.n)}%"></i></div>`).join("");
if(!el){el=document.createElement("div");el.id="dq-chips";const tag=col.querySelector(".tagline");tag&&(tag.style.display="none");const ev=col.querySelector(".evt");ev&&(ev.style.display="none");const btns=col.querySelector(".btn")&&col.querySelector(".btn").parentElement;(btns||col).appendChild(el)}
if(el.dataset.h!==html){el.innerHTML=html;el.dataset.h=html}};
setInterval(D,1200);
/* kunlik sovg'a oynasiga eslatma */
new MutationObserver(()=>{const h=[...document.querySelectorAll("h2")].find(e=>e.textContent==="Kunlik sovg'a");if(h&&!h.dataset.d7){h.dataset.d7=1;const p=document.createElement("p");p.style.cssText="margin-top:6px;font-weight:700";p.textContent="7-kun: +200 tanga va noyob to'p sovg'a!";h.parentElement.insertBefore(p,h.nextSibling.nextSibling||null)}}).observe(document.body,{childList:!0,subtree:!0});
