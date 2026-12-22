const P = {
  boot: '<path d="M4 16.5c0-3.4 1-6 2-10h4v6c0 1 .6 1.7 1.6 2.1l6.6 2.4c1 .4 1.8 1.1 1.8 2.2v.8H4z"/><path d="M8 20.5v-3M12 20.5v-2M16 20.5v-1.5"/>',
  bolt: '<path d="M13 2.5L5 13.5h5.5L10 21.5l8-11h-5.5z"/>',
  shield: '<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/>',
  heart: '<path d="M12 20.5s-8-4.6-8-10.4A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8 2.5c0 5.8-8 10.4-8 10.4z"/>',
  star: '<path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4-5.7-3.2-5.7 3.2 1.2-6.4L2.8 9.5l6.4-.8z"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3.5v1.5A3.5 3.5 0 0 0 7 11M17 6h3.5v1.5A3.5 3.5 0 0 1 17 11M12 14v4M8 21h8M9.5 18h5"/>',
  cart: '<path d="M3 4h2.5l2 11h11l2-8H7"/><circle cx="9.5" cy="19.5" r="1.2"/><circle cx="17" cy="19.5" r="1.2"/>',
  play: '<path d="M7 4.5v15l13-7.5z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  check: '<path d="M4.5 12.5l5 5 10-11"/>',
  sound: '<path d="M4 9.5v5h3.5l5 4v-13l-5 4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5v5h3.5l5 4v-13l-5 4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
  gift: '<rect x="3.5" y="9" width="17" height="11" rx="1.5"/><path d="M12 9v11M3.5 13h17M12 9c-2-4-6-3-5 0M12 9c2-4 6-3 5 0"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
  shirt: '<path d="M8 3.5L3 6.5l2 4 2.5-1V20.5h9V9.5l2.5 1 2-4-5-3a4 4 0 0 1-8 0z"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.4 2.5-1.3 4h-4.2L8.6 10zM12 7.5V3M15.4 10l4.3-1.4M14.1 14l2.6 3.6M9.9 14l-2.6 3.6M8.6 10L4.3 8.6"/>',
  chevron: '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  swap: '<path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5"/>',
  whistle: '<circle cx="9" cy="14" r="5"/><path d="M13 11l8-3v4l-5 1.5"/>',
};

export function icon(name, cls = '') {
  if (name === 'coin') {
    return `<svg class="ic coin ${cls}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#e9a500"/><circle cx="12" cy="12" r="9" fill="#ffc933"/><circle cx="12" cy="12" r="6.9" fill="none" stroke="#ffe39a" stroke-width="1.3"/><path d="M12 7.3l1.4 3 3.2.4-2.4 2.2.7 3.2-2.9-1.7-2.9 1.7.7-3.2-2.4-2.2 3.2-.4z" fill="#b87600"/></svg>`;
  }
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${P[name] || ''}</svg>`;
}

// Klub nishoni (kod orqali yaratiladi)
/* haqiqiy emblemalar: bitta rasmda 13 ustunli katak */
const CL = ("Neftchi|Paxtakor|Navbahor|Nasaf|Lokomotiv|OKMK|Buxoro|Qizilqum|Dinamo|So'g'diyona|Andijon|Surxon|Xorazm|Bunyodkor|Qo'qon-1912|Mash'al|O'zbekiston termasi|Arsenal|Manchester City|Liverpool|Brentford|Brighton|Leeds United|Chelsea|Bournemouth|Newcastle United|Hull City|Tottenham Hotspur|Aston Villa|Everton|Coventry City|Nottingham Forest|Fulham|Sunderland|Ipswich Town|Manchester United|Crystal Palace|Barcelona|Real Madrid|Atlético Madrid|Real Betis|Sevilla|Villarreal|Athletic Club|Real Sociedad|Alavés|Racing Santander|Osasuna|Deportivo|Rayo Vallecano|Espanyol|Valencia|Celta Vigo|Levante|Getafe|Elche|Málaga|Lazio|AS Roma|Internazionale|AC Milan|Como|Frosinone|Juventus|Bologna|Napoli|Atalanta|Genoa|Cagliari|Torino|Monza|Lecce|Fiorentina|Sassuolo|Venezia|Udinese|Parma|Borussia Dortmund|Bayern Munich|Bayer Leverkusen|Freiburg|RB Leipzig|Eintracht Frankfurt|Werder Bremen|Elversberg|Augsburg|VfB Stuttgart|Cologne|Mainz|Hamburg SV|Paderborn 07|Hoffenheim|Schalke 04|Union Berlin|Borussia Mönchengladbach|Paris Saint-Germain|Marseille|Paris FC|Lyon|AS Monaco|Lille|Brest|Lens|Nice|Stade Rennais|Lorient|Toulouse|Le Mans|Troyes|Strasbourg|Auxerre|Angers|Le Havre AC|Galatasaray|Trabzonspor|Amed SFK|Besiktas|Kasimpasa|Fenerbahce|Basaksehir|Kocaelispor|Rizespor|Goztepe|Çorum FK|Genclerbirligi|Erzurum BB|Konyaspor|Alanyaspor|Samsunspor|Gaziantep FK|Eyupspor|Braziliya|Argentina|Fransiya|Angliya|Ispaniya|Germaniya|Italiya|Portugaliya|Niderlandiya|Xorvatiya|Yaponiya|Janubiy Koreya|Eron|Saudiya Arabistoni|Avstraliya|Marokash|Senegal|Meksika|AQSH|Turkiya|Qozog'iston|Tojikiston|Qirg'iziston|Kolumbiya|Urugvay|Janubiy Afrika|Chexiya|Kanada|Bosniya va Gersegovina|Qatar|Shveytsariya|Gaiti|Shotlandiya|Paragvay|Kyurasao|Kot-d'Ivuar|Ekvador|Shvetsiya|Tunis|Belgiya|Misr|Yangi Zelandiya|Kabo-Verde|Iroq|Norvegiya|Jazoir|Avstriya|Iordaniya|Kongo DR|Gana|Panama").split('|'), CI = new Map(CL.map((n, i) => [n.toUpperCase(), i])), CR = Math.ceil(CL.length / 13);
CI.set("O'ZBEKISTON", CI.get("O'ZBEKISTON TERMASI"));
export const hasCrest = (n) => CI.has(String(n).toUpperCase());
export function crest(name, size = 44) {
  const k = CI.get(String(name).toUpperCase());
  if (k !== undefined) return `<svg class="crest" role="img" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 128 128"><svg width="128" height="128" viewBox="${(k % 13) * 128} ${Math.floor(k / 13) * 128} 128 128" overflow="hidden"><image href="/crests2.webp" width="1664" height="${CR * 128}"/></svg></svg>`;
  return gen(name, size);
}
function gen(name, size) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const c1 = `hsl(${h % 360} 62% 42%)`, c2 = `hsl(${(h * 7) % 360} 70% 62%)`;
  const ini = name.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const id = `c${h}`;
  return `<svg class="crest" width="${size}" height="${size}" viewBox="0 0 48 56"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><path d="M24 2l19 6v18c0 13-8 22-19 28C13 48 5 39 5 26V8z" fill="url(#${id})" stroke="rgba(255,255,255,.75)" stroke-width="2"/><path d="M5 22h38" stroke="rgba(255,255,255,.28)" stroke-width="3"/><text x="24" y="37" text-anchor="middle" font-family="Barlow Condensed, Arial Narrow, sans-serif" font-weight="800" font-size="19" fill="#fff">${ini}</text></svg>`;
}
