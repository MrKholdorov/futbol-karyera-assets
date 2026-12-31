/* Ixcham o'yin ekrani: yozuvlar kichik, maydon ochiq. Sozlama: CF.hud = "mini" | "full" */
const C=()=>window.__cfg||{};
const N="html.hc body.mcp ",A="html.hc #mc",css=document.createElement("style");css.textContent=`
${N}#sb{left:calc(env(safe-area-inset-left,0px) + 50px);top:calc(env(safe-area-inset-top,0px) + 9px);height:26px;border-radius:0}
${N}.sb-team{padding:0 7px;border-width:0 0 0 3px;max-width:none}${N}.sb-team.r{border-width:0 3px 0 0}
${N}.sb-team>span{font-size:0}${N}.sb-team>span::after{content:attr(data-ab);font:700 semi-condensed 13px/1 KF,KB,sans-serif}
${N}.sb-team .emb{width:21px;height:21px;margin:0 6px 0 0;flex:none}${N}.sb-team.r .emb{margin:0 0 0 6px}${N}.sbc{margin-right:5px}${N}.sb-team.r .sbc{margin:0 0 0 5px}${N}.sbc .crest{width:16px;height:16px}
${N}.sb-score{font-size:16px;padding:0 8px;gap:4px}${N}.sb-min{font-size:12px;min-width:42px;padding:0 6px}
${N}#vcb{display:none}
${N}#pzb{left:calc(env(safe-area-inset-left,0px) + 3px);top:env(safe-area-inset-top,0px);background:none}
${N}#pzb svg{width:28px;height:28px;padding:6px;box-sizing:border-box;border-radius:0;background:rgba(21,22,24,.72)}
${A} .cm{left:calc(env(safe-area-inset-left,0px) + 50px);top:calc(env(safe-area-inset-top,0px) + 39px);max-width:min(36vw,300px);padding:3px 7px;border-radius:0;background:rgba(21,22,24,.5);font-size:11.5px;line-height:1.25;font-weight:500}
${A} .cm.hot{background:#ffc400;font-weight:700}
${A} .od{right:calc(env(safe-area-inset-right,0px) + 6px);top:env(safe-area-inset-top,0px);gap:0}
${A} .od button{width:40px;height:44px;background:none;font-size:0;gap:0;color:#fff}
${A} .od svg{width:28px;height:28px;padding:6px;box-sizing:border-box;border-radius:0;background:rgba(21,22,24,.5)}
${A} .od button[aria-pressed=true]{background:none;color:#1b1c1e}${A} .od button[aria-pressed=true] svg{background:#ffc400}
${A} .p button{background:rgba(21,22,24,.32);border-width:1.5px;font-size:10.5px}${A} .p button.on{background:rgba(25,211,200,.7)}
${A} .p button::before{content:"";position:absolute;inset:-5px;border-radius:50%}
${A} .p button svg{width:20px;height:20px;margin-bottom:1px}
${A} .pa,${A} .sh{width:70px;height:70px;font-size:12.5px!important}${A} .th,${A} .lo{width:58px;height:58px}${A} .sp{width:54px;height:54px}${A} .sk{width:50px;height:50px}${A}.b4 .pa,${A}.b4 .sh{width:84px;height:84px;font-size:15px!important}${A}.b4 .th,${A}.b4 .sp{width:72px;height:72px;font-size:12.5px}${A}.b4 .sp{font-size:14px}${A}.b4 .p small{font-size:11px}${A}.b4 .p button svg{width:24px;height:24px}
${A} .b{width:104px;height:104px;margin:-52px 0 0 -52px;border-width:1.5px}${A} .b.rest{opacity:.32}${A} .k{width:44px;height:44px;margin:-22px 0 0 -22px}
${A} .rd{width:84px;height:54px;margin-left:-42px;bottom:calc(env(safe-area-inset-bottom,0px) + 4px);opacity:.62}
${A} .nm{font-size:11.5px;bottom:calc(env(safe-area-inset-bottom,0px) + 61px)}${A} .nm i{width:72px;height:3px;margin-top:2px}
${A} .fl{font-size:14px;margin-top:-20px}
${A} .hp{font-size:12px;padding:4px 10px;background:rgba(21,22,24,.62)}
${A}:not(.lrn):not(.pen):not(.wk):not(.pls):not(.drl) .hp{left:auto;right:calc(env(safe-area-inset-right,0px) + 12px);transform:none;top:calc(env(safe-area-inset-top,0px) + 42px);max-width:38%}
${A}.lrn .hp{font-size:15px;padding:8px 14px}
${A}:not(.cut):not(.pen) .bn{top:max(17%,72px);gap:3px}${A}:not(.cut):not(.pen) .bn strong{font-size:clamp(20px,6.4vh,40px)}${A}:not(.cut):not(.pen) .bn span{font-size:12.5px;padding:4px 10px;border-left-width:3px}
${A} .pl{top:calc(env(safe-area-inset-top,0px) + 44px)}${A} .pl button{font-size:12.5px;padding:0 10px}
${A} .so{top:calc(env(safe-area-inset-top,0px) + 44px);padding:6px 11px;font-size:12px}
/* tanaffus va yakun oynasi ustida pauza tugmasi turmaydi */
body.mcp:has(#mc .st:not([hidden])) #pzb{visibility:hidden}
`;document.head.append(css);
/* tabloda klub nomi o'rniga uch harfli belgi */
const SP={"atletiko madrid":"ATM","atletico madrid":"ATM"};
export function abbr(n){n=String(n||"").trim();if(window.__netg)return n.slice(0,9);const s=SP[n.toLowerCase()];if(s)return s;if(!/\s/.test(n)&&n.length<5)return n.toUpperCase();let w=n.replace(/[()."]/g,"").split(/[\s-]+/).filter(Boolean);if(w.length>1){const l=w.filter(x=>x.replace(/['’ʻ`]/g,"").length>2);if(l.length)w=l}
const three=x=>{let r="",c=0;for(const h of x){r+=h;if(!/['’ʻ`]/.test(h)&&++c===3)break}return r};return(w.length>2?w.slice(0,3).map(x=>x[0]).join(""):w.length===2?w[0][0]+w[1].slice(0,2):three(w[0]||"")).toUpperCase()}
for(const id of["sbA","sbB"]){const e=document.getElementById(id);if(!e)continue;const u=()=>{const a=/* sharhlovchi nomni aytadi: joy yetsa, tabloda ham to'liq turadi */Math.max(innerWidth,innerHeight)>=700&&!window.__netg&&e.textContent.trim().length<17?e.textContent.trim():abbr(e.textContent);if(e.dataset.ab!==a)e.dataset.ab=a;e.title=e.textContent};new MutationObserver(u).observe(e,{childList:true,characterData:true,subtree:true});u()}
/* tugma yozuvi yashirilganda ham nomi o'qiladi */
for(const b of document.querySelectorAll("#mc .od button"))if(!b.getAttribute("aria-label"))b.setAttribute("aria-label",b.textContent.trim());
const ap=()=>document.documentElement.classList.toggle("hc",C().hud!=="full");window.__hudc=ap;ap();
