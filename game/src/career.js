// Karyera mantig'i (3D'dan mustaqil)
export const SAVE_KEY = 'futbol-karyera-v1';

import { CLUBS, LEAGUES, START_CLUB, clubById, leagueById, makeSeason, topScorers, ensureUser, playerName, lambdas, poisson, positionOf } from './leagues.js';
import { alias } from './nomlar.js';
import * as CL from './chemp.js';
export { CLUBS, LEAGUES, START_CLUB, clubById, leagueById };
export const TIER_MIN_OVR = [0, 42, 55, 66, 76];
export const TIER_NAMES = ['Akademiya', 'Mahalliy liga', 'Kuchli liga', 'Yevropa klubi', 'Dunyo yulduzi'];

export const TRAITS = [
  { id: 'shooting', label: 'Zarbachi', desc: "Zarba aniqligi +8" },
  { id: 'pace', label: 'Tezkor', desc: 'Tezlik +8 — ko\'proq imkoniyat' },
  { id: 'passing', label: 'Aqlli', desc: "Pas va ko'rish +8" },
  { id: 'stamina', label: 'Chidamli', desc: 'Chidamlilik +8 — kam jarohat' },
];
export const STAT_LABELS = { shooting: 'Zarba', pace: 'Tezlik', passing: 'Pas va ko\'rish', stamina: 'Chidamlilik' };

const FATES = [
  { t: "Qishloqdan chiqqan iste'dod", d: "Hamma narsa o'z mehnatingizga bog'liq.", pot: 82, money: 0 },
  { t: 'Sportchilar oilasi', d: "Otangiz ham futbolchi bo'lgan. Imkoniyat bor, bosim ham.", pot: 76, money: 5 },
  { t: 'Kech kashf etilgan yulduz', d: "Kam odam sizga ishonadi, lekin sizda katta zaxira bor.", pot: 92, money: 0 },
  { t: "Mahalla chempioni", d: "O'rtacha imkoniyat, ammo kuchli xarakter.", pot: 70, money: 1 },
];

export const rnd = (a, b) => a + Math.random() * (b - a);
export const ri = (a, b) => Math.floor(rnd(a, b + 1));
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function ovr(s) {
  const t = s.stats;
  return Math.round(t.shooting * 0.4 + t.pace * 0.25 + t.passing * 0.2 + t.stamina * 0.15);
}

export function newCareer(name, traitId, look, academy = 0) {
  const fate = pick(FATES);
  const stats = { shooting: ri(30, 40), pace: ri(30, 40), passing: ri(28, 38), stamina: ri(30, 40) };
  stats[traitId] += 8;
  for (const k of Object.keys(stats)) stats[k] += academy * 2;
  return {
    look, number: look ? look.number : 9, missions: pickMissions(), tally: newTally(),
    xp: 0, level: 1, sp: 0, trained: false, lg: makeSeason(START_CLUB.league, START_CLUB.id),
    name: name || 'Futbolchi', age: 16, season: 1, club: START_CLUB, fate, pot: fate.pot,
    stats, goals: 0, totalGoals: 0, trophies: 0, money: fate.money, fame: 0,
    injured: 0, log: [], bestSeason: 0, peakTier: 0, awards: [],
    ...extraState(),
  };
}

export function extraState() {
  return { assists: 0, totalAssists: 0, coach: 50, chem: 40, fit: 100, injName: '', cabinet: [], cups: null, nat: { on: false, caps: 0, goals: 0 }, marketUsed: false, talks: 0, party: false, rested: -1, perks: {}, sg: { season: 0, done: {} } };
}
export function ensureExtra(s) { const e = extraState(); for (const k of Object.keys(e)) if (s[k] === undefined) s[k] = e[k]; if (!s.nat) s.nat = e.nat; return s; }

