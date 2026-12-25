// Qo'shimcha rejim va ekranlar: darvozabon o'yini, vaqt o'yinlari, kubok javoni, yutuqlar, vazifalar, reyting, jamoa, transfer muzokaralari
import * as S from './store.js';
import * as C from './career.js';
import * as L from './leagues.js';
import { sfx } from './audio.js';
import { icon, crest } from './icons.js';
import { portrait } from './portrait.js';

const $ = (q) => document.querySelector(q);
let X = null;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let offersRef = null;

export function init(ctx) { X = ctx; Object.assign(ctx.A, ACTS); }

// ============================================================ vaqt o'yini (to'liq o'yin uchun)
function overlay(html) {
  const el = document.createElement('div'); el.className = 'tmov'; el.innerHTML = `<div class="tmbox">${html}</div>`;
  document.body.appendChild(el); return el;
}
export function choose(title, sub, opts) {
  return new Promise((res) => {
    const el = overlay(`<h3>${title}</h3><p>${sub}</p><div class="tmopts">${opts.map((o) => `<button class="btn ghost" data-o="${o.id}"><span class="lbl">${o.label}<small>${o.sub}</small></span></button>`).join('')}</div>`);
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-o]'); if (!b) return; sfx.click(); el.remove(); res(b.dataset.o); });
  });
}
export function timing(title, sub, zoneW) {
  return new Promise((res) => {
    const zc = 0.3 + Math.random() * 0.4;
    const el = overlay(`<h3>${title}</h3><p>${sub}</p><div class="tmtrack"><i class="tmzone" style="left:${(zc - zoneW / 2) * 100}%;width:${zoneW * 100}%"></i><b class="tmcur"></b></div><button class="btn" id="tmgo">TO'XTATISH</button>`);
    const cur = el.querySelector('.tmcur'), t0 = performance.now(), per = 1.25 / (S.diffOf().sigma);
    let done = false, pos = 0, anim = null;
    const trk = el.querySelector('.tmtrack'), dur = per * 500;
    try {
      if (cur.animate) { cur.style.left = '0'; anim = cur.animate([{ transform: 'translateX(0px)' }, { transform: `translateX(${trk.clientWidth}px)` }], { duration: dur, iterations: Infinity, direction: 'alternate', easing: 'linear' }); }
    } catch (e) { anim = null; }
    const calc = () => {
      if (anim && anim.currentTime != null) { const ph = (Number(anim.currentTime) / dur) % 2; return ph < 1 ? ph : 2 - ph; }
      const t = ((performance.now() - t0) / 1000 / per) % 1; return t < 0.5 ? t * 2 : 2 - t * 2;
    };
    const loop = () => {
      if (done) return;
      pos = calc();
      if (!anim) cur.style.left = `${pos * 100}%`;
      if (performance.now() - t0 > 5000) return stop();
      requestAnimationFrame(loop);
    };
    const stop = () => {
      if (done) return; done = true; pos = calc(); if (anim) { try { anim.pause(); } catch (e) { /* */ } }
      const ok = Math.abs(pos - zc) <= zoneW / 2;
      cur.classList.add(ok ? 'ok' : 'bad'); ok ? sfx.coin?.() : sfx.error?.();
      setTimeout(() => { el.remove(); res(ok); }, 520);
    };
    el.addEventListener('pointerdown', stop);
    requestAnimationFrame(loop);
  });
}
const zoneOf = (v, bonus = 0) => clamp((0.13 + v / 420 + bonus) / S.diffOf().sigma, 0.1, 0.46);

// hujum bosqichi: pas / dribling / zarba
export async function attackPhase(s, minute) {
  const ch = await choose(`${minute}' · Hujum!`, "To'p sizda. Qanday davom etasiz?", [
    { id: 'pass', label: 'Pas berish', sub: "Sherikka to'g'ri pas: assist imkoniyati" },
    { id: 'dribble', label: 'Dribling', sub: 'Himoyachini aylanib o\'tib 1×1 vaziyat' },
    { id: 'shoot', label: 'Zarba', sub: "Darhol darvozaga tepish" },
  ]);
  if (ch === 'shoot') return { kind: 'shoot', ok: true };
  if (ch === 'pass') {
    const ok = await timing("Pas aniqligi", "Cho'qqiga yetganda to'xtating", zoneOf(s.stats.passing, s.chem >= 60 ? 0.05 : 0));
    return { kind: 'pass', ok };
  }
  const ok = await timing('Dribling', "Yashil zonada to'xtating", zoneOf(s.stats.pace));
  return { kind: 'dribble', ok };
}
export async function defendPhase(s, minute, danger) {
  const ok = await timing(`${minute}' · Himoya!`, danger ? "Raqib xavfli hujumda! To'pni tortib oling" : "To'pni tortib olish payti", zoneOf(s.stats.stamina * 0.5 + s.stats.pace * 0.5));
  return ok;
}

