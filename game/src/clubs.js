import{OPP_KITS}from"./characters.js";
/* W oq, K qora, R qizil, B ko'k, N to'q ko'k, Y sariq, G yashil, S havorang, M bordo, O to'q sariq, P siyohrang, E kulrang, D to'q qizil, F to'q yashil, T feruza */
const C={W:"#f4f5f7",K:"#16181d",R:"#d5152b",B:"#1c50c4",N:"#15224f",Y:"#ffd41c",G:"#0f9150",S:"#79bdee",M:"#7c1836",O:"#f26a1f",P:"#5d2c92",E:"#8f98a8",D:"#a5121f",F:"#0c5138",T:"#1fb5b0",V:"#c9a24a",I:"#f4a6c0"};
/* klub: daraja | uy formasi | mehmon formasi. Forma: ko'ylak, bezak, shorti, paypoq, naqsh */
const RAW=`Toshkent Lochin:0|NYWN|YNNY
Farg'ona Burgut:0|BWWB|WBBW
Samarqand Arslon:0|WBBW|BWWB
Buxoro Laylak:0|YKWWstripes|WGWW
Qarshi Qoplon:0|YNNY|NYYN
Navoiy Zarkon:0|RWWR|WRRW
Andijon Chavandoz:0|RKWRpin|WRRW
Namangan Anor:0|WBBW|BWWB
Termiz Quyosh:0|RWWR|WRRW
Urganch Daryo:0|BWWB|WBBW
Xiva Qal'a:0|WKBWstripes|BWWB
Jizzax Dovon:0|NBWN|WNBW
Guliston Sahro:0|BKWKstripes|WBBW
Nukus To'lqin:0|WYYK|YKKY
Chirchiq Temir:0|BOOK|WBWW
Qo'qon Toj:0|NSWN|WNNW
Yildiztepe:83|WKKW|KWKK
Altinova:79|GWGG|WGWW
Karakaya:70|RKRRstripes|WKWW
Gumushan:79|MSMMstripes|WMWW
Denizkent:70|GRGG|WGWW
Akdogan:82|GBGG|WGWW
Kartalkaya:76|YRRYstripes|WRWW
Bozdag:70|OGOO|WGWW
Demirkale:71|PYPP|WPWW
Yesilvadi:74|RKKRhalf|WRWW
Kizilkum:69|BWBB|WBWW
Mavisehir:70|YNNYstripes|WNWW
Aslanbey:68|NWNN|WNWW
Selvipinar:71|ORRRhalf|WRWW
Gunestepe:71|RWRR|WRWW
Sahinkaya:74|GKKGstripes|WGWW
Turnagol:71|RKRR|WRWW
Cinarli:70|OBOO|NONN
Adlerstadt:84|WRRR|RWWR
Eisenberg:90|WBRB|BWBB
Rheinfeld:84|WRRW|NRNN
Nordhafen:78|RWWR|WRWW
Schwarzbach:82|WRGW|GRGG
Goldenau:80|WKKW|KWKK
Falkenstein:76|BKKB|WBWW
Wolfsgrund:71|GWWG|WGWW
Sternau:75|BWBB|WBWW
Hohenfels:81|RYWR|WRWW
Silberbach:75|BWWB|WBWW
Lindenthal:77|YKKY|KYKK
Bärental:75|RWWW|WKWW
Königsfurt:71|KRKK|WRWW
Steinbrück:78|RWRR|WRWW
Elbtal:74|WGWW|GKGG
Grünfeld:75|KRKKstripes|WKWW
Donautal:76|WRWWband|RWRR
Beaumont:91|RKKK|WKWW
Rivemer:82|NSNN|WNWW
Montclair:76|SWWS|KSKK
Port Royal:80|RWRRdiag|KVKK
Valfleur:81|SNNS|WSWW
Belrive:80|WSWS|NSNN
Saint-Aurore:75|RYRR|WRWW
Clairbois:79|OKKO|WOWW
Rochenoire:77|YRKR|KYKK
Lionville:79|NRNNmid|WRWW
Grand Phare:73|KWKKstripes|WKWW
Cap Soleil:75|WBWWmid|KRKK
Boisvert:69|RNNR|WRWW
Mirelac:70|PWPP|WPWW
Hautecime:79|WBWW|BWBB
Villedor:72|BWBB|WBWW
Côte Rouge:71|RWWR|WRWW
Pontbleu:71|RKKKstripes|WRWW
Monterosso:80|WKWW|YBBY
Porto Lupo:83|BKKKstripes|WBWW
Valdoro:87|DNNNhalf|WRWW
Castelforte:84|RNWNstripes|WRWW
Aquila Nera:81|SWWW|KSKK
Torre Bianca:72|BKKKstripes|WBWW
Riva Azzurra:84|PWPP|WPWW
Montefalco:80|RKWKstripes|WRWW
Stella Alpina:86|WKWWstripes|YKKY
Lago Blu:82|YBBY|WYWW
Villa Reale:75|SWWS|WSWW
Pietra Rossa:74|KOKK|WGWW
Campo Marino:76|GKKKstripes|WGWW
Valle Scura:73|DNNNhalf|WNWW
Portofiore:73|WKWWstripes|YBBY
San Dorato:79|BWBB|WBWW
Collina Verde:75|MWWM|WMWW
Fontana Chiara:73|YRBYstripes|WYWW
Roccaforte:76|RWRRmid|WRWW
Orsanera:74|MOMK|WMWW
Thamesford:88|SWWS|KYKK
Kingsmoor City:87|BRBBstripes|YBBY
Harbour United:86|RWWWslv|YNNY
Redmarsh:78|RWRR|WRKW
Westhaven:80|KWKKstripes|GWGG
Oakfield Rovers:76|SWSS|KSKK
Stonebridge:85|RWWR|WRWW
Silverdale:79|WKKW|RWRR
Northgate:82|WNNW|NYNN
Ravenhill:72|BWWB|OKKO
Ashvale Town:81|MSWSslv|WMMW
Wolfcastle:82|WBWW|YBBY
Eastmere:78|RWKKstripes|NRNN
Millbrook Athletic:73|RWKKstripes|SNNS
Foxhill:79|RKKKstripes|WNWW
Lakeside Albion:78|BWWW|YNNY
Hawksworth:77|BWBWstripes|YBYY
Swanbury:73|BWBW|WBWW
Irondale:83|OKKOstripes|WKWW
Highmoor:80|RKWK|WRKW
Costa Dorada:90|WRWWsash|KRKKsash
Real Castela:90|WRWK|RWRR
Puerto Azul:86|WVWW|NVNN
Sierra Blanca:81|MBNNstripes|YBBY
Montaña Roja:78|SWWSstripes|PWPP
Valle Verde:82|SRWS|KSKK
Torre Alta:82|BWBBstripes|WBWW
Campo Real:80|GWWGstripes|KGKK
Isla Mayor:75|BWWBstripes|KEKK
Bahía Sol:73|RWKKstripes|NRNN
Luna Sur:77|BDBBstripes|WBWW
Castillo Viejo:74|WGKK|GWGG
Marina Sur:77|RNNN|WRWW
Las Palomas:76|RWBRstripes|NRNN
Olivares:77|BWBWstripes|KBKK
Santa Aurora:78|WGWWband|GWGG
Monte Lobo:74|BWBB|RWRR
Vega Real:75|YBYY|NYNN
Arenas Blancas:74|WKKW|OKOO
Faro Norte:72|BWBBstripes|RWRR
O'zbekiston termasi:0|WBWW|BWBB
Braziliya:0|YGBW|BYWB
Argentina:0|WSKWstripes|NSNN
Fransiya:0|NRWR|WNWW
Angliya:0|WNNW|RWRR
Ispaniya:0|RYNN|WRWW
Germaniya:0|WKKW|PIPP
Italiya:0|BWWB|WBWW
Portugaliya:0|DGGR|WGWW
Niderlandiya:0|OKOO|WNWW
Xorvatiya:0|WRWBcheck|NSNN
Yaponiya:0|BWWB|WRWW
Janubiy Koreya:0|RKKR|WKWW
Eron:0|WRWW|RWRR
Saudiya Arabistoni:0|GWGG|WGWW
Avstraliya:0|YFFY|FYFF
Marokash:0|DGGR|WGWW
Senegal:0|WGWW|GYGG
Meksika:0|GRWR|WGWW
AQSH:0|WRNWhoops|NWNN
Turkiya:0|WRWWband|RWRR
Qozog'iston:0|TYTT|YTYY
Tojikiston:0|RWWG|WGWW
Qirg'iziston:0|RYRR|WRWW
Kolumbiya:0|YNNR|NYNN
Urugvay:0|SKKK|WSWW
Chexiya:0|RWBR|WBWW
Janubiy Afrika:0|YGGY|GYWG
Bosniya va Gersegovina:0|BWBB|WBWW
Kanada:0|RWRR|WRWW
Qatar:0|MWMM|WMWW
Shveytsariya:0|RWWR|WRRW
Gaiti:0|BRBB|WBWW
Shotlandiya:0|NWWN|WNWW
Paragvay:0|RWBBstripes|NWNN
Kyurasao:0|BYBB|YBBY
Ekvador:0|YNNR|NYNN
Kot-d'Ivuar:0|OWOO|WGWW
Shvetsiya:0|YBBY|BYBB
Tunis:0|RWRR|WRWW
Belgiya:0|RKRR|SWSS
Misr:0|RWKK|WKWW
Yangi Zelandiya:0|WKWW|KWKK
Kabo-Verde:0|BWBB|WBWW
Iroq:0|GWGG|WGWW
Norvegiya:0|RNWN|WNWW
Jazoir:0|WGWW|GWGG
Avstriya:0|RWWR|KTKK
Iordaniya:0|WRWW|RWRR
Kongo DR:0|SRSS|WSWW
Gana:0|WKWW|RYRR
Panama:0|RWRR|WRWW`;
const h32=t=>{let r=2166136261;for(const c of t)r=Math.imul(r^c.charCodeAt(0),16777619)>>>0;return r};
const mk=(s,id)=>({id,shirt:C[s[0]],trim:C[s[1]],shorts:C[s[2]],socks:C[s[3]],...(s.length>4?{pat:s.slice(4)==="diag"?"sash":s.slice(4)}:{})});
const KT=new Map(),LV={};
for(const l of RAW.split("\n")){const i=l.indexOf(":"),n=l.slice(0,i),[c,a,b]=l.slice(i+1).split("|"),k="c"+h32(n).toString(36);if(+c)LV[n]=+c;KT.set(n,[mk(a,k+"h"),mk(b,k+"a")])}
const WHITE={id:"cw",shirt:C.W,trim:C.N,shorts:C.N,socks:C.W},BLACK={id:"ck",shirt:C.K,trim:C.W,shorts:C.K,socks:C.K},GREEN={id:"cg",shirt:"#19c26b",trim:C.W,shorts:"#19c26b",socks:"#19c26b"};
/* klubning uy va mehmon formasi (yoshlar ligasidagi to'qima klublarga ham barqaror forma) */
export function kits(n){let k=KT.get(n);if(!k){const h=h32(n),a=OPP_KITS[h%OPP_KITS.length];k=[{...a,id:"c"+h.toString(36)+"h"},rgbd(a.shirt,C.W)<150?BLACK:WHITE];KT.set(n,k)}return k}
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]};
export function rgbd(a,b){const x=rgb(a),y=rgb(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])}
/* maydonda uzoqdan ko'rinadigan rang: naqshli formada ikki rang aralashadi */
const mix=k=>{const w={stripes:.5,hoops:.5,half:.5,check:.5,slv:.2,mid:.2,sash:.15,band:.12,pin:.12}[k.pat]||0;if(!w)return k.shirt;const a=rgb(k.shirt),b=rgb(k.trim);return"#"+a.map((v,i)=>Math.round(v*(1-w)+b[i]*w).toString(16).padStart(2,"0")).join("")};
export const clash=(a,b)=>rgbd(a.shirt,b.shirt)<135||rgbd(mix(a),mix(b))<115;
/* mezbon o'z formasida, mehmon to'qnashmaydigan formada chiqadi */
export function against(host,name,first){const c=[...(first?[first]:[]),...kits(name),WHITE,BLACK,GREEN];return c.find(k=>!clash(host,k))||c.reduce((a,b)=>rgbd(mix(host),mix(b))>rgbd(mix(host),mix(a))?b:a)}
export const farthest=(list,...ks)=>list.reduce((a,b)=>{const f=k=>Math.min(...ks.map(q=>rgbd(k.shirt,mix(q))));return f(b)>f(a)?b:a});
/* yirik naqshda ikkala rang ham ko'rinadi: ikki formaning eng yaqin ranglari orasidagi farq */
const cols=k=>/^(stripes|hoops|half|check)$/.test(k.pat||"")?[k.shirt,k.trim]:[k.shirt];
export const farq=(a,b)=>Math.min(...cols(a).flatMap(x=>cols(b).map(y=>rgbd(x,y))));
export const level=n=>LV[n]||0;
/* forma rasmi (menyu uchun) */
let uid=0;const SH="M13 2 L4 7 L1 16 L8 19 L10 15 L10 34 L30 34 L30 15 L32 19 L39 16 L36 7 L27 2 Q20 8 13 2Z";
export function patSvg(k){const t=k.trim,r=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;let s="";
switch(k.pat){case"stripes":s=[12,20,28].map(x=>r(x-2,0,4,40)).join("");break;case"hoops":s=[11,19,27].map(y=>r(0,y,40,4)).join("");break;case"pin":s=[11,15,19,23,27].map(x=>r(x,0,1,40)).join("");break;case"band":s=r(10,13,20,5);break;case"half":s=r(20,0,20,40);break;case"slv":s='<path d="M13 2L4 7L1 16L8 19L10 15Z"/><path d="M27 2L36 7L39 16L32 19L30 15Z"/>';break;case"mid":s=r(16,0,8,40);break;case"sash":s='<polygon points="8,8 16,6 34,30 28,34"/>';break;case"chevron":s='<path d="M10 14L20 20L30 14V19L20 25L10 19Z"/>';break;case"check":for(let y=0;y<9;y++)for(let x=0;x<10;x++)if((x+y)%2)s+=r(x*4,y*4,4,4)}
return s?`<g fill="${t}">${s}</g>`:""}
export function shirt(k,w=64){const i="ks"+ ++uid;return`<svg class="kshirt" viewBox="0 0 40 36" width="${w}" height="${w*.9}" aria-hidden="true"><defs><clipPath id="${i}"><path d="${SH}"/></clipPath></defs><path d="${SH}" fill="${k.shirt}"/><g clip-path="url(#${i})">${patSvg(k)}</g><path d="M13 2 Q20 8 27 2" fill="none" stroke="${k.trim}" stroke-width="2.2"/><path d="${SH}" fill="none" stroke="rgba(0,0,0,.35)"/></svg>`}
/* futbolchining o'z xarakteri: umumiy kuchi o'zgarmaydi, tezlik/zarba/pas/dribling/himoya nisbati haqiqiydagidek */
export function shape(p,v){if(!p.a||!p.a.length)return null;const r=p.r||80,k=(i,c)=>Math.max(.14,Math.min(.98,(v+(p.a[i]-r)*.75)/100+c));return{pace:k(0,.03),sho:k(1,.03),pas:k(2,.02),dri:k(3,.02),def:k(4,.03)}}
