# Futbol Karyera: ish xotirasi

Shu faylni birinchi o'qing. Quyida yozilganini koddan qayta qidirmang. Har nashrdan keyin yangilang.
Foydalanuvchiga javob: o'zbekcha, qisqa. Bu ombor ochiq: shaxsiy ma'lumot, kalit va parol yozilmaydi.

## Loyiha
- Three.js + Vite, landshaft veb-o'yin: https://futbol-karyera.vercel.app
- `game/src/` nashr qilingan manba, `game/files.json` fayllar ro'yxati: [ombordagi yo'l, loyihadagi yo'l, sha1].
- Nashr: manba shu omborga push qilinadi, Vercel `mc.mjs` orqali aniq commit va sha1 bo'yicha yuklab yig'adi. Keyin saytdagi `index-*.js` nomi mahalliy yig'ma bilan solishtiriladi.
- `sw.js` keshi URL bo'yicha: o'zgargan rasm yoki ovozga yangi fayl nomi beriladi.

## Asosiy fayllar (game/src)
| Fayl | Vazifasi |
|---|---|
| sim.js | O'yin mantig'i, brauzersiz (Node) ishlaydi: AI, to'p, darvozabon, standart vaziyatlar |
| match3d.js | Sahna, kamera, tugmalar, `events()` xabar va ovozlar, `react()` imo-ishoralar |
| mocap.js | Skelet va pozalar: yozilgan kliplar + kod. `foot()` oyoq balandligi, `write()` suyaklarga yozish |
| moves.js | Start, to'xtash, burilish, yonga yurish, turtki va yiqilish |
| fint.js | Fintlar: oyoq-to'p tegish yo'llari (`S` jadvali), qadam fazasi, gavda. feet.js shu yo'llarni IK bilan bajaradi |
| nishon.js | Gol nishonlashlari (`KINDS`), quchoqlash, yugurishdagi imo-ishora |
| feet.js | Tayanch oyoqni yerda ushlash, oyoqni to'pga yetkazish (IK) |
| aksh.js | Boshda o'ynash, zarba va pas turlari, darvozabon pozalari |
| uslub.js | Shaxsiy yugurish uslubi, charchoq, imo-ishoralar |
| coach.js | Sxemalar, almashtirish, penalti seriyasi |
| net.js | Onlayn. Yangi hodisa nomi `EV` ga, holatlar `CU`/`AC` oxiriga qo'shiladi |
| kamera.js, var.js, yonsudya.js, tribuna.js, comm.js, tahlil.js | Takror, VAR, yon hakam, tribuna ovozi, sharh, statistika |

Tekshirish uchun: `window.__mt()` joriy o'yin, `.sim` mantiq. `phase`: play / set / dead.

## Qilingan ishlar
- 0.9.22: yon hakamlar bayroq bilan, VAR, tribuna ovozlari.
- 0.9.23: qaytgan to'p uchun kurash (`crs`, `box`), tegib burilgan zarba, chiziqdan olib chiqish, himoya chizig'i, qabul sifati (`trap`, `heavy`), qoqilish, ustunlik (`advt`), havo kurashi.
- 0.9.24: darvozabon turi `p.kp` (0 oldinga chiqadi, 1 chiziqda, 2 oshirmalarga chiqadi) va ishonchi `p.cf`; burchakda juftlik (`pair`, `p.mk`, `p.jb`); uzluksiz aut va jarima (`quick`, `s.qk`, "cut" hodisasida `q`); uzoq aut (`doThrow(p,m,1)`). Uzluksiz aut va jarima onlayn o'yinda (`duo`) o'chiq.
- 0.9.25: 11 fint qayta yozildi (oyoq-to'p o'rtacha masofasi: qadam 27->5 sm, ruletka 21->5, elastiko 29->11); nishonlashlar qayta yozildi (slide va robot oldin havoda qotib qolardi), 3 ta yangi: sky, punch, heart; gol muallifi 11 m gacha yuguradi, kamera u bilan yuradi.

## Muvozanat me'yori (AI ga qarshi AI, bir o'yinda)
Gol 2,6-3,2; zarba 16-17; burchakdan gol 0,3; pas aniqligi 67-70%; qo'pollik ~2.
Odam g'alabasi (sinov boti, 24 o'yin): oson 12, o'rta 5, qiyin 0-1. Bu kichik tanlama, taxminiy.
Kuch koeffitsiyentlarini ismli va ismsiz jamoalarda alohida tekshiring: natija farq qiladi.

## Keyingi reja: harakatlar aniqligi (taklif qilingan, hali boshlanmagan)
Oyoqni yerda ushlash va to'pga yetkazish feet.js da qisman bor; oddiy yugurish, pas va zarbada qancha sirpanish qolgani hali o'lchanmagan. Fintlarda 2-band bajarilgan.
1. Oyoq yerda sirpanmasin
2. Oyoq to'pga aniq tegsin, tayanch oyoq to'p yonida
3. Burilish va to'xtash og'irlik bilan
4. Harakatlar silliq ulansin
Keyin: 5 bosh va nigoh, 6 qo'l bilan tana kurashi, 7 vaziyatga mos zarba, 8 darvozabon qo'li.
Sirpanish va oyoq-to'p masofasi oldin va keyin santimetrda o'lchanadi. Uzoqdagi futbolchilarda hisob soddalashtiriladi.

## Kutilayotgan va eslatmalar
- Haqiqiy telefonda sinalmagan.
- Tribuna ovozlari bo'yicha foydalanuvchi fikri kutilmoqda.
- Email orqali kirish: pochta sozlamasini foydalanuvchi o'zi tugatadi.
- O'yin kayfiyati (oxirgi daqiqalar bosimi) taklifi rad etilgan.
