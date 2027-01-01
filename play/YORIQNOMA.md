# Ko'cha futbolini Play Marketga chiqarish

Hammasi tayyor turgan narsalar shu papkada: belgi, reklama rasmi, skrinshotlar va uch tildagi matnlar. Sizdan akkaunt, kompyuter va 12 nafar sinovchi kerak.

## 1. Sizdan kerak bo'ladigan narsalar

- **Google Play Console akkaunti.** Bir martalik to'lovi bor (25 dollar), shaxsingiz hujjat bilan tasdiqlanadi.
- **Ochiq aloqa emaili.** U Play Marketda hammaga ko'rinadi. Shaxsiy manzilingiz o'rniga o'yin uchun alohida email ochgan ma'qul.
- **Node.js o'rnatilgan kompyuter** (nodejs.org saytidagi LTS versiyasi).
- **12 nafar sinovchi.** Akkaunt shaxsiy va 2023-yil 13-noyabrdan keyin ochilgan bo'lsa, Google o'yinni hammaga ochishdan oldin yopiq sinov talab qiladi: kamida 12 kishi 14 kun uzluksiz qatnashishi kerak. Kishilarni oldindan yig'ib qo'ying.

## 2. Ilova faylini yig'ish

Kompyuteringizda yangi bo'sh papka oching, unda terminalni ishga tushiring:

```
npm i -g @bubblewrap/cli
bubblewrap init --manifest https://futbol-karyera.vercel.app/ilova.webmanifest
```

Dastur JDK va Android SDK'ni o'zi yuklashni taklif qiladi, rozi bo'ling. Keyin savollar beradi:

| Savol | Javob |
|---|---|
| Domain | futbol-karyera.vercel.app |
| URL path | /?pwa=1 |
| Application name | Ko'cha futboli 5x5 |
| Short name | Ko'cha futboli |
| Application ID | uz.kochafutboli.app |
| Starting version code | 1 |
| Display mode | fullscreen |
| Orientation | landscape |
| Status bar color, Splash screen color | #151618 |
| Icon URL | https://futbol-karyera.vercel.app/icon-k512.png |
| Maskable icon URL | https://futbol-karyera.vercel.app/icon-m512.png |
| Monochrome icon, Play Billing, Geolocation | yo'q |

Kalit (signing key) uchun ikkita parol so'raladi. Keyin:

```
bubblewrap build
```

Ikki fayl chiqadi:

- `app-release-bundle.aab` Play Marketga yuklanadi
- `app-release-signed.apk` telefoningizga o'rnatib sinash uchun

**Diqqat:**

- `android.keystore` fayli va parollarini ishonchli joyda saqlang. Ular har bir yangilanishda kerak. Ularni menga ham, boshqa odamga ham yubormang.
- Application ID birinchi yuklashdan keyin hech qachon o'zgarmaydi. Boshqa nom xohlasangiz, hozir tanlang.

## 3. Saytni ilovaga bog'lash

Bu qilinmasa, o'yin tepasida brauzer qatori ko'rinib turadi.

1. `.aab` faylini Play Console'ga yuklang.
2. Play Console'da ilova imzosi (App signing) sahifasini oching.
3. U yerdagi **App signing key** uchun **SHA-256** barmoq izini nusxalab, menga yuboring. Bu maxfiy ma'lumot emas.
4. Men uni saytga `assetlinks.json` qilib joylayman.

## 4. Do'kon sahifasi

| Joyi | Fayl |
|---|---|
| Belgi, 512x512 | `belgi-512.png` |
| Reklama rasmi, 1024x500 | `uz`, `ru`, `en` papkalaridagi `reklama-1024x500.png` |
| Telefon skrinshotlari, 1920x1080 | shu papkalardagi `1` dan `6` gacha raqamli JPG rasmlar |
| Nomi, qisqa va to'liq tavsif | `matn.txt` |

Tillar ro'yxatida o'zbekcha chiqmasa, asosiy til qilib ruscha yoki inglizchani tanlang. Bu haqda ishonchli rasmiy ro'yxat topmadim, Play Console'ning o'zida ko'rinadi.

Turkum: Games, Sports. Narxi: bepul.

## 5. Anketalar uchun javoblar

Bu javoblar o'yinning hozirgi holatiga mos. Yuborishdan oldin o'qib chiqing, ular uchun akkaunt egasi javob beradi.