// Eski saqlangan karyera: klub va futbolchi nomlari yangi ro'yxatga o'tadi
export function renameOld(s) {
  if (s.nv === 1) return s; s.nv = 1;
  for (const l of s.log || []) l.club = alias(l.club);
  if (s.lg && s.lg.pl) for (const p of s.lg.pl) if (!p.u) { const c = clubById(s.lg.ids[p.c]); if (c) p.n = playerName(c.name, p.i); }
  s.cabinet = fixCab(s.cabinet);
  try {
    const eu = (s.cups || []).findIndex((x) => x.id === 'eu');
    if (eu >= 0 && s.cups[eu].idx === 0 && s.cups[eu].alive && s.lg.sched.length - s.lg.round >= 10 && CL.ok(s)) s.cups[eu] = CL.make(s, s.lg.round);
  } catch {}
  const rv = s.st && s.st.rv; if (rv) { const p = s.lg && s.lg.pl && s.lg.pl.find((x) => x.c === rv.c && x.i === rv.i); rv.cn = alias(rv.cn); if (p) rv.n = p.n; }
  return s;
}
export function fixCab(L) {
  const T = { Superliga: "O'zbekiston ligasi", 'Turkiya Superligasi': 'Turkiya ligasi', 'Angliya Premer-ligasi': 'Angliya ligasi' };
  for (const c of L || []) if (c && c.club) c.club = alias(c.club);
  for (const c of L || []) if (c && c.name) for (const k in T) if (c.name.startsWith(k + ' ') || c.name.includes('(' + k + ')')) c.name = c.name.replace(k, T[k]);
  return L;
}

// ---------- jamoadagi o'rin (murabbiy ishonchi va jamoa ruhi) ----------
export function role(s) {
  const d = ovr(s) + (s.coach - 50) * 0.2 + (s.chem - 50) * 0.1 - (s.club.str - 6);
  if (d >= 0) return { id: 'start', name: 'Asosiy tarkib', d };
  if (d > -10) return { id: 'rot', name: 'Almashtirish', d };
  return { id: 'bench', name: 'Zaxirada', d };
}
export const INJURIES = [
  { n: 'Tizza zo\'riqishi', g: [1, 2] }, { n: 'Boldir tortilishi', g: [1, 3] }, { n: 'Oyoq tovoni', g: [2, 3] }, { n: 'Son mushaklari', g: [2, 4] }, { n: 'Bilak sinishi', g: [3, 5] },
];
export function injure(s, forced) {
  const inj = pick(INJURIES); s.injured = ri(inj.g[0], inj.g[1]); s.injName = inj.n; return inj.n;
}
export const treatCost = (s) => 20 + s.club.tier * 12;
export function treat(s) { if (s.injured > 0) { s.injured -= 1; if (!s.injured) s.injName = ''; return true; } return false; }
export function restNow(s) { s.fit = clamp(s.fit + 30, 0, 100); s.rested = s.lg.round; }

export const TRAINING = [
  { id: 'shooting', title: "Zarba mashqi", desc: 'Aniqlikni oshiradi', risk: 0.08 },
  { id: 'pace', title: 'Tezlik va chaqqonlik', desc: "Ko'proq imkoniyat yaratadi", risk: 0.12 },
  { id: 'passing', title: "Pas va o'yin ko'rish", desc: "Darvozabon o'qishini qiyinlashtiradi", risk: 0.05 },
  { id: 'stamina', title: 'Chidamlilik', desc: 'Jarohat xavfi kamayadi', risk: 0.06 },
  { id: 'rest', title: 'Dam olish va tiklanish', desc: "Jarohatni tezroq davolaydi, hamma ko'rsatkich biroz o'sadi", risk: 0 },
];

function ageFactor(age) {
  if (age <= 20) return 1.25;
  if (age <= 24) return 1.0;
  if (age <= 28) return 0.6;
  if (age <= 31) return 0.25;
  return 0.1;
}

