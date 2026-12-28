/* Til: o'zbekcha matn sahifaga chiqishi bilan rus yoki ingliz tiliga o'giriladi. Lug'at public/til/*.json, manbasi o'zbekcha matnning o'zi */
const H={ru:"38495d47",en:"f82ad4ea"},W=window;let L=W.__til||"uz",D=null,X=[],C=new Map(),U={};
export const LG=[["uz","O'zbekcha"],["ru","Русский"],["en","English"]];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
/* son shakli: [гол/гола/голов] o'zidan oldingi, bo'lmasa keyingi songa qaraydi */
const pl=s=>s.includes("[")?s.replace(/\[([^\]/]+(?:\/[^\]/]+)+)\]/g,(m,b,i)=>{const f=b.split("/"),p=s.slice(0,i).match(/(\d+)(?!.*\d)/)||s.slice(i).match(/(\d+)/),n=p?+p[1]:0;if(f.length<3)return f[n===1?0:1];const a=n%100,c=n%10;return f[a>10&&a<15?2:c===1?0:c>1&&c<5?1:2]}):s;
const build=()=>{X=[];U={};C.clear();for(const k in D)U[k.toUpperCase()]=D[k];for(const k in D)if(k.includes("{}")){const p=k.split("{}"),n=p.length-1;/* oxirgi joy bo'sh bo'lishi ham mumkin */X.push([new RegExp("^"+p.map(esc).join("(.*?)").replace(/\(\.\*\?\)$/,"(.*)")+"$","s"),D[k],k.replace(/\{\}/g,"").length-n*.1,p.filter(x=>x.length>2).sort((a,b)=>b.length-a.length)[0]||""])}X.sort((a,b)=>b[2]-a[2])};
const one=(s,d)=>{if(s in D)return pl(D[s]);if(d>3)return null;for(const[r,t,,h]of X){if(h&&!s.includes(h))continue;const m=r.exec(s);if(!m)continue;let i=0;return pl(t.replace(/\{(\d?)\}/g,(z,k)=>{const v=m[k?+k:++i]??"";return tr(v,d+1)}))}
/* tablo yozuvlari bosh harfda */if(s.length>2&&s===s.toUpperCase()&&U[s])return pl(U[s]).toUpperCase();const e=/^(.*?)([:.,!?…]+)$/s.exec(s);if(e&&e[1]in D)return pl(D[e[1]])+e[2];return null};
/* aniq topilmasa gap va bo'laklarga ajratib ko'riladi */
const cut=(s,d)=>{for(const r of[/([.!?]\s+)/,/(: |, | · )/]){const p=s.split(r);if(p.length<3)continue;let ok=0;const o=p.map((x,i)=>{if(i%2||!x)return x;const v=i+1<p.length&&/^[.!?]/.test(p[i+1])?one(x+p[i+1][0],d+1):null;if(v!=null){ok=1;return v.replace(/[.!?]$/,"")}const u=one(x,d+1);if(u!=null)ok=1;return u??x});if(ok)return o.join("")}return null};
function tr(s,d=0){if(!D||!/[A-Za-z]{2}/.test(s))return s;let v=C.get(s);if(v!==undefined)return v;const m=/^(\s*)(.*?)(\s*)$/s.exec(s),b=m[2].replace(/\s+/g," ").replace(/[ʻʼ’‘`]/g,"'");const o=one(b,d)??cut(b,d);if(o==null&&!d&&W.__tilm)W.__tilm.add(b);v=o==null?s:m[1]+o+m[3];if(C.size>3000)C.clear();C.set(s,v);return v}
export const T=s=>L==="uz"?s:tr(String(s));W.__T=T;
const AT=["aria-label","placeholder","title"],TN=new WeakMap,AN=new WeakMap,NO=/^(SCRIPT|STYLE|TEXTAREA|CANVAS)$/;
const text=n=>{const p=n.parentNode;if(!p||NO.test(p.nodeName)||p.closest&&p.closest("[data-nt]"))return;let r=TN.get(n);if(!r||n.data!==r.t){if(L==="uz")return;r={o:n.data,t:n.data}}const v=T(r.o);if(v===n.data&&v===r.o)return;r.t=v;TN.set(n,r);if(n.data!==v)n.data=v};
const attr=e=>{for(const a of AT){const c=e.getAttribute(a);if(c==null)continue;let r=AN.get(e);if(!r){if(L==="uz")continue;AN.set(e,r={})}let q=r[a];if(!q||q.t!==c)q=r[a]={o:c,t:c};const v=T(q.o);q.t=v;if(v!==c)e.setAttribute(a,v)}};
const walk=n=>{if(n.nodeType===3)return text(n);if(n.nodeType!==1||NO.test(n.nodeName)&&n.nodeName!=="TEXTAREA")return;attr(n);for(const c of n.childNodes)walk(c)};
const mo=new MutationObserver(l=>{for(const m of l){if(m.type==="childList")m.addedNodes.forEach(walk);else if(m.type==="characterData")text(m.target);else attr(m.target)}});
const watch=()=>{mo.disconnect();if(L!=="uz")mo.observe(document.body,{childList:!0,subtree:!0,characterData:!0,attributes:!0,attributeFilter:AT})};
const load=async l=>{for(let i=0;i<3;i++)try{const r=await fetch(`/til/${l}-${H[l]}.json`);if(r.ok)return await r.json()}catch{await new Promise(r=>setTimeout(r,600))}return null};
const go=async()=>{const l=L;document.documentElement.lang=l;if(l!=="uz"){const d=await load(l);if(l!==L)return;if(!d){L=W.__til="uz";document.documentElement.lang="uz";watch();W.__ctx&&W.__ctx.toast("Til yuklanmadi","Internetni tekshirib, qayta tanlang");return}D=d;build()}else{D=null;C.clear()}watch();walk(document.body)};
export const til=()=>L;
export async function setTil(l){if(l===L)return;L=W.__til=l;try{localStorage.setItem("fk-til",l)}catch{}await go();document.dispatchEvent(new CustomEvent("til"))}
/* til tugmalari: sozlamalar va ism so'raladigan ekranda bir xil */
export const tilBtns=()=>`<div class="sg tl" data-nt>${LG.map(([k,n])=>`<button type="button" data-til="${k}" lang="${k}" aria-pressed="${k===L}">${n}</button>`).join("")}</div>`;
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-til]");if(!b)return;const k=b.dataset.til;document.querySelectorAll("[data-til]").forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.til===k)));setTil(k)},!0);
const s=document.createElement("style");s.textContent='@font-face{font-family:Archivo;font-weight:400 900;font-stretch:62% 125%;font-display:swap;src:url(/til/kir1.woff2) format("woff2");unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116}';document.head.append(s);
go();
