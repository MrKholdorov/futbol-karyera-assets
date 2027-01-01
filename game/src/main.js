import"./til.js";import"./life.js";import{Stadium}from"./game3d.js";import*as S from"./store.js";import{sfx,toggleMute,isMuted}from"./audio.js";import{icon}from"./icons.js";
/* O'yin qobig'i: ekranlar, token, do'kon, kunlik sovg'a, to'liq ekran va o'rnatish. O'yinning o'zi: kocha.js */
const q=s=>document.querySelector(s),ui=q("#ui"),hud=q("#hud"),top=q("#top"),md=q("#modal"),toasts=q("#toasts");
const esc=a=>String(a??"").replace(/[&<>"']/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[s]),coin=(a="")=>icon("token",a),gcoin=()=>icon("coin");
let w=null;try{w=new Stadium(q("#c"),{onPower(){},onKick(){},onResult(){},onCoin(){},onFlash(){},onCrowd(){}})}catch(e){console.error(e)}
let cur="home";
/* ---------- umumiy ---------- */
function refreshCoins(){const n=S.getMeta().coins;document.querySelectorAll(".coin-val").forEach(e=>{e.textContent=n});const h=q("#hudCoins");if(h)h.textContent=n;const g=S.getMeta().gc|0;document.querySelectorAll(".gold-val").forEach(e=>{e.textContent=g})}
/* sarlavha qatori yuqoridagi token, coin va sozlama tugmalariga joy qoldiradi */{const e=q("#top .top-r"),f=()=>e.offsetWidth&&document.documentElement.style.setProperty("--tw",e.offsetWidth+8+"px");window.ResizeObserver&&new ResizeObserver(f).observe(e)}
const bump=()=>document.querySelectorAll(".chip").forEach(e=>{e.classList.remove("bump");void e.offsetWidth;e.classList.add("bump")});
const muteIc=()=>{q("#muteBtn").innerHTML=icon(isMuted()?"mute":"sound")};
/* xabarlar navbat bilan chiqadi: kichik ekranda bittadan, kattada ikkitadan, natijani yopib qo'ymasin */
const tq=[];function toast(...a){if(toasts.childElementCount>=(innerHeight<345?1:2)){tq.length<6&&tq.push(a);return}toast1(...a)}
function toast1(t,p,c,g){const n=document.createElement("div");n.className="toast";n.innerHTML=`${icon("ball")}<div><b>${esc(t)}</b><span>${esc(p||"")}</span></div>${c?`<div class="rw">+${c}${g?gcoin():coin()}</div>`:""}`;toasts.append(n);setTimeout(()=>{n.remove();tq.length&&toast1(...tq.shift())},tq.length?2600:3700)}
function setScreen(id,html,cls=""){cur=id;ui.innerHTML=`<div class="screen ${id} ${cls}" data-screen="${id}">${html}</div>`;ui.classList.remove("off");top.classList.remove("off");hud.hidden=true;refreshCoins()}
function dialog(h){md.innerHTML=`<div class="dialog">${h}</div>`;md.hidden=false}
function closeModal(){md.hidden=true;md.innerHTML=""}
function home(){if(window.__khome)window.__khome(setScreen);else setScreen("home","")}
/* ---------- kunlik sovg'a ---------- */
function gift(){const m=S.getMeta(),s=Math.min(7,m.streak+1);dialog(`<h2>Kunlik sovg'a</h2><p style="margin-top:6px">Har kuni kirsangiz, mukofot oshib boradi.</p><div class="days">${Array.from({length:7},(_,i)=>`<div class="day ${i+1===s?"cur":i+1<s?"done":""}">${i+1}-kun<b>${55+i*15}${coin()}</b></div>`).join("")}</div><button class="btn gold" data-act="claim">${icon("gift")} Olish</button>`)}
/* ---------- do'kon: ko'cha o'yinida ko'rinadigan narsalar ---------- */
for(const b of[{id:"galaxy",name:"Galaktika",price:700,c1:"#b48cff",c2:"#1a0a4a"},{id:"emerald",name:"Zumrad",price:600,c1:"#5dffb0",c2:"#003d22"},{id:"rose",name:"Pushti olov",price:480,c1:"#ff7ac8",c2:"#4a0030"},{id:"plat",name:"Platina",price:900,c1:"#e8eef7",c2:"#3a4a63"}])S.BALLS.some(x=>x.id===b.id)||S.BALLS.push(b);
/* token qanday yig'iladi: yetmaganda ham, yuqoridagi belgi bosilganda ham shu */
function token(n){dialog(`<h2>${+n>0?"Token yetmaydi":"Token"}</h2>${+n>0?`<p style="margin:6px 0 0"><b>Yana ${+n} token kerak</b></p>`:""}<p style="margin:6px 0 0">Token faqat o'ynab yig'iladi, sotilmaydi.</p><div class="kcr">${[["G'alaba","+20 va ko'proq"],["Maydondagi yangi yulduz","+15"],["Mashqdagi yangi yulduz","+30"],["Kunlik chaqiriq bajarilsa","+80"],["Kunlik sovg'a","+55 dan +145 gacha"]].map(([a,b])=>`<span>${a}</span><b>${b}</b>`).join("")}</div><div class="btnrow"><button class="btn" data-act="tk-o">O'ynash</button><button class="btn ghost" data-act="closeModal">Yopish</button></div>`)}
/* ---------- amallar ---------- */
const A={home,closeModal,back:home,tk:token,"tk-o":()=>{closeModal();A.home()},
claim:()=>{const r=S.claimDaily();closeModal();if(r){sfx.reward();toast("Kunlik sovg'a",`${r.streak}-kun ketma-ket`,r.reward);refreshCoins();bump()}},
install:async()=>{if(inst){inst.prompt();try{await inst.userChoice}catch{}inst=null;return home()}if(ios)dialog(`<h2>iPhone'ga o'rnatish</h2><p style="margin:8px 0 12px">Safari'da pastdagi <b>Ulashish</b> tugmasini bosing, so'ng <b>«Bosh ekranga qo'shish»</b> ni tanlang. O'yin to'liq ekranda, ilova kabi ochiladi.</p><button class="btn" data-act="closeModal">Tushunarli</button>`)}};
/* ---------- o'rnatish ---------- */
let inst=null;const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),app=()=>matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches||navigator.standalone;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();inst=e;cur==="home"&&home()});addEventListener("appinstalled",()=>{inst=null;cur==="home"&&home();toast("O'rnatildi","Telefon ekranidan oching")});
window.__ctx={A,s:()=>null,screen:()=>cur,setScreen,esc,toast,refreshCoins,dialog,closeModal,home,hub:home,canInstall:()=>!app()&&(!!inst||ios),gift:()=>{if(S.dailyAvailable()&&cur==="home"&&md.hidden&&!(window.__mt&&window.__mt())&&!document.querySelector("#pz:not([hidden])"))gift()},award:n=>{S.addCoins(n);refreshCoins()}};
window.__game={get s(){return null},A,S,get stadium(){return w}};
/* ---------- hodisalar ---------- */
document.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const f=A[b.dataset.act];if(!f)return;if(!["buyitem","claim"].includes(b.dataset.act))sfx.click();try{f(b.dataset.v)}catch(x){console.error(x)}});
md.addEventListener("click",e=>{if(e.target===md)closeModal()});
q("#muteBtn").addEventListener("click",()=>{toggleMute();muteIc()});
let first=true;document.addEventListener("pointerdown",()=>{if(!first)return;first=false;sfx.unlock();try{const d=document.documentElement,f=d.requestFullscreen||d.webkitRequestFullscreen,lock=()=>{try{const o=screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape");o&&o.catch&&o.catch(()=>{})}catch{}},p=f&&!document.fullscreenElement?f.call(d):null;p&&p.then?p.then(lock).catch(()=>{}):lock()}catch{}});
if("serviceWorker"in navigator&&location.protocol.startsWith("http")&&!/^(localhost|127\.)/.test(location.hostname))addEventListener("load",()=>{navigator.serviceWorker.register("/sw.js").catch(()=>{})});
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch{}
document.querySelectorAll(".coin-ic").forEach(e=>{e.outerHTML=gcoin()});document.querySelectorAll(".tok-ic").forEach(e=>{e.outerHTML=coin()});muteIc();home();
