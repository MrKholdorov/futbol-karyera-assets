/* Jamoa yig'ish: o'yinchi kartalari, to'plam ochish va beshlik tuzish. Egalik kocha.js holatida (fk-kocha: crew, cl, on, pf, py) */
import * as S from "./store.js"; import { COURTS } from "./kochamaydon.js"; import { icon } from "./icons.js"; import { jam, tabS, shopBar, go, ic, coin } from "./menyu.js"; import { sfx } from "./audio.js"; import { attrs } from "./sim.js";
const X = () => window.__ctx, cl = (v, a, b) => Math.max(a, Math.min(b, v)), POS = [0, 3, 8, 10], AP = { 0: "GK", 3: "CB", 8: "LW", 10: "RW" };
export const SN = { 0: "Darvozabon", 3: "Himoyachi", 8: "Chap qanot", 10: "O'ng qanot" }, RN = ["Odatiy", "Noyob", "Afsona", "Qahramon"];
/* uslub: o'yindagi mahoratga haqiqiy qo'shimcha */
export const TR = {
  tez: ["Chaqqon", { pace: .08 }, "Joyidan otiladi, to'pni oldinga tashlab uchadi"], zar: ["Zarbachi", { sho: .1 }, "Uzoqdan ham kuchli va to'g'ri tepadi"], fin: ["Fintchi", { dri: .09 }, "To'pni oyog'iga yopishtirib yuradi, ko'p fint qiladi"],
  pas: ["Pasyor", { pas: .1 }, "Boshini ko'tarib yuradi, tez va aniq uzatadi"], dev: ["Qo'rg'on", { def: .07 }, "To'pni olib qo'yadi va darhol sherigiga beradi"], kuc: ["Polvon", { def: .03, pace: -.02 }, "Gavdasi katta, yelkama-yelka kurashda yutadi"],
  qol: ["Chaqqon qo'l", { def: .05, pace: .04 }, "Zarbalarni yaxshi qaytaradi"], oyo: ["Oyoqda o'ynaydi", { pas: .16, def: .02 }, "Pasi aniq darvozabon"]
};
/* har maydondan to'rt o'yinchi: [ism, kuch, daraja, uslub], tartibi darvozabon, himoyachi, chap va o'ng qanot */
const T = {
  hovli: [["Asror", 62, 0, "qol"], ["Hikmat", 61, 0, "dev"], ["Lochin", 74, 1, "tez"], ["Nozim", 63, 0, "zar"]],
  maktab: [["Bunyod", 63, 0, "oyo"], ["Diyor", 75, 1, "pas"], ["Ilyos", 64, 0, "fin"], ["Sarvar", 62, 0, "tez"]],
  bozor: [["Fozil", 73, 1, "qol"], ["Karim", 65, 0, "dev"], ["Javlon", 63, 0, "pas"], ["Shohruh", 85, 2, "fin"]],
  koprik: [["Muzaffar", 66, 0, "qol"], ["G'olib", 76, 1, "dev"], ["Rasul", 65, 0, "tez"], ["Parviz", 77, 1, "fin"]],
  tom: [["Vohid", 65, 0, "oyo"], ["Odil", 67, 0, "tez"], ["Iskandar", 86, 2, "tez"], ["Suhrob", 76, 1, "zar"]],
  qala: [["Baxtiyor", 77, 1, "qol"], ["Eldor", 87, 2, "dev"], ["Mahmud", 68, 0, "zar"], ["Tolib", 66, 0, "pas"]],
  qor: [["Zohid", 87, 2, "qol"], ["Sobir", 68, 0, "dev"], ["Nuriddin", 78, 1, "fin"], ["Yodgor", 67, 0, "tez"]],
  rasta: [["Ravil", 68, 0, "oyo"], ["Otabek", 79, 1, "pas"], ["Hamza", 88, 2, "pas"], ["Sunnat", 69, 0, "zar"]],
  metro: [["Ziyod", 79, 1, "qol"], ["Orif", 80, 1, "dev"], ["Dilshod", 80, 1, "zar"], ["Hasan", 89, 2, "zar"]],
  plyaj: [["Ozod", 80, 1, "qol"], ["Mardon", 70, 0, "dev"], ["Umar", 81, 1, "pas"], ["Sirojiddin", 90, 2, "fin"]]
};
export const CARDS = COURTS.flatMap(c => (T[c.id] || []).map(([n, o, r, t], i) => ({ id: `k_${c.id}${i}`, n, s: POS[i], o, r, t, c: c.id, card: 1 })));
/* doston qahramonlari: to'plamdan chiqmaydi, faqat do'konda coinga tanlab olinadi */
export const STARS = [["Alpomish", 91, 0, "qol", 600], ["Go'ro'g'li", 92, 0, "oyo", 700], ["Rustam", 91, 3, "dev", 600], ["Shiroq", 92, 3, "pas", 700], ["Farhod", 91, 8, "fin", 600], ["Nurali", 93, 8, "tez", 800], ["Avazxon", 92, 10, "zar", 700], ["Hasanxon", 93, 10, "fin", 800]].map(([n, o, s, t, co], i) => ({ id: "d_" + i, n, s, o, r: 3, t, c: "", co, card: 1 }));
/* sardorlar ham o'z maydonining odami hisoblanadi */
const from = p => p.c || (p.id.startsWith("b_") ? p.id.slice(2) : "");
export const bond = (p, L) => { const c = from(p); return c ? Math.min(3, L.filter(q => from(q) === c).length - 1) : 0 };
/* karta uslubi maydonda ham ishlaydi: match3d dagi kuch formulasi + qo'shimcha */
export function skill(p, ovr) { if (!p.t) return null; const v = cl(62 + (ovr - 62) * .62, 34, 95), a = attrs(v, AP[p.s]), x = TR[p.t][1], o = {}; for (const k of ["pace", "sho", "pas", "dri", "def"]) o[k] = cl(a[k] + (x[k] || 0), .12, .99); return o }
/* to'plamlar: har karta uchun ehtimol (odatiy, noyob, afsona), foizda. v - kafolat hisobga olingan haqiqiy ulush, ekranda shu ko'rinadi */
export const PK = [{ n: "Kichik to'plam", c: 150, w: [80, 18, 2] }, { n: "Katta to'plam", c: 450, w: [50, 41, 9], v: [46, 45, 9], g: 1 }], PITY = 10, BACK = [25, 80, 300];
const roll = w => { const x = Math.random() * 100; return x < w[2] ? 2 : x < w[2] + w[1] ? 1 : 0 };
export function draw3(k, py) { const P = PK[k], L = [0, 1, 2].map(() => roll(P.w)); if (P.g && !L.some(r => r > 0)) L[0] = 1; if (P.g && py >= PITY - 1 && !L.includes(2)) L[L.indexOf(Math.max(...L))] = 2; return L.sort().map(r => { const A = CARDS.filter(c => c.r === r); return A[Math.random() * A.length | 0] }) }
let K = null, slot = 8, pickOn = false, got = null, seen = 0;
const Z = () => K.z(), im = c => `--im:url(/kocha/${c || "hovli"}.webp)`, has = p => Z().crew.includes(p.id), lv = p => (Z().cl || {})[p.id] | 0;
export const free = () => !Z().pf, count = () => CARDS.filter(has).length;
/* yuzlar birin-ketin chiziladi, ekran qotmaydi */
let pq = 0; export function faces() { const id = ++pq, f = () => { if (id !== pq) return; const e = document.querySelector("#modal .ctf:not(.ok)") || document.querySelector(".ctf:not(.ok)"); if (!e) return; e.classList.add("ok"); e.innerHTML = K.pic(e.dataset.me ? K.look() : K.lookH(e.dataset.n), K.kit(), e.dataset.b ? 260 : 180, e.dataset.b ? 260 : 180, e.dataset.b ? "bust" : "face"); setTimeout(f, 12) }; K.ready.then(() => setTimeout(f, 30)) }
const css = document.createElement("style"); css.textContent = `
.ctw{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.35fr);gap:12px}
.ctp{border-radius:var(--r);background:linear-gradient(rgba(21,22,24,.5),rgba(21,22,24,.8)),var(--im) 50% 60%/cover;display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:repeat(3,minmax(0,1fr));padding:6px;gap:4px;min-height:0}
.ctp button{border:0;background:none;color:#fff;padding:2px;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border-radius:var(--r);font:700 13px/1.1 var(--disp);overflow:hidden}.ctp button b{color:var(--saffron);font:900 condensed 17px/1 var(--disp);margin-left:4px;font-variant-numeric:tabular-nums}.ctp .ctf{flex:1;min-height:0;aspect-ratio:1}.ctp button.sel{background:rgba(255,255,255,.2);box-shadow:inset 0 0 0 2px var(--saffron)}
.ctp .p8{grid-area:1/1/2/3}.ctp .p9{grid-area:1/3/2/5}.ctp .p10{grid-area:1/5/2/7}.ctp .p3{grid-area:2/2/3/6}.ctp .p0{grid-area:3/2/4/6}.ctp span.t{white-space:nowrap}
.b2k{grid-column:1/3;display:grid;grid-template-columns:1fr 1fr;gap:9px}.b2k .go{min-width:0;white-space:nowrap}.b2k u{text-decoration:none}.b2k .ks{display:none}@media(max-height:350px){.pli .pq,.b2k .kl{display:none}.b2k .ks{display:inline}}.ctf{display:grid;place-items:center;overflow:hidden}.ctf img{width:100%;height:100%;object-fit:contain}
.ctr{display:flex;flex-direction:column;gap:8px;min-width:0;min-height:0}.ctg{flex:1;min-height:0;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));grid-auto-rows:124px;gap:7px;align-content:start;scrollbar-width:none;padding:3px}
.crd{position:relative;border:0;padding:0;border-radius:var(--r);overflow:hidden;color:#fff;text-align:left;background:var(--im) 50% 40%/cover;isolation:isolate;min-width:0;display:flex;flex-direction:column;justify-content:flex-end}.crd::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(0deg,rgba(21,22,24,.96) 24%,rgba(21,22,24,.25) 78%)}
.crd .ctf{position:absolute;inset:4px 0 30px 22%;z-index:-1}.crd>b{position:absolute;left:7px;top:6px;font:900 condensed 27px/1 var(--disp);font-variant-numeric:tabular-nums;color:var(--rc)}.crd>strong{padding:0 7px;font:800 condensed 17px/1 var(--disp);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crd>small{padding:2px 7px 7px;font:600 11.500px/1.1 var(--sans);color:#dad7cd;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.crd::after{content:"";position:absolute;left:0;right:0;bottom:0;height:4px;background:var(--rc)}
.crd,.ctl{--rc:#e4e1d8}.r1{--rc:#2fd0c9!important}.r2{--rc:var(--saffron)!important}.r3{--rc:#ff7a4d!important}.crd.sel{box-shadow:0 0 0 3px var(--saffron)}.crd.lk{filter:saturate(.2) brightness(.72)}.crd.lk svg{position:absolute;right:8px;top:8px;width:18px;height:18px}
.ctd{flex:none;font:500 13px/1.35 var(--sans);color:#e4e1d8;margin:0}.ctd b{color:#fff}
.ctk{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}.ctk article{border-radius:var(--r);padding:14px 16px;display:flex;flex-direction:column;gap:7px;min-height:0;background:var(--deep);overflow-y:auto}.ctk .big{background:var(--chalk);color:var(--ink)}.ctk h3{margin:0;font:900 condensed clamp(24px,8vh,34px)/1 var(--disp);color:inherit}.ctk p{margin:0;font:500 13.500px/1.35 var(--sans)}.ctk dl{margin:0;display:flex;gap:16px}.ctk dl div{display:flex;flex-direction:column-reverse}.ctk dt{font:600 12px/1.2 var(--sans);opacity:.85}.ctk dd{margin:0;font:900 condensed 24px/1 var(--disp);font-variant-numeric:tabular-nums}.ctk article.big p{color:#48463f}.ctk .btn{margin-top:auto;flex:none}
.cto{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center}.cto .row{display:flex;gap:14px;flex:1;min-height:0;max-height:300px;width:100%;justify-content:center;perspective:900px}.cto .fl{height:100%;aspect-ratio:3/4;position:relative;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,1.3,.5,1);transform:rotateY(180deg);border:0;padding:0;background:none;color:#fff;max-width:31%}.cto .fl.on{transform:none}.cto .crd,.cto .bk{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.cto .bk{transform:rotateY(180deg);border-radius:var(--r);background:var(--cobalt);display:grid;place-items:center;box-shadow:inset 0 0 0 5px var(--deep)}.cto .bk .logo-ball{transform:scale(1.8)}
.cto .crd{filter:none}.cto .crd .ctf{inset:8px 0 56px 14%}.cto .crd>b{font-size:clamp(34px,12vh,52px)}.cto .crd>strong{font-size:clamp(20px,7vh,28px);padding:0 11px}.cto .crd>small{font-size:13px;padding:3px 11px 2px;white-space:normal}.cto .crd>em{padding:0 11px 11px;font:700 13px/1.15 var(--sans);font-style:normal;color:var(--rc)}.cto .fl.on.r2 .crd{animation:ctl .9s .3s both}@keyframes ctl{0%{box-shadow:0 0 0 0 var(--saffron)}40%{box-shadow:0 0 0 9px var(--saffron)}100%{box-shadow:0 0 0 3px var(--saffron)}}
.cto .btnrow{flex:none;width:min(460px,100%)}.cto .btnrow .btn{flex:1}
@media(max-width:640px){.ctw{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr)}.rowhead h2,.rowhead .btn{white-space:nowrap}.ctp{padding:4px;gap:2px}.ctp button{letter-spacing:-.02em;padding:2px 0}.ctg{grid-template-columns:repeat(3,minmax(0,1fr))}}@media(max-height:350px){.ctg{grid-auto-rows:108px}.ctd .x{display:none}.ctk article{padding:9px 12px;gap:5px}.ctk p{font-size:12.500px;line-height:1.25}.ctk .btn{min-height:40px}.ctp button{font-size:12px}}
@media(prefers-reduced-motion:reduce){.cto .fl{transition:none}.cto .fl.on.r2 .crd{animation:none}}`; document.head.append(css);
const face = p => `<span class="ctf" data-n="${p.n}"></span>`;
const crd = (p, o = {}) => `<button class="crd r${p.r | 0} ${o.sel ? "sel" : ""} ${o.lk ? "lk" : ""}" style="${im(from(p))}" data-act="ct-c" data-v="${p.id}" ${o.sel ? 'aria-pressed="true"' : ""}>${o.lk ? icon("lock") : face(p)}<b>${K.co(p)}</b><strong data-nt>${p.n}</strong><small>${TR[p.t || p.u] ? TR[p.t || p.u][0] : "Mahalla bolasi"}</small></button>`;
const cn = c => (COURTS.find(q => q.id === c) || {}).n;
/* ---------- tarkib ekrani: bo'yalgan maydonchada beshlik, o'ngda tanlangan o'yinchi ---------- */
/* bitta o'yinchini alohida kuchaytirish narxi, kuchi 100 gacha */
const uc = p => { const v = K.co(p); return v < 70 ? 40 : v < 80 ? 80 : v < 90 ? 140 : 240 };
function kuch() { const p = K.crewOf(slot); if (!p || K.co(p) >= 100) return X().toast(p.n, "Kuchi eng yuqori darajada"); if (!K.spend(uc(p))) return; K.kuch(p.id); sfx.buy(); team(true) }
const AT = { 8: [17, 36], 9: [50, 25], 10: [83, 36], 3: [50, 65], 0: [50, 98] }, bust = p => `<span class="ctf" data-b="1" data-n="${p.n}"></span>`;
const FLD = '<svg viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true"><path d="M60 6H340L396 294H4Z" fill="#0f8f8b"/><path d="M60 6H340L396 294H4Z" fill="none" stroke="#f3f1ea" stroke-width="4"/><path d="M50 60H350" stroke="#f3f1ea" stroke-width="3"/><ellipse cx="200" cy="60" rx="62" ry="26" fill="#e5482e" stroke="#f3f1ea" stroke-width="3"/><path d="M110 292C110 206 290 206 290 292" fill="#e5482e" stroke="#f3f1ea" stroke-width="3.500"/></svg>';
function team(keep) {
  const L = POS.map(K.crewOf), cur = K.crewOf(slot), old = document.querySelector(".ctg"), sc = keep && old ? old.scrollTop : 0, pw = p => Math.min(100, K.co(p) + bond(p, L));
  const A = K.all().filter(p => p.s === slot).sort((x, y) => has(y) - has(x) || K.co(y) - K.co(x)), z = Z(), nb = bond(cur, L), f = from(cur);
  const right = pickOn ? `<div class="ctr"><h2>${SN[slot]}</h2><div class="ctg">${A.map(p => crd(p, { sel: p.id === cur.id, lk: !has(p) })).join("")}</div>${go("Tayyor", "ct-k", 0)}</div>`
    : `<div class="pli r${cur.r | 0}"><div class="kr" style="${im(f)}">${bust(cur)}<b>${pw(cur)}</b><strong data-nt>${cur.n}</strong><small>${cur.card ? RN[cur.r] : cur.id.startsWith("b_") ? "Jamoa sardori" : "Mahalla bolasi"}</small></div><div class="tx"><h2>${SN[slot]}</h2>${TR[cur.t || cur.u] ? `<p>${TR[cur.t || cur.u][0]}. ${TR[cur.t || cur.u][2]}.</p>` : ""}${f ? `<p>${cn(f)}${nb ? `, uyg'unlik +${nb}` : ""}.</p>` : ""}<p class="x">Bir maydondan yig'ilgan o'yinchilar bir-birini kuchaytiradi.</p></div><div class="tot"><span>Jamoa kuchi</span><b>${K.team()}</b></div><div class="b2k">${go("Almashtirish", "ct-k", 1)}${K.co(cur) < 100 ? go(`<u class="kl">+1 kuch:</u><u class="ks">+1:</u> ${coin} ${uc(cur)}`, "ct-u", null, "o") : go("Kuchi 100", "ct-u", null, "o")}</div>${go(free() ? "Bepul to'plam" : "To'plam ochish", "ct-p", null, free() ? "o" : "o pq")}</div>`;
  X().setScreen("kocha", `${jam(0)}<div class="ctw ${pickOn ? "pk" : ""}"><div class="fld">${FLD}${[9, 8, 10, 3, 0].map(s => { const p = s === 9 ? null : K.crewOf(s), [x, y] = AT[s]; return `<button class="tk ${s === slot ? "cur" : ""} ${p ? "" : "men"}" style="left:${x}%;top:${y}%" ${p ? `data-act="ct-s" data-v="${s}" aria-pressed="${s === slot}"` : 'data-act="kmh"'} aria-label="${p ? SN[s] : "Mahorat"}">${p ? bust(p) : '<span class="ctf" data-b="1" data-me="1"></span>'}<span class="t"><span data-nt>${p ? p.n : X().esc(z.name)}</span><b>${p ? pw(p) : K.me()}</b></span></button>` }).join("")}</div>${right}</div>`, "rl");
  const g = document.querySelector(".ctg"); if (g) g.scrollTop = sc; faces()
}
/* karta bosilganda: bo'lsa jamoaga, bo'lmasa qayerdan olinishi aytiladi */
function pick(id) { const p = K.all().find(q => q.id === id); if (!p) return; sfx.click(); if (!has(p)) return p.r === 3 ? window.__game.A["dk-o"](p.id) : p.card ? X().toast(`${p.n}, ${RN[p.r].toLowerCase()} karta`, "To'plamdan chiqadi") : X().toast(p.n, `${cn(from(p))} maydonida uni yutsangiz, jamoangizga o'tadi`); K.put(p.s, p.id); team(true) }
/* ---------- to'plamlar ---------- */
function packs() {
  const z = Z(), left = PITY - (z.py | 0);
  X().setScreen("shop", `${shopBar(4)}<div class="pks">${PK.map((P, i) => `<article class="po" style="--c:${i ? "#d63f26" : "#1c39bb"};${im(i ? "qala" : "maktab")}"><i></i><h2>${P.n}</h2><p>${i ? `Uch karta, kamida bittasi noyob. ${left > 1 ? `Afsona chiqmasa ham, ${left}-to'plamda aniq chiqadi.` : "Shu to'plamda afsona aniq chiqadi."}` : "Uch karta. Takror kelgan karta o'yinchining kuchini +1 oshiradi."}</p><dl>${RN.slice(0, 3).map((n, r) => `<div><dt>${n}</dt><dd>${(P.v || P.w)[r]}%</dd></div>`).join("")}</dl><div class="bs">${go(!i && free() ? "Bepul ochish" : `Ochish ${coin} ${P.c}`, "ct-o", i)}</div></article>`).join("")}</div><p class="pkn">Yig'ilgan kartalar: ${count()}/${CARDS.length}</p>`, "rl"); tabS()
}
function open(k) {
  const P = PK[k], z = Z(); if (!P) return; if (!k && free()) K.set({ pf: 1 }); else if (!K.spend(P.c)) return;
  const L = draw3(k, z.py | 0); if (P.g) K.set({ py: L.some(p => p.r === 2) ? 0 : (z.py | 0) + 1 });
  /* avval saqlanadi, keyin ko'rsatiladi: ekran yopilsa ham karta yo'qolmaydi */
  let back = 0; got = { k, L: L.map(p => { let t; if (!has(p)) { K.own(p.id); t = "Yangi" } else if (lv(p) < 3) { K.up(p.id); t = "Takror: kuchi +1" } else { back += BACK[p.r]; t = `Takror: ${BACK[p.r]} token` } return { p, t, o: K.co(p) } }) };
  if (back) { S.addCoins(back); X().refreshCoins() } seen = 0; sfx.click();
  X().setScreen("kocha", `<div class="cto"><div class="row">${got.L.map(({ p, t, o }, i) => `<button class="fl r${p.r}" data-act="ct-f" data-v="${i}" aria-label="${i + 1}-karta"><span class="bk"><span class="logo-ball"></span></span><span class="crd r${p.r}" style="${im(p.c)}">${face(p)}<b>${o}</b><strong data-nt>${p.n}</strong><small>${SN[p.s]}, ${TR[p.t][0].toLowerCase()}</small><em>${RN[p.r]}. ${t}</em></span></button>`).join("")}</div><div class="btnrow"><button class="btn ghost" data-act="ct">Jamoaga qaytish</button><button class="btn" data-act="ct-o" data-v="${k}" disabled>Yana ochish: ${P.c} token</button></div></div>`, "full"); faces();
  const g = got; L.forEach((_, i) => setTimeout(() => got === g && flip(i), 900 + i * 750))
}
function flip(i) { const e = document.querySelectorAll(".cto .fl")[i]; if (!e || e.classList.contains("on")) return; e.classList.add("on"); got.L[i].p.r === 2 ? sfx.reward && sfx.reward() : sfx.click(); if (++seen === got.L.length) { const b = document.querySelector(".cto [data-act='ct-o']"); if (b) b.disabled = false; slot = got.L[2].p.s } }
export function init(k) {
  K = k; Object.assign(window.__game.A, {
    ct: v => { sfx.click(); got = null; pickOn = false; K.named(() => { if (v !== undefined && v !== "" && SN[v]) slot = +v; team() }) }, kj: () => window.__game.A.ct(), "ct-k": v => { pickOn = v === "1"; sfx.click(); team() }, "ct-s": v => { slot = +v; sfx.click(); team() }, "ct-c": pick, "ct-u": kuch,
    "ct-p": () => { sfx.click(); K.named(packs) }, "ct-o": v => open(+v), "ct-f": v => flip(+v)
  })
}
