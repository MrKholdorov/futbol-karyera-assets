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
| feet.js | Tayanch oyoq qulfi (tovon/kaft/uch nuqtasi), havodagi oyoqni ko'tarish, to'pga IK, bo'g'im tezligi chegarasi. `hips.scale` (baquvvat gavda) hisobga olinadi |
| qol.js | Qo'l IK: kurashda raqibga tegish, darvozabon qo'li, qo'ldagi to'p (`s.hb`) |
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
- 0.9.26: oyoq qulfi qayta yozildi (chopishda sirpanish 2.05->0.16 m/s, burilishda 1.87->0.53, yonga 2.08->0.33); sprint yozuvidagi 19 sm tos sakrashi tuzatildi (`mend`); qisqa tez qadam (`s.short`); darvozabon qo'li to'pga 0-1 sm, yon qadam, to'p qo'lida turadi; kurashda qo'l tegishi 18->43%; nigoh (`look` match3d.js, `p.lo`). Faqat ko'rinish: simulyator natijalari o'zgarmagan.
- 0.9.27: burilishda sirpanish 0.53->0.27 m/s, to'xtashda 0.37->0.24; oyoq avval ko'tariladi, keyin suriladi; tovon pasi, voley va darvozabonning uzun zarbasi to'pga 0-1 sm; turtki kuchi 3 daraja (`stm` .3 yengil - .78 kuchli, `trip` body.js); karyeradagi "Tezkor" `qsim` amaliga o'tkazildi (`quick` nomi bosh menyudagi "Tez o'yin" bilan to'qnashib, ishlamay qolgan edi). Yangi amal nomini qo'shishda `A` dagi nomlar bilan to'qnashmasligini tekshiring.
- 0.9.28: yangi yuzlar (`src/yuz.js`): bitta umumiy bosh to'ri + 66 shakl nuqtasi, har futbolchiga o'z teksturasi, bitta mesh. Sifat: LOD 0 (menyu, yaqin kadr) - 3 (past grafika). Mimika: `emo(a.yz,"joy|shout|sad")`, ko'z yumish o'zi ishlaydi. `natural()` teri/soch/ko'z ranglarini moslaydi. `window.__lt` true bo'lsa yengil bosh yasaladi. Eski bosh fayllari faqat zaxira (yuz yuklanmasa). Manba: MakeHuman 1.1.1 (CC0). Fayllarni qayta yasash: `tools/yuz/yasa.sh g`; sinov sahifasi `tools/yuz/yuz.html` (saytga chiqmaydi). `public/yuz/*` o'zgarsa fayl nomini ham o'zgartiring: sw.js URL bo'yicha keshlaydi. `A.full()` promise'i faqat o'yin tugaganda yakunlanadi: testda kutmang.
- 0.9.29: yangi tana (`src/tana.js`, `public/hero/body2.bin`, `tana1a.webp`, `tana1b.webp`): anatomik qo'l va oyoq, mato simulyatsiyasidan olingan kiyim, butsa va paypoq; bitta mesh, 3 LOD (~16.4k/5.2k/2.95k uchburchak). Shaderda naqsh, manjet, nishon, raqam va ism matoning o'ziga bosiladi; burmalar suyak burilishiga qarab almashadi (`vF`). Qatlam tartibi `VP` da: teri < shortik < futbolka (chuqurlik surilishi). Darvozabon: `kit.glove`. `body1.bin` faqat zaxira. Bo'yin: `yuz.js` `yoqa(1)` bosh bo'ynini yoqa ichiga ingichkalaydi. Qayta yasash: `tools/tana/all.sh` (2 = mato simulyatsiyasi bilan), sinov sahifasi `tools/tana/tana.html` (saytga chiqmaydi). Fayllar o'zgarsa nomini ham o'zgartiring (sw.js keshi). Manba: MakeHuman (CC0).
- 0.9.30: mavsum yo'li (`src/yol.js`, sovg'alar `src/maxsus.js`: 30 bosqich x 50 ochko, har oy yangilanadi, 6 butsa, 3 soch, 4 nishonlash, 3 to'p); gollar (`src/golkod.js` kadrlarni siqadi ~8-12 KB, `src/gollar.js` IndexedDB `fk-gol`, ko'rish oynasi, havola `/?g=KOD`; `P.playGoal` va `gview` match3d.js da, yozib olish `GL.cap/shot/end/verdict`); do'stlar ligasi (`src/liga.js`, jonli o'yin `duel()` online.js da, havola `/?l=KOD`); telefonga moslash (`src/pro.js`: `power()` 0-3 daraja, qizish va batareya bo'yicha `eco`, menyuda kam kadr). Supabase migratsiya `fk_goals_and_friend_leagues`: jadvallar `fk.goals/leagues/league_members/league_games`, RPC `fk_goal_*`, `fk_lg_*` (natija kamida 90 s dan keyin, yakka o'yin 3 urinish, jonlida ikki telefon natijasi mos kelishi kerak). Sinov: sinov vaqtida `live/src` ni tahrirlamang, dev server sahifani qayta yuklaydi.
- 0.9.31: hamma klub, futbolchi va emblema to'qima (`src/nomlar.js`, `src/emblem.js`; eski saqlanma `renameOld`/`fixCab` career.js da, haqiqiy nomlar qaytarilmaydi: Play Market xavfi); Chempionlar kubogi (`src/chemp.js` mantiq, `src/chempui.js` ekran, `s.clb`), 3D kubok marosimi (`src/marosim.js`, `g.ph="cup"`); `src/muhit.js`: kir va ter (tana.js `uKr`: oyoq, tana, ter, urug'), sirpanish izlari, tunnel (`g.tnd`), stadion tablosi va gol takrori tabloda boshlanishi (`tv`, faqat yuqori sifatda); Haftaning goli (`src/haftagol.js`, RPC `fk_gw_*`; jadvallar `fk.gw`, `gw_v`, `gw_f`; hafta dushanbada Toshkent vaqti bilan almashadi, hisob 1 soatdan keyin ovoz beradi). Ovoz fayllari `snd/n8`, `comm8.bin`. `net.js` VER 3.

## Muvozanat me'yori (AI ga qarshi AI, bir o'yinda)
Gol 2,6-3,2; zarba 16-17; burchakdan gol 0,3; pas aniqligi 67-70%; qo'pollik ~2.
Odam g'alabasi (sinov boti, 24 o'yin): oson 12, o'rta 5, qiyin 0-1. Bu kichik tanlama, taxminiy.
Kuch koeffitsiyentlarini ismli va ismsiz jamoalarda alohida tekshiring: natija farq qiladi.

## Harakatlar aniqligi: 0.9.25-0.9.26 da bajarildi
Oyoq, burilish/to'xtash, silliq ulanish, nigoh, kurashda qo'l, darvozabon qo'li tayyor.
Qolgan: kurashda qo'l tegishi yarmidan kam, vaziyatga mos zarba turlari.

## 0.9.32: stadionlar, kunlik chaqiriq, telefon sinovi
- `stadion.js`: kichik (s), o'rta (m), katta (l) arena va mashg'ulot maydoni (t); `kindOf(klub)`, `pick(o)`, `build(...)`; tez o'yinda `o.stad` bilan tanlanadi. O'zbek klublarida gumbaz va minoralar.
- `kunlik.js`: vaziyat kun raqamidan hisoblanadi (hammaga bir xil), `playMatch({from:{m,sc,sec,seed,red,txt}})`; kuniga 3 urinish, `fk-dc`. Server: `tools/kunlik.sql` (`fk.dc`, `fk_dc_put/list/claim`). Bazaga qo'yilgan (2026-12-25, `fk_daily_challenge`) va haqiqiy serverda sinalgan.
- `sinov.js`: kompyuter o'zi o'ynaydigan 45 soniyalik o'lchov (`o.bench`, `window.__bn`), natija faqat telefonda, `fk-bn`.