// ============================================================ MENYU
function more() {
  const s = X.s(), q = S.questsReady();
  const tiles = [
    ['trophy', 'Kubok javoni', 'cabinet', ''], ['star', 'Yutuqlar', 'achs', ''], ['gift', 'Vazifalar', 'quests', q ? `<em class="bdg">${q}</em>` : ''], ['list', 'Reyting', 'board', ''],
    ['star', 'Mavsum yo\'li', 'yol', window.__yol && window.__yol.ready() ? `<em class="bdg">${window.__yol.ready()}</em>` : ''], ['play', 'Gollarim', 'gollar', ''], ['shield', 'Do\'stlar ligasi', 'liga', ''], ['target', 'Kunlik chaqiriq', 'kunlik', window.__dc && window.__dc.ready() ? '<em class="bdg">1</em>' : ''], ['bolt', 'Tez o\'yin', 'quick', ''], ['trophy', 'Jahon chempionati', 'wc', ''], ['target', 'Mashg\'ulot maydoni', 'maydon', ''], ['shield', 'Darvozabon rejimi', 'keeper', ''], ['check', 'Bulutda saqlash', 'cloud', ''], ['bolt', 'Telefon sinovi', 'sinov', ''], ['bolt', 'Sozlamalar', 'settings', ''],
  ];
  if (s) { tiles.splice(4, 0, ['heart', 'Jamoa va murabbiy', 'team', ''], ['swap', 'Transfer bozori', 'market', '']); }
  X.setScreen('more', `<div class="col" style="flex:1;min-width:0">
    <div class="rowhead"><h2>Ko'proq</h2><button class="iconbtn" data-act="${s ? 'hub' : 'home'}" aria-label="Orqaga">${icon('back')}</button></div>
    <div class="scroll" style="flex:1;min-height:0"><div class="grid g3 tiles">${tiles.map((t) => `<button class="card tile" data-act="${['keeper', 'quick', 'kunlik', 'sinov', 'wc', 'maydon', 'cloud', 'yol', 'gollar', 'liga'].includes(t[2]) ? t[2] : 'x-' + t[2]}">${t[3]}<div class="ico">${icon(t[0])}</div><h3>${t[1]}</h3></button>`).join('')}</div></div></div>`, 'full');
}