export function applyTraining(s, id, up = {}) {
  const msgs = [];
  const f = ageFactor(s.age) * (0.55 + s.pot / 100 * 0.7) * (1 + 0.1 * (up.coach || 0));
  if (id === 'rest') {
    for (const k of Object.keys(s.stats)) s.stats[k] = clamp(s.stats[k] + Math.round(f * rnd(0.3, 1.2)), 1, 99);
    if (s.injured > 0) { s.injured = Math.max(0, s.injured - 1); msgs.push("Tiklanish tezlashdi."); }
    msgs.push("Ko'rsatkichlar biroz o'sdi.");
    return msgs;
  }
  const gain = Math.max(1, Math.round(rnd(2, 5) * f));
  s.stats[id] = clamp(s.stats[id] + gain, 1, 99);
  msgs.push(`${STAT_LABELS[id]} +${gain}`);
  const t = TRAINING.find((x) => x.id === id);
  const risk = t.risk * (1.4 - s.stats.stamina / 100) * (s.age > 30 ? 1.5 : 1) * (1 - 0.12 * (up.physio || 0));
  if (Math.random() < risk && s.injured === 0) {
    s.injured = ri(1, 2);
    msgs.push('Mashqda jarohat oldingiz!');
  }
  return msgs;
}

// Yosh kattalashganda tabiiy pasayish
export function ageStats(s) {
  const notes = [];
  if (s.age >= 29) {
    const d = s.age >= 33 ? ri(2, 4) : ri(0, 2);
    s.stats.pace = clamp(s.stats.pace - d, 1, 99);
    s.stats.stamina = clamp(s.stats.stamina - Math.max(0, d - 1), 1, 99);
    if (d) notes.push(`Yosh ta'siri: tezlik -${d}`);
  }
  return notes;
}

export function momentsCount(s) {
  let n = 4 + (s.stats.pace > 58 ? 1 : 0) + (s.stats.pace > 74 ? 1 : 0);
  if (s.injured > 0) n = Math.max(1, n - 2 * s.injured);
  const r = role(s).id; if (r === 'rot') n -= 1; else if (r === 'bench') n -= 2;
  return Math.max(1, n);
}

export const MOMENT_LABELS = {
  open: ["O'yin davomida", 'Maydonda zarba chiqarish'],
  penalty: ['PENALTI!', 'Nuqtadan, darvozabon bilan yuzma-yuz'],
  free: ['ERKIN ZARBA!', "Devor bor — burchakni tanlang"],
  one: ['1×1!', "Darvozabon oldinga chiqdi: tepaga zarba bering"],
};

const COIN_SPOTS = [
  { x: -2.9, y: 2.0, v: 8 }, { x: 2.9, y: 2.0, v: 8 }, { x: -3.0, y: 0.4, v: 4 }, { x: 3.0, y: 0.4, v: 4 },
];

export const PERKS = [
  { id: 'sharp', name: "Zarba ustasi", desc: "Barcha zarbalar aniqligi +4% har daraja", max: 3 },
  { id: 'pen', name: "Penalti ustasi", desc: "Penaltida darvozabon o'qishi qiyinlashadi", max: 3 },
  { id: 'fk', name: "Erkin zarba ustasi", desc: "Erkin zarbada aniqlik +5% har daraja", max: 3 },
  { id: 'cool', name: "Sovuqqonlik", desc: "1×1 da darvozabon kuchsizlanadi", max: 3 },
  { id: 'stam', name: "Temir nafas", desc: "Charchoq ta'siri -15% har daraja", max: 3 },
];
export const perkCost = (lv) => 2 + 2 * lv;
export function buyPerk(s, id) {
  const p = PERKS.find((x) => x.id === id); if (!p) return false;
  s.perks = s.perks || {}; const lv = s.perks[id] || 0;
  if (lv >= p.max || s.sp < perkCost(lv)) return false;
  s.sp -= perkCost(lv); s.perks[id] = lv + 1; return true;
}
export const KEEPERS = [
  { id: 'fast', name: 'Tezkor darvozabon', d: 0.08 },
  { id: 'vet', name: 'Tajribali darvozabon', d: 0.05, pf: 0.06 },
  { id: 'rush', name: 'Oldinga chiquvchi', d: -0.04, one: 0.12 },
  { id: 'shaky', name: 'Ishonchsiz darvozabon', d: -0.10 },
  { id: 'wall', name: 'Devqomat darvozabon', d: 0.12, fk: -0.05 },
];

