(()=>{
 const {$,esc,icon}=Course;
 const times=[
  [15,'Present Simple','I work every day.','Odat yoki umumiy haqiqat'],
  [21,'Present Continuous','I am working now.','Ayni paytda davom etayotgan ish'],
  [33,'Present Perfect','I have finished my work.','Hozirga aloqador natija yoki tajriba'],
  [42,'Present Perfect Continuous','I have been working since nine.','Oldin boshlangan jarayon va uning davomiyligi'],
  [23,'Past Simple','I worked yesterday.','O‘tmishda tugagan ish'],
  [32,'Past Continuous','I was working at noon.','O‘tmishdagi muayyan paytda davom etgan ish'],
  [43,'Past Perfect','I had finished before she arrived.','O‘tmishdagi boshqa voqeadan oldin tugagan ish'],
  [61,'Past Perfect Continuous','I had been working for an hour when she called.','O‘tmishdagi voqeagacha davom etgan jarayon'],
  [31,'Future Simple','I will help you.','Va’da, bashorat yoki hozir qabul qilingan qaror'],
  [62,'Future Continuous','I will be working at noon tomorrow.','Kelajakning ma’lum paytida davom etadigan ish'],
  [63,'Future Perfect','I will have finished by Friday.','Kelajakdagi muddatgacha tugaydigan ish'],
  [64,'Future Perfect Continuous','By June I will have been working here for a year.','Kelajakdagi paytgacha jarayon qancha davom etishi']
 ];
 const modals=[
  [46,'Can / Could','I can swim. I could swim at five.','Hozirgi yoki o‘tmishdagi qobiliyat'],
  [48,'May / Might','It might rain. May I come in?','Ehtimollik yoki muloyim ruxsat so‘rash'],
  [47,'Must / Have to','You must stop. We have to wait.','Majburiyat va zarurat'],
  [47,'Mustn’t / Needn’t','You mustn’t enter. You needn’t wait.','Kirish taqiqlangan. Kutish shart emas.'],
  [60,'Should / Ought to','You should rest. You ought to rest.','Tavsiya va maslahat'],
  [60,'Shall','Shall we go?','Birgalikda ish qilishni taklif etish'],
  [45,'Will','I’ll carry that for you.','Yordam taklifi yoki qaror'],
  [78,'Would / Could','Would you help me? Could you open the door?','Muloyim iltimos'],
  [65,'Must / Might / Can’t + have + V3','He must have left already.','O‘tmish haqida xulosa yoki taxmin'],
  [66,'Should / Could + have + V3','We should have called.','Afsus yoki boy berilgan imkoniyat'],
  [105,'Needn’t have + V3','You needn’t have paid.','Bajarilgan ish aslida shart emas edi']
 ];
 const conditions=[
   [49,'Zero conditional','If you heat ice, it melts.','Umumiy qonuniyat · present + present'],
   [50,'First conditional','If it rains, we’ll stay home.','Real kelajak · present + will'],
   [51,'Second conditional','If I had time, I would travel.','Hozirgi yoki kelajakdagi faraz · past + would'],
   [67,'Third conditional','If I had known, I would have called.','O‘tmishdagi faraz · past perfect + would have + V3'],
   [68,'Mixed conditionals','If I had slept well, I wouldn’t be tired now.','O‘tmishdagi sabab va hozirgi natija'],
   [79,'Unless / As long as','You can join us as long as you arrive by ten.','Chegaralovchi shartlar'],
   [87,'Inversion','Had I known, I would have called.','If ishlatilmagan rasmiy shart gap'],
   [104,'Implied conditions','Without your help, I would have failed.','Shart alohida ergash gapsiz beriladi']
 ];
 function cards(list){
   return `<div class="guide-grid">${list.map(([id,label,en,desc])=>`<a href="lesson.html?n=${id}"><span class="cap">${NH.catalog[id-1].level} · ${Course.num({id})}-dars ${icon('play')}</span><h3>${esc(label)}</h3><p>${esc(desc)}</p><b lang="en">${esc(en)}</b></a>`).join('')}</div>`
 }
 const other=[
 ['Boshlang‘ich mavzular va kundalik suhbat',[1,2,3,4,5,6,7,9,13,14,17,18,20,29,30,39]],
 ['Ot, olmosh, sifat, ravish va predloglar',[8,10,11,12,25,26,27,34,35,56,57,58,88]],
 ['Fe’l shakllari va murakkab gaplar',[16,19,22,24,28,37,38,41,44,52,53,54,55,69,70,71,72,73,83,84,85,86,89,102,106,107]],
 ['Savol, bog‘lovchi va gap tuzilishi',[36,59,74,81,82,93,94,101,103,108,109]],
 ['Talaffuz, tinglash va gapirish',[77,80,95,96,99,112,113,114,115,116,119]],
 ['O‘qish, yozish, so‘z va iboralar',[40,75,76,90,91,92,97,98,100,110,111,117,118,120]]
 ];
 $('guidebook').innerHTML=`<h2 id="times">12 ta zamon shakli</h2><p>O‘quv jadvallarida hozirgi, o‘tgan va kelasi vaqtning har biri to‘rt shaklda ko‘rsatiladi. V3 fe’lning uchinchi shaklini bildiradi.</p>${cards(times)}
 <h2 id="modals">Modal fe’llar va o‘xshash birikmalar</h2>${cards(modals)}
 <h2 id="if">Shart gaplar</h2>${cards(conditions)}
 <h2 id="other">Boshqa mavzular</h2>${other.map(([name,ids])=>`<details><summary>${esc(name)}</summary>${ids.map(id=>`<a href="lesson.html?n=${id}">${NH.catalog[id-1].level} · ${Course.num({id})}. ${esc(NH.catalog[id-1].title)} →</a>`).join('')}</details>`).join('')}`;
 if(location.hash)$(location.hash.slice(1))?.scrollIntoView()
})();
