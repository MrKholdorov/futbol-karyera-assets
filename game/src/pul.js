/* Coin: to'lovni faqat Google Play qabul qiladi (ilova ichida, Digital Goods API). Oddiy saytda do'kon topilmaydi va tugma "Tez kunda" bo'lib turadi.
   Hisob serverda: chekni server Google'dan tekshiradi va har chekka bir marta coin beradi, sarflashda narxni ham server aytadi.
   meta.gc faqat ekranda ko'rsatish uchun oxirgi balans */
import"./main.js";import*as S from"./store.js";import*as HM from"./hamyon.js";import{rpc,xarid}from"./net.js";
const PLAY="https://play.google.com/billing";
export const PACKS=[{id:"tanga_500",n:500},{id:"tanga_1200",n:1200},{id:"tanga_3000",n:3000},{id:"tanga_7000",n:7000}],START={id:"boshlangich",n:1000};
const ALL=[...PACKS,START];/* boshlang'ich to'plam ichidagi narsalar va sotib olingan buyumlarni dokon.js beradi */let extra=()=>{},give=()=>{};
export const gold=()=>S.getMeta().gc|0;
let play=null,busy=false,chala=false;const price={},val={};
/* eng kichik to'plamga nisbatan shu pulga necha foiz ko'p coin: do'kondagi haqiqiy narxdan */
export const foyda=p=>{const a=val[PACKS[0].id],b=val[p.id];if(!(a>0&&b>0))return 0;const f=Math.floor((p.n/b)/(PACKS[0].n/a)*100-100);return f>=5?f:0};
export const narx=id=>price[id]||"",bor=()=>PACKS.some(p=>price[p.id]);
/* server javobini telefonga o'tkazish: balans, olingan buyumlar, boshlang'ich to'plam */
function qabul(r){const m=S.getMeta(),eski=m.gc|0;m.gc=r.bal|0;if(r.bsh&&!m.bsh)extra();for(const i of r.items||[])give(i);S.saveMeta();window.__ctx.refreshCoins();return eski!==m.gc}
async function yig(){for(const o of HM.eski()){await rpc("fk_w_merge",{p_from:o,p_to:HM.och()});HM.tushir(o)}}
/* balansni serverdan olish */
export async function sync(){if(busy)return;const w=HM.bor();if(!w){if(gold()){const m=S.getMeta();m.gc=0;S.saveMeta();window.__ctx.refreshCoins()}return}try{await yig();if(busy)return;const r=await rpc("fk_w_get",{p_w:w});if(!busy&&qabul(r))document.dispatchEvent(new Event("fk-dokon"))}catch{}}
/* coinga olish. Qaytaradi: "" - olindi, "low" - yetmaydi, "price" - narx boshqa, "net" - aloqa yo'q */
export async function spend(item,max){if(busy)return"busy";const w=HM.bor();if(!w){await sync();return"low"}busy=true;try{await yig();const r=await rpc("fk_w_spend",{p_w:w,p_item:item,p_max:max});qabul(r);return r.ok?"":r.e}catch{/* javob yo'qolgan bo'lishi mumkin: keyingi sinxronda buyum baribir keladi */setTimeout(sync,4e3);return"net"}finally{busy=false}}
/* bosilgan tugma javob kelguncha o'chib turadi */
export const kut=act=>{const b=document.querySelector(`#modal [data-act="${act}"]`);if(busy||b&&b.disabled)return false;if(b){b.disabled=true;b.textContent="Kuting..."}return true};
export function xato(e,again){const X=window.__ctx;if(e==="busy")return;if(e==="low"){X.closeModal();return again&&again()}X.closeModal();e==="net"?X.toast("Serverga ulanib bo'lmadi","Coin hisobi serverda turadi, internet kerak"):X.toast("Narx boshqa chiqdi","Telefon sanasi to'g'riligini tekshiring")}
async function done(id,t){const r=await xarid({w:HM.och(),sku:id,t});qabul(r);/* server Google'da yopa olmagan bo'lsa */if(!r.c)try{await play.consume(t)}catch{chala=true}return r.n|0}
export async function buy(id){if(busy||!play||!price[id])return 0;busy=true;try{HM.och();
const r=await new PaymentRequest([{supportedMethods:PLAY,data:{sku:id}}],{total:{label:"Total",amount:{currency:"USD",value:"0"}}}).show(),t=r.details&&r.details.purchaseToken;let n=0;
try{n=await done(id,t)}catch{chala=true}try{await r.complete(n?"success":"fail")}catch{}return n}catch{return 0}finally{busy=false}}
/* oldingi safar yakunlanmay qolgan to'lovlar */
async function rest(){if(busy||!play)return;busy=true;let n=0;try{chala=false;for(const p of await play.listPurchases()||[])if(ALL.some(x=>x.id===p.itemId))try{n+=await done(p.itemId,p.purchaseToken)}catch{chala=true}}catch{chala=true}finally{busy=false}if(n){document.dispatchEvent(new Event("fk-dokon"));window.__ctx.toast("Xarid yakunlandi","Coinlar hisobingizda",n,1)}}
const qayta=async()=>{if(document.hidden)return;await sync();if(chala)await rest()};
export async function init(f,g){if(f)extra=f;if(g)give=g;addEventListener("online",qayta);document.addEventListener("visibilitychange",qayta);await sync();if(!("getDigitalGoodsService"in window)||!window.PaymentRequest)return;try{play=await window.getDigitalGoodsService(PLAY);const L=await play.getDetails(ALL.map(p=>p.id));await rest();
/* server chekni tekshira olmaydigan holatda bo'lsa, sotuv ochilmaydi: pul yechilib, coin kelmay qolmasin */if(!(await xarid()).ok)return;
for(const d of L)if(+d.price.value>0)val[d.itemId]=+d.price.value,price[d.itemId]=new Intl.NumberFormat(navigator.language,{style:"currency",currency:d.price.currency}).format(d.price.value)}catch{}if(bor()||price[START.id])document.dispatchEvent(new Event("fk-dokon"))}