// opts: {up:{...}, boost:{aim,energy,luck}}
export function momentConfig(s, i, n, opts = {}) {
  const up = opts.up || {}, boost = opts.boost || {};
  const late = i / Math.max(1, n - 1);
  let fatigue = Math.max(0, (late - 0.5) * (1 - s.stats.stamina / 100) * 0.9) * (1 - 0.12 * (up.physio || 0));
  fatigue += Math.max(0, (70 - (s.fit ?? 100)) / 70) * 0.45;
  fatigue *= 1 - 0.15 * ((s.perks || {}).stam || 0);
  if (boost.energy) fatigue = 0;
  const r = Math.random();
  const type = opts.type || (r < 0.4 ? 'open' : r < 0.6 ? 'penalty' : r < 0.82 ? 'free' : 'one');
  const g = { open: [10, 18, -7, 7], penalty: [11, 11, 0, 0], free: [15, 21, -8, 8], one: [7, 9, -3, 3] }[type];
  const corner = type === 'open' && !opts.type && Math.random() < 0.3;
  if (corner) { g[0] = 6; g[1] = 10; g[2] = -5; g[3] = 5; }
  const kp = KEEPERS[Math.floor(Math.random() * KEEPERS.length)], pk = s.perks || {};
  let kd = kp.d + (type === 'one' ? (kp.one || 0) : 0) - (type === 'one' ? 0.04 * (pk.cool || 0) : 0);
  if (type === 'penalty' || type === 'free') kd += (kp.pf || 0) + (type === 'free' ? (kp.fk || 0) : 0);
  const spots = [...COIN_SPOTS].sort(() => Math.random() - 0.5).slice(0, 2);
  return {
    type,
    dist: rnd(g[0], g[1]),
    x: g[2] === g[3] ? 0 : rnd(g[2], g[3]),
    shooting: s.stats.shooting,
    keeperDiff: clamp((opts.opp ? opts.opp.diff : s.club.diff) + (opts.diff ? opts.diff.keeper : 0) + kd, 0.05, 0.99),
    kp: kp.name, corner,
    fatigue,
    readPenalty: s.stats.passing / 260 + (boost.luck ? 0.15 : 0) + (type === 'penalty' ? 0.05 * (pk.pen || 0) : 0),
    sigmaMul: (1 - 0.04 * (pk.sharp || 0)) * (type === 'free' ? 1 - 0.05 * (pk.fk || 0) : 1) * (corner ? 1.1 : 1) * (1 - 0.05 * (up.boots || 0)) * (boost.aim ? 0.55 : 1) * (opts.diff ? opts.diff.sigma : 1) * (s.chem >= 60 ? 0.95 : 1),
    skills: opts.skills || [],
    coins: spots,
  };
}

export const OPPONENTS = ['Chilonzor United', 'Nordic Rovers', 'Lagos Stars', 'Vista Riva', 'Ardent City', 'Marg\'ilon Nur', 'Atlas Iberia', 'Bosphorus SK'];

export const MISSIONS = [
  { id: 'g', text: (n) => `Mavsumda ${n} gol uring`, goal: (s) => 6 + s.club.tier * 3, reward: 60, get: (t) => t.goals },
  { id: 'pen', text: (n) => `Penaltidan ${n} gol uring`, goal: () => 2, reward: 40, get: (t) => t.byType.penalty },
  { id: 'free', text: (n) => `Erkin zarbadan ${n} gol uring`, goal: () => 2, reward: 70, get: (t) => t.byType.free },
  { id: 'one', text: (n) => `1×1 vaziyatdan ${n} gol uring`, goal: () => 2, reward: 50, get: (t) => t.byType.one },
  { id: 'coin', text: (n) => `O'yinlarda ${n} tanga ishlang`, goal: () => 150, reward: 50, get: (t) => t.earn || 0 },
  { id: 'win', text: (n) => `${n} ta o'yinda g'alaba qozoning`, goal: (s) => 5 + s.club.tier, reward: 80, get: (t) => t.wins },
  { id: 'multi', text: (n) => `Bir o'yinda 2 gol uring (${n} marta)`, goal: () => 2, reward: 70, get: (t) => t.multi },
];
export function pickMissions() { return [...MISSIONS].sort(() => Math.random() - 0.5).slice(0, 3).map((m) => m.id); }
export const newTally = () => ({ goals: 0, shots: 0, coinCount: 0, coinValue: 0, earn: 0, wins: 0, multi: 0, byType: { open: 0, penalty: 0, free: 0, one: 0 } });