## 0.9.33: egiluvchan skelet, yangi nisbat va ko'rinish
- `suyak.js`: mantiq 13 suyakda qoladi, `write()` oxirida `egil(a,s)` qo'shimcha 10 suyakni (ko'krak, bel, yelka kamari x2, kaft x2, barmoq x2, oyoq uchi x2) hisoblaydi. `ulash()` og'irliklarni tana.js `tmpl()` ichida qayta taqsimlaydi, `.bin` fayl o'zgarmagan.
- Nisbat: gavda `O.d`=.085 ga qisqa, yelka balandligi `O.sh`=.415, ildiz `O.k`=1.075. Yelka joyi uchun `.5` yozilmaydi, `OL.sh` ishlatiladi.
- Soch: yon tomoni qirtishlangan (`fade`), tola yaltirashi `fin()` shaderida. Peshona tasmasi `tasma()` bosh shakliga moslanadi.
- Maysa rangi, yorug'lik va o'rta kamera (`ZM.mid`) translyatsiyaga yaqinlashtirilgan.
- Yugurish: `mocap.js` `kuch()` qo'l va oyoq kengligini tezlikka bog'laydi. Yiqilish va turish: `body.js` `tumble()` (1 orqaga, 2 yonga, 3 oldinga), qaychi zarba va sakrab bosh ham shu bilan turadi. Tana sayqali: `moves.js` `sayqal()`.
- Darvozabon: `qol.js` haqiqiy qo'l uzunligi (.27/.285), `aksh.js` `yer()` oyoqni maysadan yuqorida tutadi.
- Stadion: `stadion.js` `weld()` bir xil materialli qismlarni birlashtiradi. Kechki osmon ranglari `game3d.js` da.
- Portret (`portrait.js`) jonli turish pozasidan foydalanadi, mocap yuklanmaguncha to'liq rasm keshlanmaydi.
- Naqsh balandligi `K[z]` va mato `P[y]` bir xil siljishi shart, aks holda yo'llar tishli chiqadi.

## Kutilayotgan va eslatmalar
- Haqiqiy telefonda sinalmagan.
- Tribuna ovozlari bo'yicha foydalanuvchi fikri kutilmoqda.
- Email orqali kirish: pochta sozlamasini foydalanuvchi o'zi tugatadi.
- O'yin kayfiyati (oxirgi daqiqalar bosimi) taklifi rad etilgan.


## 0.9.35: to'p nazorati, paslar, forma
- `sim.js moveAll`: dumalayotgan to'p (p.fr) bilan yugurishda yo'nalishlar orasida sakrash yo'q; to'p yangi tomonga silliq buriladi, TEZ qo'yilganda tormoz to'pga moslanadi.
- `sim.js passPlan / longPlan / thrPlan / doThr / rt`: PAS, UZUN, OLDINGA uchun yetib borish vaqti solishtiriladi (faqat foydalanuvchi tugmasi). Joystiksiz standart vaziyatda PAS eng ochiq sherikka.
- `act()`: standart vaziyatning birinchi .35 s dagi bosish navbatga tushadi; penaltida hamma tugma zarba; kickoffda hamma `stay=1`.
- `match3d.js`: "keskin tegish" faqat haqiqiy ikki tez bosishda; OLDINGA belgisi to'p tushadigan joyda.
- `tana.js`: `keng` (futbolka), `kengS` (shortik), yoqa yuqoriga va ichkariga; mato ichki tomoni teri rangida soyalangan. Forma: juda keng ham, yopishgan ham emas (foydalanuvchi talabi).

### 0.9.34: erkin futbolka
- `tana.js` `keng()`: bichim kengligi va etak burmalari (normal ham qayta hisoblanadi); `VB`: mato og'irligi (gavda egilsa pastga osiladi) va yugurganda hilpirash, `uW=(vaqt, tezlik)` ni `suyak.js` `egil()` yangilaydi.
- Futbolkaning tos→bel og'irligi 25 sm ga yoyilgan (Y .79–1.06); tor bo'lsa qorinda keskin chiziq chiqadi.

## 0.9.36: xatolarni tozalash, yangi yuklanish rasmlari
- `public/promo/*2_{b,f}.webp`: 6 sahna o'yin modelidan qayta chizilgan (1920x1080). Rasm o'zgarsa YANGI nom kerak, `sw.js` nom bo'yicha saqlaydi.
- `sim.js`: OLDINGA uchun ochiq yo'l bo'lmasa shu tomondagi sherikka pas (46 dan 74% ga); yuz titrashi yo'q; raqibsiz maydonda (dars) `passPlan` yiqilmaydi.
- `feet.js yotma()`: yotganda qo'l-oyoq yerga kirmaydi. Qorda maydon oq. OLDINGA nishoni ekrandan chiqsa chetda ko'rsatkich.
- `match3d.js dispose`: raqam va suyak teksturalari har o'yindan keyin bo'shatiladi. Fintda vibratsiya yo'q.
- `net.js`: uzilishda yo'qolgan hodisalar qayta so'raladi, P2P uzilsa server yo'li. `sw.js`: JS/CSS o'rnatishda saqlanadi, 500 yoki 6 s jimlikda saqlangan versiya.
- Mavsum vazifalari (penalti, erkin zarba, 1x1, tanga) to'liq va tezkor o'yinda ham sanaladi.
- `main.p*.part` eskirgan, asosiysi `main.js`.
- `tana.js`: shortik ostidagi son ingichkaroq (teri teshib chiqmaydi), ko'tarilgan sonda ustki mato teriga yotadi. Ichki devorni chuqurlikda surish sinalgan, yomonlashtiradi.
- Sinovda `act="slide"` ni qo'lda qo'yganda `p.tf` ham kerak (kodda zaxira bor).

## 0.9.37: ko'cha futboli (asosiy o'yin)
- Bosh sahifa endi ko'cha futboli 5x5; 11x11 (karyera, jahon chempionati, Ko'proq) ikkinchi qatorda, saqlangan karyeralar o'zgarmagan.
- `kochasim.js` (`Kocha extends Sim`): devorli maydon, aut/burchak yo'q, olov (`fl`, `burn`), olovda gol ikki hisoblanadi, 5 golgacha yoki 3 daqiqa, durangda oltin gol. `field(on)` maydon o'lchamini almashtiradi: 11x11 oldidan `field(false)` shart.
- `sim.js`: o'lchamlar `pitch(o)` orqali (L, W, GW, GH jonli import). `RT` darvozabon reaksiyasi, `VS` zarba tezligi. 11x11 natijasi bit darajasida o'zgarmasligi kerak.
- `kochamaydon.js`: 6 maydon (`COURTS`, `buildCourt`). `kochaekran.js`: OLOV chizig'i, kirish sahnasi, kamera. `match3d.js`: `playMatch({st:{court,to,sec,n,hint}})`.
- `kocha.js`: rejim, jamoa, yulduzlar, kuchaytirish; saqlash kaliti `fk-kocha` (bulutga ham kiradi). Rasmlar `public/kocha/*.webp`.
- PAS tugmasini surish: tepaga bir-ikki, pastga devor orqali.

## 0.9.38: yuzlar, uzun pas, darvozabon, yaqin tribuna, qoidalar
- `yuz.js`: teri teshiklari va dog'lari, tolali soqol/qosh, `cover()` soch chegarasini bosh markazidan proyeksiya bilan topadi, `curl()` jingalak to'qima. Soch bo'laklarida `faceDirection` bekor qilinadi (aks holda qora yoriqlar). `alphaToCoverage` faqat CustomBlending bilan (shaffof tuvalda oq uchqun chiqmasin).
- `sim.js`: UZUN `longPt`/`flyG` orqali nuqta tanlaydi; sheriklar `m.of_` bilan ochiladi (faqat odam boshqargan jamoa). To'g'ridan-to'g'ri qizil: `foul` hodisasida `why` 1 aniq imkoniyat, 2 orqadan qo'pol podkat, 3 ikkinchi sariq.
- Qo'shimcha vaqt: `extra(first)`, `hf` 3 va 4, `hl` bo'lim uzunligi; penalti faqat hf 4 dan keyin. Sharh kalitlari `et1`, `et2` (ovozi yozilmagan).
- `stadion.js`: `NG` kamera tomondagi tribuna, faqat kamera uni to'smaganda ko'rinadi (`onBeforeRender`).

## 0.9.39: 4 tugmali boshqaruv
- `tugma.js`: `B4()` (sozlama `CF.btn`, 4 yoki 6), `LT` (OLDINGA necha ms dan keyin UZUN), `V(q)` dars/mashq bosqichining 4 tugmali ko'rinishi (`f:{...}`).
- 4 tada `.lo`, `.sk`, `.od` yashirin (`#mc.b4`). OLDINGA ushlansa UZUN, to'xtagan to'pda darhol UZUN. TEZ: qisqa bosish qaychi, darhol surish `WH.sk`, 330 ms dan keyin surish `WH.sk2`, ikki marta keskin. Sekin siljish fint emas.
- Himoya: OLISH 450 ms ushlansa YORDAM, joystik bo'sh va to'p 7,5 m ichida bo'lsa KUTISH o'zi ishlaydi. Klaviaturada 6 tugma qolgan.
- Buyruqlar va almashtirish pauzada (`__mtact.tac`). Ushlash vaqti `e.timeStamp` dan olinadi.
- `lay.js`: joylashuv 4 tugma uchun alohida (`pos4`). Ixcham ekran o'lchamlari `hud.js` da, `match3d.js` dagini bosib ketadi.

