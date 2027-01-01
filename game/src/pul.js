/* Daromad qatlami: ixtiyoriy reklama (Yandex Games) va oltin yo'l xaridi (Yandex Games yoki Play Market).
   Do'kon topilmasa (oddiy sayt), reklama tugmasi chizilmaydi va xarid "tez kunda" bo'lib turadi. Faqat bezak sotiladi, kuch emas */
import"./main.js";import*as S from"./store.js";import{applyVolume,sfx}from"./audio.js";
const X=()=>window.__ctx,PLAY="https://play.google.com/billing",ID="oltin_yol",MAX=10,KEY="fk-rk";
let Y=null,pay=null,play=null,item=null,GV=null,busy=false;
const mon=()=>{const d=new Date;return d.getFullYear()*12+d.getMonth()},day=()=>new Date().toDateString();
const cnt=()=>{try{const o=JSON.parse(localStorage.getItem(KEY));return o&&o.d===day()?o.n|0:0}catch{return 0}},inc=()=>{try{localStorage.setItem(KEY,JSON.stringify({d:day(),n:cnt()+1}))}catch{}};
/* ---------- reklama: faqat o'yinchi tugmani bosganda ---------- */
export const canAd=()=>!!(Y&&Y.adv&&Y.adv.showRewardedVideo)&&cnt()<MAX;
export const adBtn=n=>n>0&&canAd()?`<button class="btn ghost rkb" data-act="rk" data-v="${n|0}">Reklama ko'rib yana +${n|0} tanga</button>`:"";
function mute(on){const c=window.__cfg=window.__cfg||{};if(on){if(mute.on)return;mute.on=1;mute.v=c.vol;c.vol=0}else{if(!mute.on)return;mute.on=0;if(mute.v===undefined)delete c.vol;else c.vol=mute.v}try{applyVolume()}catch{}}
export function ad(){return new Promise(ok=>{if(busy||!canAd())return ok(false);busy=true;let won=false,end=false;const fin=()=>{if(end)return;end=true;busy=false;mute(false);ok(won)};
try{Y.adv.showRewardedVideo({callbacks:{onOpen:()=>mute(true),onRewarded:()=>{won=true},onClose:fin,onError:fin}})}catch{fin()}})}
async function watch(v){const n=Math.min(500,v|0),b=document.querySelector(".rkb");if(!b||b.disabled||!(n>0))return;b.disabled=true;if(await ad()){inc();S.addCoins(n);X().refreshCoins();sfx.reward();X().toast("Rahmat!","Reklama sovg'asi",n);b.remove();if(document.querySelector("#modal .rkd"))X().closeModal()}else{b.disabled=false;X().toast("Reklama ochilmadi","Birozdan keyin qayta urinib ko'ring")}}
/* kunlik sovg'adan keyingi taklif */
export function offer(n){if(!canAd())return false;X().dialog(`<div class="rkd"><h2>+${n} tanga olindi</h2><p style="margin:8px 0 14px">Qisqa reklama ko'rsangiz, yana shuncha tanga beriladi.</p><div class="btnrow">${adBtn(n)}<button class="btn" data-act="rk-x">Davom etish</button></div></div>`);return true}
/* ---------- oltin yo'l xaridi ---------- */
export const shop=()=>item;
/* Yandex: xarid oy tugaguncha "ishlatilmagan" turadi, shunda boshqa qurilmada ham tiklanadi. Keyingi oyda yopiladi */
async function yList(){for(const p of await pay.getPurchases()||[]){if(p.productID!==ID)continue;const k=+p.developerPayload||mon();if(k<mon()){if(!GV.had(k)&&!GV.give(mon()))continue;await pay.consumePurchase(p.purchaseToken)}else GV.give(k)}}
/* Play: bir martalik xarid darhol "ishlatiladi", bu uni Google uchun tasdiqlaydi ham. Bir oyga ikkinchi marta olinsa, tasdiqlanmaydi va Google pulni qaytaradi */
async function pDone(t){if(!GV.give(mon()))return false;await play.consume(t);return true}
export async function buy(){if(busy||!item)return false;busy=true;try{
if(pay){await yList();if(GV.on())return true;const k=mon();await pay.purchase({id:ID,developerPayload:String(k)});return GV.give(k)||GV.on()}
const r=await new PaymentRequest([{supportedMethods:PLAY,data:{sku:ID}}],{total:{label:"Total",amount:{currency:"USD",value:"0"}}}).show();let ok=false;try{ok=await pDone(r.details.purchaseToken)}catch{ok=GV.on()}await r.complete(ok?"success":"fail");return ok}catch{return false}finally{busy=false}}
/* ---------- do'konni topish ---------- */
async function yandex(){if(!window.YaGames)return;Y=await window.YaGames.init();try{Y.features.LoadingAPI.ready()}catch{}try{const q=await Y.getPayments(),c=(await q.getCatalog()).find(x=>x.id===ID);pay=q;if(c)item={price:c.price};await yList()}catch{}}
async function google(){if(Y||!("getDigitalGoodsService"in window)||!window.PaymentRequest)return;play=await window.getDigitalGoodsService(PLAY);const d=(await play.getDetails([ID]))[0];if(d)item={price:new Intl.NumberFormat(navigator.language,{style:"currency",currency:d.price.currency}).format(d.price.value)};for(const p of await play.listPurchases())if(p.itemId===ID)await pDone(p.purchaseToken)}
export async function init(g){GV=g;Object.assign(window.__game.A,{rk:watch,"rk-x":()=>X().closeModal()});try{await yandex()}catch{}try{await google()}catch{}if(item||Y)document.dispatchEvent(new Event("fk-dokon"))}
