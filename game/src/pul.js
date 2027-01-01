/* Coin sotuvi: to'lovni faqat Google Play qabul qiladi (ilova ichida, Digital Goods API). Oddiy saytda do'kon topilmaydi va tugma "Tez kunda" bo'lib turadi.
   Har to'lovning belgisi (token) avval yoziladi, keyin "ishlatiladi": aloqa uzilsa ham coin yo'qolmaydi va ikki marta berilmaydi */
import"./main.js";import*as S from"./store.js";
const PLAY="https://play.google.com/billing",KEY="fk-tq";
export const PACKS=[{id:"tanga_500",n:500},{id:"tanga_1200",n:1200},{id:"tanga_3000",n:3000},{id:"tanga_7000",n:7000}],START={id:"boshlangich",n:1000};
const ALL=[...PACKS,START];/* boshlang'ich to'plam ichidagi narsalarni dokon.js beradi */let extra=()=>{};
/* coin: faqat sotib olinadi, o'yin uni hech qayerda sovg'a qilmaydi. meta.gc da turadi, meta.coins esa token */
export const gold=()=>S.getMeta().gc|0,addGold=n=>{const m=S.getMeta();m.gc=(m.gc|0)+n;S.saveMeta()};
let play=null,busy=false;const price={},val={};
/* eng kichik to'plamga nisbatan shu pulga necha foiz ko'p coin: do'kondagi haqiqiy narxdan */
export const foyda=p=>{const a=val[PACKS[0].id],b=val[p.id];if(!(a>0&&b>0))return 0;const f=Math.floor((p.n/b)/(PACKS[0].n/a)*100-100);return f>=5?f:0};
export const narx=id=>price[id]||"",bor=()=>PACKS.some(p=>price[p.id]);
const seen=()=>{try{const a=JSON.parse(localStorage.getItem(KEY));return Array.isArray(a)?a:[]}catch{return[]}};
/* qaytaradi: shu token uchun hozir berilgan coin (oldin berilgan bo'lsa 0) */
function grant(id,t){const p=ALL.find(x=>x.id===id),L=seen();if(!p||!t||L.includes(t))return 0;localStorage.setItem(KEY,JSON.stringify([...L,t].slice(-200)));addGold(p.n);if(p===START)extra();S.saveMeta();window.__ctx.refreshCoins();return p.n}
async function done(id,t){const n=grant(id,t);/* "ishlatish" Google uchun tasdiq ham. O'tmasa, keyingi ochilishda qayta uriniladi */try{await play.consume(t)}catch{}return n}
export async function buy(id){if(busy||!play||!price[id])return 0;busy=true;try{
const r=await new PaymentRequest([{supportedMethods:PLAY,data:{sku:id}}],{total:{label:"Total",amount:{currency:"USD",value:"0"}}}).show(),t=r.details&&r.details.purchaseToken;let n=0;
try{n=await done(id,t)}catch{}try{await r.complete(n?"success":"fail")}catch{}return n}catch{return 0}finally{busy=false}}
/* oldingi safar yakunlanmay qolgan to'lovlar */
async function rest(){let n=0;for(const p of await play.listPurchases()||[])if(ALL.some(x=>x.id===p.itemId))n+=await done(p.itemId,p.purchaseToken);if(n)window.__ctx.toast("Xarid yakunlandi","Coinlar hisobingizda",n,1)}
export async function init(f){if(f)extra=f;if(!("getDigitalGoodsService"in window)||!window.PaymentRequest)return;try{play=await window.getDigitalGoodsService(PLAY);for(const d of await play.getDetails(ALL.map(p=>p.id)))if(+d.price.value>0)val[d.itemId]=+d.price.value,price[d.itemId]=new Intl.NumberFormat(navigator.language,{style:"currency",currency:d.price.currency}).format(d.price.value);await rest()}catch{}if(bor()||price[START.id])document.dispatchEvent(new Event("fk-dokon"))}