## 0.9.40: faqat ko'cha futboli
- `main.js` qaytadan yozildi: faqat qobiq (ekran, tanga, do'kon, kunlik sovg'a, o'rnatish). `s()` doim null, `hub` = bosh sahifa. 11x11, karyera, liga, onlayn, jahon chempionati, kunlik chaqiriq skriptlari `index.html` va `v6.js` dan olib tashlandi, fayllari repoda turibdi (qaytarish mumkin). Foydalanuvchining `fk-slot-*` va boshqa eski ma'lumotlari o'chirilmaydi.
- Mashq va dars ko'cha maydonida: `playDrill` `Kocha` simulyatsiyasini oladi (`this.drill` bo'lsa olov, oltin gol va yarim vaqt ishlamaydi, `kd()` darvozabonni yumshatadi). Yangi: `wall` mashqi va darsda devor bosqichi. O'lchamlar `sim.js` dagi jonli `L,W,GW,GH` dan.
- `window.__kp()` mashqlar uchun ism, yuz, forma; `window.__kbench()` telefon sinovi o'yini; `window.__kst()` yulduzlar soni (do'kondagi yulduzli buyumlar `STAR`).
- Sozlamalar: `kl` o'yin daqiqasi (2, 3, 5), `kd` tez o'yindagi raqib kuchi.
- Modul tartibi: `seq.js` da yuqori darajali await bor, shuning uchun yuklanishda `__game` ni ishlatadigan fayl `import"./main.js"` bilan boshlanadi.
- Saqlash ekranida eski onlayn laqab va reytingni o'chirish tugmasi qoldi (`fk_forget`).

## 0.9.41: do'st bilan onlayn ko'cha o'yini
- `dost.js`: xona (5 belgili kod, kanal `fk-K<kod>`), havola `/?x=KOD`, revansh, natija. Serverdagi bazaga hech narsa yozilmaydi, faqat Supabase Realtime broadcast yoki WebRTC. Do'stdan kelgan ism, yuz, forma `man()` va `safe()` dan o'tadi.
- `net.js` `VER=4`: `pack` oxirida ko'cha bo'limi (olov, qolgan olov vaqti, oltin gol); yangi hodisalar `wall, olov, sovi, panna, dwall, oltin`; `full` hodisasida `ks` (ikkala jamoa statistikasi).
- Mehmon kirish kadri tugagach `Net.ready()` yuboradi, mezbon shungacha kutadi (30 s). Kuchlar teng: hamma 70, `AT`. Tanga kuniga birinchi 5 o'yinga (`fk-dost`).
- `Kocha.goal` ikki hisoblangan golda hodisaning o'ziga `x2` yozadi.
- Sinov: `window.__nethalf` o'yin soniyasini qisqartiradi.

## 0.9.42: Shahar ligasi, Ko'cha kubogi, Do'stlar turniri
- `turnir.js` mantiq (localStorage `fk-tur`): 3 liga x 8 jamoa, 7 tur, 2 tasi chiqadi, 2 tasi tushadi; kubok 16 jamoa. Jamoa raqami `maydon*4+k`, o'zimizniki -1. `turnirui.js` ekranlar, `awards(o)` sovrindorlar ekrani.
- `kocha.js` `play(m)`: `ct` maydon, `draw` durang mumkin, `cup` marosim, `done`, `fail`. Musobaqadan chiqish 0:3 texnik mag'lubiyat (`window.__quitl` pauza tugmasi matni).
- `dturnir.js`: 4-8 kishilik onlayn turnir. Holat serverda: `fk.cups`, `fk.cup_members`, `fk.cup_games`, funksiyalar `fk_cup_*` (faqat ular orqali, RLS yopiq). Telefon kaliti `fk-dt`, havola `/?t=KOD` (6 belgi). O'yin `dost.js` `match(o)` orqali, xona kodini server beradi.
- Natija: mag'lub yozsa darhol qabul; g'olib yozsa tasdiq yoki 2 daqiqa kutiladi; ikkalasi "yutdim" desa qayta o'yin; chiqib ketgan 0:3.
- `net.js`: `full` hodisasida mehmon yakuniy hisobni mezbondan oladi.
- `kochamaydon.js`: kamera tomondagi uylar, panjara, odamlar va shaffof devor alohida guruh, TV kadrida yashirin.

## 0.9.43: 5x5 qoidalari, Gol yeding chiqding, kunlik chaqiriq, mavsum
- `kochasim.js`: `nf` jamoa qoidabuzarliklari, `fm` chegara (2-3 daqiqalik o'yinda 3-, 5 daqiqalikda 4-qoidabuzarlik) dan keyin devorsiz 10 metrlik (`set.ten`). Qizil karta: `sb` ro'yxati, `sbT=min(120,half*.4)` soniya yoki gol o'tkazguncha. `ko` rejimi: gol o'tkazgan jamoadan bir kishi chiqadi (`kx`), 4-golda tugaydi. `AN/DN` kam o'yinchili joylashuv.
- `net.js` `VER=5`: `kq` bo'limi (qoidabuzarliklar, chetlatilganlar), hodisalar `ret`, `chiq`.
- `chaqiriq.js`: kunlik chaqiriq. Vazifalar `J`, kun raqamidan aniqlanadi (`make(d)`), hamma uchun bir xil maydon, raqib, urug' va kuch (`fx`). Kuniga 3 urinish, telefonda `fk-kc`, serverda `fk_dc_put/list/claim`. Reytingga o'yinchi o'zi qo'shiladi (`fk_join`, kalit `fk-on`). `sc` boshlang'ich hisob.
- `mavsum.js`: oylik 30 bosqich (`fk-meta-v2.yol`, olingan buyumlar `yolw`), sovg'alar `rewards(oy)`. "Ko'rinish" ekrani: forma, butsa, soch, rang, soqol, sevinch, to'p. Mavsum buyumlarida `m:1`, do'konda ko'rinmaydi. Tanlangan mavsum formasi `fk-kocha.skit`.
- Yangi sevinchlar (`nishon.js`): burgut, lazgi, nogora, uyqu.
- Sinov: `window.__chsec` chaqiriq o'yini soniyasi.

## 0.9.44: uch yangi maydon va gol videosi
- `kochamaydon.js`: `qor` (Qorli hovli, `snowfall` nuqtalar shaderi), `rasta` (Bozor ichi: BackSide quti zal, tashqaridagi kameradan ko'rinmaydi), `metro` (poyezd `train`: matrixWorld onBeforeRender ichida, `userData.live`). Rastalar umumiy: `rastalar()`. Id lar faqat oxiriga qo'shiladi.
- `kocha.js`: 9 maydon, 36 jamoa, 108 yulduz. Birinchi 6 maydon qiyinligi o'zgarmagan. Yangi uchtasi tez o'yin, do'st va chaqiriqda darhol ochiq (`openQ`), chaqiriqqa 29-dekabrdan kiradi. Turnir hamon 24 jamoa.
- Gol videosi: `gollar.js` ko'cha o'yinida jamoamiz gollarini IndexedDB ga yozadi (`m.ct` maydon id si), `golvideo.js` uch kadrli takrorni canvas.captureStream + MediaRecorder bilan mp4/webm qiladi, `navigator.share` yoki yuklab olish. Serverga hech narsa ketmaydi. Test: `mc/b7/gv.cjs WxH maydon`.

## 0.9.45 Rus va ingliz tillari
- `src/til.js`: manba matni o'zbekcha qoladi. MutationObserver sahifaga chiqqan matnni lug'atdan o'giradi (`{}` o'zgaruvchi joy, `[гол/гола/голов]` son shakli). Lug'at: `public/til/{ru,en}-<hash>.json`; `kir1.woff2` kirill harflari (Roboto Flex, OFL).
- Yangi o'zbekcha matn qo'shilsa, ikkala lug'atga ham qator qo'shish kerak; fayl nomidagi hash `til.js` dagi `H` bilan bir xil bo'lsin.
- Kanvas va ulashish matnlari `T()` orqali. Tarjima qilinmaydigan joyga `data-nt`.
- Til tanlovi `fk-til`; eski o'yinchi va O'zbekistondagi telefon o'zbekcha ochiladi. Sharhlovchi ovozi faqat o'zbekcha, uning yozuvi boshqa tilda ko'rsatilmaydi.

## 0.9.46
- Zaxira o'yinchilar: `Kocha({bk})`, `ask5/swap5/tired/fresh`, `almash.js` (o'yin ichidagi sariq taklif va pauza oynasi). Onlayn, "gol yeding chiqding"da yo'q.
- Raqib kuchi formulasi `kocha.js` `str/dif` (maydon 6-8 silliqlandi). Tekshiruv: skillsiz bot bilan ko'p o'yin.
- Harakat: `sim.js` `fbl()` to'pga qarab yurish chegarasi (yonga 5, orqaga 3 m/s). To'p qo'lidagi darvozabon yurgan tomoniga qaraydi (avval orqasi bilan yurardi), to'xtasa maydonga yuzlanadi; xavf bo'lsa to'pdan ko'z uzmaydi.
- `gavda.js` `rost()`: gavda engashishi, yonga og'ishi va bosh qarashi yumshoq cheklanadi (feet() dan oldin chaqiriladi).
- 11x11 qoldiqlari olib tashlandi: 28 modul, klub emblemalari, `snd/n8` (klub futbolchilari ovozi), `comm8` o'rniga `comm9.bin` (jamoa nomlarisiz), promo `*2_*`. Git tarixida 0.9.45 da bor.

