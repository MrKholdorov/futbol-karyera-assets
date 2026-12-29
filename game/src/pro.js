import{tilBtns,til}from"./til.js";import{B4}from"./tugma.js";import{Stadium as ST}from"./game3d.js";import{sfx,isMuted,toggleMute,applyVolume}from"./audio.js";
/* Sozlamalar, pauza, tebranish va avtomatik grafika */
const C0=window.__cfg||{},NEW=!C0.f3&&!C0.gfx,CF=window.__cfg=Object.assign(C0,{gfx:"high",eco:!1,fps:30,vol:1,vib:!0,voc:!0,sub:!0,ctl:"joy",wx:"auto",len:5,kl:3,kd:"normal",cam:"mid",rep:"all",var:!0,trb:"mid",hud:"mini",spd:"mid",sty:"bal",btn:4,...C0});if(!CF.f3){CF.f3=1;if(CF.gfx==="auto")CF.gfx="high"}if(!CF.f2){CF.f2=1;if(CF.fps!==60)CF.fps="auto"}
const save=()=>{try{localStorage.setItem("fk-cfg",JSON.stringify(CF))}catch{}};
const touch=matchMedia("(pointer:coarse)").matches||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
/* har daraja: ekranning qisqa tomoni necha piksel, soya, soya sifati. Eng yuqorisi Full HD (1080) */
const LV=touch?[[360,0,512],[460,0,512],[600,1,512],[800,1,1024],[1080,1,2048]]:[[600,0,512],[720,0,512],[900,1,1024],[1080,1,2048],[1440,1,2048]],MX=4;
/* telefon kuchi: 0 kuchsiz, 1 o'rtachadan past, 2 o'rta, 3 kuchli. Videochip nomi, xotira va yadrolar soniga qarab */
export function power(gpu="",mem=0,cores=0){let t=2,m;const s=String(gpu);
if(m=s.match(/Adreno[^0-9]*(\d{3})/i)){const n=+m[1];t=n<530?0:n<600?1:n<=613?0:n<630?1:n<650?2:n<700?3:n<725?2:3}
else if(/Immortalis|Xclipse|Apple/i.test(s))t=3;
else if(m=s.match(/Mali-([TG])(\d+)/i)){const n=+m[2];t=m[1].toUpperCase()==="T"?0:n<52?0:n<60?1:n<76&&n!==68?1:n<100?n===77||n===78?3:2:n<700?2:3}
else if(/PowerVR/i.test(s))t=/GE8|Rogue G/i.test(s)?0:1;
if(mem&&mem<=2)t=0;else if(mem&&mem<=3)t=Math.min(t,1);if(cores&&cores<=4&&!/Apple/i.test(s))t=Math.min(t,1);return t}
let top=MX,drops=0,st=null,auto=MX,hd=MX,acc=0,n=0,last=0,good=0,tier=null,gpu="";
function detect(){if(tier!==null)return;tier=3;if(!touch)return;try{const gl=st.renderer.getContext(),e=gl.getExtension("WEBGL_debug_renderer_info");gpu=String(gl.getParameter(e?e.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||"")}catch{}tier=power(gpu,navigator.deviceMemory,navigator.hardwareConcurrency);window.__tier=tier;
top=[2,3,4,4][tier];auto=Math.min(top,CF.al??[1,2,3,4][tier]);if(!CF.f4){CF.f4=1;if(NEW||tier<2&&CF.gfx==="high")CF.gfx="auto";save()}}
const eco=()=>CF.eco||cool>Date.now();let cool=0;
const level=()=>{if(window.__bn)return window.__bn.lv;const l=CF.gfx==="auto"?auto:{low:1,mid:3,high:hd}[CF.gfx]??MX;return eco()&&touch?Math.min(l,2):l};
const keepA=()=>{if(CF.gfx==="auto"&&touch){CF.al=auto;save()}};
/* haqiqiy ekran zichligi: audio.js qo'ygan chegara vaqtincha olib turiladi */const raw=()=>{const k=window.__dprCap;window.__dprCap=99;try{return window.devicePixelRatio||1}finally{window.__dprCap=k}};
/* O'lcham moslashuvi: 60 kadrda videochip ulgurmasa, rasm nuqtalari ozgina kamayadi (Full HD 1080 dan 800 gacha), soya va bezaklar qoladi.
   Kamaytirish foyda bermasa (sekinlik protsessorda), qaytariladi. Tuval kadr boshida almashadi, aks holda bir kadr qora bo'lib ketadi */
let want=0,dr=1,dl=-1,dq=null,dt_=0,dn=0,ds=0,dg=0,dup=0,dcap=1,dlk=null;
function dyn(){const t=performance.now(),d=t-dt_;dt_=t;if(!touch||!window.__m60||!inG()||level()<2||d<=0||d>120)return;ds+=d;if(++dn<45)return;const m=ds/dn;dn=ds=0;if(dlk===st._mt)return;
if(m>17.9&&dr<=.74){if(dq&&m>dq.m*.9){dr=dq.dr;dlk=st._mt;want=1}dq=null;dg=0}
else if(m>17.9){dq=dq||{m,dr};if(dup){dup=0;dcap=Math.max(.74,dr-.06);dq=null}dg=0;dr=Math.max(.74,Math.round(dr*Math.min(.94,Math.max(.8,Math.sqrt(16/m)))*50)/50);want=1}
else if(m<17.1){dup=0;dq=null;if(dr<dcap&&++dg>=36){dg=0;dup=1;dr=Math.min(dcap,dr+.06);want=1}}else dg=0}
function apply(){if(!st||!st.renderer)return;want=0;detect();st.fpsChecked=!0;const lv=level();if(lv!==dl){dl=lv;dr=1;dq=null}const[px,sh,sz]=LV[lv],c=Math.max(.6,Math.min(px/Math.min(innerWidth,innerHeight),raw())*dr);window.__dprCap=c;window.__hd=level()>1?1:0;window.__lite=touch&&level()<2;b0=0;bw=[];const r=st.renderer;r.setPixelRatio(Math.min(raw(),c));r.setSize(innerWidth,innerHeight,!1);
if(r.shadowMap.enabled!==!!sh){r.shadowMap.enabled=!!sh;st.scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>{m.needsUpdate=!0})})}
st.scene.traverse(o=>{if(o.isDirectionalLight&&o.castShadow&&o.shadow.mapSize.x!==sz){o.shadow.mapSize.set(sz,sz);o.shadow.map&&(o.shadow.map.dispose(),o.shadow.map=null)}})}
/* soya har ikkinchi kadrda yangilanadi: ko'zga bilinmaydi, telefon esa kamroq qiziydi */
let fc=0;const shade=()=>{const m=st.renderer.shadowMap;if(!touch||!m.enabled)return;const half=window.__m60&&!CF.eco||level()<3;m.autoUpdate=!half;if(half&&++fc%2===0)m.needsUpdate=!0};
/* Qizish: brauzer haroratni bermaydi, lekin qizigan telefon protsessori sekinlashadi. Bir xil ish oldingidan ancha uzoq vaqt olsa, yuklama pasayadi */
let b0=0,bw=[],hot=0,bs=0,bn=0;const inG=()=>!!(st&&st._mt);
function warm(ms){if(!touch||!inG())return;bs+=ms;if(++bn<240)return;const m=bs/bn;bs=bn=0;bw.push(m);if(!b0){if(bw.length>=3)b0=Math.max(1,Math.min(...bw));return}if(m>b0*1.4&&m>5)hot++;else hot=Math.max(0,hot-1);if(hot>=4){hot=0;b0=0;bw=[];calm("Telefon qizidi","Grafika biroz pasaytirildi")}}
function calm(a,b){if(cool>Date.now())return;cool=Date.now()+12*6e4;window.__cool=cool;window.__m60=0;apply();if(!inG())try{window.__ctx.toast(a,b)}catch{}else window.__calm=[a,b]}
if(touch&&navigator.getBattery)navigator.getBattery().then(b=>{const c=()=>{if(!b.charging&&b.level<=.15)calm("Batareya kam qoldi","O'yin tejamkor rejimga o'tdi")};c();b.addEventListener("levelchange",c)}).catch(()=>{});
/* menyuda tegilmayotganda kadrlar kamayadi */
let tch=performance.now();for(const e of["pointerdown","pointermove","keydown"])addEventListener(e,()=>{tch=performance.now();if(window.__fpi&&!inG())window.__fpi=0},{capture:!0,passive:!0});
if(touch)setInterval(()=>{const busy=inG()||window.__game&&window.__game.playing;window.__fpi=busy?0:performance.now()-tch>15e3?95:0;if(!busy&&window.__calm){try{window.__ctx.toast(...window.__calm)}catch{}window.__calm=null}},1e3);
window.__gfx={apply,px:()=>Math.round(Math.min(innerWidth,innerHeight)*Math.min(raw(),window.__dprCap||1)),gpu:()=>{let s=gpu;if(!s&&st)try{const g=st.renderer.getContext(),e=g.getExtension("WEBGL_debug_renderer_info");s=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)||"")}catch{}return s},dpr:raw,set(o){Object.assign(CF,o);dl=-1;dcap=1;dlk=null;hd=MX;drops=good=acc=n=0;if(!o.eco)cool=window.__cool=0;window.__m60=0;apply();save()}};
let rz=0;addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(apply,250)});
/* Soya turi birinchi kadrdan oldin qo'yiladi (1 = PCFShadowMap): three uni o'yin ichida almashtirsa, eski materiallar umuman chizilmay qoladi.
   Soya yoqilib-o'chganda har sahna (maydon, menyu, keshdagi maydon) navbatdagi chizishda o'z materiallarini yangilaydi */