// ---------- XP va rivojlanish ----------
export const xpNeed = (lv) => 80 + 28 * lv;
export function addXp(s, amount) {
  s.xp += Math.round(amount * 1.5); let ups = 0;
  while (s.xp >= xpNeed(s.level)) { s.xp -= xpNeed(s.level); s.level++; s.sp += 2; ups++; }
  return ups;
}
export const spCost = (v) => Math.ceil(v / 30);
export function spendSp(s, stat) {
  const c = spCost(s.stats[stat]);
  if (s.sp < c || s.stats[stat] >= 99) return false;
  s.sp -= c; s.stats[stat] += 1; return true;
}
// O'yin uchun lahzalar soni (liga o'yini)
export function matchMoments(s) {
  if (s.injured > 0) return 1;
  const r = role(s).id; if (r === 'bench') return 1; if (r === 'rot') return s.stats.pace > 60 ? 2 : 1;
  return s.stats.pace > 60 ? 3 : 2;
}
export function teamStrength(s) { return s.club.str + (ovr(s) - 45) * 0.25; }

export function settleLeagueSeason(s, pos, n) {
  const trophiesBefore = s.trophies;
  const goals = s.goals;
  const tier = s.club.tier;
  const expected = n * 0.22 + tier * 1.5;
  const rating = clamp(Math.round(50 + (goals - expected) * 3 + (ovr(s) - 50) * 0.4 + (n / 2 - pos) * 0.8), 20, 99);
  s.totalGoals += goals;
  s.bestSeason = Math.max(s.bestSeason, goals);
  s.fame += Math.round(goals * (1 + tier * 0.6));
  s.money += Math.round((s.contract ?? s.club.pay) * (0.8 + rating / 150));
  s.peakTier = Math.max(s.peakTier, tier);
  const notes = [];
  if (pos === 1) { s.trophies += 1; s.titles = (s.titles || 0) + 1; notes.push(`Klubingiz ${leagueById(s.club.league).name} chempioni bo'ldi!`); }
  if (goals >= n * 0.6 + tier * 2) {
    /* to'purarlar jadvalida birinchi bo'lsagina kubok; aks holda jadvalga zid yozuv chiqmasin */
    const me0 = s.lg && s.lg.pl && s.lg.pl.find((p) => p.u), best = !me0 || topScorers(s.lg, 'g', 1)[0] === me0;
    if (best) s.trophies += 1; if (!me0) notes.push("Mavsumning eng yaxshi to'purari!"); else if (!best) notes.push(`Zo'r mavsum: ${goals} gol!`);
    if (tier >= 3 && goals >= n * 0.9) { s.awards.push(`Oltin to'p nomzodi (${s.age} yosh)`); s.fame += 40; notes.push("Oltin to'p uchun nomzod bo'ldingiz!"); }
  }
  s.log.push({ age: s.age, club: s.club.name, goals, rating, pos });
  const ev = [];
  if (pos === 1) ev.push({ name: leagueById(s.club.league).name + ' chempioni', kind: 'league' });
  let golden = false, boot = false;
  const lg = s.lg;
  if (lg && lg.pl) {
    const top = topScorers(lg, 'g', 3), me = lg.pl.find((p) => p.u);
    if (me && me.g > 0 && top[0] === me) { boot = true; notes.push("Oltin butsa: liga eng yaxshi to'purari!"); ev.push({ name: "Oltin butsa (" + leagueById(s.club.league).name + ")", kind: 'boot' }); s.fame += 20; }
    const sc = (p) => p.g + p.a * 0.6, myS = me ? sc(me) : 0;
    const rank = lg.pl.filter((p) => sc(p) > myS).length + 1;
    if (tier >= 3 && rank <= 2 && pos <= 3 && rating >= 72) {
      golden = true; s.awards.push(`Oltin to'p (${s.age} yosh)`); s.fame += 80; notes.push("OLTIN TO'P g'olibi bo'ldingiz!");
      ev.push({ name: "Oltin to'p", kind: 'golden' });
    }
  }
  return { goals, rating, notes, trophiesWon: s.trophies - trophiesBefore, pos, ev, boot, golden };
}