## 0.9.47 Do'st bilan bir jamoada
- `Sim({co:true})`: ikkinchi odam `U[2]`, uning o'yinchisi `T[0].c2`. `hm(p)` odam boshqaryaptimi, `usr(p)`/`pad(p)` kimniki, `cp(u)` foydalanuvchining o'yinchisi. Oddiy va 1x1 rejimda natija eski sim bilan bir xil qolishi kerak.
- `Net(room,host,co)`: `co` da maydon 180° burilmaydi, mehmonda `ctl` va `c2` almashadi. Tarmoq `VER` 6.
- Mezbon 9-o'rinda, mehmon 8-da (`g.mi` o'z futbolchisi). Do'st ustida ismi va sariq halqa (`mateTag`).
- Raqiblar `kocha.js` `foe(maydon,k)`: yutilsa keyingisi. Mehmon chiqib ketsa mezbon kompyuter sherik bilan davom etadi (`net.solo`).

## 0.9.48
- Reyting o'yini (`src/reyting.js`): notanish raqib bilan onlayn 1x1. Navbat `fk_q` (har 2 s), chiqish `fk_q_out`; o'yin `DO.match` (dost.js, turnir yo'li) orqali; `fk_r_live` har 8 s; natija `fk_result`, taslim `fk_r_quit` (0:3), raqib yo'qolsa `fk_r_claim` (25 s jimlikdan keyin). Ikki telefon har xil hisob yuborsa, ball o'zgarmaydi.
- Ligalar: Bronza, Kumush 1060, Oltin 1160, Olmos 1300, Afsona 1500; boshlanish 1000 ball, birinchi marta chiqqanda tanga. O'zlik `fk-on` (chaqiriq.js `reg()`/`me()`).
- Bosh sahifada "Saqlash" o'rnida "Reyting"; bulutda saqlash sozlamalarda.
- Navbatda faqat bir xil `VER` (net.js) dagi o'yinchilar juftlanadi.

## 0.9.49
- Reytingda kompyuter raqib: 30 s da odam topilmasa `fk_bot_new` -> `K.bot` (kocha.js `play` fx:1, qt:1) -> `fk_bot_end`. G'alaba +8, mag'lubiyat -4, 1160 (Oltin) dan yuqorida va kuniga 10 tadan keyin berilmaydi. "Kutaman" bosilsa avtomatik boshlanmaydi.
- Reyting mavsumlari: `fk.seasons`, `fk.season_res`, `fk.roll()` (birinchi so'rov mavsumni yopadi, ball 1000 ga yarim yo'l qaytadi). `fk_season(id,key,took)`; sovg'a tangasi `SZ`, forma `RKITX` (maxsus.js, mavsum raqami bo'yicha aylanadi), telefonda oxirgi berilgani `fk-on.sn`. 1-mavsum 2027-01-31 oxirigacha, keyin har oy. `KITX` ga forma QO'SHILMAYDI (oylik yo'l modul bo'yicha aylanadi).
- Jamoa yig'ish `src/karta.js`: 36 karta (9 maydon x 4 o'rin), egalik `fk-kocha` da: `crew` (id `k_<maydon><0-3>`), `cl` (takror darajasi 0-3), `pf` (bepul to'plam olingan), `py` (afsonasiz katta to'plamlar). Uslub (`TR`) `skill()` orqali o'yindagi `at` ga o'tadi, `bond()` bir maydondan bo'lganlarga +1..+3. To'plamlar faqat o'yin tangasiga, ehtimollar ekranda.

## 0.9.50 Menyular noldan
- `src/menyu.js` + `src/menyu.css`: umumiy qobiq. Chapda doim to'rt bo'lim (`rail`): O'yin, Jamoam, Sovg'alar, Do'kon; `bar` sarlavha va bo'lim ichidagi varaqlar, `poster` afisha, `go` bo'yoq tugma. Do'kon ham shu faylda. `menyu.css` tanlovchilari `#ui` bilan boshlanadi, chunki modul uslublari keyin qo'shiladi.
- Ranglar: asfalt, oq bo'yoq `#f3f1ea`, sariq `#ffc400`, firuza `#0fa7a2`, qizil `#e5482e`. Shrift: KF (Sofia Sans Extra Condensed) va KB (Rubik), ikkalasi OFL, `public/f`. Bo'yoq yedirilishi `public/ui/boyoq.webp` niqobi.
- Amallar: `onl` Onlayn, `kmh` mahorat, `sov` sovg'alar, `ct` tarkib (`ct-k` almashtirish), `kv` xaritada raqib tanlash. Mashq "Tez o'yin" ichida.
- Menyu ochiq turganda 3D sahna chizilmaydi (`match3d.js` `hid()`), portretlar modellar yuklangach chiziladi (`K.ready`).
- Tuzatildi: gol takrori va videosi 0.9.47 dan beri `g.mi` yo'qligi sabab qotardi.

## 0.9.51: guruh o'yini, nishonli standartlar, gol lahzasi
- `guruhsim.js` (Guruh extends Kocha) va `guruh.js` (xona ekrani): bitta xonada 10 kishigacha, har jamoada 1–5 kishi. Maydon doim 5x5, bo'sh o'rin kompyuterniki. 3+ o'rinda har kim o'z futbolchisida qoladi (`fx()`). `SEAT=[9,8,10,3,0]`. Mezbon hisoblaydi, `net.js` da `Link/Hub/GNet`, VER 7.
- `zarba.js` (Zarba extends Sim): jarima va penalti traektoriyasi (`plan`), kuch zonasi `ZN`, devor, darvozabon xotirasi (`guess`), seyv ehtimoli (`svs`). Zanjir: Sim -> Zarba -> Kocha -> Guruh.
- `mojal.js`: nishon halqasi, kuch rangi, traektoriya nuqtalari. DIQQAT: `nishon.js` boshqa fayl (gol nishonlash raqslari), adashtirmang.
- Gol lahzasi: batafsil model endi gol paytida yasalmaydi (telefon qotardi), `camGol` to'rga yaqinlashadi, `slo` vaqtni sekinlashtiradi, yozuv 0.28 s keyin va pastda (`#mc.gg .bn`). Gol rasmi (`GL.snap`) faqat kadr almashganda olinadi.
- Balans: to'g'ri kuchdagi zarba bonusi (`shot.hq`) katak maydonda .45/.62, bundan oshirilsa karyera oxiri osonlashib ketadi (kuch.mjs: 98/61/54 %).

## 0.9.52: yuzma-yuz to'qnashuv
- `face(c,dt)` sim.js (duel ichidan, faqat katak maydonda, mashqda emas): to'pli futbolchi qarama-qarshi turgan raqibga to'g'ri yugursa (yon chetlanish < 0.46 m), to'p raqibga o'tadi yoki sakrab ketadi. Fintdan keyin 1.15 s himoya bor (`lkT`), gandiraklagan yoki orqada qolgan raqib ololmaydi. O'yinchiga maslahat bir o'yinda 3 marta (`g.fcn`).
- Sinov (yengil daraja): to'g'ri yugurganda raqib oladi 23 -> 93 %, fintlar 86-100 % o'tadi; kuch.mjs 98/71/61 %.

## 0.9.53: telefon
- `pro.js`: telefon tik burilsa yakka o'yin pauzaga tushadi (onlaynda emas, faqat burilish yozuvi chiqadi). O'yin payti va xona ochiq turganda `navigator.wakeLock` ekranni yoqiq ushlaydi, pauza va menyuda qo'yib yuboradi. Xonalar `window.__rm` ga "ochiqmi" funksiyasini qo'shadi (`dost.js`, `guruh.js`).
- Barmoq sinovi CDP bilan: `touchEnd` ichida ko'tarilgan barmoq yuboriladi, qolgani emas. Surishlar kutmasdan yuboriladi, aks holda sekin sinov brauzerida fint chiqmaydi. Sinov brauzeri wakeLock ga ruxsat bermaydi, soxtasi qo'yiladi.

