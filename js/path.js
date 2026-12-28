/* Device-local study plan. Browsing a level never changes a measured result. */
(()=>{
 'use strict';
 const {get,set,esc,ico}=NH,$=id=>document.getElementById(id);
 const levels=['A1','A2','B1','B2','C1','C2'],DAY=86400000;
 const person=()=>get('nh_person',null);
 const kids=()=>person()?.track==='Kids';
 const result=()=>{
   const r=get('nh_placement',null);
   return levels.includes(r?.level)&&Number.isInteger(r.score)?r:null
 };
 function course(){
   if(kids())return 'Kids';
   const level=result()?.level||person()?.level||get('nh_level','A1');
   return levels.includes(level)?level:'A1'
 }
 const target=l=>l==='Kids'?'kids.html':'general.html?level='+l;
 const months='yanvar fevral mart aprel may iyun iyul avgust sentabr oktabr noyabr dekabr'.split(' ');
 function dayText(at){
   const d=new Date(at),pad=n=>String(n).padStart(2,'0');
   return `${d.getDate()}-${months[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`
 }
 const left=r=>Math.max(0,Math.ceil((r.due-Date.now())/DAY));
 function remaining(r){
   const ms=r.due-Date.now();
   return ms<=0?'0 kun':ms>=DAY?left(r)+' kun':ms>=3600000?Math.ceil(ms/3600000)+' soat':Math.ceil(ms/60000)+' daqiqa'
 }
 const due=r=>!!r?.due&&Date.now()>=r.due;
 const pending=r=>!!r&&!r.due;
 const active=r=>!!r?.due&&!due(r);
 const session={get(k){try{return sessionStorage.getItem(k)}catch{}},set(k,v){try{sessionStorage.setItem(k,v)}catch{}}};
 const main=$('test'),profile=$('account'),courseCard=$('coursePlan');
 const panel=document.createElement('dialog');
 panel.id='learnSetup';panel.className='modal pathModal';panel.setAttribute('aria-labelledby','pathTitle');
 document.body.append(panel);
 let step='',timer=0;
 const close=()=>{step='';panel.close();refresh()};
 function show(id,content){
   step=id;panel.innerHTML=content;
   if(!panel.open)panel.showModal();
   panel.scrollTop=0;
   $('pathTitle').focus({preventScroll:true})
 }
 const x=()=>'<button type="button" class="pathClose" aria-label="Yopish" data-close>×</button>';
 const header=(title,note,img='nova')=>`<header class="pathHead"><div><h2 id="pathTitle" tabindex="-1">${title}</h2><p>${note}</p></div><img src="assets/${img}.webp" alt=""></header>`;
 function error(t='Ma’lumotni saqlab bo‘lmadi. Brauzerda sayt xotirasiga ruxsat bering.'){
  let p=$('pathError');
  if(!p){p=document.createElement('p');p.id='pathError';p.setAttribute('role','alert');panel.prepend(p)}
  p.textContent=t;p.scrollIntoView({block:'nearest'})
 }
 function dismiss(){
   if(step==='person'&&!person())session.set('nh_later','1');
   if(step==='remind')session.set('nh_seen_due',String(result()?.due));
   close()
 }
 panel.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
 panel.addEventListener('click',e=>{if(e.target.closest('[data-close]'))dismiss()});
 panel.addEventListener('keydown',e=>e.stopPropagation());
 function setup(wantTest=false){
  const p=person(),r=result(),initial=!p;
  const query=new URLSearchParams(location.search);
  const pick=kids()||(!p&&!wantTest&&(document.body.classList.contains('kids')||query.has('kids')||query.get('level')==='Kids'));
  show('person',`${header(initial?'Xush kelibsiz!':'Profilni tahrirlash',initial?'Sizga mos darslardan boshlaymiz.':'Ismingiz va o‘quv yo‘lingizni tanlang.')}
  <form id="pathForm">
   <div class="pathFields"><label>Ism<input id="givenName" maxlength="40" autocomplete="given-name" placeholder="Ismingiz" required value="${esc(p?.first||'')}"></label>
    <label><span id="lastLabel">Familiya</span><input id="familyName" maxlength="50" autocomplete="family-name" placeholder="Familiyangiz" value="${esc(p?.last||'')}"></label></div>
   <fieldset><legend>O‘quv yo‘li</legend><div class="pathChoices">
    <button type="button" data-track="General" aria-pressed="false"><img src="assets/track-0.webp" alt=""><span>General English<small>A1 – C2</small></span></button>
    <button type="button" data-track="Kids" aria-pressed="false"><img src="assets/sky.webp" alt=""><span>Kids<small>Testsiz boshlash</small></span></button>
   </div></fieldset>
   <div id="trackSettings">${r?`<p class="pathNotice">Oxirgi test · <b>${r.level}</b> · ${esc(r.score)} / ${r.total||15}</p>`:
    `<label>Daraja<select id="pathLevel"><option value="">Test orqali aniqlash</option>${levels.map(l=>`<option ${p?.level===l&&!wantTest?'selected':''}>${l}</option>`).join('')}</select></label>`}</div>
   <p class="pathHint" id="pathHint"></p>
   <p class="pathPrivacy">${ico('profile')}<span>Profil shu qurilmada saqlanadi. Duelda faqat taxallusingiz ko‘rinadi.</span></p>
   <button id="pathNext" class="btn" type="submit"></button>
   <button class="pathSkip" type="button" data-close>${initial?'Keyinroq':'Bekor qilish'}</button>
  </form>`);
  let isKid=pick;
  const buttons=panel.querySelectorAll('[data-track]');
  function update(){
    buttons.forEach(b=>b.setAttribute('aria-pressed',(b.dataset.track==='Kids')===isKid));
    $('trackSettings').hidden=isKid;
    $('familyName').required=!isKid;
    $('lastLabel').textContent=isKid?'Familiya (ixtiyoriy)':'Familiya';
    const selected=$('pathLevel')?.value||r?.level;
    $('pathHint').textContent=isKid?'Bolalar uchun rasmli kartalar, videodarslar va multfilmlar.':
      pending(r)?'Natijangiz saqlanadi. Keyingi test muddatini tanlang.':active(r)?'Qayta test '+dayText(r.due)+' da ochiladi.':
      due(r)?'Yangi daraja testi tayyor.':selected?'Shu darajadan boshlang. Testni keyin ham topshirishingiz mumkin.':'21 ta savol orqali taxminiy darajangizni bilib oling.';
    $('pathNext').textContent=isKid?(kids()?'Saqlash':'Kids darslariga o‘tish'):pending(r)?'Muddatni tanlash':!selected?'Testni boshlash':initial||kids()||p?.level!==selected&&!r?selected+' darslariga o‘tish':'Saqlash'
  }
  buttons.forEach(b=>b.onclick=()=>{isKid=b.dataset.track==='Kids';update()});
  if($('pathLevel'))$('pathLevel').onchange=update;
  update();
  $('pathForm').onsubmit=e=>{
    e.preventDefault();
    const first=$('givenName').value.trim(),last=$('familyName').value.trim();
    if(!/\p{L}/u.test(first)||((!isKid||last)&&!/\p{L}/u.test(last)))return error('Ism va familiyani harflar bilan kiriting.');
    const score=result(),level=score?.level||$('pathLevel')?.value||p?.level||'';
    const chooseTest=!isKid&&!score&&!$('pathLevel')?.value;
    const data={first,last,track:isKid?'Kids':'General',level:chooseTest?'':level};
    if(!set('nh_person',data))return error();
    session.set('nh_later','0');
    if(!isKid&&level&&!chooseTest)set('nh_level',level);
    close();
    if(isKid){if(!p||p.track!=='Kids')go('Kids');return}
    if(chooseTest||pending(score)||(wantTest&&score))return openTest();
    if(!p||p.track==='Kids'||(!score&&p.level!==level))go(level)
  }
 }
 function go(level){location.href=target(level)}

 const questions=[
  ['My name ___ Aziza.',['are','is','am','be'],1],
  ['My parents ___ at home.',['is','am','are','be'],2],
  ['I have ___ orange.',['an','a','any','some'],0],
  ['My sister ___ to work by bus every day.',['going','go','is go','goes'],3],
  ['We ___ a film last night.',['watch','watched','are watching','will watch'],1],
  ['How ___ water do you drink every day?',['many','few','much','more'],2],
  ['This bag is ___ than that one.',['heavy','heaviest','more heavy','heavier'],3],
  ['I’ve lived here ___ 2019.',['since','for','during','from'],0],
  ['When you called, I ___ dinner.',['cook','was cooking','have cooked','am cooking'],1],
  ['If I ___ more free time, I would join a club.',['have','will have','having','had'],3],
  ['The bridge ___ in 1986.',['was built','has built','is building','builds'],0],
  ['She suggested ___ a taxi to the airport.',['to take','take','taking','took'],2],
  ['By the time we arrived, the train ___.',['has left','had already left','will leave','leaves'],1],
  ['I wish I ___ that email yesterday.',['don’t send','haven’t sent','hadn’t sent','won’t send'],2],
  ['Not until the lights went out ___ how late it was.',['I realised','I had realised','I did realise','did I realise'],3],
  ['It is vital that every applicant ___ the original form.',['submits to','submit','has submitting','is submit'],1],
  ['Little ___ that her note would spark a debate.',['she did know','she had known','did she know','she knew'],2],
  ['Which wording expresses the most cautious conclusion?',['The findings prove the claim.','The evidence is conclusive.','The claim is beyond dispute.','The findings may lend some support to the claim.'],3],
  ['___ he known the price, he would have declined.',['Had','Were','Should','Did'],0],
  ['The rule is more honoured in the breach than the observance. What happens?',['It is obeyed in secret.','It is broken more often than followed.','It is widely admired.','It has been abolished.'],1],
  ['Which sentence avoids a dangling modifier?',['Having checked the figures, an error was obvious.','Having checked the figures, the chart was amended.','Having checked the figures, I amended the chart.','Having checked the figures, an amendment was made.'],2]
 ];

 // A second form for follow-up tests, with the same progression and score cutoffs.
 const alternate=[
  ['I ___ from Samarkand.',['is','am','are','be'],1],
  ['Lola has two ___.',['brothers','brother','brother’s','brothers’'],0],
  ['___ is the station? It’s next to the park.',['How many','Who','Where','When'],2],
  ['My father ___ coffee every morning.',['drink','drinking','drinks','have drink'],2],
  ['Did you ___ the keys yesterday?',['found','find','finds','finding'],1],
  ['There aren’t ___ chairs for all the guests.',['much','a','every','enough'],3],
  ['This is the ___ street in town.',['narrower','most narrowest','narrowest','more narrow'],2],
  ['We’ve known each other ___ five years.',['for','since','from','during'],0],
  ['She ___ home when it began to rain.',['walk','was walking','has walked','walks'],1],
  ['If I were taller, I ___ reach that shelf.',['will','can','would have','could'],3],
  ['The invitations ___ last Monday.',['sent','were sent','are send','had sending'],1],
  ['Would you mind ___ the window?',['open','to open','opening','opened'],2],
  ['We missed the start. The play ___ before we took our seats.',['had begun','will begin','begins','has begun'],0],
  ['If only I ___ the map before we left yesterday!',['check','would check','had checked','am checking'],2],
  ['Rarely ___ such a convincing argument.',['I heard','have I heard','I have heard','I did hear'],1],
  ['The committee insisted that the minutes ___ made public.',['being','to be','are being to','be'],3],
  ['No sooner had she sat down ___ the phone rang.',['when','than','then','as'],1],
  ['Which sentence most clearly qualifies a generalisation?',['This holds in every case.','There can be no exceptions.','The pattern appears to hold in most of the cases studied.','The result is indisputable.'],2],
  ['___ it not for her help, we would still be waiting.',['Were','Should','Had','Would'],0],
  ['His words were “damning with faint praise”. What did he do?',['He praised enthusiastically.','He criticised openly.','He withheld all comment.','He implied criticism through weak compliments.'],3],
  ['Which sentence makes the intended comparison clear?',['The capital’s rents are higher than the suburbs.','Rents in the capital exceed those in the suburbs.','Compared to the capital, the suburbs’ rents are lower than it.','The capital costs more rent than the suburbs’ tenants.'],1]
 ];
 const banks=[questions,alternate];
 const savedAttempt=()=>get('nh_attempt',null);
 function openTest(){
   if(!person())return setup(true);
   if(kids()){close();go('Kids');return}
   const r=result();
   if(pending(r))return schedule(r);
   if(active(r)){refresh();return locked(r)}
   const key=r?.due||0,bank=r&&r.bank!==1?1:0;
   let a=savedAttempt();
   if(!a||a.key!==key||a.bank!==bank||!Array.isArray(a.answers)||a.answers.length>=questions.length||a.order?.length!==questions.length){
     const order=questions.map(()=>{const ids=[0,1,2,3];for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ids[i],ids[j]]=[ids[j],ids[i]]}return ids});
     a={bank,key,answers:[],order}
   }
   ask(a)
 }
 function ask(a){
   const i=a.answers.length,bank=banks[a.bank],[prompt,options]=bank[i];
   show('question',`<div class="pathBody"><div class="pathRow"><b>Daraja testi</b>${x()}</div>
    <div class="pathRow"><span>Savol ${i+1} / ${bank.length}</span><span>${Math.round(100*i/bank.length)}%</span></div>
    <progress value="${i}" max="${bank.length}" aria-label="Javoblar"></progress>
    <h2 id="pathTitle" lang="en" tabindex="-1">${esc(prompt)}</h2>
    <div class="quiz-options" lang="en">${a.order[i].map((j,k)=>`<button type="button" data-answer="${j}"><span>${'ABCD'[k]}</span>${esc(options[j])}</button>`).join('')}</div>
    <div class="pathRow">${i?'<button id="pathBack" class="inline" type="button">Oldingi savol</button>':'<span></span>'}<button type="button" class="inline" data-close>Keyin davom etish</button></div></div>`);
   if(i)$('pathBack').onclick=()=>{a.answers.pop();set('nh_attempt',a);ask(a)};
   panel.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
     if(step!=='question'||!panel.contains(b))return;
     if(kids()||!person()||(result()?.due||0)!==a.key||pending(result())||active(result()))return openTest();
     a.answers.push(+b.dataset.answer);
     if(a.answers.length===bank.length){
       if(!complete(a)){a.answers.pop();error()}
     }else{if(!set('nh_attempt',a)){a.answers.pop();return error()}ask(a)}
   })
 }
 function complete(a){
   const bank=banks[a.bank],score=bank.filter((q,i)=>q[2]===a.answers[i]).length;
   const level=score<5?'A1':score<9?'A2':score<13?'B1':score<17?'B2':score<20?'C1':'C2';
   const before=result(),history=before?[...(before.history||[]),{level:before.level,score:before.score,total:before.total||15,at:before.at,days:before.days}].slice(-24):[];
   const r={level,score,total:bank.length,at:Date.now(),bank:a.bank,answers:a.answers,history};
   if(!set('nh_placement',r))return false;
   set('nh_attempt',null);set('nh_level',level);set('nh_person',{...person(),level});
   if(!before||before.level!==level)set('nh_current',0);
   NH.earn(bank.length,score);refresh();schedule(r);return true
 }
 function schedule(r){
   const prev=r.history?.at(-1);
   const compare=prev?`<p>Oldingi natija · ${esc(prev.level)} · ${prev.score} / ${prev.total}</p>`:'';
   const review=r.answers&&banks[r.bank]?`<details><summary>Javoblarni ko‘rish</summary><ol class="review">${banks[r.bank].map(([q,o,a],i)=>`<li lang="en">${esc(q)}${a!==r.answers[i]?`<small class="wrong">${esc(o[r.answers[i]])} ✕</small>`:''}<small>${esc(o[a])} ✓</small></li>`).join('')}</ol></details>`:'';
   show('schedule',`${header('Darajangiz · '+r.level,`${r.score} / ${r.total||15} ta to‘g‘ri javob. Natija taxminiy.`,'track-0')}
    <form id="pathSchedule">${compare}
     <h3>Necha kun shug‘ullanasiz?</h3>
     <div class="pathDays">${[7,14,30,60,90,0].map(d=>`<button type="button" data-days="${d}" aria-pressed="${d===30}">${d?d+' kun':'Boshqa'}</button>`).join('')}</div>
     <label id="customLabel" hidden>Muddat (1–365 kun)<input id="customDays" type="number" min="1" max="365" step="1" inputmode="numeric" required value="21" disabled></label>
     <p class="pathNotice" id="previewDue"></p>
     <button class="btn" type="submit">${r.level} darslariga o‘tish</button>
     ${review}<button class="pathSkip" type="button" data-close>Keyinroq tanlash</button></form>`);
   let days=30;
   const custom=$('customDays'),choices=panel.querySelectorAll('[data-days]');
   const duration=()=>days||custom.valueAsNumber;
   function preview(){
     const n=duration(),valid=Number.isInteger(n)&&n>=1&&n<=365;
     $('previewDue').textContent=valid?'Keyingi test '+dayText(Date.now()+n*DAY)+' da ochiladi. Shu vaqtgacha '+r.level+' darslarini bajaring.':'1 dan 365 gacha butun son kiriting.'
   }
   choices.forEach(b=>b.onclick=()=>{
     days=+b.dataset.days;
     choices.forEach(t=>t.setAttribute('aria-pressed',t===b));
     $('customLabel').hidden=custom.disabled=!!days;
     if(!days)custom.focus();
     preview()
   });
   custom.oninput=preview;preview();
   $('pathSchedule').onsubmit=e=>{
     e.preventDefault();
     if(!pending(result())||kids()||result().at!==r.at)return openTest();
     const n=duration();
     if(!Number.isInteger(n)||n<1||n>365)return preview();
     const start=Date.now();
     if(!set('nh_placement',{...r,days:n,start,due:start+n*DAY}))return error();
     set('nh_level',r.level);close();go(r.level)
   }
 }
 function locked(r){
   show('locked',`${header('Yana '+remaining(r),r.level+' · '+r.days+' kunlik reja','activity-2')}
    <div class="pathBody"><p>Qayta test ${dayText(r.due)} da ochiladi.</p>${pace(r)}
    <a class="btn" href="${target(r.level)}">${r.level} darslariga o‘tish</a><button class="pathSkip" data-close>Yopish</button></div>`)
 }
 function remind(r){
   session.set('nh_seen_due',String(r.due));
   show('remind',`${header('Qayta test ochildi!',r.days+' kunlik rejangiz yakunlandi. Oxirgi darajangiz '+r.level+'.','activity-1')}
   <div class="pathBody"><p>Yangi 21 ta savolga javob bering va natijangizni oldingisi bilan solishtiring.</p>
   <button class="btn" data-placement>Testni boshlash</button><button class="pathSkip" data-close>Keyinroq</button></div>`)
 }


 function pace(r){
   const level=r.level,base=levels.indexOf(level)*20,records=get('nh_lessons',{});
   const count=Array.from({length:20},(_,i)=>records[base+i+1]?.done).filter(Boolean).length;
   const days=left(r);
   return `<div class="pathPace"><div class="pathRow"><strong>${level} · ${count} / 20 dars</strong><span>${days?remaining(r)+' qoldi':'Muddat tugadi'}</span></div>
     <div class="meter"><i style="width:${count*5}%"></i></div>
     ${count===20?'<p>Barcha darslar tugadi. Bilimingizni kitoblar bilan mustahkamlang.</p>':days?`<p>${days>=2*(20-count)?'Har '+Math.floor(days/(20-count))+' kunda 1 ta':'Kuniga '+Math.ceil((20-count)/days)+' ta'} dars bilan rejangizni yakunlaysiz.</p>`:''}</div>`
 }
 const testName=r=>pending(r)?'Muddatni tanlash':active(r)?'Rejani ko‘rish':savedAttempt()?.answers?.length?'Testni davom ettirish':due(r)?'Qayta test':'Daraja testi';
 function renderInfo(){
  const p=person(),r=result(),kid=kids(),level=course();
  const title=kid?'Kids English':r?r.level+' · '+r.score+' / '+(r.total||15)+' ta to‘g‘ri javob':p?.level?level+' · Tanlangan daraja':'Darajangizni aniqlang';
  const msg=kid?'Bolalar uchun 8 ta videodars, kartalar va kitoblar.':pending(r)?'Keyingi test uchun o‘qish muddatini tanlang.':active(r)?'Keyingi test · '+dayText(r.due):due(r)?'Qayta test ochildi. Natijangizni oldingisi bilan solishtiring.':'21 ta savol orqali o‘zingizga mos darslarni toping.';
  const next=`<button class="btn sm ${active(r)?'sec':''}" type="button" data-placement>${testName(r)}</button>`;
  if(main){
    main.hidden=kid;
    main.textContent=testName(r);
    main.onclick=openTest;
    const strip=$('homePlan');
    strip.hidden=!r||kid;
    if(!strip.hidden)strip.innerHTML=`<div>${ico('grammar')}<span>${active(r)?`<b>${r.days} kunlik reja · ${remaining(r)} qoldi</b><small>${msg}</small>`:msg}</span></div><a class="inline" href="${target(level)}">${level} darslari</a>`;
  }
  if(profile){
    const name=p?[p.first,p.last].filter(Boolean).join(' '):'Shaxsiy profil';
    profile.innerHTML=`<div class="pathRow"><div class="pathWho"><span class="pathAvatar">${esc(p?((p.first[0]||'')+(p.last[0]||'')).toUpperCase():'?')}</span><div><h2>${esc(name)}</h2><p>${p?(kid?'Kids English':'General English'):'Profilingizni sozlang'}</p></div></div><button class="btn sec sm" data-edit-path>${p?'Tahrirlash':'Profil ochish'}</button></div>`;
    const metric=$('p7');
    const lessonSet=Object.entries(get('nh_lessons',{})).filter(([id,v])=>v.done&&(kid?+id>120:+id<=120));
    metric.textContent=lessonSet.length;
    metric.nextElementSibling.textContent=kid?'Kids darslari (8 dan)':'Tugatilgan darslar (120 dan)';
    $('p9').textContent=lessonSet.length?Math.round(lessonSet.reduce((sum,[id,v])=>sum+v.best,0)/lessonSet.length)+'%':'–';
    const list=(r?.history||[]).concat(r||[]).reverse();
    const history=!kid&&r?`<details><summary>Test tarixi · ${list.length} ta</summary>${list.map(t=>`<div class="pathRow"><span>${t.at?dayText(t.at):'Avvalgi test'}</span><b>${esc(t.level)} · ${t.score} / ${t.total||15}</b></div>`).join('')}</details>`:'';
    const where=$('placement');where.hidden=false;
    where.innerHTML=`<h2>${title}</h2><p>${msg}</p>${r?.due&&!kid?pace(r):''}
    <div class="pathActions">${!kid&&!active(r)?next:''}${p&&(kid||r||p.level)?`<a class="btn sm ${!kid&&!active(r)?'sec':''}" href="${target(level)}">${level} darslari</a><a class="inline" href="kutubxona.html?view=books&amp;level=${level}">${level} kitoblari</a>`:''}</div>${history}`;
  }
  if(courseCard){
    courseCard.hidden=!r||kid;
    if(!courseCard.hidden)courseCard.innerHTML=`<div class="pathRow"><div><strong>${r.level} · O‘quv rejam</strong><p>${msg}</p></div>${active(r)?`<a class="inline" href="profile.html">Profil</a>`:next}</div>${r.due?pace(r):''}`
  }
  for(const link of document.querySelectorAll('#menu a, .tabbar a')){
    if(!link.dataset.pathBase&&['general.html','duel.html','kutubxona.html','cards.html'].includes(link.getAttribute('href')))link.dataset.pathBase=link.getAttribute('href');
    if(link.dataset.pathBase){
      const base=link.dataset.pathBase;
      link.href=kid?({'general.html':'kids.html','duel.html':'duel.html?kids=1','kutubxona.html':'kutubxona.html?level=Kids','cards.html':'kids.html#cards'})[base]:base
    }
  }
 }
 function refresh(){
   renderInfo();
   NH.home?.();
   clearTimeout(timer);
   const r=result();
   if(active(r)&&!kids()&&(main||profile||courseCard||step==='locked')){
     const wait=r.due-Date.now(),unit=wait>=DAY?DAY:wait>=3600000?3600000:60000;
     timer=setTimeout(check,Math.min(wait+80,wait%unit+150));
   }
 }
 function check(){
   refresh();
   const r=result();
   if(step==='locked'&&active(r))locked(r);
   if(document.hidden||kids()||!person()||!due(r))return;
   if(step==='locked')close();
   if(!panel.open&&!$('modal').open&&(main||profile||courseCard)&&session.get('nh_seen_due')!==String(r.due)&&!savedAttempt()?.answers?.length)remind(r)
 }
 function init(){
   const hash=location.hash==='#test'&&main;
   if(hash)try{history.replaceState({},'',location.pathname+location.search)}catch{}
   if(!person()&&(hash||session.get('nh_later')!=='1'))setup(!!hash);
   else if(hash&&!kids())openTest();
   else check()
 }
 document.addEventListener('click',e=>{
   if(e.target.closest('[data-edit-path]'))setup();
   else if(e.target.closest('[data-placement]'))openTest()
 });
 addEventListener('hashchange',()=>{if(main&&location.hash==='#test')init()});
 addEventListener('pageshow',e=>{if(e.persisted)check()});
 addEventListener('focus',()=>{if(!panel.open)check()});
 addEventListener('storage',e=>{if(['nh_placement','nh_person','nh_attempt'].includes(e.key)||!e.key){if(panel.open&&step!=='person')close();check()}});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
 NH.path={course,kids,person,result,refresh,openTest};
 renderInfo();
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()
})();