export function nextSeason(s) {
  s.age += 1; s.season += 1; s.goals = 0; s.assists = 0; s.trained = false; s.tally = newTally(); s.missions = pickMissions();
  s.talks = 0; s.party = false; s.marketUsed = false; s.fit = clamp((s.fit ?? 100) + 45, 0, 100); s.rested = -1; s.cups = null;
  const notes = ageStats(s);
  if (s.injured > 0) s.injured = Math.max(0, s.injured - 1);
  return notes;
}

export function eligibleTier(s) {
  let t = 0;
  for (let i = 0; i < TIER_MIN_OVR.length; i++) if (ovr(s) >= TIER_MIN_OVR[i]) t = i;
  // gollar ham ta'sir qiladi
  if (s.goals >= 20 && t < 4) t += 1;
  return Math.min(4, t);
}

export function transferOffers(s, scout = 0) {
  /* Chempionlar kubogidagi yaxshi natija kuchliroq klublarni qiziqtiradi */
  const cb = s.clb && s.season - s.clb.s <= 1 ? s.clb.k : 0, up = cb >= 5 ? 8 : cb >= 3 ? 4 : 0;
  const max = Math.min(4, eligibleTier(s) + (scout >= 3 || cb >= 5 ? 1 : 0));
  const pool = CLUBS.filter((c) => c.tier >= 1 && c.tier <= max && c.id !== s.club.id);
  const offers = [];
  const fit = (c) => c.str <= teamStrength(s) + 14 + up && c.str >= teamStrength(s) - 10;
  const copy = [...pool].filter(fit).sort(() => Math.random() - 0.5);
  copy.sort((a, b) => (b.league !== s.club.league) - (a.league !== s.club.league) + (Math.random() - 0.5) * 0.8);
  for (const c of copy) {
    if (offers.length >= 3 + (scout >= 2 ? 1 : 0)) break;
    if (c.tier < s.club.tier && s.age < 31) continue;
    offers.push(c);
  }
  return offers;
}

