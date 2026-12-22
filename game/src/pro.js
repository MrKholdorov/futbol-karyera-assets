import{Stadium as ST}from"./game3d.js";import{sfx,isMuted,toggleMute,applyVolume}from"./audio.js";
/* Sozlamalar, pauza, tebranish va avtomatik grafika */
const CF=window.__cfg=Object.assign({gfx:"auto",fps:30,vol:1,vib:!0,voc:!0,ctl:"joy",wx:"auto",len:5,cam:"mid",spd:"mid",sty:"bal"},window.__cfg||{});if(!CF.f2){CF.f2=1;if(CF.fps!==60)CF.fps="auto"}
const save=()=>{try{localStorage.setItem("fk-cfg",JSON.stringify(CF))}catch{}};
const touch=matchMedia("(pointer:coarse)").matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const LV=touch?[[.8,0,512],[1,1,512],[1.25,1,1024],[1.75,1,2048]]:[[.8,0,512],[1,1,1024],[1.5,1,2048],[2,1,2048]];
let st=null,auto=2,acc=0,n=0,last=0,good=0;
const level=()=>CF.gfx==="auto"?auto:{low:0,mid:2,high:3}[CF.gfx]??2;
const raw=()=>{const d=Object.getOwnPropertyDescriptor(Window.prototype,"devicePixelRatio")||{};try{return d.get?d.get.call(window):window.devicePixelRatio}catch{return window.devicePixelRatio||1}};
function apply(){if(!st||!st.renderer)return;st.fpsChecked=!0;const[c,sh,sz]=LV[level()];window.__dprCap=c;const r=st.renderer;r.setPixelRatio(Math.min(raw(),c));r.setSize(innerWidth,innerHeight,!1);
if(r.shadowMap.enabled!==!!sh){r.shadowMap.enabled=!!sh;st.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{m.needsUpdate=!0})})}
st.scene.traverse(o=>{if(o.isDirectionalLight&&o.castShadow&&o.shadow.mapSize.x!==sz){o.shadow.mapSize.set(sz,sz);o.shadow.map&&(o.shadow.map.dispose(),o.shadow.map=null)}})}
const F=ST.prototype.frame;ST.prototype.frame=function(){if(st!==this){st=this;apply()}const r=F.apply(this,arguments);
if(CF.gfx==="auto"){const t=performance.now(),d=t-last;last=t;if(d>0&&d<400){acc+=d;if(++n===90){const m=acc/90,tg=touch&&CF.fps!==60&&!window.__m60?33.4:16.7;acc=n=0;if(m>tg*1.45&&auto>0){auto--;good=0;apply()}else if(m<tg*1.12){if(++good>=14&&auto<2){auto++;good=0;apply()}}else good=0}}}return r};
const buzz=p=>{if(CF.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch{}};
for(const[k,p]of[["kick",18],["goal",[40,50,40,50,120]],["save",45],["block",35],["error",25]]){const f=sfx[k];if(f)sfx[k]=function(){buzz(p);return f.apply(this,arguments)}}
const css=document.createElement("style");css.textContent=`
#momTag{left:calc(env(safe-area-inset-left,0px) + 66px)!important}
#ui .btn{padding-left:8px;padding-right:8px;gap:6px;letter-spacing:.03em}
html.paused *:not(#pz):not(#pz *){animation-play-state:paused!important}
#pzb{position:fixed;left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 10px);z-index:62;width:44px;height:44px;border-radius:12px;border:1px solid rgba(140,200,255,.28);background:rgba(7,13,26,.78);display:grid;place-items:center;color:#eaf6ff;touch-action:manipulation}
#pzb[hidden],#pz[hidden]{display:none}
#pzb svg,#stb svg{width:20px;height:20px;fill:currentColor}#stb{color:#dcecff}
#pz{position:fixed;inset:0;z-index:95;background:rgba(2,6,13,.72);backdrop-filter:blur(6px);display:grid;place-items:center;padding:12px;font-family:Inter,system-ui,sans-serif;color:#eaf4ff}
#pz .bx{width:min(620px,100%);max-height:calc(100dvh - 24px);overflow:auto;background:linear-gradient(180deg,#0d1a30,#070e1c);border:1px solid rgba(140,200,255,.2);border-top:2px solid #22c7ff;border-radius:12px;padding:16px 18px}
#pz h3{margin:0 0 10px;font:800 24px/1 "Barlow Condensed",system-ui,sans-serif}
#pz .rw{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:50px;border-top:1px solid rgba(140,200,255,.1);font-size:14px;font-weight:600}
#pz .sg{display:flex;gap:4px;background:rgba(0,0,0,.35);padding:3px;border-radius:9px}
#pz .sg button{min-width:58px;height:38px;border:0;border-radius:7px;background:none;color:#a9c0da;font:700 13px Inter,system-ui,sans-serif}
#pz .sg button[aria-pressed=true]{background:#22c7ff;color:#03101c}
#pz input{width:min(260px,46vw);accent-color:#22c7ff;height:38px}
#pz .ft{display:flex;gap:10px;margin-top:14px}
#pz .ft button{flex:1;height:48px;border-radius:9px;border:1px solid rgba(140,200,255,.25);background:rgba(255,255,255,.05);color:#eaf4ff;font:800 17px "Barlow Condensed",system-ui,sans-serif}
#pz .ft .p{background:#22c7ff;border-color:#22c7ff;color:#03101c}
#pz small{display:block;margin-top:12px;color:#8ba3be;font-size:11px;line-height:1.45}
#pz button:focus-visible,#pzb:focus-visible{outline:2px solid #fff;outline-offset:2px}`;document.head.append(css);
const mk=(t,p)=>Object.assign(document.createElement(t),p),hud=document.getElementById("hud");
const pb=mk("button",{id:"pzb",hidden:!0,innerHTML:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'});pb.setAttribute("aria-label","Pauza");
const sb=mk("button",{id:"stb",className:"iconbtn",innerHTML:'<svg viewBox="0 0 24 24"><path d="M10.3 2h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.7-2.6-.5v-3.4l2.6-.5.7-1.7-1.5-2.2 2.4-2.4 2.2 1.5 1.7-.7zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>'});sb.setAttribute("aria-label","Sozlamalar");
const pz=mk("div",{id:"pz",hidden:!0});pz.setAttribute("role","dialog");pz.setAttribute("aria-modal","true");document.body.append(pb,pz);
const tr=document.querySelector(".top-r");tr&&tr.append(sb);
const seg=(k,o)=>`<div class="sg">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(CF[k])===String(v)}">${t}</button>`).join("")}</div>`;
let inM=!1;
function draw(){pz.innerHTML=`<div class="bx"><h3>${inM?"O'yin to'xtatildi":"Sozlamalar"}</h3>
<div class="rw"><span>Grafika</span>${seg("gfx",[["auto","Avto"],["low","Past"],["mid","O'rta"],["high","Yuqori"]])}</div>
${touch?`<div class="rw"><span>Kadr tezligi</span>${seg("fps",[["auto","Avto"],[30,"30"],[60,"60"]])}</div>`:""}
<div class="rw"><label for="pzv">Ovoz</label><input id="pzv" type="range" min="0" max="100" value="${isMuted()?0:Math.round(CF.vol*100)}"></div>
<div class="rw"><span>Sharhlovchi</span>${seg("voc",[[!0,"Yoniq"],[!1,"O'chiq"]])}</div>
<div class="rw"><span>Maydonda boshqarish</span>${seg("ctl",[["joy","Joystik"],["tap","Tanlov"]])}</div>
<div class="rw"><span>O'yin vaqti</span>${seg("len",[[3,"3 daq"],[5,"5 daq"],[8,"8 daq"]])}</div>
<div class="rw"><span>O'yin tezligi</span>${seg("spd",[["slow","Sekin"],["mid","O'rta"],["fast","Tez"]])}</div>
<div class="rw"><span>Jamoa uslubi</span>${seg("sty",[["bal","Muvozanat"],["press","Pressing"],["poss","Nazorat"],["count","Qarshi"],["block","Himoya"]])}</div>
<div class="rw"><span>Kamera</span>${seg("cam",[["near","Yaqin"],["mid","O'rta"],["far","Uzoq"]])}</div>
<div class="rw"><span>Ob-havo</span>${seg("wx",[["auto","Har xil"],["clear","Ochiq"]])}</div>
<div class="rw"><span>Tebranish</span>${seg("vib",[[!0,"Yoniq"],[!1,"O'chiq"]])}</div>
<div class="ft"><button class="p" data-x>${inM?"Davom etish":"Tayyor"}</button></div>
${inM?"":`<small>${touch?"60 kadr silliqroq, lekin batareyani tezroq sarflaydi. ":""}Harakatlar: mocap.cs.cmu.edu. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</small>`}</div>`}
const aud=on=>(window.__fkAudio||[]).forEach(c=>{try{on?c.resume():c.suspend()}catch{}});
function open(){if(!pz.hidden)return;inM=!!hud&&!hud.hidden;if(inM){window.__pause&&window.__pause();aud(!1)}draw();pz.hidden=!1;pz.querySelector("[data-x]").focus({preventScroll:!0})}
function close(){if(pz.hidden)return;pz.hidden=!0;if(window.__isPaused&&window.__isPaused()){window.__resume();aud(!0)}}
pb.addEventListener("click",open);sb.addEventListener("click",()=>{sfx.click();open()});
for(const e of["pointerdown","pointerup","touchstart"])for(const x of[pb,pz])x.addEventListener(e,v=>v.stopPropagation());
pz.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(e.target===pz||b&&b.hasAttribute("data-x"))return close();if(!b)return;const k=b.dataset.k,v=b.dataset.v;CF[k]=k==="fps"&&v!=="auto"||k==="len"?+v:k==="vib"||k==="voc"?v==="true":v;if(k==="gfx"){auto=2;good=acc=n=0;apply()}if(k==="vib")buzz(30);save();draw();const f=pz.querySelector(`[data-k="${k}"][data-v="${v}"]`);f&&f.focus({preventScroll:!0})});
pz.addEventListener("input",e=>{CF.vol=e.target.value/100;if(isMuted()!==(CF.vol===0)){const m=document.getElementById("muteBtn");m?m.click():toggleMute()}if(CF.vol===0)CF.vol=1;applyVolume();save()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"||e.key==="p"&&!/INPUT|TEXTAREA/.test(e.target.tagName)){if(!pz.hidden)close();else if(hud&&!hud.hidden)open()}});
if(hud){const u=()=>{pb.hidden=hud.hidden;if(hud.hidden&&inM&&!pz.hidden)close()};new MutationObserver(u).observe(hud,{attributes:!0,attributeFilter:["hidden"]});u()}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&hud&&!hud.hidden)open()});
