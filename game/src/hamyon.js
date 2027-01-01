/* Coin hamyoni kaliti. Balansning o'zi serverda: telefonda faqat shu maxfiy kalit turadi, bulut nusxasi bilan birga ko'chadi.
   Ikki nusxa birlashganda eski kalit ro'yxatga tushadi va server ikkala hisobni bittaga qo'shadi */
const KEY="fk-hm",OLD="fk-hm-eski",ok=w=>typeof w==="string"&&/^[0-9a-f]{64}$/.test(w);
export const bor=()=>{const w=localStorage.getItem(KEY);return ok(w)?w:""};
export const och=()=>{let w=bor();if(!w){w=[...crypto.getRandomValues(new Uint8Array(32))].map(x=>x.toString(16).padStart(2,"0")).join("");localStorage.setItem(KEY,w);if(bor()!==w)throw new Error("xotira")}return w};
export const eski=()=>{try{const a=JSON.parse(localStorage.getItem(OLD));return Array.isArray(a)?a.filter(ok):[]}catch{return[]}};
export const tushir=w=>localStorage.setItem(OLD,JSON.stringify(eski().filter(x=>x!==w)));
/* boshqa nusxadagi hamyon: o'zimizda yo'q bo'lsa shuni olamiz, bor bo'lsa qo'shib yuboramiz */
export const birlash=w=>{if(!ok(w)||w===bor())return;if(!bor())localStorage.setItem(KEY,w);else if(!eski().includes(w))localStorage.setItem(OLD,JSON.stringify([...eski(),w]))};