- **Maxfiylik siyosati:** https://futbol-karyera.vercel.app/maxfiylik.html
- **Hisobni o'chirish havolasi:** https://futbol-karyera.vercel.app/maxfiylik.html#ochirish
- **Reklama:** yo'q. **Ilova ichida xarid:** hozircha yo'q. 7-bo'limdagi ishlarni qilsangiz, "ha" ga o'zgartiring.
- **Yosh:** 13 va undan katta. Undan kichik yosh tanlansa, Google'ning bolalar uchun qo'shimcha talablari qo'llanadi.
- **Kontent reytingi:** zo'ravonlik, qimor va haqoratli so'z yo'q. O'yinchilar onlayn uchrashadi: chat yo'q, lekin bir-birining o'yindagi ismini, jamoa nomini, klan nomini va formadagi yozuvni ko'radi. Shuni albatta belgilang.
- **Data safety:**
  - Email manzili: ixtiyoriy, faqat hisob uchun
  - O'yindagi ism va foydalanuvchi raqami: ixtiyoriy, hisob va o'yin ishlashi uchun
  - O'yin natijalari, klan ballari va saqlangan o'yin: ixtiyoriy, o'yin ishlashi uchun
  - Ma'lumot uzatishda shifrlanadi: ha
  - O'chirishni so'rash mumkin: ha
  - Sotiladi yoki reklama uchun beriladi: yo'q

## 6. Keyingi yangilanishlar

O'yin sayt orqali ochilgani uchun yangi rejim va tuzatishlar ilovaga o'zi keladi. `.aab` faylini faqat ilova nomi, belgisi yoki Google talab qilgan Android darajasi o'zgarganda qayta yuklaysiz.

Talablar Google sahifalarida 2026-yil 31-dekabrda tekshirildi: yangi ilovalar Android 16 (API 36) uchun yig'ilishi kerak, Bubblewrap 1.28.1 shunday yig'adi.

## 7. Pul ishlash: coin sotuvi

O'yinda ikki xil pul bor. **Token** faqat o'ynab yig'iladi va sotilmaydi: kartalar, +1 kuch, arzon kiyimlar, to'plar. **Coin** faqat sotib olinadi: doston qahramonlari (kuchi 91-93), noyob formalar va butsalar, Oltin yo'l.

Do'konning "Coin" bo'limi tayyor, lekin to'lov ulanmaguncha tugmalar "Tez kunda" deb turadi. Pulni faqat Google Play qabul qiladi, o'yinning o'zi karta raqamini so'ramaydi.

1. Play Console'da to'lov profilini (merchant account) oching. Bank va hujjat ma'lumotlarini faqat Google sahifasida kiriting.
2. Beshta bir martalik mahsulot yarating. ID aynan shunday bo'lsin, narxni o'zingiz belgilaysiz:

| ID | Coin | Tavsiya narx |
|---|---|---|
| `tanga_500` | 500 | $0.99 |
| `tanga_1200` | 1200 | $1.99 |
| `tanga_3000` | 3000 | $3.99 |
| `tanga_7000` | 7000 | $7.99 |
| `boshlangich` | 1000, maxsus forma va afsonaviy o'yinchi | $0.99 |

ID dagi `tanga` so'zi o'yinchiga ko'rinmaydi. Mahsulot nomini "500 coin" kabi yozing.

`boshlangich` har o'yinchiga bir marta ko'rinadi, olingandan keyin do'kondan yo'qoladi.

3. `twa-manifest.json` da `"features": {"playBilling": {"enabled": true}}` deb yozing, keyin `bubblewrap update` va `bubblewrap build` qiling, yangi `.aab` ni yuklang.
4. Xaridni server tekshirishi uchun Google kalitini ulang. Kalit kiritilmaguncha sotuv ochilmaydi, tugmalar "Tez kunda" bo'lib turadi:
   - console.cloud.google.com da loyiha oching va **Google Play Android Developer API** ni yoqing.
   - IAM & Admin > Service Accounts da xizmat akkaunti yarating. Keys > Add key > JSON ni bosing, fayl kompyuterga tushadi.
   - Play Console > Users and permissions > Invite new users: xizmat akkauntining emailini yozing va shu ilova uchun ikki ruxsat bering: **View financial data, orders, and cancellation survey responses** hamda **Manage orders and subscriptions**. Ruxsat ishlashi uchun bir kungacha vaqt ketishi mumkin.
   - Supabase > futbol-karyera > Edge Functions > Secrets: nomi `GOOGLE_SA`, qiymati JSON faylning butun matni.
   - Bu fayl parol bilan teng. Uni hech kimga yubormang, chatga ham, GitHub'ga ham qo'ymang.
5. License testing ro'yxatiga o'z akkauntingizni qo'shib, avval pulsiz sinab ko'ring.
6. 5-bo'limdagi javobni yangilang: **Ilova ichida xarid: ha**. Tasodifiy karta to'plamlari faqat tokenga ochiladi, token esa sotilmaydi, shuning uchun pulga tasodifiy buyum sotilmaydi.

Token telefonda, coin esa serverda saqlanadi. Telefon almashganda ikkalasi ham bulutdagi nusxa bilan ko'chadi. Onlayn o'yin va kunlik chaqiriqda hammaning kuchi bir xil, sotib olingan kuch u yerda ustunlik bermaydi.
