# NovaEnglish Hub v10

Ingliz tilini o‘zbekcha tushuntirishlar bilan mustaqil mashq qilish uchun statik veb-ilova. HTML, CSS va JavaScript ishlatilgan. Darslar, rasmlar, audiolar va videolar arxiv ichida. Loyiha uchun paket o‘rnatish yoki kompilyatsiya qilish talab qilinmaydi.

## Ishga tushirish

ZIP faylni to‘liq oching. Tez ko‘rish uchun `index.html` faylini brauzerda oching. Bir nechta sahifa o‘rtasida natijalarni saqlash, subtitrlar va ilova keshidan foydalanish uchun quyidagi tartib tavsiya etiladi.

1. Python o‘rnatilgan kompyuterda `index.html` joylashgan papkadan terminal oching.
2. Windows’da `py -m http.server 8000 --bind 127.0.0.1` yoki boshqa tizimda `python3 -m http.server 8000 --bind 127.0.0.1` buyrug‘ini bajaring.
3. [Mahalliy saytni oching](http://127.0.0.1:8000/). Bu usulda barcha darslar, multfilmlar va ovozli matnlarni internetsiz ham ishlatish mumkin.
4. Serverni to‘xtatish uchun Ctrl+C bosing.

Hostingda `index.html` va barcha ichki papkalar tuzilishini saqlang. MP4 (H.264 va AAC), MP3 va WebVTT fayllarini qo‘llaydigan serverdan foydalaning. HTTPS orqali telefonga o‘rnatish uchun brauzer menyusidagi “Bosh ekranga qo‘shish” bandini tanlang. `index.html?app=1` ilova rejimini yoqadi, `?app=0` o‘chiradi. Xizmat fayli asosiy sahifalarni keshga yozadi. Onlayn nusxada katta media fayllari so‘rov bo‘yicha yuklanadi.

## O‘quv bo‘limlari

| Sahifa | Materiallar |
|---|---|
| Bosh sahifa | 21 savolli taxminiy daraja testi va oxirgi darsni davom ettirish |
| General English | A1, A2, B1, B2, C1 va C2 darajalarining har birida 20 tadan mavzu, jami 120 ta videodars |
| Grammatika | 12 zamon shakli, modal fe’llar, shart gaplar va boshqa mavzularga videohavolalar |
| Kids English | 8 ta videodars, 100 ta rasmli so‘z, talaffuz, so‘z topish va duel |
| Lug‘at | Dars va maqolalardagi inglizcha–o‘zbekcha juftliklar. Ikki tilda qidirish, daraja filtri, talaffuz, xatcho‘plar va test |
| Kutubxona | 16 ta inglizcha kitob, 20 ta ovozli maqola, 14 ta qisqa audio matn va 7 ta multfilm. Maqolalar uchun jami 130 ta savol |
| Aqlli kartalar | 112 ta kartadan kuniga 10 ta yangi so‘z. Probel bilan javob ochiladi, 1, 2, 3 tugmalari bilan baholanadi |
| Duel | Kids rejimida kompyuter yoki bir qurilmada ikki kishi uchun 15 soniyali savollar. Umumiy bo‘limda qo‘shimcha onlayn rejim bor |
| IELTS | Academic va General Training. Listening 4 qism va 40 savol. Reading 3 qism va 40 savol. Writing 2 topshiriq. Speaking 3 qism. |
| CEFR Multilevel | O‘zbekiston milliy imtihoniga tayyorlov. Listening 6 qism va 35 savol. Reading 5 qism va 35 savol. Writing 2 qismda 3 matn. Speaking 1.1, 1.2, 2 va 3. |
| Profil | Kunlik faollik, darajalar kesimida natijalar, tugallangan materiallar va xatcho‘plar |

## Profil va o‘quv rejasi

Birinchi tashrifda ism, familiya va yo‘nalish so‘raladi. Kids uchun familiya ixtiyoriy va test kerak emas. Profil ismi duel taxallusidan alohida saqlanadi. “Keyinroq” tugmasi shu oynada profilsiz foydalanish imkonini beradi. Profil, test, reja va o‘qilgan sahifalar shu brauzerda saqlanadi. Turli qurilmalar va domenlar o‘rtasida sinxronlash yo‘q.

Darajani bilgan o‘quvchi A1–C2 ni qo‘lda tanlashi yoki 21 savolli testni ishlashi mumkin. Testni yopib, keyin davom ettirsa bo‘ladi. Natijadan keyin 7, 14, 30, 60, 90 kun yoki 1–365 kun orasida boshqa muddat tanlanadi. Har bir kun 24 soat. O‘quvchi aniqlangan darajadagi 20 ta darsga o‘tadi. Boshqa darslarga kirish test natijasini o‘zgartirmaydi.

Muddat tugagach, bosh sahifa, profil yoki darslar bo‘limida qayta test taklif qilinadi. Ikki savollar to‘plami almashib keladi va javoblar aralashtiriladi. Profil oxirgi 25 natijani saqlaydi. Test o‘quvchiga mos mavzularni tavsiya qilish uchun mo‘ljallangan. Natija taxminiy, muddat qurilma soatiga bog‘liq.

## Bot bilan duel

Bot va o‘yinchi bir xil savolni bir vaqtda oladi. Oson, O‘rtacha va Qiyin darajalari botning tezligi va aniqligini o‘zgartiradi. Uzun so‘zga va harflarni terishga ko‘proq vaqt ketadi. Bot har savol boshida o‘yinchining javobidan mustaqil ravishda so‘zni va sarflaydigan vaqtini belgilaydi.

O‘yinda 10 ta savol bor. Har biriga 10 soniya, Kids rejimida 15 soniya beriladi. To‘g‘ri javobga tezlikka qarab 6–10 ball, xato yoki kechikkan javobga 0 ball beriladi. Har ikki tomon javob bergach, so‘z, vaqt va ball ko‘rinadi.

## Telefonga o‘rnatish

[Ilovani o‘rnatish](install.html) sahifasini HTTPS orqali oching. Android’da Chrome o‘rnatish oynasini taklif qilsa, tugmani bosing. Boshqa holatda sahifadagi ko‘rsatmalarga amal qiling. iPhone va iPad uchun Safari’da “Ulashish” → “Bosh ekranga qo‘shish”ni tanlang. O‘rnatishni foydalanuvchi tasdiqlaydi. Bosh ekrandan ochilganda sayt mustaqil ilova rejimida ishlaydi.

Kompyuterda ommaviy GitHub Pages manzili uchun QR-kod ko‘rsatiladi. Domenni almashtirsangiz, `install-qr.svg` va `js/install.js` dagi QR-kod manzilini birga yangilang. Natijalar foydalanuvchining brauzerida saqlanadi. Ayrim qurilmalarda ilova va brauzer alohida xotiradan foydalanishi mumkin. Audio va videolarni ijro etish uchun internet talab qilinishi mumkin.

## Kutubxona

[Kitoblar](kutubxona.html?view=books) bo‘limida to‘liq inglizcha matn, daraja bo‘yicha tavsiya, muallif yoki nom bo‘yicha qidirish, xatcho‘p, matn o‘lchami, sahifani eslab qolish va boblar bo‘yicha o‘tish mavjud. “Chop etish / PDF” butun asarni chop etish oynasiga tayyorlaydi. PDF sifatida saqlash imkoniyati brauzerga bog‘liq. Matnlar oflayn keshga kiradi. Yangi muqova rasmlari ilova uchun tayyorlangan.

### Inglizcha asarlarning matn manbalari

Quyidagi GITenberg nashrlaridan asarlarning matni ajratildi. Nashriyot e’lonlari, texnik yozuvlar va asl rasmlar kiritilmadi. O‘qishga qulay bo‘lishi uchun matnlar qayta sahifalandi. Darajalar tavsiyaviy.

- [The Tale of Peter Rabbit](https://github.com/GITenberg/The-Tale-of-Peter-Rabbit_14838/blob/master/14838.txt)
- [The Tale of Tom Kitten](https://github.com/GITenberg/The-Tale-of-Tom-Kitten_14837/blob/master/14837.txt)
- [The Tale of Benjamin Bunny](https://github.com/GITenberg/The-Tale-of-Benjamin-Bunny_14407/blob/master/14407.txt)
- [A Apple Pie](https://github.com/GITenberg/A-Apple-Pie_15809/blob/master/15809.txt)
- [Old Mother Hubbard and Her Dog](https://github.com/GITenberg/Old-Mother-Hubbard-and-Her-Dog_23348/blob/master/23348.txt)
- [The Little Red Hen](https://github.com/GITenberg/The-Little-Red-HenAn-Old-English-Folk-Tale_18735/blob/master/18735.txt)
- [The Three Bears](https://github.com/GITenberg/The-Three-Bears_23322/blob/master/23322.txt)
- [The Story of the Three Little Pigs](https://github.com/GITenberg/The-Story-of-the-Three-Little-Pigs_18155/blob/master/18155.txt)
- [Aesop’s Fables](https://github.com/GITenberg/Aesop-s-Fables_28/blob/master/28.txt)
- [The Wonderful Wizard of Oz](https://github.com/GITenberg/The-Wonderful-Wizard-of-Oz_55/blob/master/55.txt)
- [Alice’s Adventures in Wonderland](https://github.com/GITenberg/Alice-s-Adventures-in-Wonderland_11/blob/master/11-0.txt)
- [The Happy Prince and Other Tales](https://github.com/GITenberg/The-Happy-Prince-and-Other-Tales_902/blob/master/902-0.txt)
- [A Christmas Carol](https://github.com/GITenberg/A-Christmas-Carol_46/blob/master/46-0.txt)
- [The Time Machine](https://github.com/GITenberg/The-Time-Machine_35/blob/master/35-0.txt)
- [Dr. Jekyll and Mr. Hyde](https://github.com/GITenberg/The-Strange-Case-of-Dr.-Jekyll-and-Mr.-Hyde_43/blob/master/43-0.txt)
- [The Yellow Wallpaper](https://github.com/GITenberg/The-Yellow-Wallpaper_1952/blob/master/1952-0.txt)

### Maqolalar va media

[Maqolalar](kutubxona.html) dastlab barcha darajalarni ko‘rsatadi. Avvalgi `library.html` havolalari daraja, maqola, qidiruv va bo‘limni saqlab, yangi sahifaga o‘tadi. Brauzerda eski sahifa qolsa, internetga ulanib [yangi manzilni](kutubxona.html?level=Barchasi) oching. Brauzer ma’lumotlarini o‘chirmang.

[Kids](kutubxona.html?level=Kids), A1–C2, [CEFR Multilevel](kutubxona.html?level=CEFR) va [IELTS](kutubxona.html?level=IELTS) filtrlari mavjud. Imtihon uchun yozilgan besh maqola o‘z darajasida ham chiqadi. Ular qo‘shimcha o‘qish mashqlari. Darajalar taxminiy, savollar original va rasmiy imtihon to‘plamidan olinmagan.

Har bir maqola manbalarga tayangan holda o‘quvchilar uchun yozildi. Asl sahifalarga havolalar matn oxirida. O‘zbekcha mazmun bo‘limma-bo‘lim ochiladi. Tagi chizilgan so‘zdan tarjima va lug‘at xatcho‘piga o‘tiladi. Sarlavha yonidagi ovoz belgisi tegishli bo‘limdan tinglashni boshlaydi. Kokoro-82M sintezlagan inglizcha audio `listen/a-*.mp3` ichida, bo‘limlarning vaqti va maqolalar `js/articles.js` ichida. Test uchun kamida 70 foiz to‘g‘ri javob talab qilinadi. Natija, xatcho‘plar va o‘qish joyi shu brauzerda saqlanadi.

## Imtihonlarga tayyorlanish

Menyudan IELTS yoki CEFR Multilevel sahifasini oching. IELTS sahifasida Academic va General Training tanlanadi. Har biri uchun bittadan original variant mavjud. Ikki IELTS yo‘nalishida Listening va Speaking umumiy, Reading va Writing alohida. Multilevel mustaqil variant. Takroriy urinishda shu savollar yana chiqadi.

- “Mashq qilish” vaqt bilan cheklanmaydi. Listening matnini ochish, istalgan joyni qayta eshitish va uzoq pauzalarni o‘tkazish mumkin.
- “Vaqtli sinov” bitta bo‘limni ochadi. “Sinovni boshlash” to‘rt bo‘limni tartib bilan taklif qiladi. Keyingi bo‘limni o‘zingiz boshlaysiz. Ochilgan bo‘limda sahifadan chiqsangiz ham vaqt o‘tadi. Qaytganingizda “Davom ettirish”ni bosing. O‘tgan vaqt hisobga olinadi. Brauzer yopiq bo‘lsa, yakunlash keyingi kirishda bajariladi.
- IELTS Listening 30 daqiqa, ovoz bir marta. Multilevel Listening 45 daqiqa, har bir yozuv ikki marta. Savollarni o‘qish uchun pauzalar bor. Oxirida qolgan vaqt javoblarni tekshirish uchun. Reading hamda Writing bo‘limlariga 60 daqiqadan ajratiladi. Belgilangan savollarga “Savollar” tugmasi orqali qaytish mumkin.
- Speaking inglizcha ovozli savollar, rasm va mavzu kartalari bilan o‘tadi. IELTS suhbatini mashq qilish uchun vaqt savollar orasida taqsimlangan. Multilevel savollariga javob vaqti 30, 45 yoki 120 soniya. 2 va 3-qismlarda tayyorlanish uchun 60 soniyadan beriladi. Mikrofon ixtiyoriy. Yozuvni yuklab olish uchun sahifadan chiqishdan oldin “Yozuvni saqlash”ni bosing. Mikrofon uchun HTTPS yoki localhost tavsiya etiladi.
- Javoblar va oxirgi natija brauzerda saqlanadi. Savol tahlilida kalit va o‘zbekcha izohlar beriladi. Ball va daraja taxminiy. Rasmiy Multilevel Rasch hisobini bu ilova takrorlamaydi. Writing va Speaking javoblarini o‘qituvchi baholashi kerak. Matnli javoblar va mikrofon yozuvi alohida yuklab olinadi.
- “exam” papkasida original mashq savollari, xarita, rasmlar, audio va vaqt belgilari bor. Listening va Speaking uchun yangi sun’iy ovozlar Kokoro-82M yordamida tayyorlandi. Sinovlar js/exam.js va exam.css orqali boshqariladi. Bu ilova tayyorlov vositasi. Rasmiy savollar, sertifikat yoki kafolatlangan baho berilmaydi.

Format haqida [IELTS Academic](https://ielts.org/take-a-test/test-types/ielts-academic-test), [IELTS General Training](https://ielts.org/take-a-test/test-types/ielts-general-training-test), [Multilevel](https://uzbmb.uz/page/test_sinovlari_formati) hamda [Multilevel Speaking](https://uzbmb.uz/page/cefr_speaking) sahifalarida o‘qishingiz mumkin.

## Dars va baholash

Videodarslar 42–89 soniyalik ovozli slaydlardan iborat. Qoidalar o‘zbekcha yozilgan. Inglizcha misol va suhbatlar sun’iy ovozlar bilan o‘qilgan. Har bir mavzuda konspekt, tarjimali misollar va talaffuzli lug‘at bor. Ushbu qisqa kurs asosiy mavzularni mashq qilishga mo‘ljallangan. Daraja testi va IELTS mashqlari rasmiy sertifikat bermaydi.

- Videoni qayta ochsangiz, ko‘rgan joyingizdan davom ettirishingiz mumkin. Ko‘rilmagan qismni oldinga o‘tkazib testni ochib bo‘lmaydi.
- Video tugagach, 5–8 savolli test ochiladi. 70% yoki undan yuqori natija bilan dars tugallanadi. Har bir xato uchun tushuntirish va yakunda xatolar ro‘yxati bor.
- 70% dan kam ball olinsa, darsni yangidan tomosha qilish kerak. Natijalar sahifani yangilaganda ham shu brauzerda qoladi. Avval muvaffaqiyatli tugatilgan darsning eng yuqori bahosi saqlanadi.
- Kutubxona testlarida uchta savoldan kamida ikkitasiga to‘g‘ri javob berish kerak. Multfilmni qayta topshirish uchun uni qayta ko‘ring. Matnni qayta o‘qib mashqni takrorlash mumkin.
- Natijalar, xatcho‘plar, taxallus va esse qoralamasi shu brauzerning `localStorage` xotirasida saqlanadi. Boshqa qurilmaga avtomatik ko‘chmaydi. Eski natijalar uchun avvalgi domen, protokol va brauzerni saqlang. Profil orqali natijalar o‘chirilganda esse ham o‘chadi. Xatcho‘plar, do‘stlar, taxallus va mavzu sozlamasi saqlanadi.

## Ilova imkoniyatlari

- 128 ta dars va 7 ta multfilmda EN, UZ yoki ikki tildagi subtitrlarni tanlang. A va B orqali parchani qaytaring. 135 ta videoning mavjud sun’iy ovozi qayta ishlangan. Nutqning balandligi, tezligi, urg‘u va savol ohangi sozlandi. Avval oflayn saqlangan videolarning ovozi yangilanishi uchun ularni yangi versiyada qayta saqlang.
- HTTPS yoki localhost orqali ilovani bir marta ochib, oflayn tayyor holatini kuting. Tanlangan videoni “Oflayn saqlash” orqali qurilmaga yozing. Profil keshni yangilash va saqlangan videolarni olib tashlash imkonini beradi. PWA keshida barcha audiolar avtomatik saqlanmaydi. ZIP ichida barcha media bor.
- Kunlik maqsad 30 XP. Mahalliy vaqt bo‘yicha kunning ilk mashqi uchun 5 XP va 1 HP, to‘g‘ri javob uchun 2 XP beriladi. Darsdan o‘tish yana 10 XP, duel g‘alabasi 5 XP beradi. HP 3 dan boshlanadi, 0–10 oralig‘ida o‘zgaradi, darslarni to‘sib qo‘ymaydi.
- “Again” shu navbatda takrorlaydi. “Good” va “Easy” yangi so‘zni mos ravishda 1 va 4 kundan keyin qaytaradi. Keyingi muddatlar kartadagi tugmada ko‘rsatilgan.
- Talaffuzda A1–C2 va Kids uchun 22 ta gap bor. So‘zni bosib namunani tinglang. Mikrofon bilan 13 soniyagacha yozish yoki 15 soniyagacha, 8 MB dan oshmaydigan ovozli faylni tanlash mumkin. Mikrofon uchun ruxsat kerak. Brauzer uni cheklasa, yuqoridagi mahalliy server yoki HTTPS orqali kiring.
- Yashil so‘z mos keladi. Qizil so‘z boshqacha eshitilgan. Sariq so‘z tushirib qoldirilgan yoki noaniq eshitilgan. Dastur birinchi muammoli so‘zni avtomatik o‘qiydi. Kerakli so‘z ostida talaffuz belgilarini ko‘ring va namunani ovozingiz bilan solishtiring. 104 ta alohida so‘z uchun yozuvlar, qurilmadagi inglizcha ovoz yoki gapdan kesilgan namuna ishlatiladi.
- Tahlil qurilmada, WebAssembly orqali ishlaydi. Dastur gapdagi so‘zlar va cheklangan muqobillarni qidiradi. U erkin suhbatni matnga aylantirmaydi. Foiz mos so‘zlar ulushini taxminan ko‘rsatadi. Ayrim tovushlar, shovqin va aksent tufayli xato bo‘lishi mumkin. Yozuv yuborilmaydi va saqlanmaydi. Faqat eng yaxshi natija va XP olingan kun saqlanadi. Kamida bitta so‘z mos tushsa, shu gap uchun kuniga bir marta 15 XP olish mumkin.
- Nutqni tanish moduli SoundSwallower 0.6.3 asosida tuzilgan. Model va cheklangan lug‘at ilovaga kiritilgan. Litsenziya ma’lumotlari `assets/Speech-LICENSE.txt` faylida. Talaffuz bilan bog‘liq fayllar `js/asr.js`, `js/coach.js`, `js/segments.js` va `js/word-samples.js`.
- Rasmli duelda 100 ta so‘z uchun Noto Color Emoji asosidagi va maxsus chizilgan WebP tasvirlar ishlatiladi. Shrift litsenziyasi `assets/Noto-LICENSE.txt` faylida.
- Yangi modullar `js/hub.js` (menyu va natijalar), `js/deck.js` (takrorlash), `js/dashboard.js`, `js/player.js`, `js/cues.js`, `js/speaking.js`, `js/acoustic.js`, `js/models.js` va `nova.css`.

## Fayllar va sozlamalar

- `js/catalog.js` dars matnlari, misollar va savollarni saqlaydi. Darslar uchun ichki raqamlar 1–120, Kids uchun 121–128. Ekranda har daraja alohida raqamlanadi. `js/stories.js` ichidagi s1–s7 multfilmlarga, r1–r14 matnlarga tegishli.
- `videos` ichida videolar va subtitrlar, `art` ichida muqovalar, `listen` ichida MP3 fayllar bor. Talaffuz uchun avval brauzer ovozi, kerak bo‘lganda `js/audio.js` va `js/pronounce.js` orqali Flite yordamida tayyorlangan yozuvlar ishlatiladi.
- `js/app.js` menyu, audio va sozlamalarni, `js/academy.js` umumiy lug‘at va testlarni, `js/lesson.js` dars va qayta topshirishni boshqaradi. Uslublar `style.css`, `academy.css` va bo‘limlarning CSS fayllarida. Inter shriftining litsenziyasi `assets/OFL.txt` faylida.
- `sw.js` faylida kesh ro‘yxati va versiya bor. Yangi resurs qo‘shilsa, ro‘yxatni yangilang va versiya qiymatini o‘zgartiring.
- Ixtiyoriy Telegram, Instagram hamda ro‘yxatga olish formasi manzillari `config.js` orqali sozlanadi. Manzil bo‘sh qolsa, tegishli element ko‘rinmaydi. Forma sozlansa, unga ism, telefon raqami va yo‘nalish yuboriladi.
- Umumiy onlayn duel uchun internet va PeerJS xizmati zarur. Ikki o‘yinchi “Duel → Onlayn” bo‘limida kod almashadi. Ayrim tarmoqlar WebRTC ulanishini cheklashi mumkin. Mahalliy duel uchun tashqi xizmat kerak emas.