function soya(r){if(r._sy)return;r._sy=1;const m=r.shadowMap;m.type=1;for(const k of["render","compile"]){const o=r[k];r[k]=function(s,...a){if(s&&s.isScene){const e=m.enabled;if(s.userData.sy!==undefined&&s.userData.sy!==e)s.traverse(q=>{if(q.material)for(const v of[].concat(q.material))v.needsUpdate=true});s.userData.sy=e}return o.call(this,s,...a)}}}
const F=ST.prototype.frame;ST.prototype.frame=function(){if(st!==this){st=this;soya(this.renderer);apply()}if(cool&&cool<Date.now()){cool=window.__cool=0;apply()}if(want)apply();shade();const t0=performance.now(),r=F.apply(this,arguments);{const q=performance.now()-t0;dyn();if(window.__bn){window.__bn.f(q);return r}warm(q)}
if((CF.gfx==="auto"||CF.gfx==="high")&&!window.__fpi){const H=CF.gfx==="high",t=performance.now(),d=t-last;last=t;if(d>0&&d<400){acc+=d;if(++n===90){const m=acc/90,tg=touch&&(H||CF.eco||CF.fps!==60&&!window.__m60)?33.4:16.7;acc=n=0;
/* Full HD tanlangan bo'lsa, faqat o'yin rostdan qotayotganda pasayadi */
if(H){if(m>tg*1.6&&hd>2){if(++good>=2){hd--;good=0;want=1}}else good=0}
else if(m>tg*1.45&&auto>0){auto--;top=Math.min(top,++drops>1?auto:top);good=0;want=1;keepA()}else if(m<tg*1.12&&!eco()){if(++good>=14&&auto<top){auto++;good=0;want=1;keepA()}}else good=0}}}return r};
const buzz=p=>{if(CF.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch{}};
for(const[k,p]of[["goal",[40,50,40,50,120]],["error",25]]){const f=sfx[k];if(f)sfx[k]=function(){buzz(p);return f.apply(this,arguments)}}
const css=document.createElement("style");css.textContent=`
#momTag{left:auto;right:calc(env(safe-area-inset-right,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 58px)}
html.paused *:not(#pz):not(#pz *){animation-play-state:paused!important}
#pzb,#vcb{position:fixed;left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 10px);z-index:62;width:44px;height:44px;border-radius:0;border:0;padding:0;background:#151618;display:grid;place-items:center;color:#fff;touch-action:manipulation}
#vcb{top:calc(env(safe-area-inset-top,0px) + 58px);color:#ffc400}#vcb[aria-pressed=false]{color:#c8c5bb}
#pzb.w::after{content:"";position:absolute;right:5px;top:5px;width:10px;height:10px;border-radius:50%;background:#ff6b7c}#pzb[hidden],#vcb[hidden],#pz[hidden]{display:none}
#pzb svg,#vcb svg,#stb svg{width:22px;height:22px;fill:currentColor}
#pz{position:fixed;inset:0;z-index:95;background:rgba(21,22,24,.82);display:grid;place-items:center;padding:10px;font-family:KB,sans-serif;color:#1b1c1e}
#pz .bx{width:min(640px,100%);max-height:calc(100dvh - 20px);overflow:auto;background:#f3f1ea;border-radius:0;padding:14px 18px 0}
#pz h3{margin:0 0 8px;font:800 condensed 26px/1 KF,KB,sans-serif;color:#1b1c1e}
#pz .rw{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:50px;border-top:1px solid #d3d0c5;font-size:14px;font-weight:600}
#pz .rw em{display:block;font:500 12px/1.3 KB,sans-serif;color:#5c5a53}#pz .sg{display:flex;background:#dcd9cf;border-radius:0}
#pz .sg button{min-width:56px;height:40px;padding:0 8px;border:0;border-radius:0;background:none;color:#55534c;font:700 semi-condensed 13.5px KF,KB,sans-serif}
#pz .sg button[aria-pressed=true]{background:#33363a;color:#fff}
#pz input{width:min(260px,46vw);accent-color:#33363a;height:38px}
#pz .ft{position:sticky;bottom:0;display:flex;gap:10px;padding:10px 0 12px;background:#f3f1ea}
#pz .ft button{flex:1;height:48px;border-radius:0;border:0;background:#ffc400;color:#1b1c1e;font:800 semi-condensed 18px KF,KB,sans-serif}
#pz small{display:block;margin:0 0 14px;color:#5c5a53;font-size:11.5px;line-height:1.45}
#pz button:focus-visible,#pzb:focus-visible,#vcb:focus-visible{outline:3px solid #ffc400;outline-offset:2px}
#pz .ft [data-g]:not(.p),#pz .ft [data-q]{background:#dcd9cf}#pz .gd{columns:2;column-gap:22px}#pz .gd section{break-inside:avoid;margin-bottom:12px}#pz .gd h4{margin:0 0 3px;font:800 condensed 17px/1.2 KF,KB,sans-serif}#pz .gd div{display:grid;grid-template-columns:112px 1fr;gap:8px;font-size:13px;line-height:1.35;padding:2px 0}#pz .bx .gdn{color:#48463f;margin:0 0 10px;font-size:13.500px;line-height:1.4}@media (max-width:560px){#pz .gd{columns:1}}`;document.head.append(css);
document.addEventListener("til",()=>{!pz.hidden&&!gd&&draw()});
const mk=(t,p)=>Object.assign(document.createElement(t),p),hud=document.getElementById("hud");
const pb=mk("button",{id:"pzb",hidden:!0,innerHTML:'<svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>'});pb.setAttribute("aria-label","Pauza");
const sb=mk("button",{id:"stb",className:"iconbtn",innerHTML:'<svg viewBox="0 0 24 24"><path d="M10.3 2h3.4l.5 2.6 1.7.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.7 2.6.5v3.4l-2.6.5-.7 1.7 1.5 2.2-2.4 2.4-2.2-1.5-1.7.7-.5 2.6h-3.4l-.5-2.6-1.7-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.7-2.6-.5v-3.4l2.6-.5.7-1.7-1.5-2.2 2.4-2.4 2.2 1.5 1.7-.7zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>'});sb.setAttribute("aria-label","Sozlamalar");
const pz=mk("div",{id:"pz",hidden:!0});pz.setAttribute("role","dialog");pz.setAttribute("aria-modal","true");const vb=mk("button",{id:"vcb",hidden:!0});const vs=()=>{const on=CF.voc!==!1;vb.innerHTML=`<svg viewBox="0 0 24 24"><path d="M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 5 5.900V20H8v2h8v-2h-3v-3.100A6 6 0 0 0 18 11h-2a4 4 0 0 1-8 0z"/>${on?"":`<path d="M4 2.600 21.400 20 20 21.400 2.600 4z" stroke="#151618" stroke-width="1.200"/>`}</svg>`;vb.setAttribute("aria-label",on?"Sharhlovchi ovozini o'chirish":"Sharhlovchi ovozini yoqish");vb.setAttribute("aria-pressed",String(on))};vs();vb.addEventListener("click",()=>{CF.voc=CF.voc===!1;save();vs();if(!CF.voc)sfx.talk(null)});document.body.append(pb,vb,pz);
const tr=document.querySelector(".top-r");tr&&tr.append(sb);
const seg=(k,o)=>`<div class="sg">${o.map(([v,t])=>`<button data-k="${k}" data-v="${v}" aria-pressed="${String(CF[k])===String(v)}">${t}</button>`).join("")}</div>`;
let inM=!1,gd=!1,al=!1;const phone=()=>`${["Kuchsiz telefon","Kuchi o'rtachadan past telefon","O'rtacha telefon","Kuchli telefon"][tier??3]}, hozir ${Math.min(LV[level()][0],Math.round(raw()*Math.min(innerWidth,innerHeight)))} piksel${eco()?", tejamkor":""}`;
const GD6=[["PAS",[["Bosish","yaqin sherikka, joystik tomonga"],["Ushlab turish","uzoqroq sherikka"],["Tepaga surish","bir-ikki: pas berib, oldinga yuguradi"],["Pastga surish","devorga: to'p qaytib, o'zingizga keladi"],["Orqadagi sherikka","tovon bilan pas"]]],["ZARBA",[["Ushlab turish","kuch yig'adi, joystik burchakni tanlaydi. Uzoqdan eng yaxshisi: chiziqning to'rtdan uchi"],["Tepaga surish","darvozabon ustidan oshirib"],["Pastga surish","pastlatib"],["Yonga surish","burama zarba"],["Ushlab turib PAS","yolg'on zarba"]]],["OLDINGA",[["Bosish","himoya orqasidagi eng yaxshi bo'sh joyga"],["Ushlab turish","uzoqroqqa, sariq belgi joyni ko'rsatadi"],["Tepaga surish","himoya ustidan oshirib berish"],["Pastga surish","sherikni bo'sh joyga yugurtirish"]]],["TEZ",[["Ushlab turish","tez yugurish, lekin to'p oyoqdan uzoqlashadi"],["Tez ikki marta bosish","keskin tegish: to'pni itarib qochish"]]],["UZUN",[["Ushlab turish","uzoqlik"],["Tepaga surish","baland"],["Pastga surish","past va tez"]]],["FINT",[["Bosish","qaychi"],["Tepaga","kamalak, raqib boshi ustidan"],["Pastga","to'pni orqaga tortish"],["Chapga","ruletka"],["O'ngga","elastiko"]]],["TEZ + FINT",[["Tepaga","otib o'tish"],["Pastga","keskin burilish"],["Chapga","kroketa"],["O'ngga","tana bilan aldash"]]],["Himoyada",[["OLISH","ushlab turing: to'pga boradi"],["KUTISH","ushlab turing: raqib oldida turib, yo'lini yopadi"],["PODKAT","yotib olish"],["ALMASH","boshqa futbolchi"],["YORDAM","sherik ham bosim qiladi"]]]];
const GD4=()=>[GD6[0],GD6[1],["OLDINGA",[["Bosish","himoya orqasidagi eng yaxshi bo'sh joyga"],["Bosib turish","UZUN pas. Qancha uzoq tursangiz, shuncha uzoqqa"],["Tepaga surish","himoya ustidan oshirib berish"],["Pastga surish","sherikni bo'sh joyga yugurtirish"]]],["TEZ",[["Bosib turish","tez yugurish, lekin to'p oyoqdan uzoqlashadi"],["Qisqa bosish","qaychi"],["Tez ikki marta","keskin tegish: to'pni itarib qochish"]]],["TEZ: bosib, darhol surish",[["Tepaga","kamalak, raqib boshi ustidan"],["Pastga","to'pni orqaga tortish"],["Chapga","ruletka"],["O'ngga","elastiko"]]],["TEZ: yugurib turib surish",GD6[6][1]],["Himoyada",[["OLISH","ushlab turing: to'pga boradi, sherik ham yordamga keladi"],["PODKAT","yotib olish"],["ALMASH","boshqa futbolchi"],["Joystik bo'sh","futbolchi o'zi raqib yo'lini yopadi"]]]];const gdl=()=>B4()?GD4():GD6;
/* 4 tugmali holatda murabbiy buyruqlari shu yerda */
const TA=()=>inM&&B4()&&window.__mtact&&window.__mtact.tac.on()?window.__mtact.tac:null;
const tac=()=>{const t=TA();if(!t)return"";const m=t.ment();return`<div class="rw"><span>Jamoaga buyruq</span><div class="sg">${[["","Oddiy"],["atk","Hujum"],["def","Himoya"],["prs","Bosim"]].map(([k,n])=>`<button data-tk="${k}" aria-pressed="${m===k}">${n}</button>`).join("")}</div></div>${t.sub()?`<div class="rw"><span>Futbolchilar</span><div class="sg"><button data-sb>Almashtirish</button></div></div>`:""}`};
function draw(){if(al&&window.__alm.on()){pz.innerHTML=window.__alm.html();return}if(gd){const GD=gdl();pz.innerHTML=`<div class="bx"><h3>Boshqaruv qo'llanmasi</h3><p class="gdn">Fint va pas tomoni joystikka qarab ketadi. Joystikni ozroq sursangiz yuradi, to'liq sursangiz yengil yuguradi. To'liq tezlik TEZ tugmasi bilan. Himoyada TEZ shart emas: joystikni to'p tomonga suring yoki OLISH ni bosing, futbolchi o'zi tez yuguradi.</p><div class="gd">${GD.map(([t,r])=>`<section><h4>${t}</h4>${r.map(([a,b])=>`<div><b>${a}</b><span>${b}</span></div>`).join("")}</section>`).join("")}</div><div class="ft"><button class="p" data-g>Orqaga</button></div></div>`;return}pz.innerHTML=`<div class="bx"><h3>${inM?"O'yin to'xtatildi":"Sozlamalar"}</h3>
${tac()}${inM&&window.__alm&&window.__alm.on()?`<div class="rw"><span>Zaxira o'yinchilar</span><div class="sg"><button data-alo>Almashtirish</button></div></div>`:""}${inM?"":`<div class="rw"><span>Til</span>${tilBtns()}</div>`}<div class="rw"><span>Grafika</span>${seg("gfx",[["auto","Avto"],["low","Past"],["mid","O'rta"],["high","Full HD"]])}</div>
${touch?`<div class="rw"><span>Kadr tezligi</span>${seg("fps",[["auto","Avto"],[30,"30"],[60,"60"]])}</div>
<div class="rw"><span>Batareyani tejash<em>${phone()}</em></span>${seg("eco",[[!0,"Yoniq"],[!1,"O'chiq"]])}</div>`:""}
<div class="rw"><label for="pzv">Ovoz</label><input id="pzv" type="range" min="0" max="100" value="${isMuted()?0:Math.round(CF.vol*100)}"></div>
<div class="rw"><span>Sharhlovchi ovozi</span>${seg("voc",[[!0,"Yoniq"],[!1,"O'chiq"]])}</div>
${til()==="uz"?`<div class="rw"><span>Sharh yozuvi</span>${seg("sub",[[!0,"Yoniq"],[!1,"O'chiq"]])}</div>`:""}
<div class="rw"><span>O'yin vaqti</span>${seg("kl",[[2,"2 daq"],[3,"3 daq"],[5,"5 daq"]])}</div>
<div class="rw"><span>Raqib kuchi<em>Tez o'yinda</em></span>${seg("kd",[["easy","Oson"],["normal","O'rta"],["hard","Kuchli"],["legend","Afsona"]])}</div>
<div class="rw"><span>O'yin tezligi</span>${seg("spd",[["slow","Sekin"],["mid","O'rta"],["fast","Tez"]])}</div>
<div class="rw"><span>Jamoa uslubi</span>${seg("sty",[["bal","Muvozanat"],["press","Pressing"],["poss","Nazorat"],["count","Qarshi"],["block","Himoya"]])}</div>
<div class="rw"><span>Kamera</span>${seg("cam",[["near","Yaqin"],["mid","O'rta"],["far","Uzoq"]])}</div>
<div class="rw"><span>Takrorlar</span>${seg("rep",[["all","Hammasi"],["goal","Faqat gol"],["off","O'chiq"]])}</div>
<div class="rw"><span>O'yindagi yozuvlar</span>${seg("hud",[["mini","Ixcham"],["full","To'liq"]])}</div>
<div class="rw"><span>Tebranish</span>${seg("vib",[[!0,"Yoniq"],[!1,"O'chiq"]])}</div>
${inM?"":`<div class="rw"><span>Telefon sinovi<em>Mos sifatni 45 soniyada topadi</em></span><div class="sg"><button data-bn>Ochish</button></div></div><div class="rw"><span>Bulutda saqlash<em>Yutuqlaringiz telefon almashsa ham qoladi</em></span><div class="sg"><button data-cl>Ochish</button></div></div>`}
<div class="rw"><span>Tugmalar soni</span>${seg("btn",[[4,"4 ta"],[6,"6 ta"]])}</div>
<div class="rw"><span>Tugmalar joyi va o'lchami</span><div class="sg"><button data-l>Moslash</button></div></div>
<div class="ft">${inM&&(window.__netg||window.__mt&&window.__mt()&&window.__mt().st)?`<button data-q>${window.__quitl||"O'yindan chiqish"}</button>`:""}<button data-g>Boshqaruv qo'llanmasi</button><button class="p" data-x>${inM?"Davom etish":"Tayyor"}</button></div>
${inM?"":`<small>${touch?"Avto rejim telefoningizga mos grafikani o'zi tanlaydi. Full HD va 60 kadr chiroyliroq, lekin ko'proq qizdiradi. ":""}Sharhlovchi ovozi: Ovoz TTS v1, OvozAI (Apache 2.0). Harakatlar: mocap.cs.cmu.edu. The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.</small>`}</div>`}
const aud=on=>(window.__fkAudio||[]).forEach(c=>{try{on?c.resume():c.suspend()}catch{}});
function open(){if(!pz.hidden)return;inM=!!hud&&!hud.hidden;if(inM){window.__netg&&window.__netg.pause(1);window.__pause&&window.__pause();aud(!1)}draw();pz.hidden=!1;pz.querySelector("[data-x]").focus({preventScroll:!0})}
function close(){if(pz.hidden)return;pz.hidden=!0;gd=al=!1;if(window.__isPaused&&window.__isPaused()){window.__resume();aud(!0);window.__netg&&window.__netg.pause(0)}}
pb.addEventListener("click",open);sb.addEventListener("click",()=>{sfx.click();open()});
for(const e of["pointerdown","pointerup","touchstart"])for(const x of[pb,vb,pz])x.addEventListener(e,v=>v.stopPropagation());
pz.addEventListener("click",e=>{e.stopPropagation();const b=e.target.closest("button");if(e.target===pz||b&&b.hasAttribute("data-x"))return close();if(!b)return;if(b.hasAttribute("data-cl")){close();window.__game.A.cloud();return}if(b.hasAttribute("data-q")){const n=window.__netg;close();if(!n&&window.__mtquit)return window.__mtquit();n&&(n.room.send({k:"bye"}),n.lost("me"));return}if("tk"in b.dataset){const t=TA(),k=b.dataset.tk,m=t&&t.ment();if(t&&m!==k)t.order(k||m);draw();return}if(b.hasAttribute("data-alo")){al=!0;draw();pz.scrollTop=0;return}if("al"in b.dataset){const v=b.dataset.al;if(!window.__alm.tap(v))al=!1;draw();const f=pz.querySelector(`[data-al="${v}"]`)||pz.querySelector("[data-x]");f&&f.focus({preventScroll:!0});return}if(b.hasAttribute("data-sb")){const t=TA();close();t&&t.sub()&&t.subs();return}if(b.hasAttribute("data-l")){pz.hidden=!0;window.__lay.open(()=>{pz.hidden=!1;const f=pz.querySelector("[data-l]");f&&f.focus({preventScroll:!0})});return}if(b.hasAttribute("data-bn")){close();window.__game.A.sinov();return}if(b.hasAttribute("data-g")){gd=!gd;draw();pz.scrollTop=0;return}const k=b.dataset.k,v=b.dataset.v;CF[k]=k==="fps"&&v!=="auto"||k==="kl"||k==="btn"?+v:k==="vib"||k==="voc"||k==="sub"||k==="var"||k==="eco"?v==="true":v;if(k==="gfx"){hd=MX;top=[2,3,4,4][tier??3];auto=[1,2,3,4][tier??3];if(!touch)top=auto=MX;drops=good=acc=n=0;apply()}if(k==="eco"){if(CF.eco)window.__m60=0;else cool=window.__cool=0;apply()}if(k==="hud"&&window.__hudc)window.__hudc();if(k==="btn"&&window.__lay){window.__lay.apply();window.__lay.fit()}if(k==="vib")buzz(30);save();draw();vs();const f=pz.querySelector(`[data-k="${k}"][data-v="${v}"]`);f&&f.focus({preventScroll:!0})});
pz.addEventListener("input",e=>{CF.vol=e.target.value/100;if(isMuted()!==(CF.vol===0)){const m=document.getElementById("muteBtn");m?m.click():toggleMute()}if(CF.vol===0)CF.vol=1;applyVolume();save()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"||e.key==="p"&&!/INPUT|TEXTAREA/.test(e.target.tagName)){if(!pz.hidden)close();else if(hud&&!hud.hidden)open()}});
if(hud){const u=()=>{pb.hidden=vb.hidden=hud.hidden;if(hud.hidden&&inM&&!pz.hidden)close()};new MutationObserver(u).observe(hud,{attributes:!0,attributeFilter:["hidden"]});u()}
document.addEventListener("visibilitychange",()=>{if(document.hidden&&hud&&!hud.hidden)open()});
/* telefon tik burilsa, ekranni "gorizontal buring" yozuvi yopadi: o'yin orqada davom etmasin (onlaynda do'stlar kutib qolmasligi uchun to'xtamaydi) */
{const mq=matchMedia("(orientation:portrait) and (max-width:900px)"),f=()=>{if(mq.matches&&hud&&!hud.hidden&&!window.__netg)open()};mq.addEventListener?mq.addEventListener("change",f):mq.addListener(f)}
/* o'yin payti va do'st kutilayotganda ekran o'zi o'chib qolmasin */
if(navigator.wakeLock){let wl=null,bz=false;const keep=async()=>{const on=!document.hidden&&(hud&&!hud.hidden&&pz.hidden||!!window.__netg||(window.__rm||[]).some(f=>f()));if(bz||on===!!wl)return;bz=true;try{if(on){const l=await navigator.wakeLock.request("screen");wl=l;l.addEventListener("release",()=>{if(wl===l)wl=null})}else{const l=wl;wl=null;await l.release()}}catch{}bz=false};window.__wl=()=>!!wl;setInterval(keep,4000);document.addEventListener("visibilitychange",keep);for(const x of[hud,pz])x&&new MutationObserver(keep).observe(x,{attributes:!0,attributeFilter:["hidden"]})}
