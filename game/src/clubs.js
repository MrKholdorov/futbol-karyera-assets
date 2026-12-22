import{OPP_KITS}from"./characters.js";
/* W oq, K qora, R qizil, B ko'k, N to'q ko'k, Y sariq, G yashil, S havorang, M bordo, O to'q sariq, P siyohrang, E kulrang, D to'q qizil, F to'q yashil, T feruza */
const C={W:"#f4f5f7",K:"#16181d",R:"#d5152b",B:"#1c50c4",N:"#15224f",Y:"#ffd41c",G:"#0f9150",S:"#79bdee",M:"#7c1836",O:"#f26a1f",P:"#5d2c92",E:"#8f98a8",D:"#a5121f",F:"#0c5138",T:"#1fb5b0",V:"#c9a24a",I:"#f4a6c0"};
/* klub: daraja | uy formasi | mehmon formasi. Forma: ko'ylak, bezak, shorti, paypoq, naqsh */
const RAW=`Neftchi:0|YKWWstripes|WGWW
Paxtakor:0|NYWN|YNNY
Navbahor:0|BWWB|WBBW
Nasaf:0|BOOK|WBWW
Lokomotiv:0|RWWR|WRRW
OKMK:0|WYYK|YKKY
Buxoro:0|NSWN|WNNW
Qizilqum:0|RKWRpin|WRRW
Dinamo:0|WBBW|BWWB
So'g'diyona:0|WKBWstripes|BWWB
Andijon:0|RWWR|WRRW
Surxon:0|YNNY|NYYN
Xorazm:0|WBBW|BWWB
Bunyodkor:0|NBWN|WNBW
Qo'qon-1912:0|BWWB|WBBW
Mash'al:0|BKWKstripes|WBBW
Arsenal:88|RWWWslv|YNNY
Manchester City:87|SWWS|KYKK
Liverpool:86|RWRR|WRKW
Brentford:78|RWKKstripes|SNNS
Brighton:80|BWBWstripes|YBYY
Leeds United:76|WBWW|YBBY
Chelsea:85|BWBW|WBWW
Bournemouth:79|RKKKstripes|WNWW
Newcastle United:82|KWKKstripes|GWGG
Hull City:72|OKKOstripes|WKWW
Tottenham Hotspur:81|WNNW|NYNN
Aston Villa:82|MSWSslv|WMMW
Everton:78|BWWW|YNNY
Coventry City:73|SWSS|KSKK
Nottingham Forest:79|RWWR|WRWW
Fulham:78|WKKW|RWRR
Sunderland:77|RWKKstripes|NRNN
Ipswich Town:73|BWWB|OKKO
Manchester United:83|RKWK|WRKW
Crystal Palace:80|BRBBstripes|YBBY
Barcelona:90|MBNNstripes|YBBY
Real Madrid:90|WVWW|NVNN
Atlético Madrid:86|RWBRstripes|NRNN
Real Betis:81|GWWGstripes|KGKK
Sevilla:78|WRWK|RWRR
Villarreal:82|YBYY|NYNN
Athletic Club:82|RWKKstripes|NRNN
Real Sociedad:80|BWWBstripes|KEKK
Alavés:75|BWBWstripes|KBKK
Racing Santander:73|WGKK|GWGG
Osasuna:77|RNNN|WRWW
Deportivo:74|BWBBstripes|WBWW
Rayo Vallecano:77|WRWWsash|KRKKsash
Espanyol:76|BWBBstripes|RWRR
Valencia:77|WKKW|OKOO
Celta Vigo:78|SRWS|KSKK
Levante:74|BDBBstripes|WBWW
Getafe:75|BWBB|RWRR
Elche:74|WGWWband|GWGG
Málaga:72|SWWSstripes|PWPP
Lazio:80|SWWW|KSKK
AS Roma:83|MOMK|WMWW
Internazionale:87|BKKKstripes|WBWW
AC Milan:84|RKWKstripes|WRWW
Como:81|BWBB|WBWW
Frosinone:72|YBBY|WYWW
Juventus:84|WKWWstripes|YKKY
Bologna:80|RNWNstripes|WRWW
Napoli:86|SWWS|WSWW
Atalanta:82|BKKKstripes|WBWW
Genoa:75|DNNNhalf|WRWW
Cagliari:74|DNNNhalf|WNWW
Torino:76|MWWM|WMWW
Monza:73|RWRRmid|WRWW
Lecce:73|YRBYstripes|WYWW
Fiorentina:79|PWPP|WPWW
Sassuolo:75|GKKKstripes|WGWW
Venezia:73|KOKK|WGWW
Udinese:76|WKWWstripes|YBBY
Parma:74|WKWW|YBBY
Borussia Dortmund:84|YKKY|KYKK
Bayern Munich:90|RWRR|WRWW
Bayer Leverkusen:84|KRKK|WRWW
Freiburg:78|RWWW|WKWW
RB Leipzig:82|WRRW|NRNN
Eintracht Frankfurt:80|KRKKstripes|WKWW
Werder Bremen:76|GWWG|WGWW
Elversberg:71|WKKW|KWKK
Augsburg:75|WRGW|GRGG
VfB Stuttgart:81|WRWWband|RWRR
Cologne:75|WRRR|RWWR
Mainz:77|RWWR|WRWW
Hamburg SV:75|WBRB|BWBB
Paderborn 07:71|BKKB|WBWW
Hoffenheim:78|BWBB|WBWW
Schalke 04:74|BWWB|WBWW
Union Berlin:75|RYWR|WRWW
Borussia Mönchengladbach:76|WGWW|GKGG
Paris Saint-Germain:91|NRNNmid|WRWW
Marseille:82|WSWS|NSNN
Paris FC:76|NSNN|WNWW
Lyon:80|WBWWmid|KRKK
AS Monaco:81|RWRRdiag|KVKK
Lille:80|RNNR|WRWW
Brest:75|RWWR|WRWW
Lens:79|YRKR|KYKK
Nice:77|RKKKstripes|WRWW
Stade Rennais:79|RKKK|WKWW
Lorient:73|OKKO|WOWW
Toulouse:75|PWPP|WPWW
Le Mans:69|RYRR|WRWW
Troyes:70|BWBB|WBWW
Strasbourg:79|SWWS|KSKK
Auxerre:72|WBWW|BWBB
Angers:71|KWKKstripes|WKWW
Le Havre AC:71|SNNS|WSWW
Galatasaray:83|ORRRhalf|WRWW
Trabzonspor:79|MSMMstripes|WMWW
Amed SFK:70|GRGG|WGWW
Besiktas:79|WKKW|KWKK
Kasimpasa:70|NWNN|WNWW
Fenerbahce:82|YNNYstripes|WNWW
Basaksehir:76|OBOO|NONN
Kocaelispor:70|GKKGstripes|WGWW
Rizespor:71|GBGG|WGWW
Goztepe:74|YRRYstripes|WRWW
Çorum FK:69|RKRR|WRWW
Genclerbirligi:70|RKKRhalf|WRWW
Erzurum BB:68|BWBB|WBWW
Konyaspor:71|GWGG|WGWW
Alanyaspor:71|OGOO|WGWW
Samsunspor:74|RWRR|WRWW
Gaziantep FK:71|RKRRstripes|WKWW
Eyupspor:70|PYPP|WPWW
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
export const level=n=>LV[n]||0;
/* forma rasmi (menyu uchun) */
let uid=0;const SH="M13 2 L4 7 L1 16 L8 19 L10 15 L10 34 L30 34 L30 15 L32 19 L39 16 L36 7 L27 2 Q20 8 13 2Z";
export function patSvg(k){const t=k.trim,r=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;let s="";
switch(k.pat){case"stripes":s=[12,20,28].map(x=>r(x-2,0,4,40)).join("");break;case"hoops":s=[11,19,27].map(y=>r(0,y,40,4)).join("");break;case"pin":s=[11,15,19,23,27].map(x=>r(x,0,1,40)).join("");break;case"band":s=r(10,13,20,5);break;case"half":s=r(20,0,20,40);break;case"slv":s='<path d="M13 2L4 7L1 16L8 19L10 15Z"/><path d="M27 2L36 7L39 16L32 19L30 15Z"/>';break;case"mid":s=r(16,0,8,40);break;case"sash":s='<polygon points="8,8 16,6 34,30 28,34"/>';break;case"chevron":s='<path d="M10 14L20 20L30 14V19L20 25L10 19Z"/>';break;case"check":for(let y=0;y<9;y++)for(let x=0;x<10;x++)if((x+y)%2)s+=r(x*4,y*4,4,4)}
return s?`<g fill="${t}">${s}</g>`:""}
export function shirt(k,w=64){const i="ks"+ ++uid;return`<svg class="kshirt" viewBox="0 0 40 36" width="${w}" height="${w*.9}" aria-hidden="true"><defs><clipPath id="${i}"><path d="${SH}"/></clipPath></defs><path d="${SH}" fill="${k.shirt}"/><g clip-path="url(#${i})">${patSvg(k)}</g><path d="M13 2 Q20 8 27 2" fill="none" stroke="${k.trim}" stroke-width="2.2"/><path d="${SH}" fill="none" stroke="rgba(0,0,0,.35)"/></svg>`}
/* futbolchining o'z xarakteri: umumiy kuchi o'zgarmaydi, tezlik/zarba/pas/dribling/himoya nisbati haqiqiydagidek */
export function shape(p,v){if(!p.a||!p.a.length)return null;const r=p.r||80,k=(i,c)=>Math.max(.14,Math.min(.98,(v+(p.a[i]-r)*.75)/100+c));return{pace:k(0,.03),sho:k(1,.03),pas:k(2,.02),dri:k(3,.02),def:k(4,.03)}}