// ============================================================ KUBOK JAVONI
const CUP_COL = { league: '#ffc933', cup: '#9fd0ff', nat: '#ff6b7a', boot: '#3be08a', golden: '#ffe27a' };
const cupSvg = (c) => `<svg viewBox="0 0 48 56" class="cupsvg"><defs><linearGradient id="cg${c.replace('#', '')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".4" stop-color="${c}"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs><path d="M12 6h24v14c0 8-5 14-12 14S12 28 12 20z" fill="url(#cg${c.replace('#', '')})"/><path d="M12 10H5c0 9 3 13 8 14M36 10h7c0 9-3 13-8 14" fill="none" stroke="${c}" stroke-width="3"/><rect x="21" y="33" width="6" height="9" fill="${c}"/><rect x="14" y="42" width="20" height="6" rx="2" fill="url(#cg${c.replace('#', '')})"/></svg>`;
function cabinet() {
  const m = S.getMeta(), s = X.s();
  const list = [...m.cab].reverse();
  const tot = {};
  m.cab.forEach((c) => { tot[c.kind] = (tot[c.kind] || 0) + 1; });
  X.setScreen('cabinet', `<div class="col" style="flex:1;min-width:0">
    <div class="rowhead"><div><h2>Kubok javoni</h2><div class="sub">${m.cab.length} ta mukofot${s && s.awards.length ? ` · ${s.awards.length} ta shaxsiy` : ''}</div></div><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div>
    ${m.cab.length ? `<div class="scroll" style="flex:1;min-height:0"><div class="shelf">${list.map((c) => `<div class="trophy"><div class="tsvg">${cupSvg(CUP_COL[c.kind] || '#ffc933')}</div><b>${X.esc(c.name)}</b><span>${X.esc(c.club || '')}${c.age ? ` · ${c.age} yosh` : ''}</span></div>`).join('')}</div></div>`
      : `<div class="empty glass pad"><p>Hali kubok yo'q. Ligada yoki kubokda g'alaba qozoning, javon to'ladi!</p></div>`}
  </div>`, 'full');
}

// ============================================================ YUTUQLAR
function achs() {
  const m = S.getMeta(); const n = S.ACHS.filter((a) => m.ach[a.id]).length;
  X.setScreen('achs', `<div class="col" style="flex:1;min-width:0">
    <div class="rowhead"><div><h2>Yutuqlar</h2><div class="sub">${n} / ${S.ACHS.length} ochilgan</div></div><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div>
    <div class="scroll" style="flex:1;min-height:0"><div class="grid g3">${S.ACHS.map((a) => { const d = !!m.ach[a.id]; return `<div class="card ach ${d ? 'done' : ''}"><div class="ico">${icon(d ? 'trophy' : 'lock')}</div><div><h3>${a.name}</h3><p style="font-size:11px">${a.desc}</p></div><div class="meta">${d ? 'Olindi' : `+${a.reward}${X.coinI()}`}</div></div>`; }).join('')}</div></div></div>`, 'full');
}

// ============================================================ VAZIFALAR
function quests() {
  const q = S.quests(), ev = S.seasonEvent();
  const row = (x) => `<div class="mission ${x.done ? 'done' : ''}">${icon('target')}<span>${x.text}<i class="mp"><b style="width:${(x.cur / x.n) * 100}%"></b></i></span>
    ${x.ready ? `<button class="buy" data-act="qclaim" data-v="${x.kind}:${x.id}">+${x.reward}${X.coinI()}</button>` : `<div class="rw">${x.done ? 'Olindi' : `${x.cur}/${x.n}`}</div>`}</div>`;
  X.setScreen('quests', `<div class="col scroll" style="flex:1;min-width:0">
    <div class="rowhead"><h2>Vazifalar</h2><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div>
    <div class="evt glass"><b>${ev.name}</b><span>${ev.desc}</span></div>
    <h3>Bugungi vazifalar</h3>${q.daily.map(row).join('')}
    <h3>Haftalik vazifalar</h3>${q.weekly.map(row).join('')}
  </div>`, 'full');
}

// ============================================================ REYTING + ULASHISH
function board() {
  const s = X.s(), m = S.getMeta();
  if (s) m.bestScore = Math.max(m.bestScore, C.finalScore(s));
  S.saveMeta();
  const rows = S.leaderboard();
  const me = rows.find((r) => r.me);
  const top = rows.slice(0, 8);
  if (!top.includes(me)) top.push(me);
  X.setScreen('board', `<div class="col" style="flex:1;min-width:0">
    <div class="rowhead"><div><h2>Reyting</h2><div class="sub">Siz: ${me.p}-o'rin · ${me.s} ball</div></div><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div>
    <div class="scroll" style="flex:1;min-height:0"><div class="tbl">${top.map((r) => `<div class="tr ${r.p === 1 ? 'z1' : r.p <= 3 ? 'z2' : ''} ${r.me ? 'me' : ''}"><span class="p">${r.p}</span><span class="nm">${X.esc(r.n)}</span><span class="pt">${r.s}</span></div>`).join('')}</div>
    <p class="sub" style="margin:8px 0">Bu qurilmangizdagi haftalik reyting: raqiblar to'qima, sizning eng yaxshi karyera balingiz hisoblanadi. Do'stlar bilan solishtirish uchun natijani rasm qilib ulashing.</p>
    <button class="btn" data-act="share">${icon('swap')} Natijani ulashish</button></div></div>`, 'full');
}
async function share() {
  const s = X.s(), m = S.getMeta();
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 1350); gr.addColorStop(0, '#07101f'); gr.addColorStop(0.6, '#0e2a1c'); gr.addColorStop(1, '#06220f'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = 'rgba(59,224,138,.12)'; for (let i = 0; i < 9; i++) g.fillRect(0, i * 160, 1080, 80);
  g.fillStyle = '#3be08a'; g.font = '800 54px system-ui,sans-serif'; g.textAlign = 'center'; g.fillText('FUTBOL KARYERA', 540, 100);
  if (s) {
    const url = portrait(s.look, X.kit(), 480, 640, -0.12, 'full');
    if (url) { const im = new Image(); im.src = url; await im.decode().catch(() => {}); g.drawImage(im, 300, 150, 480, 640); }
  }
  g.fillStyle = '#fff'; g.font = '900 96px system-ui,sans-serif';
  g.fillText(s ? s.name.toUpperCase() : 'FUTBOLCHI', 540, 880);
  g.fillStyle = '#ffc933'; g.font = '800 54px system-ui,sans-serif';
  g.fillText(s ? `OVR ${C.ovr(s)} · LV ${s.level} · ${s.club.name}` : `Eng yaxshi: ${m.bestScore} ball`, 540, 950);
  const stats = s ? [['Gollar', s.totalGoals], ['Assist', s.totalAssists || 0], ['Kubok', s.trophies], ['Yosh', s.age]] : [['Gollar', m.stats.goals], ['Seyv', m.stats.saves], ['Yutuq', S.ACHS.filter((a) => m.ach[a.id]).length], ['Karyera', m.stats.careers]];
  stats.forEach((st, i) => {
    const x = 150 + i * 260; g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x - 110, 1010, 220, 180);
    g.fillStyle = '#fff'; g.font = '900 78px system-ui,sans-serif'; g.fillText(String(st[1]), x, 1100);
    g.fillStyle = '#9fb3c8'; g.font = '600 34px system-ui,sans-serif'; g.fillText(st[0], x, 1160);
  });
  g.fillStyle = '#9fb3c8'; g.font = '600 36px system-ui,sans-serif'; g.fillText('futbol-karyera.vercel.app', 540, 1290);
  const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
  const file = new File([blob], 'futbol-karyera.png', { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Futbol Karyera', text: "Mening natijam! Siz ham o'ynab ko'ring." }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'futbol-karyera.png'; document.body.appendChild(a); a.click(); a.remove();
  X.toast('Rasm yuklandi', 'Galereyadan ulashing');
}

// ============================================================ SOZLAMALAR
function settings() {
  const m = S.getMeta();
  X.setScreen('settings', `<div class="col scroll" style="flex:1;min-width:0">
    <div class="rowhead"><h2>Sozlamalar</h2><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div>
    <h3>Qiyinlik darajasi</h3>
    <div class="grid g4">${S.DIFFS.map((d) => `<button class="card tile ${m.diff === d.id ? 'sel' : ''}" data-act="setdiff" data-v="${d.id}"><h3>${d.name}</h3><p style="font-size:11px">Darvozabon ${d.keeper > 0 ? '+' : ''}${Math.round(d.keeper * 100)}% · xato ×${d.sigma}<br>Mukofot ×${d.reward}</p></button>`).join('')}</div>
    <p class="sub" style="margin-top:8px">Qiyinroq darajada darvozabon kuchliroq, zarba aniqligi pastroq, lekin tanga va tajriba ko'proq.</p>
    <h3>Bulutda saqlash</h3><p class="sub">Telefon almashsa ham karyerangiz qoladi.</p>
    <button class="btn ghost sm" style="max-width:240px" data-act="cloud">Ochish</button>
    <h3>Do'kon</h3><p class="sub">Stadion, to'p, sevinch va mahorat zarbalarini Do'kondan oling.</p>
    <button class="btn ghost sm" style="max-width:240px" data-act="shop">${icon('cart')} Do'kon</button>
  </div>`, 'full');
}

// ============================================================ JAMOA VA MURABBIY
function team() {
  const s = X.s(); if (!s) return X.home();
  const r = C.role(s);
  const bar = (label, v, hint) => `<div class="statrow"><div class="t"><span>${label}</span><b>${Math.round(v)}</b></div><div class="meter"><i data-w="${clamp(v, 0, 100)}"></i></div>${hint ? `<small class="sub">${hint}</small>` : ''}</div>`;
  const can = { talk: s.talks < 2, party: !s.party, rest: s.rested !== s.lg.round, heal: s.injured > 0 };
  X.setScreen('team', `<div class="col scroll" style="flex:1;min-width:0">
    <div class="rowhead"><div><h2>Jamoa va murabbiy</h2><div class="sub">${X.esc(s.club.name)} · <b class="gold">${r.name}</b></div></div><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div>
    <div class="glass pad">${bar('Murabbiy ishonchi', s.coach, "Yuqori bo'lsa asosiy tarkibga kirish osonlashadi")}${bar('Jamoa ruhi', s.chem, "60 dan yuqori: zarba aniqligi +5%, assist imkoniyati ortadi")}${bar('Jismoniy holat', s.fit, "Past bo'lsa charchoq va jarohat xavfi oshadi")}</div>
    ${s.injured > 0 ? `<div class="tags"><span class="tag warn">Jarohat: ${X.esc(s.injName || 'jarohat')} · ${s.injured} o'yin</span></div>` : ''}
    <div class="grid g2" style="margin-top:8px">
      <button class="btn ghost sm" data-act="tm-talk" ${can.talk ? '' : 'disabled'}>Murabbiy bilan suhbat (${2 - s.talks} qoldi)</button>
      <button class="btn ghost sm" data-act="tm-party" ${can.party ? '' : 'disabled'}>Jamoa kechasi · 40${X.coinI()}</button>
      <button class="btn ghost sm" data-act="tm-rest" ${can.rest ? '' : 'disabled'}>Dam olish (+30 holat)</button>
      <button class="btn ghost sm" data-act="tm-heal" ${can.heal ? '' : 'disabled'}>Davolanish (−1 o'yin) · ${C.treatCost(s)}${X.coinI()}</button>
    </div>
    <p class="sub" style="margin-top:8px">Zaxirada o'ynasangiz, o'yinda zarba imkoniyatlari kamayadi. Murabbiy ishonchi gol va g'alabalar bilan oshadi.</p>
  </div>`, 'full');
}

// ============================================================ TRANSFER BOZORI + MUZOKARA
function market() {
  const s = X.s(); if (!s) return X.home();
  if (s.marketUsed) {
    X.setScreen('market', `<div class="col" style="flex:1"><div class="rowhead"><h2>Transfer bozori</h2><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div><div class="empty glass pad"><p>Bu mavsum bozor oynasidan foydalandingiz. Keyingi mavsumda qaytib keling.</p></div></div>`, 'full');
    return;
  }
  offersRef = C.transferOffers(s, S.lvl('scout') + (s.fame >= 120 ? 1 : 0) + (s.st && s.st.wish ? 1 : 0));
  drawMarket();
}
function drawMarket() {
  const s = X.s();
  if (!offersRef.length) {
    X.setScreen('market', `<div class="col" style="flex:1"><div class="rowhead"><h2>Transfer bozori</h2><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div><div class="empty glass pad"><p>Hozircha takliflar yo'q. Ko'rsatkichlaringizni oshiring yoki skaut tarmog'ini yaxshilang.</p></div></div>`, 'full');
    return;
  }
  X.setScreen('market', `<div class="col" style="flex:1;min-width:0"><div class="rowhead"><div><h2>Transfer bozori</h2><div class="sub">Agent bilan muzokara qiling. Mavsumda bir marta.</div></div><button class="iconbtn" data-act="more" aria-label="Orqaga">${icon('back')}</button></div>
    <div class="clubs">${offersRef.map((c, i) => `<button class="card club" data-act="mk-pick" data-v="${i}">${crest(c.name, 56)}<h3>${X.esc(c.name)}</h3><div class="sub">${X.esc(L.leagueById(c.league).name)}</div><div class="pay">Maosh ${c.pay} mln ${icon('chevron')}</div></button>`).join('')}</div></div>`, 'full');
}
// klub tanlanganda muzokara oynasi; arr: takliflar ro'yxati, back: qayta chizish
export function negotiate(club, arr, back, fromMarket) {
  negCtx = { club, arr, back, fromMarket };
  const ag = S.lvl('agent');
  X.dialog(`<h2>${X.esc(club.name)} bilan muzokara</h2><p class="sub" style="margin:4px 0 10px">Asosiy maosh: ${club.pay} mln. Agentingiz darajasi: ${ag}.</p>
    <div class="col" style="gap:8px">${C.NEG.map((n, i) => `<button class="btn ghost sm" data-act="neg" data-v="${i}"><span class="lbl">${n.label} · ${Math.max(1, Math.round(club.pay * n.mult))} mln<small>${n.note}</small></span></button>`).join('')}
    <button class="btn ghost sm" data-act="closeModal">Bekor qilish</button></div>`);
}
let negCtx = null;
function doNeg(v) {
  const n = negCtx; if (!n) return;
  const s = X.s(); const r = C.negotiate(s, n.club, +v, S.lvl('agent'));
  X.closeModal();
  if (r.ok) {
    X.joinClub(n.club, r.pay);
    if (n.fromMarket) { s.marketUsed = true; X.save(); }
  } else {
    const i = n.arr.indexOf(n.club); if (i >= 0) n.arr.splice(i, 1);
    if (n.fromMarket && !n.arr.length) s.marketUsed = true;
    sfx.error(); X.toast('Klub rad etdi', `${n.club.name} taklifni qaytarib oldi`);
    X.save(); n.back();
  }
  negCtx = null;
}

// ============================================================ DARVOZABON REJIMI (mini-o'yin)
function keeper() {
  X.setScreen('keeper', `<div class="kp"><canvas id="kc" width="800" height="420"></canvas>
    <div class="kp-hud"><span id="kpS">Seyv 0/5</span><span class="kp-hint">Zarbadan oldin katakni bosing: darvozabon o'sha yerga sakraydi</span><button class="iconbtn" data-act="more" aria-label="Chiqish">${icon('back')}</button></div></div>`, 'full');
  const cv = $('#kc'); if (!cv) return; const g = cv.getContext('2d');
  const GX = 200, GY = 105, GW = 400, GH = 190, CW = GW / 3, CH = GH / 2, N = 5;
  const df = S.diffOf(), di = S.DIFFS.indexOf(df);
  const st = { shot: 0, saves: 0, ph: 'wait', t: 0, tgt: null, hint: false, tap: null, kp: { x: 400, y: GY + GH - 34, tx: 400, ty: GY + GH - 34, lean: 0 }, msg: '', fl: 0.9, hard: false, out: false, done: false };
  const cell = (c, r) => ({ c, r, x: GX + CW * (c + 0.5), y: GY + CH * (r + 0.5) });
  function nextShot() {
    st.ph = 'wait'; st.t = 0; st.tap = null; st.msg = ''; st.out = false;
    const cc = [0, 0, 1, 2, 2, Math.random() < 0.5 ? 0 : 2][Math.floor(Math.random() * 6)], rr = Math.random() < 0.55 ? 0 : 1;
    st.tgt = cell(cc, rr); st.hint = Math.random() < 0.5 - 0.07 * di;
    st.hard = Math.random() < 0.3 + 0.08 * di; st.fl = (st.hard ? 0.62 : 0.88) - 0.04 * di;
    st.kp.tx = 400; st.kp.ty = GY + GH - 34;
  }
  const mapPt = (e) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * 800, y: ((e.clientY - r.top) / r.height) * 420 }; };
  cv.addEventListener('pointerdown', (e) => {
    if (st.ph === 'end' || st.tap || st.done) return;
    const p = mapPt(e);
    const c = clamp(Math.floor((p.x - GX) / CW), 0, 2), r = clamp(Math.floor((p.y - GY) / CH), 0, 1);
    st.tap = { c, r }; const k = cell(c, r); st.kp.tx = k.x; st.kp.ty = k.y + (r ? 14 : -4); sfx.click();
  });
  function resolve() {
    const t = st.tgt, tp = st.tap; let saved = false;
    if (tp) {
      if (tp.c === t.c && tp.r === t.r) saved = true;
      else if (tp.r === t.r && Math.abs(tp.c - t.c) === 1) saved = Math.random() < (st.hard ? 0.18 : 0.4) - 0.04 * di;
      else if (tp.c === t.c) saved = Math.random() < 0.18;
    }
    st.out = saved ? 'save' : 'goal'; st.ph = 'end'; st.t = 0;
    if (saved) { st.saves++; st.msg = 'SEYV!'; sfx.save?.() || sfx.block?.(); } else { st.msg = tp ? 'Gol...' : 'Kech qoldingiz'; sfx.miss?.(); }
    $('#kpS').textContent = `Seyv ${st.saves}/${N}`;
  }
  function finish() {
    st.done = true;
    const m = S.getMeta(), s = X.s();
    m.stats.saves += st.saves; m.stats.kgames++;
    if (st.saves === N) m.stats.perfectK++;
    const coins = Math.round((st.saves * 5 + (st.saves === N ? 25 : 0)) * df.reward * S.seasonEvent().mult);
    const xp = s ? Math.round(st.saves * 10 * df.reward) : 0;
    X.award(coins); S.saveMeta();
    let ups = 0; if (s && xp) { ups = C.addXp(s, xp); X.save(); }
    X.pushAchs();
    X.dialog(`<h2>${st.saves === N ? 'Mukammal!' : st.saves >= 3 ? 'Yaxshi o\'yin!' : 'Mashq davom etadi'}</h2><p style="margin:8px 0">Qaytarilgan zarbalar: <b class="gold">${st.saves}/${N}</b></p>
      <div class="xl"><span>Tangalar</span><b>+${coins}${X.coinI()}</b></div>${xp ? `<div class="xl"><span>Tajriba</span><b>+${xp} XP</b></div>` : ''}${ups ? `<div class="lvup">LEVEL UP!</div>` : ''}
      <div class="col" style="gap:8px;margin-top:12px"><button class="btn" data-act="keeper-again">Yana o'ynash</button><button class="btn ghost sm" data-act="x-closeback">Chiqish</button></div>`);
  }
  let last = performance.now();
  nextShot();
  function draw() {
    if (X.screen() !== 'keeper') return;
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; st.t += dt;
    // mantiq
    if (!st.done) {
      if (st.ph === 'wait' && st.t > 1.0) { st.ph = 'fly'; st.t = 0; sfx.kick?.(0.8); }
      else if (st.ph === 'fly' && st.t >= st.fl) resolve();
      else if (st.ph === 'end' && st.t > 1.1) { if (++st.shot >= N) finish(); else nextShot(); }
    }
    const k = st.kp; k.x = lerp(k.x, k.tx, Math.min(1, dt * 9)); k.y = lerp(k.y, k.ty, Math.min(1, dt * 9)); k.lean = lerp(k.lean, (k.tx - 400) / 400 * 1.1, Math.min(1, dt * 9));
    // chizish
    const sky = g.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, '#0b1736'); sky.addColorStop(0.42, '#26244f'); sky.addColorStop(0.43, '#2c8a45'); sky.addColorStop(1, '#1d6a34');
    g.fillStyle = sky; g.fillRect(0, 0, 800, 420);
    g.fillStyle = 'rgba(255,255,255,.07)'; for (let i = 0; i < 70; i++) g.fillRect((i * 97) % 800, 30 + ((i * 53) % 60), 3, 3);
    g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 6; i++) g.fillRect(0, 190 + i * 40, 800, 20);
    // to'r va darvoza
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(GX, GY, GW, GH);
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1;
    for (let x = GX; x <= GX + GW; x += 16) { g.beginPath(); g.moveTo(x, GY); g.lineTo(x, GY + GH); g.stroke(); }
    for (let y = GY; y <= GY + GH; y += 16) { g.beginPath(); g.moveTo(GX, y); g.lineTo(GX + GW, y); g.stroke(); }
    g.strokeStyle = 'rgba(255,255,255,.13)'; g.setLineDash([6, 6]);
    for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(GX + CW * i, GY); g.lineTo(GX + CW * i, GY + GH); g.stroke(); }
    g.beginPath(); g.moveTo(GX, GY + CH); g.lineTo(GX + GW, GY + CH); g.stroke(); g.setLineDash([]);
    if (st.tap && st.ph !== 'end') { g.fillStyle = 'rgba(59,224,138,.18)'; g.fillRect(GX + CW * st.tap.c, GY + CH * st.tap.r, CW, CH); }
    g.strokeStyle = '#f4f7f4'; g.lineWidth = 9; g.lineCap = 'square'; g.beginPath(); g.moveTo(GX, GY + GH); g.lineTo(GX, GY); g.lineTo(GX + GW, GY); g.lineTo(GX + GW, GY + GH); g.stroke();
    // maslahat
    if (st.ph === 'wait' && st.hint && st.t > 0.45 && Math.floor(st.t * 8) % 2) {
      g.strokeStyle = '#ffc933'; g.lineWidth = 4; g.strokeRect(GX + CW * st.tgt.c + 4, GY + CH * st.tgt.r + 4, CW - 8, CH - 8);
    }
    // darvozabon
    g.save(); g.translate(k.x, k.y); g.rotate(k.lean);
    g.fillStyle = '#1b2a44'; g.fillRect(-11, 8, 8, 30); g.fillRect(3, 8, 8, 30);
    g.fillStyle = '#ffc933'; g.beginPath(); g.roundRect(-15, -22, 30, 34, 6); g.fill();
    g.fillStyle = '#e8b38a'; g.beginPath(); g.arc(0, -32, 11, 0, 7); g.fill();
    g.strokeStyle = '#ffc933'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -16); g.lineTo(-30, -38); g.moveTo(14, -16); g.lineTo(30, -38); g.stroke();
    g.fillStyle = '#3be08a'; g.beginPath(); g.arc(-31, -40, 7, 0, 7); g.arc(31, -40, 7, 0, 7); g.fill();
    g.restore();
    // to'p
    let bx = 400, by = 372, br = 15;
    const tg = st.tgt;
    if (st.ph === 'fly') { const p = Math.min(1, st.t / st.fl); bx = lerp(400, tg.x, p); by = lerp(372, tg.y, p) - Math.sin(Math.PI * p) * 34; br = lerp(15, 8, p); }
    else if (st.ph === 'end') { bx = tg.x; by = tg.y; br = 8; if (st.out === 'save') { by = tg.y + Math.min(60, st.t * 80); } }
    g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(bx, st.ph === 'wait' ? 384 : 384 - (br - 8), br, br * 0.35, 0, 0, 7); g.fill();
    g.fillStyle = '#fafafa'; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill(); g.strokeStyle = '#16181d'; g.lineWidth = 2; g.beginPath(); g.arc(bx, by, br * 0.45, 0, 7); g.stroke();
    // xabar
    if (st.msg) { g.font = '900 54px system-ui,sans-serif'; g.textAlign = 'center'; g.fillStyle = st.out === 'save' ? '#3be08a' : '#ff7a86'; g.fillText(st.msg, 400, 90); }
    g.font = '700 14px system-ui,sans-serif'; g.textAlign = 'right'; g.fillStyle = '#9fb3c8'; g.fillText(`${Math.min(st.shot + 1, N)}/${N}`, 700, 60);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