## 0.9.54: silliqlik, sheriklar aqli, darvozabon, qiyinlik, onlayn, birinchi o'yin
- `silliq.js`: har bo'g'imning burchak tezligi o'sishini cheklaydi (`mocap.js` `live()` oxirida, yozishdan oldin); `tekis()` yugurish kliplarini silliqlaydi; `body.js` `blend()` poza tezligini davom ettiradi. Har 10 000 kadr-bo'g'imda siltanish 388/287/226 -> 146-172.
- `aql.js`: `ochil` (bo'sh joyga ochilish, pasdan keyin yugurish), `qayt` (hujumdan keyin himoyaga qaytish). `kochasim.js` `support/defend` chaqiradi.
- Darvozabon (`sim.js` `keeper/parry`, faqat katak maydon): yakkama-yakka tanlov `p.oo`, zarbadan oldingi moyillik `p.ln`, chetga qaytarish `dv.mg`.
- Qiyinlik: `kocha.js` `QS/QD` jadvali (maydon bo'yicha kuch va aql). Bot g'alabasi 92 % dan 56 % gacha, oxirgi sardor 27 %. `Z.ls` ketma-ket mag'lubiyatlar: 3 tadan keyin (birinchi g'alabagacha 1 tadan) raqib yumshaydi va bu ekranda aytiladi.
- Yangi o'yinchi: ism -> `learn.js` `tez()` (4 bosqich, `QK`, `o.qk`) -> birinchi o'yin (`nw`: aql ikki baravar past) -> `murabbiy.js` vaziyatga qarab maslahat.
- Onlayn: `net.js` `soat()` mezbon soatini oxirgi 6 s dagi eng tez xabarlardan topadi, `yur/top_` egri chiziqli oraliq, `tek` taxmin xatosini 0.09 s da yutadi. Server orqali har xabarda ikkita holat (`c` maydoni), VER 7 o'zgarmadi, eski versiya bilan mos. Tezlik sakrashi 25.7 -> 5.3 /1000 (mezbonda 4.1), kechikish 333 -> 311 ms.
- Mashqda `g.mi` yo'q edi, `radar/edge` har kadr xato berardi: tuzatildi.

## 0.9.55: soya va ko'rinmas futbolchilar
- Belgi (Mali-G76, telefon sinovi): O'rta/Full HD da futbolchi, chiziq, devor yo'q, faqat soyalar. Sabab: `game3d.js` da `PCFSoftShadowMap` (r0.187 da olib tashlangan), three birinchi soya kadrida turni PCF ga almashtiradi, eski material `sampler2D` da qoladi va GL 1282 bilan chizilmaydi. Soyasiz (Past) ochilib keyin soyali sifatga o'tganda chiqadi.
- Yechim `pro.js` `soya(r)`: tur birinchi kadrdan oldin 1 (PCF), `render/compile` o'rami soya yoqilib-o'chganda har sahnaning materialini yangilaydi (`scene.userData.sy`).
- Sinash: har chizishdan keyin `getError` sanash, ketma-ketlik `1,3,4` ni `gfx:"low"` dan boshlash. Telefon sinovi endi "chizish xatosi" ni o'zi yozadi.

## 0.9.56: tezlik (telefon sinovi natijasi bo'yicha)
- `pro.js` `dyn()`: o'lcham moslashuvi. 60 kadr rejimida o'rtacha kadr >17.9 ms bo'lsa, faqat rasm nuqtalari kamayadi (`dr` 1 dan 0.74 gacha), foyda bermasa asliga qaytadi (sekinlik protsessorda). Tuval faqat kadr boshida almashadi (`want`), aks holda qora kadr chiqadi. Sinash: `dyn()` ni videochip modeli bilan node da yurgizish.
- Kirish: `match3d.js` da kirish ekrani 0.42 s dan keyin maydon qurila boshlaydi, birinchi chizish ham ekran ortida (oldin 2.3 s bekor kutilardi). Sinov kirish vaqtini `S._mt` bo'yicha o'lchaydi.
- `sw.js`: saqlangan sahifa darhol ochiladi, yangisi orqada to'liq yuklanadi, `yangi.js` menyuda "Yangi versiya tayyor" taklifini chiqaradi. Demak yangi versiya chiqqach, birinchi ochilishda eskisi ko'rinadi.
- `sw.js` ro'yxati endi `yangi.js` da: modullar `load` dan keyin ishga tushadi, `main.js` dagi tinglovchi hech qachon chaqirilmasdi. Mahalliy sinash: `http://fk.localhost:PORT` (xavfsiz kontekst, lekin localhost istisnosiga tushmaydi).

## 0.9.57: individual futbolchilar, darvozabon, hissiyotli sharh
- `shaxs.js` `dna(p,r)`: ko'rsatkich va ismdan doimiy shaxs (e portlovchi/uzun qadam, cd chastota, h bo'y, tg to'pni oldinga tashlash, v/bt tezlik, u to'psiz uslub, tr gavda). `sim.js` da `p.dn`, `p.tr[6]`=cd. `hero.js` bo'y/gavda: `look.hb/bb`.
- To'p bilan: `drb` 1/2/3 qadamga tashlaydi (`bosh()` oldindagi bo'sh joy, eng ko'pi ~1.2 m), `yon()` to'pni raqibdan uzoq oyoqqa oladi. `yelka()` yonma-yon kurash 0.75-1.3 s.
- Ochilish `aql.js`: `burch()` eng ochiq burchak, pas yo'ldaligida qabul qiluvchiga qarab ochilish (`fl`), aldab chiqish `p.ck/ckT` (qo'riqchi `lag`). `kochasim.js` brain: devorcha, uchinchi sherik, aldab chiqqan sherik uchun qo'shimcha ball.
- O'lchov (AI-AI, 60 o'yin eski / 24-30 yangi): hech kim ochiq emas 41 -> 33 %, uchburchak bor 15 -> 19.5 %, devorcha 5.5 -> 8.1, uchburchak pas 2.5 -> 4.1, gol 3.2 -> 3.3.
- Darvozabon `darv.js`: `past` (xavfga qarab turish, `snapP` `gd`), `kuchq` (kuch qadami), `otishT/otishQ` (roll <10 m, jav <15.5 m, over uzoq). `net.js` SK ro'yxati OXIRIGA `roll,jav,over` qo'shildi, VER 7. Yaqin baland to'pga (ad<.95, ky>.7) yotmaydi.
- Sharh: `phrases.js`, `comm.js` qayta yozildi, `/snd/comm10.bin` (545 bo'lak).

## 0.9.58: penalti, shtraf va darvozabonning oyog'i
- `standart.js` (yangi, faqat poza): `tepish` (to'xtagan to'pga zarba, kalit pozalar `ZR` + tur bo'yicha power/fin/chip/low), `voley` (darvozabon yon voleyi `gvol`), `tayyor` (tepuvchi nafas olib, to'p va darvozaga qaraydi), `chiziq` (penaltida chiziqda tebranadi, yugurganda past o'tiradi), `qoyish` (to'pni yerga qo'yish). `match3d.js` `stdOf` snapga `std` beradi, `mocap.js` chaqiradi.
- `zarba.js`: `ogish` (og'ish, halqa kattaligi ham shundan), `PZ` .57-.71 eng aniq oraliq, yugurish 3.3 m .78 s (penalti) / 2.7 m .62 s, siltash .24 s (`S.sw` tanani to'pga olib keladi). `plan(...,ns)`: burama devorni aylanib o'tadigan aylanishni izlaydi, chip devorda 2.24 m dan o'tadigan yo'lni. `svs`: jarimada ehtimol tepilgan paytda BIR marta hisoblanadi (`R.pv`, `S.ky`, `S.ft`); aks holda darvozabon yurib kelib, burchak zarbasi ham olinardi. Devor to'p o'tguncha joyida turadi (oldin yurib kelib yuqoridan o'tgan to'pni to'sardi).
- Standart zarba kutilayotganda himoyachi tugmalari ishlamaydi (darvozabon sirpanib yiqilardi). Penaltida chetga ketgan to'pga ham sakraydi (`mis`).
- Darvozabon: `sim.js` `doFoot(p,m,"put"|"vol"|"drop")`, `kochasim.js` `gkout` tanlaydi. `net.js` SK oxiriga `put,gvol`. Qo'lda to'p: FINT = yerga qo'yish, uzoq PAS = voley.
- O'lchov: penalti burchak 74 -> 78 % past, 80 -> 87 % tepa; jarima ochiq burchak 24-33 -> ~45-60 %; burama devor chetidan 3-18 -> ~55 %; AI jarima 19-25 -> 21-35 %. Darvozabon oyoqda ~2 / qo'lda ~1.9 (oldin 0.04 / hammasi qo'lda). O'yinda gol 3.0-3.2 (o'zgarmadi).

## 0.9.59: devor ustidan zarba va darvozabonning uzoq voleyi
- `zarba.js` `plan` chip: burchak pastdan balandga ko'tariladi, har burchakka tezlik topiladi, devorda (WD-.85 va WD+.45) 2.2 m dan o'tadigan eng TEZ yo'l olinadi. Sekin va juda baland yo'l yaramaydi: himoyachi chiziqqa yetib qaytaradi. Oldin tezlikdan burchak qidirilib, yaqin nuqtalarda devordan past yo'l qolardi (devor 23-47 %), endi 9 nuqtada 0 %.
- Darvozabon to'pni ushlasa, `aql.js` `ochil` bitta sherikni (`s.kb`) darhol oldinga, bo'sh qanotga chopdiradi. `kochasim.js` `gkout`: `p.kv` (kutish, eng ko'pi 2.1 s), to'p tushadigan joyga raqibdan oldin yetadigan sherikka voley.
- Odam UZUN (qo'lda to'p): `Kocha.act` boshida, kuch = masofa (11-30 m), 21 m gacha voley, undan uzoq drop. Oldin bu holat `sim.js` ga tushib, kuch hisobga olinmasdi.
- O'lchov: voley 0.23 -> 1.37 ta/o'yin, UZUN sherikka yetishi 58 -> 93-100 %, gol 2.7-3.3 (o'zgarmadi), 7-maydon AI g'alabasi 54 -> 68 % (N=96, farq chegarada).

## 0.9.60: sharhda jamoa nomlari
- Jamoamiz nomi: `fk-kocha.tn`, beshta tanlov `phrases.js` `BIZ` (Mahalla standart). Tanlash: yangi o'yinchi ekrani va Jamoam > Ko'rinish > Jamoa nomi. `window.__ktn()` nomni, `window.__kop(n)` raqib nomi yozilganini aytadi.
- Gaplarda `{B} {R}` doim nom, `{b}` ko'proq "Bizning yigitlar"/"Biznikilar", `{r}` nom yoki 25 % "Raqib". Faqat gap boshida. Ovozda `c_j:nom` (xotirjam), `h_j:nom` (hayajonli). Nomi yozilmagan jamoa (do'stlar) umumiy so'z bilan aytiladi (`comm.js` `nmd`).
- `/snd/comm11.bin` (668 bo'lak) = comm10 + 44 nom x 2 ohang + 34 gap. Yangi raqib nomi qo'shilsa, ikkala ohangda yozib, paketga qo'shish kerak.
- Tablo: ekran 700 px dan keng bo'lsa nom to'liq, aks holda qisqartma (`hud.js`).
- O'lchov (8 o'yin): har o'yinda nomlar ~9 marta, gapirish 83 -> 86 %, ovozsiz gap 0.

## 0.9.61: raqib o'rganadi, tomoshabin nom aytadi, o'z emblemasi
- `organish.js` (`Organ`, `esla`, `yangi`): raqib shu o'yindagi va oldingi o'yinlardagi (`fk-kocha.hb`; oddiy raqib 35 %, sardor 80 % eslaydi) burchak, fint va qanot odatini yig'adi. Faqat yakka o'yinda, kunlik chaqiriq va onlaynda yo'q. Sim hodisasi `organ` -> ekranda maslahat (`match3d.js` `kev`), sharhda `orgg/orgf/orgq`, natija ekranida `.odt`.
- O'lchov (diff .5, 300 zarba): bilmasa 15 %, o'rgangan burchak 7-8 %, kutilmagan burchak 22-24 %. Bir xil fint 65 -> 36 %, yangisi 74 %. Gol 2.63/o'yin.
- `emblema.js`: kod `shakl-naqsh-belgi-r1-r2-r3[-HARF]`, `auto(nom)` raqiblarga. O'yinchi: Jamoam > Ko'rinish > Nom va emblema (`mavsum.js`), `fk-kocha.em`, `tn` erkin matn (14 belgi). Forma ko'kragida, tabloda, jadvalda, natijada; do'stga `kit.em` orqali boradi.
- Hayqiriq: `/snd/hq/<nom>.mp3` (41 nom + `_biz`, `_olga`, `_gol`), `tribuna.js` `hstep`: boshida, bizning goldan keyin, hujumda (`xavf`) kuchayadi. Oldin ko'cha o'yinida `TB.start` umuman chaqirilmasdi. Yozilmagan nomga `_biz`, sharhda "Bizning yigitlar".
- `/snd/comm12.bin` (743 bo'lak) = comm11 + 36 nom x 2 ohang + 3 gap.

## 0.9.62: sardorlar uslubi, penalti dueli, hikoya, yangilanish
- `src/sardor.js`: `USL` har maydonning uslubi (nomi, nima qiladi, qanday yengiladi, son qiymatlari); sardor to'liq (1), qolganlar .45. Qarorlar `kochasim.js` da. Metro uslubini har 34 s da almashtiradi (`uslub` hodisasi).
- Penalti dueli: `Kocha({pen:true})`, tez o'yin 3-tur, do'st xonasida 4-qoida (`cfg.pen`), net VER 8. Natija doiralari `src/penalti.js`. Duelda `fk-kocha` g'alaba statistikasi yozilmaydi.
- Hikoya: `src/hikoya.js`, `BOB[maydon]` {a,p,w,l}; ko'rilgani `Z.hk` da. `fk-cfg.hk===0` sahnalarni o'chiradi (faqat sinovlar uchun). Matn qo'shilsa `node mc/til/hk.mjs` tarjimasi borligini tekshiradi.
- Yangilanish: `sw.js` endi avval tarmoqdan ochadi (2,5 s kutadi), keyin saqlanganidan. Sozlamalarda versiya va "Tekshirish". Sinov: `mc/b15/sw/t.cjs eski yangi` (fk.localhost orqali).

## 0.9.63: o'z formasi va Play Market to'plami
- `src/forma.js`: forma kodi "naqsh-futbolka-naqsh rangi-shortik-paypoq" (RANG raqamlari), `fk-kocha.fo`; orqa yozuv `bk` (`'` o'rniga `_`, onlayn validator uchun), raqam `num`, kiyilgani `skit="oz"`. Bo'lim: Jamoam, Ko'rinish, O'z formam (`forma`, `fo-t`, `fo-o "0:7"`, `fo-n`, `fo-r`).
- `clubs.js farq(a,b)`: yirik naqshda (stripes, hoops, half, check) ikkala rang ham solishtiriladi. `kocha.js rival` va `dost.js` shu bilan boshqa forma beradi (140 dan kam farq bo'lsa).
- "OLOV!" yozuvi ismni bosib qolardi: `#mc.olv .nm` ko'tariladi.
- Yangi belgi: `icon2.svg`, `icon-k192/k512/m512.png`, `ilova.webmanifest` (eski nomlar kesh uchun qoldi). `maxfiylik.html` uz/ru/en, `?l=ru`, `#ochirish`.
- `play/`: do'kon rasmlari, matnlar, `YORIQNOMA.md`, `twa-manifest.json` (Bubblewrap 1.28.1, API 36). Kutilmoqda: foydalanuvchidan ochiq aloqa emaili va App signing SHA-256; keyin `public/.well-known/assetlinks.json` qo'shiladi (paket `uz.kochafutboli.app`).

## 0.9.64: penalti dueli qora ekrani
- Sabab: to'p qaytarilganda `penOn` 2.2 s dan keyin o'chib, kamera `camTV` ga o'tardi. `camPen` g.fx ni o'zi qo'yadi, lekin `v_fx` tezligi yo'q edi, `KM.follow` NaN berardi, lerp esa NaN dan chiqmaydi: duel oxirigacha qora ekran.
- Tuzatish: `follow` tezlik yo'q bo'lsa 0 dan boshlaydi; `KM.sog` har kadrda kamerani tekshirib, buzilsa qaytadan qo'yadi; duelda `penOn` keyingi zarbagacha yoqiq.
- `Z.look` bo'sh bo'lsa `lookH` zaxirasi (oldin qo'l-oyoq oq chiqardi).
- Sinov saboqi: yangi rejimda har zarba natijasi (gol, qaytarish, xato) ortidan kamera sonlari `Number.isFinite` bilan tekshirilsin; faqat "xato yo'q" yetarli emas.

## 0.9.65: klanlar, oltin yo'l, ixtiyoriy reklama
- Klan: `src/klan.js`, serverda `fk.clans`, `fk.clan_members`, `fk.clan_pts` va `fk_cl_get/new/join/leave/set/add/claim`. Ball `mavsum.js` dagi `playMatch` o'ramidan `fk-oyin` hodisasi bilan keladi (`ball(R,o)`), navbat `fk-kl.q` da, server 40 s da bir marta va kuniga 150 ball qabul qiladi. Hafta dushanbadan. Havola `/?k=KOD`.
- Oltin yo'l: `mavsum.js` `rewardsG(k)`, `GS` bosqichlari, holati `fk-meta-v2.yol.g/gg` va `yolg` (ochilgan oylar). Bezaklar `maxsus.js` `KITG/BOOTG/BALLG/HAIRG`. Qoida: kuch va tanga sotilmaydi.
- To'lov va reklama: `src/pul.js`. Yandex faqat `window.YaGames` bor bo'lsa, Google faqat `getDigitalGoodsService` bo'lsa; aks holda reklama tugmasi umuman chiqmaydi, oltin yo'lda "Tez kunda". Mahsulot `oltin_yol`. Hozircha faqat soxta SDK bilan sinalgan, haqiqiy to'lov sinalmagan.
- `toast` navbatli: kichik ekranda bittadan, kattada ikkitadan.
- Sinovlar: soxta `fk_cl_*` va YaGames bilan klan, xarid, oy almashishi; haqiqiy o'yindan keyin natija ekrani 568x280 da.

## 0.9.66: tanga sotuvi, kiyimlar, o'yinchilar, kuch 100 gacha, reklamasiz
- Reklama va Yandex kodi olib tashlandi (foydalanuvchi: "hozircha reklamasiz"). `src/pul.js` endi faqat Google Play tangalari: `tanga_500/1200/3000/7000`. Token avval `fk-tq` ga yoziladi, keyin consume; `listPurchases` yarim qolganini tiklaydi. Foiz yozuvi haqiqiy narxdan hisoblanadi. Faqat soxta Digital Goods bilan sinalgan. Do'kon bo'lmasa "Tez kunda".
- `src/dokon.js`: Tanga, Kiyimlar (`KITD`, `BOOTD`), O'yinchilar (tanlab olish: 120/450/1800, `karta.js` `STARS` 91-93 kuch, to'plamdan chiqmaydi). To'plamlar va to'p/sevinch eski joyida.
- Oltin yo'l endi 1500 tanga (`mavsum.js` `GP`), alohida pullik mahsulot emas.
- Kuch: o'yinchi 100 gacha (97 dan keyin +1 = 5 ball, `at1`), sherik ham 100 gacha (`fk-kocha.up[id]`, 40/80/140/240 tanga). `attrs` da 0.99 chegarasi faqat `extra` (o'z o'yinchisi) uchun 1.05, `sho` 1.
- O'lchov (130 o'yin, raqib 88): 60 -> 17 %, 75 -> 33 %, 88 -> 52 %, 100 -> 66 % g'alaba. 24 o'yin kam, shovqin katta: kamida 100 o'yin.
- Onlayn va kunlik chaqiriqda kuch hammada bir xil (`dost.js` `AT`, `m.fx`): sotilgan kuch u yerga o'tmasin.

## 0.9.67: boshlang'ich to'plam, haftalik do'kon, statistika
- `dokon.js` "Haftalik" bo'limi (`dk-h`, do'kon shu yerdan ochiladi): `hafta(w)` har dushanba (telefon soati) 1 forma, 1 butsa, 1 qahramon, 1 afsona tanlaydi, hammada bir xil. Chegirma 30 % (`nx`, `tag`) boshqa bo'limlarda ham amal qiladi. Yangi hafta belgisi: `meta.hft`.
- Boshlang'ich to'plam: Play mahsuloti `boshlangich` (`PL.START`): 1000 tanga + `KITB` b1 forma + hali yo'q birinchi afsona. Bir marta: `meta.bsh`. Consume qilinadi, chunki Digital Goods orqali boshqacha tasdiqlab bo'lmaydi. Faqat soxta do'kon bilan sinalgan.
- To'plar va Sevinch endi "Bezaklar" bo'limida (ichida filtr).
- `raqam.js`: Jamoam > Statistika (`stat`), `fk-kocha.sts`, `fk-oyin` hodisasidan. Eski o'yinlardan faqat n/w/g olinadi (`n0`). Penalti dueli umumiy hisobga kirmaydi. Chala tashlangan o'yin yozilmaydi.
- `menyu.js` `tabS` tarjimadan keyin qayta ishlaydi: matn eni o'zgaradi.

## 0.9.68: yangi tanga
- Tanga ko'rinishi: tilla halqa, qora markaz, futbol to'pi naqshi. Kichik belgi SVG: `icons.js` `coin` va `menyu.css` `.cn` (ikkalasi bir xil, birga o'zgartiriladi). Kattasi 3D dan chiqarilgan rasm: `/ui/tanga.webp`, do'kon uyumlari `/ui/tanga1..4.webp`. Rasm o'zgarsa, yangi nom beriladi (sw.js eskisini saqlaydi).

## 0.9.69: token va coin
- Ikki xil pul. **Token** = `meta.coins` (eski "tanga"ning o'zi, balanslar saqlangan): faqat o'ynab yig'iladi, sotilmaydi. **Coin** = `meta.gc`: faqat Google Play orqali olinadi, o'yin uni sovg'a qilmaydi (`PL.gold()`, `PL.addGold(n)`). Biri ikkinchisiga almashmaydi.
- Narx buyumning o'zida: `p` - token, `co` - coin (`KITD`, `BOOTD`, `STARS`). Coinga: 8 qahramon (600-800), d7-d12 formalar va 4 butsa (120-400), Oltin yo'l (`GP=500`). Kartalar, +1 kuch, to'plar faqat tokenga, shuning uchun pulga tasodifiy buyum sotilmaydi.
- Belgilar: `icon("token")`/`.cn` feruza K, `icon("coin")`/`.cn.g` tilla to'p. `toast(t,p,n,1)` coin belgisini chiqaradi. `A.tk(n)` - token qanday yig'ilishi oynasi.
- `--tw` endi yuqori o'ng tugmalar eniga qarab o'zi hisoblanadi (main.js ResizeObserver). Play mahsulot ID lari o'zgarmagan (`tanga_500`...).

## 0.9.70: coin hisobi serverda, xarid tekshiruvi
- Coin balansi endi serverda: `fk.wal` (egasi telefondagi 64 belgili kalit, serverda xeshi), `fk.wal_buy` (cheklar), `fk.wal_item` (coinga olingan buyumlar), `fk.coin_item` (narxlar), `fk.coin_sku`. `meta.gc` faqat oxirgi balansni ko'rsatadi, `PL.addGold` yo'q.
- Telefon: `src/hamyon.js` kalit (`fk-hm`, bulut nusxasida ham ko'chadi), `src/pul.js` `sync()`, `spend(item,max)`, `buy(id)`. Buyum kodi: `k:` forma, `b:` butsa, `p:` qahramon, `g:` oltin yo'l (yil*12+oy). Bulutdan boshqa hamyon kelsa, `birlash` + `fk_w_merge` ikkalasini qo'shadi, eski kalit ham ishlayveradi.
- **Coin narxi yoki coinli buyum o'zgarsa, `fk.coin_item` ni ham o'zgartirish shart** (`pos` - KITD/BOOTD/STARS ichidagi o'rni, haftalik chegirma shundan hisoblanadi). Moslik: `server/narx.mjs`.
- Xarid: Edge Function `xarid` (`server/xarid.ts`, verify_jwt o'chiq, o'zi tekshiradi). Chekni Google'dan so'raydi, `fk_w_credit` (faqat service_role) bir marta yozadi, keyin consume. 6 soatda bir voided ro'yxati: qaytarilgan pulning coini ayriladi. Sir: `GOOGLE_SA` (Supabase > Edge Functions > Secrets, egasi o'zi kiritadi). Sir bo'lmasa GET `{ok:false}` va sotuv "Tez kunda" turadi.
- Sinov: `server/pg.sh` (lokal Postgres) + `srv.mjs` (soxta Google) + `t.mjs`. Haqiqiy Google cheki bilan hali sinalmagan.

## 0.9.71: natijalarni himoyalash, egasi hisoboti, do'st taklifi
- `server/himoya.sql` (jonli bazada). Kunlik chaqiriq: `fk_dc_go` chipta beradi (kuniga 3 ta), `fk_dc_end` xom ko'rsatkichlarni oladi, vaqtga moslikni `fk.st_ok` tekshiradi, ballni `fk.dc_score` hisoblaydi. `fk.dc_task` JS dagi `make()` bilan bir xil natija berishi shart: vazifa tartibi yoki `T` ro'yxati o'zgarsa, ikkalasi birga o'zgaradi (`server/t1.mjs` solishtiradi). Eski `fk_dc_put` yangi sayt chiqqach yopiladi.
- Reyting: `fk_result`, `fk_bot_end` vaqtga to'g'ri kelmagan hisobni olmaydi, shubha `fk.susp` ga yoziladi. Ko'p xil raqib bilan nizolashgan o'yinchining so'zi hisobga olinmaydi.
- `src/hisob.js`: kunlik umumiy sanoq (`fk_st`), shaxsiy ma'lumotsiz. Yangi o'yin turi qo'shilsa `tag` berib, `hisobot.html` dagi `TUR` ga nomi yoziladi.
- `public/hisobot.html` qo'lda tahrirlanmaydi: manbasi `tools/his.src.html`, `node tools/nom.mjs` buyum nomlarini qo'yadi. Ochish uchun sahifadagi kod `fk.own` da tasdiqlanadi.
- `src/taklif.js`: `/?t=KOD` havolasi, uch o'yindan keyin ikkalasiga 200 token, uch do'stga `t1` formasi (`KITM`).
- `til.js`: qisqa qoliplar ("{} va {}") endi gaplarga tegmaydi.

## 0.9.72: haftalik turnir, klanlar jangi, bayramlar
- `haftalik.js` (kalit `fk-wt`): kuniga 3 o'yin, hamma teng kuchda (`fx:1`), hafta bali eng yaxshi 5 o'yin yig'indisi. Ball va vaqtni server hisoblaydi: `fk_wt_get/go/end/claim`, jadval `fk.wt`, chipta `fk.tk` kind `wt`. Sovg'a kamida 5 kishi o'ynasa.
- Klanlar jangi: `fk.cw`, juftlik `fk_cl_add` ichida topiladi (`fk.cw_pair`), hisob eng faol 5 a'zo bali, sovg'a `fk_cl_claim` ro'yxatida `{k:'war',n:1|0|-1}`. Ekran: klan.js `jang()`.
- `bayram.js` (kalit `fk-by`): faqat mijozda, sanalar `EV` va hayit uchun `HY` (2031 gacha, keyin qo'shish kerak). 3 vazifa to'p (`BALLM`), 6 vazifa forma (`KITM`).
- Eski `fk_dc_put` yopilgan. Server kodi: `server/musobaqa.sql`. Sinov: `server/t2.mjs`, `tools/v.cjs`.

## 0.9.73: plyaj, maydonga xos to'p, ketma-ket fintlar, coinli sevinchlar
- 10-maydon `plyaj` (Chorvoq sohili). Maydon `fz:{rc,e,f}` bersa to'p boshqacha: `rc` dumalash ishqalanishi, `e` sakrash, `f` sakraganda saqlanadigan tezlik; `ft` ekrandagi izoh. `sim.js` `yer(fz)` har o'yin boshida chaqiriladi, `fz` yo'q bo'lsa oddiy qiymat. Simga tegadigan o'zgarish: `net.js` VER 9.
- Maydon qo'shilsa: `kochamaydon.js` COURTS+ENV+WORDS, `kocha.js` OP/BOSS/QS/QD, `sardor.js` USL, `karta.js`, `hikoya.js`, `public/kocha/<id>.webp`. Kunlik chaqiriq va haftalik turnir eski kunlarda eski maydon sonini ishlatadi (20816, 20823 chegaralari).
- Ketma-ket fint: bir xil surish 2,4 s ichida takrorlansa `KET` bo'yicha ikkinchi fint chiqadi (roul/croq>roll, elast/body>chop, rain/knock>heel). Faqat ko'cha maydonida. Mashqda `pre` bilan o'rgatiladi.
- Sevinchlar: `raketa`, `baliq` tokenga, `polvon`, `dutor` coinga (`CELEBX.co`, server `fk.coin_item` `s:` kodi, `server/sevinch.sql`). Xarid `dokon.js` `dk-c`/`dk-co`.
- Sinov: `tools/b23/` (`v.cjs cele|feint|kort`, `fiz.mjs` balans, `w.cjs` xarid, `o.cjs` menyudan o'yin, `rasm.cjs` maydon rasmi).

## 0.9.74: tabiiy harakat (inersiya)
- `inersiya.js`: tezlik o'zgarishi ellips bilan cheklanadi (oldinga, tormoz, yonga) va silliqlanadi. O'z o'yinchimiz 1.12 barobar, odamga qarshi kompyuter 0.72-0.8 barobar chaqqon: shu ikki son qiyinlikni belgilaydi. `siljish` driblingda to'p tegish nuqtasini, `tormoz` kelib to'xtash tezligini beradi.
- `tirik.js`: turgan o'yinchi og'irligini oyoqdan oyoqqa o'tkazadi, nafas oladi, xavf yaqin bo'lsa prujinadek turadi. `feet()` dan oldin chaqiriladi.
- Darvozabon 4.3 m/s gacha to'pga yuzlanib chekinadi (`fbl`).
- O'yin ichidagi zarbalar (drive, power, low, fin, knuck) `tepish()` bilan: to'liq orqaga tortish va yakun.
- O'yin to'xtaganda odamlar orasi kamida 1 m.
- `net.js` VER=10: eski versiya bilan onlayn o'ynab bo'lmaydi.
- Sinov: `tools/b24/` (kin, jav, lab.sh, fol.sh, top.sh, rec2.cjs oyoq sirpanishi, ku.sh).

## 0.9.75: kurash, qabul, sheriklar aqli, yuz ifodalari, ob-havo
- `kurash.js`: turtkidan keyin gavda tebranishi (`chayqal`), podkat ustidan sakrash (`oshish`), yelka orqali dumalash (`dumala`).
- Qabul: `sim.js` `receive()` to'p tanaga yetganda qaysi balandlikda bo'lishini hisoblab chest/thigh/toe tanlaydi, `havo()` to'p yo'lini beradi, `qabul.js` pozani, `feet.js` (`rcv`) oyoqni to'pga olib boradi. Xato ehtimoli `trap()` da `dri` ga bog'liq. Davomiylik `QD` da.
- `aql.js` `bosh()`: bo'sh joyni qidiradi (kim birinchi yetadi, pas yo'li, xG). Uchinchi sherik yugurishi `b.pv_.z`.
- `mimika.js` + `yuz.js` `EM`: zor, nafas, afsus, ogriq, sad, joy, shout. Uzoqdan ko'rinmasa yasalmaydi.
- `havo.js`: "", shom, tun, yom. Maydonlarga `BOR` ro'yxati. Onlaynda xona egasi tanlaydi (`cfg.hv`), sinovda `window.__hv`. Yomg'ir fizikasi `yerH`.
- `net.js` VER=11.
- Sinov: `tools/b25/` (qab2.sh, yuz.cjs, havo.cjs, ochiq.mjs, on_h.cjs).

## 0.9.76: futbolchi uslublari, gol takrori to'rt burchakdan, qiyinlik
- `xil.js`: har o'yinchining uslubi `XIL` (uni, tez, kuc, fin, zar, pas, dev): yurish qiyofasi, tana hajmi, fint ro'yxati, zarba turi, kompyuter qarorlari, sevimli sevinchi. `oz(at)` o'z o'yinchimiz uslubini eng baland mahoratidan topadi. `xq(p,f)` jamoa uslubiga (`ub`) qo'shiladi.
- Gol takrori: `kamera.js` `kochaR()` (yon, holatga qarab sekin burchak, chiroyli golda yana bittasi, yakunda gol urgan odamning yuzi). Yozuv `celeF` bilan sevinchni ham qamraydi. Bosilsa o'tkaziladi. Onlaynda takror yo'q.
- Qiyinlik: `kocha.js` `QS` (kuch), `QD` (aql), `QB` (sardor qo'shimchasi, uslubi kuchli sardorga kam). O'lchash: `node tools/b26/zina.mjs <maydon 0-9> N [k0 k1]`, N kichik bo'lsa natija 10 foizgacha sakraydi.
- `net.js` VER=12: eski versiya bilan onlayn o'ynab bo'lmaydi.
- Sinov: `tools/b26/` (zina, uslub, qator, gol.cjs, rp3.cjs takror yozuvi, ui.cjs ekranlar). Takror ko'chada `.rp.sk` emas `.rp.otk` sinfini ishlatadi, `.sk` boshqa joyda yashirilgan.
