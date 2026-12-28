(()=>{

 'use strict';
 const $=id=>document.getElementById(id),host=$('exam'),{esc,get,set,ico,modal}=NH;
 const multi=document.body.classList.contains('cefr'),keys=['L','R','W','S'];
 const labels={L:'Listening',R:'Reading',W:'Writing',S:'Speaking'};
 const icon={L:'sound',R:'general',W:'grammar',S:'speaking'};
 const times={L:multi?2700:1800,R:3600,W:3600};
 const common=NH.paper,audio=new Audio(),voice=new Audio();
 const paths={a:'IELTS Academic',g:'IELTS General Training',c:'CEFR Multilevel'};
 const list=(a,fn)=>a.map(fn).join('');
 const fmt=n=>`${String(Math.floor(n/60)).padStart(2,'0')}:${String(Math.floor(n%60)).padStart(2,'0')}`;
 const number=i=>String.fromCharCode(65+i);
 const normalize=t=>String(t||'').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[.,!?]$/,'');
 const count=t=>(t||'').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)?.length||0;
 const uid=()=>Date.now().toString(36);
 const chunk=(text)=>list(text.split('\n\n'),x=>`<p>${esc(x).replace(/\n/g,'<br>').replace(/^([A-Z])(?:\.\s+|   )/,'<b class="para">$1</b> ')}</p>`);
 const wordForm=(w,n)=>w.hi?(n<w.lo?`${w.lo-n} so‘z yetishmaydi`:n>w.hi?`${n-w.hi} so‘z ortiqcha`:'Hajm mos'):w.lo===50?'Taxminan 50 so‘z':n>=w.lo?'Minimal hajmga yetdingiz':`Yana ${w.lo-n} so‘z`;
 const outcomes=(q,t)=>(q.a.split('|').some(a=>normalize(a)===normalize(t)));
 const brief=()=>({L:multi?'6 qism · 35 savol':'4 qism · 40 savol',R:multi?'5 qism · 35 savol':'3 qism · 40 savol',W:multi?'2 qism · 3 matn':'2 topshiriq',S:multi?'1.1, 1.2, 2 va 3-qismlar':'3 qism · suhbat'});
 const guidance=k=>({L:multi?'Har bir audio ikki marta yangraydi. Savollarni oldindan o‘qing.':'Sinovda har bir yozuv bir marta yangraydi. Javoblarni tinglash davomida kiriting.',R:'Vaqt ichida matnlar orasida erkin o‘ting. Har bir savoldagi so‘z chegarasiga rioya qiling.',W:multi?'Do‘stingizga xat, rasmiy xat va muhokama uchun javob yozing.':'Birinchi topshiriqqa taxminan 20, ikkinchisiga 40 daqiqa ajrating. Ikkinchi topshiriqning bahoga ta’siri ikki baravar katta.',S:'Savollarga ovoz chiqarib javob bering. Mikrofon ixtiyoriy. Yozuvni sahifadan chiqishdan oldin yuklab oling.'}[k]);
 const minutes=k=>k==='S'?multi?'~15 daq.':'11–14 daq.':times[k]/60+' daq.';
 const section=k=>`<span class="skill-icon ic${k}">${ico(icon[k])}</span>`;
 const closePopup=()=>{if($('modal').open)NH.close()};
 let route=multi?'c':new URLSearchParams(location.search).get('type')==='general'?'g':'a';
 let paper,run,part=0,review=false,mode='home',tick=0,activeId='',audioIndex=-1,waiting=false,filter=false,storeKey,lastKey;
 let sampler=null,mic=null,recording=null;
 const keyOf=r=>r.id+'-'+r.skill;
 function choose(){
  storeKey='nh_exam_'+route;lastKey='nh_last_'+route;
  paper={...common,...(route==='g'?common.general:null)};
  for(const k of ['L','R']){
   let n=0;
   paper[k].forEach((p,pi)=>{
    p.first=n+1;
    for(const g of p.groups)for(const q of g.questions){q.no=++n;q.pi=pi;q.bank=g.bank}
    p.last=n
   })
  }
 }
 function persist(){if(mode==='active'&&!review&&run)set(storeKey,run)}
 function jump(){window.scrollTo({top:0,behavior:'instant'});$('main').focus({preventScroll:true})}
 function clearMedia(){
  clearInterval(tick);voice.onended=voice.onerror=null;voice.pause();
  audio.onended=audio.onerror=audio.onplaying=audio.ontimeupdate=audio.onpause=audio.onwaiting=null;audio.pause();
  audioIndex=-1;waiting=false;activeId='';stopMic()
 }
 function switchMode(next){
  mode=next;review=next==='review';
  document.body.classList.toggle('testing',['active','review'].includes(mode));
  jump()
 }
 function allQ(k){return paper[k].flatMap(p=>p.groups.flatMap(g=>g.questions))}
 function scored(k,answers){
  const qs=allQ(k),total=qs.length,right=qs.filter(q=>outcomes(q,answers[q.no])).length;
  const filled=qs.filter(q=>normalize(answers[q.no])).length;
  return {right,total,filled}
 }
 function band(k,n){
  if(multi)return n>=28?'C1':n>=18?'B2':n>=10?'B1':'B1 dan past';
  // Approximate cutoffs, only for this practice paper. Official conversions depend on test difficulty.
  const cut=k==='L'?[1,3,5,7,10,13,16,18,23,26,30,32,35,37,39]:
    route==='g'?[1,3,6,9,12,15,23,27,30,32,35,36,37,38,40]:
    [1,3,5,7,10,13,15,19,23,27,30,33,35,37,39];
  return n?'Band '+(1.5+.5*cut.filter(i=>n>=i).length).toFixed(1):'Band 0'
 }
 function summary(k,out){
  if(k==='W')return paper.W.map((p,i)=>count(out.a[i])).join(' / ')+' so‘z';
  if(k==='S')return `${Object.keys(out.a).length} / ${paper.S.length} bosqich`;
  const {right,total}=scored(k,out.a);
  return `${right} / ${total} · ≈ ${band(k,right)}`
 }
 function home(){
  clearMedia();switchMode('home');choose();
  const pending=get(storeKey,null),last=get(lastKey,null),head=paths[route];
  const variant=!multi?`<div class="choose7" role="group" aria-label="IELTS turi"><button data-route="a" aria-pressed="${route==='a'}">Academic</button><button data-route="g" aria-pressed="${route==='g'}">General Training</button></div>`:'<span class="multitag">O‘zbekiston · B1 – C1</span>';
  const cards={L:multi?'Qisqa suhbatlar, e’lon, xarita va ma’ruza. Har bir yozuv ikki marta.':'Kundalik suhbat, yo‘riqnoma, talabalar suhbati va ma’ruza. Har biri bir marta.',R:multi?'Bo‘shliqlar, e’lonlar, sarlavhalar va ikkita tahliliy matn.':route==='g'?'Kundalik e’lonlar, ishga oid hujjatlar va bitta uzun maqola.':'Uchta uzun maqola, sarlavhalar, dalillar va muallif fikrini tahlil qilish.',W:multi?'Norasmiy va rasmiy xatlar, onlayn munozara uchun fikr.':route==='g'?'Kamida 150 so‘zli xat va 250 so‘zli esse.':'Jadval tahlili va esse. Kamida 150 va 250 so‘z.',S:multi?'Shaxsiy savollar, ikkita rasm, mavzu bo‘yicha nutq va bahs.':'Tanishuv, mavzu kartochkasi va kengaytirilgan muhokama.'};
  const panel=last?`<div class="panel history7"><div class="between"><h2>Oxirgi natija</h2><span>${new Date(last.when).toLocaleDateString('uz-UZ')}</span></div>${list(Object.keys(last.done),k=>`<button class="result7" data-history="${k}">${section(k)}<b>${labels[k]}</b><span>${summary(k,last.done[k])}</span><span class="link7">Tahlil</span></button>`)}</div>`:'';
  host.innerHTML=`<header class="homeTitle"><h1>${multi?'CEFR Multilevel':'IELTS'}</h1>${variant}</header>
   <div class="mast7"><div><span class="strap7">${multi?'Milliy sertifikat':head} · 1-variant</span><h2>To‘liq sinov</h2><p>Listening, Reading, Writing va Speaking</p>
   <div class="start7"><button class="btn" data-build="full">${pending?.kind==='full'?'Sinovni davom ettirish':'Sinovni boshlash'}</button><b>${multi?'165 daqiqa':'150 daqiqa'} + Speaking</b></div></div>
   <div class="emblem7" aria-hidden="true"><img src="assets/${multi?'activity-2':'track-1'}.webp" alt=""></div></div>
   ${pending?`<div class="resume7"><div><b>${labels[pending.skill]} · ${pending.kind==='practice'?'Mashq':'Sinov'}</b><p>${pending.waiting?'Keyingi bo‘lim tayyor.':pending.deadline?'Vaqt hisobi davom etadi.':'Oxirgi javoblar saqlandi.'}</p></div><button class="btn sm" data-resume>Davom ettirish</button><button class="inline" data-discard>Bekor qilish</button></div>`:''}
   <div class="sub7"><h2>Bo‘limlar bo‘yicha tayyorlanish</h2><a class="inline" href="${multi?'ielts':'cefr'}.html">${multi?'IELTS':'CEFR Multilevel'}</a></div>
   <div class="skills7">${list(keys,k=>`<article class="panel skill7"><header>${section(k)}<div><h3>${labels[k]}</h3><div class="hint7">${brief()[k]}</div></div><span class="times7">${minutes(k)}</span></header><p>${cards[k]}</p><div><button class="btn sm sec" data-practice="${k}">Mashq qilish</button><button class="btn sm" data-timed="${k}">Vaqtli sinov</button></div></article>`)}</div>
   <a class="inline" href="kutubxona.html?level=${multi?'CEFR':'IELTS'}">${ico('library')} ${multi?'CEFR Multilevel':'IELTS'} uchun maqolalar →</a>
   ${panel}
   <div class="panel calc7" id="band"><h2>${multi?'Multilevel darajasini':'IELTS bandini'} hisoblash</h2><p>${multi?'4 ta standartlashtirilgan ballni kiriting. Har bo‘lim uchun 0–75 ball. To‘g‘ri javoblar sonidan rasmiy ballni aniqlab bo‘lmaydi.':'Bo‘limlar bo‘yicha 0 dan 9 gacha baholaringizni kiriting. Umumiy band eng yaqin yarim ballgacha yaxlitlanadi.'}</p><form id="bands">${list(keys,k=>`<label>${labels[k]}<input type="number" inputmode="decimal" name="${labels[k]}" min="0" max="${multi?75:9}" step="${multi?1:.5}" placeholder="0–${multi?75:9}" required></label>`)}<button class="btn sm">Hisoblash</button></form><strong id="calcOut" role="status"></strong></div>
   <details class="panel guide7"><summary>Sinov qanday o‘tadi?</summary><p>Har bir yo‘nalish uchun bitta variant mavjud. Qayta urinsangiz, shu topshiriqlar takrorlanadi.</p><p>“Mashq qilish” rejimida vaqt chegarasi yo‘q. Audioni qayta eshitish mumkin. Vaqtli sinovda vaqt tugagach javoblar avtomatik topshiriladi. To‘liq sinovda keyingi bo‘limni o‘zingiz ochasiz. Sinov tugagach to‘g‘ri javoblar va izohlar chiqadi.</p><p>${multi?'O‘zbekistondagi ko‘p darajali imtihon formati asosida. Haqiqiy Listening va Reading ballari Rasch metodi bilan hisoblanadi.':'Academic va General Training uchun Listening hamda Speaking bir xil. Reading va Writing topshiriqlari farq qiladi. Haqiqiy imtihonda band chegaralari o‘zgarishi mumkin.'} Matn va savollar NovaEnglish uchun tuzilgan. Audio sun’iy ovozlar yordamida tayyorlangan. Writing va Speaking uchun o‘qituvchi bahosi kerak. Natijalar faqat mashq uchun.</p>
   <a class="inline" rel="noopener" target="_blank" href="${multi?'https://uzbmb.uz/page/test_sinovlari_formati':'https://ielts.org/take-a-test/test-types/'+(route==='a'?'ielts-academic-test':'ielts-general-training-test')}">Rasmiy format</a></details>
   ${!multi&&get('nh_essay','')?`<details class="panel guide7"><summary>Avvalgi esse qoralamasi</summary>${chunk(get('nh_essay',''))}</details>`:''}`;
  const saved=get(multi?'nh_cefr_band':'nh_band',{}),form=$('bands');
  const result=obj=>$('calcOut').textContent=obj.overall==null?'':multi?`${obj.overall} ball · ${obj.level}`:`Umumiy band · ${Number(obj.overall).toFixed(1)}`;
  keys.forEach(k=>form.elements[labels[k]].value=saved[labels[k]]??'');result(saved);
  form.onsubmit=e=>{
   e.preventDefault();const scores=Object.fromEntries(keys.map(k=>[labels[k],+form.elements[labels[k]].value]));
   const avg=Object.values(scores).reduce((a,b)=>a+b,0)/4;
   scores.overall=multi?Math.round(avg):Math.round(avg*2)/2;
   if(multi)scores.level=bandFromScore(scores.overall);
   set(multi?'nh_cefr_band':'nh_band',scores);result(scores);NH.paint()
  };
  if(location.hash==='#band')$('band').scrollIntoView()
 }
 function bandFromScore(n){return n>=65?'C1':n>=51?'B2':n>=38?'B1':'B1 dan past'}
 function safeNew(fn){
  if(!get(storeKey,null)){fn();return}
  modal('Oldingi urinish tugallanmagan','<p>Yangi sinovni boshlasangiz, tugallanmagan urinishning javoblari o‘chadi.</p>',[{label:'Ortga',cls:'sec'},{label:'Yangi sinov',fn}])
 }
 function start(kind,k){
  const pending=get(storeKey,null);
  if(kind==='full'&&pending?.kind==='full'){resume();return}
  const timed=kind!=='practice';
  const text=kind==='full'?`<p>Bo‘limlar ketma-ket ochiladi. Listening va Reading javoblari oxirida tekshiriladi. Writing va Speaking javoblarini o‘qituvchiga berishingiz mumkin.</p>`:'';
  const h=`${text}<p>${guidance(k)}</p><p>${timed?'Bo‘lim boshlanganidan keyin vaqt to‘xtamaydi.':'Vaqt cheklanmaydi. Qismlarni o‘zingiz tanlaysiz.'}</p>`;
  modal(kind==='full'?paths[route]:labels[k]+' · '+(timed?minutes(k):'Mashq'),h,[{label:'Bekor qilish',cls:'sec'},{label:'Boshlash',fn:()=>safeNew(()=>{
   run={id:uid(),kind,skill:k,done:{}};begin()
  })}])
 }
 function begin(){
  const k=run.skill;
  Object.assign(run,{part:0,a:{},flags:{},waiting:false,at:0,deadline:run.kind==='practice'||k==='S'?0:Date.now()+times[k]*1000,started:Date.now(),stage:null});
  openSection()
 }
 function resume(){
  run=get(storeKey,null);if(!run)return home();
  if(run.waiting)return interlude();
  openSection()
 }
 function openSection(){
  clearMedia();switchMode('active');filter=false;activeId=keyOf(run);
  part=run.part;persist();
  if(run.deadline&&Date.now()>=run.deadline)return finish();
  frame();
  if(run.skill==='L'){
   if(timed())resumeTrack();else loadTrack(part,false,run.at||0)
  }
  if(run.skill==='S')startSpeaking(true);
  tick=setInterval(pulse,300);pulse()
 }
 const timed=()=>!review&&run.kind!=='practice';
 function interlude(){
  clearMedia();switchMode('between');
  const k=run.skill;
  host.innerHTML=`<div class="panel inter7">${section(k)}<span class="hint7">${paths[route]} · ${keys.indexOf(k)+1} / 4</span><h1>${labels[k]}</h1><p>${brief()[k]} · ${minutes(k)}</p><p>${guidance(k)}</p><button class="btn" data-begin>Bo‘limni boshlash</button><button class="inline" data-home>Saqlab chiqish</button></div>`
 }
 function askFinish(){
  const k=run.skill;
  const unanswered=k==='L'||k==='R'?allQ(k).filter(q=>!normalize(run.a[q.no])).length:0;
  modal(labels[k]+' bo‘limini topshirasizmi?',`<p>${unanswered?`${unanswered} ta savol javobsiz qoldi. `:''}Topshirgandan keyin bu bo‘lim javoblarini o‘zgartirib bo‘lmaydi.</p>`,[{label:'Davom ettirish',cls:'sec'},{label:'Topshirish',fn:finish}])
 }
 function finish(){
  if(mode!=='active')return;
  closePopup();clearMedia();
  const k=run.skill;
  run.done[k]={a:run.a,flags:run.flags,started:run.started,ended:Date.now()};
  if(k==='L'||k==='R'){
   const {filled,right}=scored(k,run.a);
   if(filled>0)NH.earn(filled,right,{xp:right,hp:right?1:0})
  }
  if(run.kind==='full'&&k!=='S'){
   run.skill=keys[keys.indexOf(k)+1];run.waiting=true;run.deadline=0;persist();return interlude()
  }
  run.when=Date.now();run.waiting=false;
  if(set(lastKey,run)){try{localStorage.removeItem(storeKey)}catch{}}
  overview()
 }


 function overview(){
  clearMedia();switchMode('results');
  const last=get(lastKey,null);
  if(!last)return home();
  host.innerHTML=`<div class="sub7"><h1>Sinov natijalari</h1><button class="btn sec sm" data-home>Bo‘limlarga qaytish</button></div>
   <div class="panel history7"><span class="strap7">${paths[route]} · 1-variant</span>
   ${list(Object.entries(last.done),([k,r])=>{
    const s=k==='L'||k==='R'?scored(k,r.a):null;
    return `<button class="result7" data-history="${k}">${section(k)}<div><b>${labels[k]}</b><div class="hint7">${s?`${s.filled-s.right} ta xato · ${s.total-s.filled} ta javobsiz`:'O‘qituvchi baholaydi'}</div></div><b>${summary(k,r)}</b><span class="link7">${s?'Xatolar tahlili':'Ko‘rish'}</span></button>`
   })}<p>${multi?'Daraja har bir bo‘lim uchun taxminiy. Rasmiy natijalar Rasch metodi bilan hisoblanadi.':'Ko‘rsatilgan bandlar taxminiy. Writing va Speaking uchun mutaxassis bahosi kerak.'}</p></div><div id="listenBack"></div>
   <div class="bottom7"><button class="btn sm sec" data-export>Javoblarni yuklab olish</button><button class="btn sm" data-history="${Object.keys(last.done)[0]}">Javoblarni ko‘rish</button></div>`;
  showRecording()
 }
 function history(k){
  const last=get(lastKey,null);if(!last?.done[k])return home();
  clearMedia();switchMode('review');part=0;filter=false;
  run={id:last.id,skill:k,...last.done[k],kind:last.kind};frame();
  if(k==='L')loadTrack(part,false)
 }
 function download(){
  const last=get(lastKey,null);
  let text=paths[route]+' · '+new Date(last.when).toLocaleString()+'\n';
  for(const [k,out] of Object.entries(last.done)){
   text+=`\n${labels[k]} · ${summary(k,out)}\n\n`;
   if(k==='L'||k==='R')for(const q of allQ(k))text+=`${q.no}. ${q.q}\nJavobingiz — ${choice(q,out.a[q.no])}\nTo‘g‘ri javob — ${choice(q,q.a)}\n${q.why}\n\n`;
   if(k==='W')paper.W.forEach((p,i)=>text+=p.title+'\n'+(p.notice?p.notice+'\n':'')+p.body+'\n'+(p.table?p.table.map(x=>x.join('  ')).join('\n')+'\n':'')+'\n'+(out.a[i]||'—')+'\n\n');
   if(k==='S')paper.S.forEach(p=>text+=p.title+' · '+p.q+'\n'+(p.points||[]).join('\n')+'\n');
  }
  const url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download=`NovaEnglish-${route}-${last.when}.txt`;link.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
 }
 function choice(q,a){
  if(!a)return '—';
  const opts=q.options||q.bank;
  return a.split('|').map(x=>{
   const val=opts?.[x.charCodeAt(0)-65];
   return val&&val!==x?x+' · '+val:x
  }).join(' / ')
 }
 function frame(){
  const k=run.skill;
  const details=k==='L'||k==='R';
  host.innerHTML=`<header class="examTop"><div class="examTitle">${section(k)}<div><b>${labels[k]}</b><span class="hint7">${paths[route]} · ${review?'Tahlil':timed()?'Sinov':'Mashq'}</span></div></div>
   <button class="inline mobileText7" data-material hidden>Matn</button><span class="watch7" id="clock" role="timer">${review?'Natija':timed()?(k==='S'?'Speaking':fmt(times[k])):'Mashq'}</span>
   <div class="headButtons"><button class="btn sm sec" data-exit>${review?'Natijalar':'Chiqish'}</button>${review?'<button class="btn sm" data-home>Bo‘limlar</button>':'<button class="btn sm" data-finish>Topshirish</button>'}</div></header>
   <div id="sessionBar"></div><div id="workspace"></div>
   ${k!=='S'?'<div id="steps7" class="bottom7"></div>':''}`;
  if(review&&k!=='S')$('clock').textContent=summary(k,run);
  if(k==='S'){
   if(review){
    $('workspace').innerHTML=`<div class="panel pane7"><h2>Speaking</h2><p>${summary(k,run)} ko‘rib chiqildi. Yozuvingizni tinglab, nutq ravonligi, so‘z boyligi, grammatik aniqlik va talaffuzga e’tibor bering. Ballni o‘qituvchi belgilaydi.</p><div id="listenBack"></div>${list(paper.S,(p,i)=>`<details class="sReview"><summary>${p.title} · ${esc(p.q)}</summary>${sBody(p)}<button class="btn sm sec" data-audition="${i}">${ico('sound')} Savolni tinglash</button></details>`)}</div>`;showRecording()
   }
   return
  }
  $('sessionBar').innerHTML=`<div class="partBar" id="parts7"></div>${details?`<div class="count7"><span id="left7"></span><div class="meter"><i id="filled7"></i></div>${!review?`<button class="inline" data-grid>Savollar <span id="flagCount"></span></button>`:'<button class="inline" data-filter>Faqat xatolar</button>'}</div>`:''}
  ${k==='L'?`<div class="player7"><div id="audioPod"></div><div class="meter"><i id="audioBar"></i></div><span id="audioMsg" role="status"></span><button class="inline" data-track hidden>Audioni davom ettirish</button>${!timed()?'<button class="inline" data-skip>Nutqqa o‘tish</button>':''}</div>`:''}`;
  if(k==='L'){
   audio.controls=!timed();audio.preload='metadata';audio.setAttribute('aria-label','Listening');
   $('audioPod').append(audio)
  }
  showPart()
 }
 function partName(i){
  const k=run.skill,p=paper[k][i];
  return k==='W'?p.title:`${k==='R'&&!multi&&route==='a'?'Passage':'Part'} ${i+1}`
 }
 function showPart(){
  const k=run.skill,p=paper[k][part];
  $('parts7').innerHTML=list(paper[k],(item,i)=>`<button data-part="${i}" aria-pressed="${part===i}" class="${i===audioIndex?'onAir':''}">${partName(i)}${k==='W'?'':` <small>${item.first}–${item.last}</small>`}</button>`);
  const steps=$('steps7');
  steps.innerHTML=`<button class="btn sm sec" data-part="${part-1}" ${part?'':'disabled'}>Oldingi qism</button><span class="hint7">${part+1} / ${paper[k].length}</span>${part+1<paper[k].length?`<button class="btn sm" data-part="${part+1}">Keyingi qism</button>`:review?'<button class="btn sm" data-exit>Natijalar</button>':'<button class="btn sm" data-finish>Topshirish</button>'}`;
  const shortcut=host.querySelector('[data-material]');
  shortcut.hidden=!(k==='R'||k==='W'||(k==='L'&&multi&&part===3));
  shortcut.textContent=k==='L'?'Xarita':k==='W'?'Topshiriq':'Matn';
  if(k==='W')return writing(p);
  let side=k==='R'?chunk(p.text):'';
  if(k==='L'&&multi&&part===3)side='<img class="map7" alt="Birch Park. The lake is northwest of the fountain. Main gate on the south, East gate to the right. Marked locations A to H." src="exam/park.svg">';
  if(k==='L'&&!timed())side+=`<details class="transcript7"><summary>Audio matni</summary>${chunk(p.text.replace(/\n---\n/g,'\n\n').replace(/^F: /gm,'Woman · ').replace(/^M: /gm,'Man · '))}</details>`;
  const showSide=!!side&&(k==='R'||multi&&part===3||review);
  const titles=`<span class="strap7">${partName(part)}</span><h2 lang="en">${esc(p.title)}</h2>`;
  const markup=list(p.groups,g=>{
   const visible=g.questions.filter(q=>!filter||!outcomes(q,run.a[q.no]));
   if(!visible.length)return '';
   const opts=g.bank&&g.bank.some((b,i)=>b!==number(i));
   return `<section class="group7"><strong class="groupTitle">Questions ${g.questions[0].no}–${g.questions.at(-1).no}</strong><p class="instructions7" lang="en">${esc(g.instruction)}</p>${opts?`<ol lang="en" class="bank7" type="A">${list(g.bank,b=>`<li>${esc(b)}</li>`)}</ol>`:''}${list(visible,question)}</section>`
  });
  $('workspace').innerHTML=`<div class="panes7 ${showSide?'split7':''}">${showSide?`<article class="panel pane7 reading7">${titles}<div class="passage7" lang="en">${side}</div></article>`:''}
   <div class="panel pane7 qa7">${showSide?'':titles}${!showSide&&side?side:''}${markup||'<p class="allRight7">Bu qismda xato yo‘q.</p>'}</div></div>`;
  updateProgress()
 }
 function question(q){
  const a=run.a[q.no]||'',correct=outcomes(q,a),marked=!!run.flags[q.no];
  let fields;
  if(q.options){
   fields=`<div class="options7 ${q.options.every(o=>o.length<12)?'short7':''}">${list(q.options,(o,i)=>{
    const letter=number(i);
    return `<label class="option7 ${review&&letter===q.a?'right7':''}"><input type="radio" name="n${q.no}" data-answer="${q.no}" value="${letter}" ${a===letter?'checked':''} ${review?'disabled':''}><span class="letter7">${letter}</span><span>${esc(o)}</span></label>`
   })}</div>`
  }else if(q.bank){
   fields=`<select aria-label="Question ${q.no}" data-answer="${q.no}" ${review?'disabled':''}><option value="">Choose</option>${list(q.bank,(b,i)=>`<option value="${number(i)}" ${a===number(i)?'selected':''}>${number(i)}${b===number(i)?'':' · '+esc(b)}</option>`)}</select>`
  }else fields=`<input aria-label="Question ${q.no}" type="text" data-answer="${q.no}" placeholder="Your answer" maxlength="100" autocomplete="off" autocorrect="off" spellcheck="false" value="${esc(a)}" ${review?'readonly':''}>`;
  return `<article id="q${q.no}" class="question7 ${review?correct?'correct7':'missed7':''}"><div class="qTop"><b>${q.no}</b><strong lang="en">${esc(q.q)}</strong>${review?'':`<button type="button" aria-label="${q.no}-savolni belgilash" aria-pressed="${marked}" data-flag="${q.no}" title="Keyin tekshirish uchun belgilang"><svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 22V4Q8 1 13 4T21 4V15Q17 18 12 15T5 15"/></svg></button>`}</div>
   <div lang="en">${fields}</div>${review?`<div class="why7"><strong>${correct?'To‘g‘ri':a?'Xato':'Javobsiz'} · ${esc(choice(q,q.a))}</strong>${!correct&&a?`<p>Sizning javobingiz — ${esc(choice(q,a))}</p>`:''}<p>${esc(q.why)}</p></div>`:''}</article>`
 }
 function updateProgress(){
  const {total,right,filled}=scored(run.skill,run.a);
  $('left7').textContent=review?`${right} / ${total} to‘g‘ri`:`${filled} / ${total} javob`;
  $('filled7').style.width=100*(review?right:filled)/total+'%';
  if($('flagCount'))$('flagCount').textContent=Object.keys(run.flags).length?`(${Object.keys(run.flags).length} belgi)`:''
 }
 function grid(){
  modal('Savollar',`<div class="questionGrid">${list(allQ(run.skill),q=>`<button class="${normalize(run.a[q.no])?'done7':''} ${run.flags[q.no]?'mark7':''}" data-to="${q.no}">${q.no}</button>`)}</div><p>Yashil rang javob berilgan, sariq hoshiya esa belgilangan savolni bildiradi.</p>`);
  $('m-b').onclick=e=>{
   const n=Number(e.target.closest('[data-to]')?.dataset.to);
   if(!n||mode!=='active')return;
   const q=allQ(run.skill)[n-1];closePopup();goPart(q.pi);
   requestAnimationFrame(()=>{$('q'+n)?.scrollIntoView({block:'center'});$('q'+n)?.querySelector('input,select')?.focus({preventScroll:true})})
  }
 }
 function goPart(i){
  if(!paper[run.skill]?.[i])return;
  if(i!==part&&!review)run.at=0;
  part=i;if(!review){run.part=i;persist()}
  showPart();jump();
  if(run.skill==='L'&&!timed()&&i!==audioIndex)loadTrack(i,false)
 }
 function writing(p){
  const a=run.a[part]||'',n=count(a);
  const table=p.table?`<div class="table7"><table lang="en"><thead><tr>${list(p.table[0],v=>`<th>${esc(v)}</th>`)}</tr></thead><tbody>${list(p.table.slice(1),row=>`<tr>${list(row,v=>`<td>${esc(v)}</td>`)}</tr>`)}</tbody></table></div>`:'';
  $('workspace').innerHTML=`<div class="panes7 split7 writing7"><div class="panel pane7"><span class="strap7">${p.title}</span><h2>${esc(p.heading)}</h2>
   <div class="passage7" lang="en">${p.notice?`<div class="notice7">${chunk(p.notice)}</div>`:''}${chunk(p.body)}${table}<b class="rule7">${esc(p.rule)}</b></div></div>
   <div class="panel pane7 draft7"><div class="between"><label for="article7">Javobingiz</label><span class="hint7" id="saved7">${review?'Yakunlangan':'Avtomatik saqlanadi'}</span></div>
   <textarea id="article7" placeholder="Write your answer here…" spellcheck="false" autocorrect="off" autocomplete="off" lang="en" ${review?'readonly':''}>${esc(a)}</textarea>
   <div class="between"><b id="words7">${n} so‘z</b><span class="hint7" id="goal7">${wordForm(p,n)}</span></div>
   ${review?'<p>O‘qituvchi mazmun, izchillik, so‘z boyligi va grammatikani baholaydi. So‘zlar soni yakuniy ballni belgilamaydi.</p><button class="inline" data-export>Javoblarni yuklab olish</button>':''}</div></div>`
 }


 const trackName=i=>(multi?'c':'l')+(i+1);
 const trackMeta=i=>NH.timing[trackName(i)];
 const offset=i=>paper.L.slice(0,i).reduce((v,p,j)=>v+trackMeta(j).t,0);
 function resumeTrack(){
  const elapsed=Math.max(0,(Date.now()-run.started)/1000);
  const i=paper.L.findIndex((p,n)=>offset(n+1)>elapsed);
  if(i<0){
   audioIndex=paper.L.length;audio.pause();$('audioMsg').textContent='Tinglash tugadi. Javoblaringizni tekshiring.';$('audioBar').style.width='100%';return
  }
  loadTrack(i,true,elapsed-offset(i))
 }
 function loadTrack(i,autoplay,seek=0){
  if(!paper.L[i]||!$('audioPod'))return;
  const fixed=timed(),id=activeId;
  audio.onpause=audio.onerror=audio.onended=audio.ontimeupdate=null;
  audio.pause();audioIndex=i;
  const name=trackName(i),meta=trackMeta(i);
  const repair=host.querySelector('[data-track]'),skip=host.querySelector('[data-skip]');
  const current=()=>audioIndex===i&&$('audioPod')&&id===activeId;
  repair.hidden=true;waiting=false;
  function report(){
   if(!current())return;
   const t=audio.currentTime,j=meta.cues.reduce((v,c,n)=>t>=c[0]?n:v,0);
   if(!fixed&&!review&&i===part&&Math.abs(t-run.at)>2&&audio.readyState>=1){run.at=t;persist()}
   const label=meta.cues[j][1];
   const quiet=/chiqing|yozing|tekshiring|o‘qing/.test(label);
   const hint=quiet?' · '+Math.max(0,Math.ceil((meta.cues[j+1]?.[0]??meta.t)-t))+' s':'';
   const msg=`Part ${i+1} · ${label}${hint}`;
   if(!waiting&&$('audioMsg').textContent!==msg)$('audioMsg').textContent=msg;
   if(!fixed&&skip)skip.hidden=!quiet&&j!==0||!meta.cues.slice(j+1).some(c=>!isPause(c[1]));
   $('audioBar').style.width=(Math.min(1,t/meta.t)*100)+'%'
  }
  const help=()=>{
   if(!current())return;
   waiting=true;repair.hidden=false;
   $('audioMsg').textContent='Audio to‘xtadi. Ulanishni tekshiring va davom ettiring.'
  };
  audio.onerror=help;audio.onplaying=()=>{if(current()){waiting=false;repair.hidden=true;report()}};
  audio.ontimeupdate=report;
  audio.onpause=()=>{if(fixed&&!audio.ended&&current()&&audio.currentTime+.4<meta.t)help()};
  audio.onended=()=>{
   if(!current())return;
   repair.hidden=true;waiting=false;
   if(!fixed){if(!review){run.at=0;persist()}$('audioMsg').textContent='Audio tugadi. Qayta tinglashingiz mumkin.';return}
   const next=i+1;
   if(next<paper.L.length){
    loadTrack(next,true);goPart(next)
   }else{
    audioIndex=next;$('audioMsg').textContent='Tinglash tugadi. Javoblaringizni tekshiring.';$('audioBar').style.width='100%';
    host.querySelectorAll('.onAir').forEach(b=>b.classList.remove('onAir'))
   }
  };
  audio.src=`exam/${name}.mp3`;audio.load();
  if(seek>.3)audio.currentTime=seek;
  host.querySelectorAll('#parts7 button').forEach((b,n)=>b.classList.toggle('onAir',n===i));
  report();
  if(autoplay)audio.play().catch(help)
 }
 function isPause(label){return /chiqing|yozing|tekshiring|o‘qing|Kirish/.test(label)}
 function skipLead(){
  if(timed()||audioIndex<0)return;
  const next=trackMeta(audioIndex).cues.find(([t,label])=>t>audio.currentTime+.05&&!isPause(label));
  if(next){audio.currentTime=next[0];audio.play().catch(()=>{})}
 }
 function pulse(){
  if(mode!=='active')return;
  if(run.skill==='S'){
   const s=run.stage;
   if(!s||!$('sTime'))return;
   let left=s.end?Math.max(0,Math.ceil((s.end-Date.now())/1000)):s.length;
   $('clock').textContent=left==null?'Speaking':fmt(left);
   $('sTime').textContent=left==null?'—':fmt(left);
   $('sProgress').style.width=(left&&s.length?100*left/s.length:0)+'%';
   if(s.end&&left===0){
    closePopup();if(s.phase==='prep')phase('answer');else nextSpeaking(true)
   }
   return
  }
  if(!run.deadline)return;
  const left=Math.max(0,Math.ceil((run.deadline-Date.now())/1000));
  $('clock').textContent=fmt(left);$('clock').classList.toggle('urgent7',left<=120);
  if(!left)finish()
 }
 function sBody(p){
  return `<div class="prompt7" lang="en">${p.image?`<img class="pic7" src="exam/${p.image}" alt="${p.image==='study.png'?'One student working alone at home and three students working on a model together.':'Two volunteers repairing a bicycle wheel.'}">`:''}<h2>${esc(p.q)}</h2>
   ${p.points?`<ul>${list(p.points,o=>`<li>${esc(o)}</li>`)}</ul>`:''}
   ${p.sides?`<div class="sides7">${list(p.sides,a=>`<div><b>${esc(a[0])}</b><ul>${list(a.slice(1),x=>`<li>${esc(x)}</li>`)}</ul></div>`)}</div>`:''}</div>`
 }
 function playQuestion(i,ended=()=>{}){
  voice.onended=voice.onerror=null;voice.pause();
  const p=paper.S[i];
  voice.src='exam/'+p.sound+'.mp3';
  let played=false;
  function done(failed){
   if(played)return;
   played=true;
   if(failed)NH.toast('Savol audiosi ochilmadi. Ekrandagi savolni o‘qing.');
   ended()
  }
  voice.onended=()=>done(false);voice.onerror=()=>done(true);
  voice.play().catch(()=>{if(voice.src.endsWith(p.sound+'.mp3'))done(true)})
 }
 function startSpeaking(resume=false){
  const p=paper.S[part];
  const saved=resume?run.stage:null;
  run.stage=saved;run.part=part;persist();
  $('workspace').innerHTML=`<div class="speaking7"><div class="panel pane7"><div class="between"><span class="badge">${p.title}</span><b class="hint7">${part+1} / ${paper.S.length}</b></div>${sBody(p)}
    <div class="between"><span class="hint7">${p.prep?p.prep+' s tayyorgarlik · ':''}${p.seconds} s javob</span><button class="inline" data-replay ${timed()?'hidden':''}>${ico('sound')} Tinglash</button></div>
    ${p.prep?`<label class="notes7">Qaydlar<textarea id="notes7" rows="3" spellcheck="false" placeholder="Key words…">${esc(run.notes?.[part]||'')}</textarea></label>`:''}</div>
    <aside class="panel speaker7"><span id="sPhase">Savolni tinglang</span><strong id="sTime">—</strong><div class="meter"><i id="sProgress"></i></div>
    <button class="btn" data-skip-step>Javob berish</button>
    ${timed()?'':'<button class="btn sm sec" data-prev-speech '+(part?'':'disabled')+'>Oldingi savol</button>'}
    <hr><button class="btn sec sm" data-mic>${ico('speaking')} <span id="micLabel"></span></button><p class="hint7" id="micInfo"></p><div id="listenBack"></div></aside></div>`;
  micPaint();showRecording();
  if(saved?.phase&&saved.phase!=='question'){
   phase(saved.phase,saved);
   return
  }
  const current=part;
  run.stage={phase:'question',end:0,length:null};persist();
  $('clock').textContent='Speaking';
  const proceed=()=>{
   if(part===current&&run.stage?.phase==='question'&&mode==='active'&&run.skill==='S')phase(p.prep?'prep':'answer')
  };
  host.querySelector('[data-skip-step]').textContent=p.prep?'Tayyorlanish':'Javob berish';
  playQuestion(part,proceed)
 }
 function phase(phase,saved){
  voice.onended=voice.onerror=null;voice.pause();
  const prep=phase==='prep',p=paper.S[part],length=prep?p.prep:p.seconds;
  run.stage=saved||{phase,length,end:timed()?Date.now()+length*1000:null};
  $('sPhase').textContent=prep?'Tayyorlaning':'Javob bering';
  $('sTime').textContent=fmt(length);$('clock').textContent=timed()?fmt(length):'Mashq';
  if(!timed())$('sPhase').textContent+=' · tavsiya';
  host.querySelector('[data-skip-step]').textContent=prep?'Javob berish':part+1===paper.S.length?'Yakunlash':'Keyingi savol';
  if($('notes7')&&timed())$('notes7').readOnly=!prep;
  persist()
 }
 function nextSpeaking(automatic=false){
  if(run.stage?.phase==='question')return phase(paper.S[part].prep?'prep':'answer');
  if(run.stage?.phase==='prep')return phase('answer');
  run.a[part]='seen';persist();
  if(part+1>=paper.S.length)return automatic?finish():askFinish();
  part++;startSpeaking();jump()
 }
 function micPaint(){
  if(!$('micLabel'))return;
  const rec=sampler?.state==='recording';
  $('micLabel').textContent=rec?'Yozishni to‘xtatish':'Ovozimni yozish';
  $('micInfo').textContent=rec?'Yozilmoqda. Mikrofon savollar almashganda ham ishlaydi.':'Ixtiyoriy. Faqat shu qurilmada yoziladi. Quloqchin taqing.';
  host.querySelector('[data-mic]').classList.toggle('recording7',rec)
 }
 function showRecording(){
  const el=$('listenBack');
  if(!el||!recording||recording.id!==run?.id)return;
  el.innerHTML=`<div class="rec7"><audio controls preload="metadata" aria-label="Ovozli javob" src="${recording.url}"></audio><a class="inline" href="${recording.url}" download="Speaking-${route}.${recording.ext}">Yozuvni saqlash</a><div class="hint7">Sahifani yopishdan oldin yuklab oling.</div></div>`
 }
 function stopMic(){
  if(sampler&&sampler.state!=='inactive')sampler.stop();
  mic?.getTracks().forEach(t=>t.stop());mic=null;sampler=null;micPaint()
 }
 async function record(){
  if(sampler)return stopMic();
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return NH.toast('Mikrofon uchun HTTPS yoki localhost orqali kiring.');
  const button=host.querySelector('[data-mic]'),id=run.id;
  button.disabled=true;
  try{
   const input=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
   if(mode!=='active'||run.id!==id||run.skill!=='S'){input.getTracks().forEach(t=>t.stop());return}
   mic=input;
   const chunks=[],rec=new MediaRecorder(input);sampler=rec;
   rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
   rec.onstop=()=>{
    if(!chunks.length)return;
    const mime=rec.mimeType||chunks[0].type;
    if(recording)URL.revokeObjectURL(recording.url);
    recording={id,url:URL.createObjectURL(new Blob(chunks,{type:mime})),ext:mime.includes('mp4')?'m4a':mime.includes('ogg')?'ogg':'webm'};
    showRecording()
   };
   rec.start(1000);micPaint()
  }catch{stopMic();NH.toast('Mikrofonga ruxsat berilmadi. Yozuvsiz davom etishingiz mumkin.')}
  finally{button.disabled=false}
 }
 host.addEventListener('input',e=>{
  if(mode!=='active')return;
  const el=e.target,n=el.dataset.answer;
  if(n){
   run.a[n]=el.value;persist();updateProgress()
  }
  if(el.id==='article7'){
   run.a[part]=el.value;
   const n=count(el.value);
   $('words7').textContent=n+' so‘z';$('goal7').textContent=wordForm(paper.W[part],n);
   $('saved7').textContent=set(storeKey,run)?'Saqlandi':'Saqlanmadi'
  }
  if(el.id==='notes7'){(run.notes??={})[part]=el.value;persist()}
 });
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const d=b.dataset;
  if(d.route){
   route=d.route;historyURL();return home()
  }
  if('home'in d){historyURL();return home()}
  if('discard'in d)return modal('Urinishni bekor qilasizmi?','<p>Tugallanmagan sinov javoblari o‘chadi.</p>',[{label:'Ortga',cls:'sec'},{label:'Bekor qilish',fn:()=>{try{localStorage.removeItem(storeKey)}catch{}home()}}]);
  if(d.build)return start('full','L');
  if(d.practice)return start('practice',d.practice);
  if(d.timed)return start('timed',d.timed);
  if('resume'in d)return resume();
  if('begin'in d)return begin();
  if(d.history)return history(d.history);
  if('export'in d)return download();
  if('audition'in d)return playQuestion(+d.audition);
  if('exit'in d){
   if(review)return overview();
   const exit=()=>{persist();historyURL();home()};
   const note=timed()?'Vaqt hisoblanishda davom etadi.':'Keyin shu joydan davom ettirishingiz mumkin.';
   return modal('Sinovdan chiqasizmi?',`<p>Javoblar shu brauzerda saqlanadi. ${note} ${sampler?'Ovoz yozish to‘xtaydi.':''}</p>`,[{label:'Ortga',cls:'sec'},{label:'Saqlab chiqish',fn:exit}])
  }
  if('finish'in d)return askFinish();
  if('part'in d)return goPart(+d.part);
  if(d.flag){
   if(run.flags[d.flag])delete run.flags[d.flag];else run.flags[d.flag]=true;
   b.setAttribute('aria-pressed',!!run.flags[d.flag]);persist();return updateProgress()
  }
  if('material'in d){
   const pane=host.querySelector('.split7>.pane7');
   if(pane)modal(partName(part),'<div class="source7">'+pane.innerHTML+'</div>');
   return
  }
  if('grid'in d)return grid();
  if('filter'in d){filter=!filter;b.textContent=filter?'Barchasini ko‘rish':'Faqat xatolar';return showPart()}
  if('track'in d){if(timed())resumeTrack();else loadTrack(part,true);return}
  if('skip'in d)return skipLead();
  if('skipStep'in d)return nextSpeaking();
  if('replay'in d)return playQuestion(part,()=>{if(run.stage?.phase==='question')phase(paper.S[part].prep?'prep':'answer')});
  if('prevSpeech'in d&&part>0){part--;startSpeaking();return jump()}
  if('mic'in d){
   if(recording&&recording.id===run.id&&!sampler)return modal('Yangi yozuvni boshlaysizmi?','<p>Avvalgi yozuvni saqlab olganingizga ishonch hosil qiling. Yangi yozuv uni almashtiradi.</p>',[{label:'Ortga',cls:'sec'},{label:'Yozish',fn:record}]);
   return record()
  }
 });
 function historyURL(){
  try{window.history.replaceState(null,'',location.pathname+(route==='g'?'?type=general':''))}catch{}
 }
 window.addEventListener('pagehide',()=>{persist();clearMedia()});
 window.addEventListener('pageshow',e=>{if(e.persisted)home()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&mode==='active')pulse()});
 home()

})();