// ============================================================ HUD: mahorat zarbalari tugmalari
export function skillBar(stadium, owned) {
  let el = $('#skillbar');
  if (!owned.length) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'skillbar'; $('#hud').appendChild(el); }
  const all = [{ id: 'normal', n: 'Oddiy' }, ...S.SKILLS.filter((x) => owned.includes(x.id)).map((x) => ({ id: x.id, n: x.name }))];
  const cur = (stadium && stadium.skill) || 'normal';
  el.innerHTML = all.map((a) => `<button data-sk="${a.id}" class="${cur === a.id ? 'on' : ''}">${a.n}</button>`).join('');
  el.onpointerdown = (e) => { const b = e.target.closest('[data-sk]'); if (!b) return; e.stopPropagation(); stadium && stadium.setSkill(b.dataset.sk); [...el.children].forEach((c) => c.classList.toggle('on', c === b)); sfx.click(); };
}
export function hideSkillBar() { const el = $('#skillbar'); if (el) el.remove(); }

// ============================================================ amallar
const ACTS = {
  'x-more': () => more(), more: () => more(),
  'x-cabinet': () => cabinet(), 'x-achs': () => achs(), 'x-quests': () => quests(), 'x-board': () => board(),
  'x-settings': () => settings(), 'x-team': () => team(), 'x-market': () => market(),
  keeper: () => keeper(), 'keeper-again': () => { X.closeModal(); keeper(); },
  'x-closeback': () => { X.closeModal(); more(); },
  share: () => share(),
  setdiff: (v) => { S.setDiff(v); sfx.click(); settings(); },
  qclaim: (v) => { const [k, id] = v.split(':'); const r = S.claimQuest(k, id); if (r) { sfx.reward(); X.toast('Vazifa bajarildi', '', r); X.refreshCoins(); } quests(); },
  'tm-talk': () => { const s = X.s(); if (s.talks < 2) { s.talks++; s.coach = clamp(s.coach + 8, 0, 100); X.save(); X.toast('Suhbat', 'Murabbiy ishonchi oshdi'); } team(); },
  'tm-party': () => { const s = X.s(); if (!s.party && S.spend(40)) { s.party = true; s.chem = clamp(s.chem + 15, 0, 100); X.save(); X.refreshCoins(); X.toast('Jamoa kechasi', 'Jamoa ruhi +15'); } else sfx.error(); team(); },
  'tm-rest': () => { const s = X.s(); if (s.rested !== s.lg.round) { C.restNow(s); X.save(); X.toast('Dam olish', 'Jismoniy holat +30'); } team(); },
  'tm-heal': () => { const s = X.s(); if (s.injured > 0 && S.spend(C.treatCost(s))) { C.treat(s); X.save(); X.refreshCoins(); X.toast('Davolanish', s.injured ? `Yana ${s.injured} o'yin` : "To'liq tuzaldingiz!"); } else sfx.error(); team(); },
  'mk-pick': (v) => { const c = offersRef[+v]; if (c) negotiate(c, offersRef, drawMarket, true); },
  neg: (v) => doNeg(v),
  closeModal: () => X.closeModal(),
};
export const openMarketReset = () => { offersRef = null; };
