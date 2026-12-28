/* Tugmalarni moslash: joyi, o'lchami, ko'rinishi, surish masofasi, chap qo'l */
const CF=window.__cfg,save=()=>{try{localStorage.setItem("fk-cfg",JSON.stringify(CF))}catch{}},BS=["pa","sh","th","lo","sp","sk"],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const D0=()=>({sz:1,op:1,sw:1,lf:false,pos:{},pos4:{}});
export const lay=()=>{const l=CF.lay;return l&&typeof l==="object"?Object.assign(D0(),l,{pos:l.pos||{},pos4:l.pos4||{}}):D0()};
const pk=()=>CF.btn===6?"pos":"pos4";
const RT4={pa:102,sh:8,th:120,sp:14};const RT={pa:92,sh:14,th:98,lo:182,sp:22,sk:178};
const css=document.createElement("style");css.textContent=`
#mc .p button{scale:var(--bs,1);opacity:var(--bo,1)}#mc .p button.on{opacity:1}
#mc.lf .z{left:auto;right:0}#mc.lf .p{right:auto;left:env(safe-area-inset-left,0px);transform-origin:0 100%}
${BS.map(b=>`#mc.lf .p .${b}{right:auto;left:${RT[b]}px}`).join("")}
${Object.keys(RT4).map(b=>`#mc.b4.lf .p .${b}{left:${RT4[b]}px}`).join("")}
#mc.led{z-index:96;background:#17492b}#mc.led>*:not(.p):not(.ledb){display:none!important}#mc.led .p{visibility:visible!important}#mc.led .p button{cursor:grab;visibility:visible!important}#mc.led .p button.mv{outline:3px solid #ffc21a;outline-offset:3px;cursor:grabbing}
#mc .ledb{display:none}#mc.led .ledb{position:absolute;left:calc(env(safe-area-inset-left,0px) + 12px);top:12px;bottom:12px;width:min(44%,360px);display:flex;flex-direction:column;gap:4px;background:#f4f6fa;color:#0b1437;border-radius:6px;padding:12px 16px;overflow:auto;touch-action:pan-y;font:600 14px/1.35 Archivo,system-ui,sans-serif}
#mc.led.lf .ledb{left:auto;right:calc(env(safe-area-inset-right,0px) + 12px)}
#mc .ledb h3{margin:0;color:#0b1437;font:800 condensed 24px/1.1 Archivo,system-ui,sans-serif}#mc .ledb p{margin:0 0 4px;color:#3d4870;font-size:13px;font-weight:500}
#mc .ledb label{display:grid;grid-template-columns:92px 1fr;align-items:center;gap:10px;min-height:40px}#mc .ledb input[type=range]{width:100%;height:36px;accent-color:#17309a}
#mc .ledb .hd{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px}#mc .ledb .sg{display:flex;background:#dfe5f4;border-radius:5px}#mc .ledb .sg button{height:40px;padding:0 12px;border:0;border-radius:5px;background:none;color:#46527c;font:700 semi-condensed 14px Archivo,system-ui,sans-serif}#mc .ledb .sg button[aria-pressed=true]{background:#17309a;color:#fff}
#mc .ledb .ft{margin-top:auto;position:sticky;bottom:-12px;display:flex;gap:8px;background:#f4f6fa;padding:8px 0 12px;margin-bottom:-12px}#mc .ledb .ft button{flex:1;height:46px;border:0;border-radius:6px;background:#dfe5f4;color:#0b1437;font:800 semi-condensed 16px Archivo,system-ui,sans-serif}#mc .ledb .ft .g{background:#ffc21a}
#mc .ledb :focus-visible{outline:3px solid #19a89f;outline-offset:2px}`;document.head.append(css);
let el,P,box,ed=null,rest;
export function apply(){const l=lay();el.style.setProperty("--bs",l.sz);el.style.setProperty("--bo",l.op);el.classList.toggle("lf",!!l.lf);el.classList.toggle("b4",CF.btn!==6);for(const b of BS){const o=l[pk()][b],e=P.querySelector("."+b);e.style.translate=o?`${l.lf?-o[0]:o[0]}px ${o[1]}px`:""}rest&&rest()}
const mut=f=>{const l=lay();f(l);CF.lay=l;save();apply()};
/* tugmalar ekrandan chiqmasin va joystik tomoniga o'tmasin */
function fit(){const l=lay(),z=P.getBoundingClientRect().width/P.offsetWidth||1;let ch=false;for(const b of BS){const e=P.querySelector("."+b),r=e.getBoundingClientRect();if(!r.width)continue;const lo=l.lf?4:innerWidth*.5,hi=l.lf?innerWidth*.5:innerWidth-4;let dx=0,dy=0;if(r.left<lo)dx=lo-r.left;else if(r.right>hi)dx=hi-r.right;if(r.top<62)dy=62-r.top;else if(r.bottom>innerHeight-4)dy=innerHeight-4-r.bottom;if(Math.abs(dx)>.5||Math.abs(dy)>.5){const o=l[pk()][b]||[0,0];l[pk()][b]=[o[0]+(l.lf?-dx:dx)/z,o[1]+dy/z];ch=true}}if(ch){CF.lay=l;save();apply()}}
function draw(){const l=lay();box.innerHTML=`<h3>Tugmalarni moslash</h3><p>Tugmani bosib, qulay joyga suring.</p>
<label>O'lchami<input type="range" data-k="sz" min="75" max="135" value="${l.sz*100}"></label><label>Ko'rinishi<input type="range" data-k="op" min="35" max="100" value="${l.op*100}"></label><label>Surish masofasi<input type="range" data-k="sw" min="60" max="180" value="${l.sw*100}"></label>
<div class="hd"><span>Tugmalar tomoni</span><div class="sg"><button data-lf="1" aria-pressed="${!!l.lf}">Chapda</button><button data-lf="" aria-pressed="${!l.lf}">O'ngda</button></div></div>
<div class="ft"><button data-r>Asl holat</button><button class="g" data-ok>Tayyor</button></div>`}
export function mount(e,o){el=e;P=e.querySelector(".p");rest=o.rest;box=document.createElement("div");box.className="ledb";el.append(box);
let dr=null;el.addEventListener("pointerdown",v=>{if(!ed)return;const b=v.target.closest(".p button");if(!b){if(!v.target.closest(".ledb"))v.stopPropagation();return}v.preventDefault();v.stopPropagation();const c=BS.find(k=>b.classList.contains(k));dr={b,c,id:v.pointerId,x:v.clientX,y:v.clientY,o:lay()[pk()][c]||[0,0],z:P.getBoundingClientRect().width/P.offsetWidth||1};b.classList.add("mv");try{b.setPointerCapture(v.pointerId)}catch{}},true);
el.addEventListener("pointermove",v=>{if(!ed)return;if(!v.target.closest(".ledb"))v.stopPropagation();if(!dr||v.pointerId!==dr.id)return;const s=lay().lf?-1:1;mut(l=>{l[pk()][dr.c]=[dr.o[0]+s*(v.clientX-dr.x)/dr.z,dr.o[1]+(v.clientY-dr.y)/dr.z]})},true);
const u=v=>{if(!ed||!dr||v.pointerId!==dr.id)return;v.stopPropagation();dr.b.classList.remove("mv");dr=null;fit()};el.addEventListener("pointerup",u,true);el.addEventListener("pointercancel",u,true);
box.addEventListener("input",v=>{const k=v.target.dataset.k;k&&mut(l=>{l[k]=v.target.value/100});k==="sz"&&fit()});
box.addEventListener("click",v=>{const b=v.target.closest("button");if(!b)return;if("lf"in b.dataset){mut(l=>{l.lf=!!b.dataset.lf});fit();draw()}else if("r"in b.dataset){delete CF.lay;save();apply();draw()}else close()});
addEventListener("resize",()=>{if(!el.hidden)fit()});apply();window.__lay={open:f=>{ed={h:el.hidden,f,k:o.kind()};o.icons("a");el.hidden=false;el.classList.add("led");draw();fit()},fit,apply}}
function close(){const e=ed;ed=null;el.classList.remove("led");el.hidden=e.h;e.f&&e.f()}