export const EVENTS = [
  {
    title: 'Jurnalist savol beradi', text: "Matbuot anjumanida sizdan keyingi maqsadingiz haqida so'rashdi.",
    choices: [
      { label: "Kamtarona javob berish", fx: (s) => { s.fame += 3; s.stats.passing += 1; return "Obro'ingiz oshdi, jamoadoshlar sizni yaxshi ko'rdi (+1 pas)."; } },
      { label: "Katta va'da berish", fx: (s) => { s.fame += 12; if (Math.random() < 0.4) { s.stats.shooting -= 1; return "Bosim oshdi: zarba -1, lekin mashhurlik +12."; } return "Mashhurlik +12!"; } },
    ],
  },
  {
    title: 'Agent taklifi', text: "Notanish agent ekstra shartnoma bonusini va'da qilyapti.",
    choices: [
      { label: "Rozi bo'lish", fx: (s) => { s.money += 6; if (Math.random() < 0.35) { s.fame -= 6; return "Bonus +6, lekin agent obro'ingizni tushirdi."; } return "Bonus +6 mln!"; } },
      { label: 'Rad etish', fx: (s) => { s.stats.stamina += 1; return "Diqqat mashqqa qaratildi (+1 chidamlilik)."; } },
    ],
  },
  {
    title: "Do'stlar kechasi", text: "Do'stlaringiz tun bo'yi bayram qilishga chaqirishdi.",
    choices: [
      { label: "Borish", fx: (s) => { if (Math.random() < 0.5) { s.stats.stamina -= 2; return "Charchadingiz: chidamlilik -2."; } s.fame += 2; return "Dam olib keldingiz (+2 mashhurlik)."; } },
      { label: "Uyda dam olish", fx: (s) => { if (s.injured > 0) s.injured -= 1; s.stats.stamina += 1; return "Tiklandingiz: +1 chidamlilik."; } },
    ],
  },
  {
    title: "Murabbiy bilan suhbat", text: "Bosh murabbiy sizdan o'yin uslubini o'zgartirishni so'radi.",
    choices: [
      { label: "Jamoa uchun o'ynash", fx: (s) => { s.stats.passing += 2; return "Pas va ko'rish +2."; } },
      { label: "Hujumda erkin qolish", fx: (s) => { s.stats.shooting += 2; s.stats.passing -= 1; return "Zarba +2, pas -1."; } },
    ],
  },
  {
    title: "Mahalla stadioni ochilishi", text: "Tug'ilgan mahallangizdagi stadion sizning nomingiz bilan ochilmoqchi.",
    choices: [
      { label: "Borib qatnashish", fx: (s) => { s.fame += 8; return "Xalq mehri: mashhurlik +8."; } },
      { label: "Pul yuborish", fx: (s) => { s.money = Math.max(0, s.money - 3); s.fame += 5; return "-3 mln, mashhurlik +5."; } },
    ],
  },
  {
    title: "Sinov mashg'uloti", text: "Yosh iste'dod bilan ortiqcha mashq qilish imkoniyati paydo bo'ldi.",
    choices: [
      { label: "Qo'shimcha mashq", fx: (s) => { s.stats.shooting += 2; if (Math.random() < 0.25) { s.injured = 1; return "Zarba +2, lekin yengil jarohat."; } return "Zarba +2!"; } },
      { label: "O'tkazib yuborish", fx: (s) => "Hech narsa o'zgarmadi." },
    ],
  },
];

export function clampStats(s) {
  for (const k of Object.keys(s.stats)) s.stats[k] = clamp(s.stats[k], 1, 99);
}

export function finalScore(s) {
  return Math.round(s.totalGoals * 1 + s.trophies * 40 + s.fame * 1.2 + s.peakTier * 80 + s.awards.length * 100 + s.money * 0.5);
}

export function legacyTitle(score) {
  if (score > 2600) return 'Afsonaviy futbolchi';
  if (score > 1600) return 'Dunyo yulduzi';
  if (score > 900) return 'Yetuk professional';
  if (score > 400) return "Hurmatli futbolchi";
  return "Mahalliy qahramon";
}

export function save(s) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
}
export function load() {
  try { const r = localStorage.getItem(SAVE_KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; }
}
export function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }

// ---------- kubok turnirlari va milliy termajamoa ----------
export const NATIONS = [
  ['Braziliya', 84], ['Argentina', 85], ['Fransiya', 84], ['Angliya', 82], ['Ispaniya', 83], ['Germaniya', 81], ['Italiya', 79], ['Portugaliya', 80], ['Niderlandiya', 78],
  ['Xorvatiya', 74], ['Yaponiya', 70], ['Janubiy Koreya', 69], ['Eron', 64], ['Saudiya Arabistoni', 60], ['Avstraliya', 62], ['Marokash', 72], ['Senegal', 68], ['Meksika', 66],
  ['AQSH', 65], ['Turkiya', 67], ["Qozog'iston", 52], ['Tojikiston', 48], ["Qirg'iziston", 46], ['Kolumbiya', 70], ['Urugvay', 72],
].map(([name, str], i) => ({ id: 'nt-' + i, name, str, diff: Math.round(clamp(0.18 + ((str - 34) / 52) * 0.78, 0.18, 0.95) * 100) / 100, tier: 3, kit: (str * 7 + i) % 5, nat: true }));
export const natStr = (s) => 58 + (ovr(s) - 45) * 0.25;
export const NAT_NAME = "O'zbekiston termasi";

