/* Har maydonning o'z o'yin uslubi bor. Sardor jamoasi uni to'liq, qolgan uchta jamoa yumshoqroq ko'rsatadi.
   n - nomi, d - nima qiladi, y - qanday yengiladi. Sonlar kochasim.js dagi qarorlarga qo'shiladi:
   tz oldinga pas va yugurish, fn fint, uz uzoqdan zarba, dv devor orqali pas, ps birinchi teginishda pas,
   kf/kn darvozabonning uzoq va yaqin zarbalarga yetishi, kl/kh past va baland to'pga yetishi, al - o'yin davomida almashadi */
export const USL={
hovli:{n:"Qarshi hujum",d:"To'pni olishi bilan qanotdan uchadi",y:"To'pni yo'qotsangiz, darhol orqaga qayting. Oldinga chiqqanida orqasi ochiq qoladi",sty:"count",tz:1,ps:.3},
maktab:{n:"Zich himoya",d:"Hammasi darvoza oldida turadi",y:"Yaqindan o'tolmaysiz. Uzoqdan burchakka teping: darvozaboni uzoq zarbada kechikadi",sty:"block",hm:1,kf:-.24,fn:-.4},
bozor:{n:"Temir darvozabon",d:"Uzoq zarbalarning deyarli hammasini oladi",y:"Uzoqdan tepmang. Pas bilan yaqinlashing: ikki qadamdan yetolmaydi",sty:"bal",kf:.3,kn:-.2},
koprik:{n:"Fintchi",d:"To'pni bermaydi, fint ustiga fint qiladi",y:"Darrov tashlanmang. PAS ni ushlab, yonida turing va fint tugaganda oling",sty:"poss",fn:1,ps:-.25},
tom:{n:"Uzoqdan zarba",d:"Darvozani ko'rsa, uzoqdan ham tepadi",y:"Unga joy bermang, darrov yaqinlashing. Qaytgan to'pga birinchi yeting",sty:"bal",uz:1},
qala:{n:"Bosim",d:"Butun maydonda ikki kishilashib quvadi",y:"To'pni uzoq ushlamang. Tez pas bering: orqasida katta bo'sh joy bor",sty:"press",pr:1},
qor:{n:"Devor ustasi",d:"To'pni devordan o'tkazib, yoningizdan chiqadi",y:"Devor bo'yida yonidan emas, oldidan to'sing. Uni maydon o'rtasiga suring",sty:"bal",dv:1,tz:.25},
rasta:{n:"Chaqqon qo'l",d:"Darvozaboni past to'pni oladi va darhol oldinga uzatadi",y:"Baland teping yoki ustidan oshiring. Zarbadan keyin himoyaga qayting",sty:"count",kl:.26,kh:-.24,tz:.5,qt:1},
metro:{n:"Ming qiyofa",d:"O'yin davomida uslubini almashtiradi",y:"Ekrandagi yozuvni kuzating: uslubi almashsa, o'yiningizni ham almashtiring",sty:"bal",al:["hovli","koprik","tom","qala","qor"]},
plyaj:{n:"Bir tegish",d:"To'pni ushlab turmaydi, birinchi teginishda uzatadi",y:"To'p ketidan quvmang. Pas yo'lini to'sib turing va o'rtada oling",sty:"poss",ps:1,uz:.35}};
const F=["hm","tz","fn","uz","dv","ps","kf","kn","kl","kh","pr","qt"];
/* o'yin uchun nusxa: k - kuchi (0..1) */
export const uslub=(id,k)=>{const u=USL[id];if(!u)return null;const r={id,n:u.n,sty:u.sty,k};for(const f of F)r[f]=(u[f]||0)*k;if(u.al&&k>.9)r.al=u.al;return r};
export const kuchi=k=>k===3?1:.45;