function trigs(L, R, off) { const t = []; for (let i = 0; i < R; i++) t.push(Math.min(L - 1, Math.floor((L * (i + 1)) / (R + 1)) + off)); return t; }
const byStr = (a, b) => a.str - b.str;
export function makeCups(s) {
  const L = s.lg.sched.length, cups = [];
  const same = CLUBS.filter((c) => c.league === s.club.league && c.id !== s.club.id);
  const pickN = (arr, n) => { const a = [...arr].sort(() => Math.random() - 0.5).slice(0, n); while (a.length < n) a.push(pick(arr)); return a.sort(byStr); };
  cups.push({ id: 'dom', name: 'Ichki kubok', rounds: ['1/8 final', 'Chorak final', 'Yarim final', 'Final'], idx: 0, alive: true, opps: pickN(same, 4).map((c) => c.id), trig: trigs(L, 4, 0) });
  if (CL.ok(s)) cups.push(CL.make(s));
  else if (s.club.tier >= 3) {
    const eu = CLUBS.filter((c) => c.tier >= 3 && c.league !== s.club.league);
    cups.push({ id: 'eu', name: 'Yevropa kubogi', rounds: ['1/8 final', 'Chorak final', 'Yarim final', 'Final'], idx: 0, alive: true, opps: pickN(eu, 4).map((c) => c.id), trig: trigs(L, 4, 1) });
  }
  if (s.nat && s.nat.on) {
    const wc = s.season % 2 === 0, R = wc ? 4 : 3;
    const names = wc ? ['1/8 final', 'Chorak final', 'Yarim final', 'Final'] : ['Chorak final', 'Yarim final', 'Final'];
    cups.push({ id: 'nat', name: wc ? 'Jahon chempionati' : "Qit'a kubogi", rounds: names, idx: 0, alive: true, nat: true, opps: pickN(NATIONS, R), trig: trigs(L, R, 2) });
  }
  s.cups = cups;
}
export function startSeason(s) {
  ensureExtra(s); ensureUser(s.lg, s.name);
  if (!s.nat.on && s.age >= 17 && ovr(s) >= 48) { s.nat.on = true; s.natNew = true; }
  makeCups(s);
}
export const cupOpp = (c) => c.id === 'cl' ? clubById(CL.oppId(c)) : c.nat ? c.opps[c.idx] : clubById(c.opps[c.idx]);
export function pendingCup(s) {
  if (!s.cups) return null;
  const c = s.cups.find((x) => x.alive && s.lg.round >= x.trig[x.idx]);
  if (!c) return null;
  return { cup: c, opp: cupOpp(c), label: `${c.name} · ${c.rounds[c.idx]}` };
}
export function cupAdvance(s, cup, win, my, op, pens) {
  if (cup.id === 'cl') return CL.advance(s, cup, my, op, pens, win);
  if (!win) { cup.alive = false; return 'out'; }
  cup.idx++;
  if (cup.idx >= cup.rounds.length) {
    cup.alive = false; cup.won = true; s.trophies += 1; s.fame += cup.nat ? 60 : 30;
    return 'champion';
  }
  return 'next';
}

// ---------- agent va shartnoma muzokaralari ----------
export const NEG = [
  { id: 'low', label: "Kamtarona shart", mult: 0.85, note: 'Klub ko\'proq rozi bo\'ladi' },
  { id: 'fair', label: "Adolatli shart", mult: 1, note: "Bozor narxi" },
  { id: 'high', label: "Yuqori maosh talab qilish", mult: 1.3, note: "Rad etilsa — taklif bekor bo'ladi" },
];
export function negotiate(s, club, level, agentLvl = 0) {
  const n = NEG[level];
  const p = clamp(0.93 - (n.mult - 1) * 1.7 + (ovr(s) - club.str * 0.85) * 0.012 + agentLvl * 0.04 + (s.fame / 400), 0.1, 0.98);
  const ok = Math.random() < p;
  return { ok, p, pay: Math.max(1, Math.round(club.pay * n.mult)) };
}
