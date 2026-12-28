(()=>{
 'use strict';
 const {$,esc,get,set,icon,params,clock,vocab,activity,quiz,fromWords,multiple,summary}=Course;
 const d=NH.catalog.find(v=>v.id===Number(params.get('n')||1));
 if(!d){$('learn').innerHTML='<h1>Dars topilmadi</h1><a href="general.html" class="btn">Barcha darslar</a>';return}
 const {id,level,title,words,examples}=d, kid=level==='Kids',back=kid?'kids.html':'general.html?level='+level;
 const next=id!==120&&id!==128?id+1:null;
 const key=kid?'nh_kid':'nh_current';
 const own=kid||!NH.path?.person()&&!NH.path?.result()||level===NH.path?.course();
 if(own)set(key,id);if(!kid&&own)set('nh_level',level)
 document.title=`${title} · ${level} — NovaEnglish Hub`;
 $('lesson-path').innerHTML=`<a href="${back}" class="inline">← ${kid?'Kids English':'General English'}</a><span>${level} · ${Course.num(d)}-dars</span>`;
 $('lt').textContent=title;
 $('rule').innerHTML=`<strong lang="en">${esc(d.form)}</strong><p>${esc(d.rule)}</p>`+(d.detail?`<details open><summary>Batafsil</summary>${d.detail}</details>`:'');
 $('examples').innerHTML=examples.map(([en,uz])=>`<button data-voice="${esc(en)}">${icon('sound')}<span><b lang="en">${esc(en)}</b><small>${esc(uz)}</small></span></button>`).join('');
 $('words').innerHTML=words.map(([en,uz])=>vocab(en,uz,'',d.images?.[en])).join('');
 const film=$('film'),test=$('assessment'),open=$('openQuiz'),overlay=$('watch'),retake=$('repeat');
 const size=d.ex?.length||(kid?5:d.quiz.length+2),passMark=70;
 $('amount').textContent=`${size} ta savol · ${passMark}%`;
 let state=get('nh_watch',{})[id]||{seen:0,unlocked:false,failed:false};
 let testing=false,last=-1;
 function save(){
   const data=get('nh_watch',{});
   data[id]=state;set('nh_watch',data);
   last=Math.floor(state.seen)
 }
 function update(){
   const duration=film.duration||d.duration;
   $('timer').textContent=clock(film.currentTime)+' / '+clock(duration);
   $('watched').style.width=(state.unlocked?100:Math.min(100,state.seen/duration*100))+'%';
 }
 function info(){
   open.disabled=!state.unlocked;
   open.innerHTML=icon(state.unlocked?'check':'lock')+'Testni boshlash';
   $('gate').textContent=state.unlocked?'Video yakunlandi. Testni boshlashingiz mumkin.':state.failed?'Testdan o‘tish uchun videoni yana bir marta to‘liq ko‘ring.':'Videoni oxirigacha ko‘ring. So‘ng test avtomatik ochiladi.';
   const r=get('nh_lessons',{})[id];
   $('record').textContent=r?`Eng yaxshi natija · ${r.best}%`:`O‘tish uchun ${Math.ceil(size*passMark/100)} ta to‘g‘ri javob kerak.`;
   retake.hidden=!(state.unlocked||state.seen>1);
   update()
 }
 function play(){
   film.play().catch(()=>{overlay.hidden=false;NH.toast('Videoni ochib bo‘lmadi. Ulanishni tekshiring yoki ZIP faylini to‘liq oching.')})
 }
 function reset(){
   test.hidden=true;testing=false;
   $('classroom').hidden=$('notes').hidden=false;
   film.load();info();play();$('lt').scrollIntoView({block:'start'})
 }
 function finish(result){
   const passed=result.percent>=passMark;
   const records=get('nh_lessons',{}),prev=records[id]||{};
   records[id]={best:Math.max(prev.best||0,result.percent),last:result.percent,done:!!prev.done||passed,attempts:(prev.attempts||0)+1};
   set('nh_lessons',records);const reward=activity(size,result.score,{hp:passed?2:-1,xp:result.score*2+(passed?10:0)});
   if(passed&&next&&own&&(kid||!NH.path?.person()&&!NH.path?.result()||NH.catalog[next-1].level===level)){
     set(key,next);
     if(!kid)set('nh_level',NH.catalog[next-1].level)
   }
   state={seen:passed?film.duration:0,unlocked:passed,failed:!passed};
   save();info();
   return ()=>{
     test.innerHTML='<span class="tag">'+esc(reward||'Mashq yakunlandi')+'</span>'+summary(result,passed?'Barakalla, dars yakunlandi!':'Keling, yana bir bor takrorlaymiz')+
     (passed?'':`<p class="help">O‘tish chegarasi ${passMark}%. Videoni qayta ko‘rganingizdan keyin test yana ochiladi.</p>`)+
     `<div class="row-btn">${passed&&next?`<a class="btn" href="lesson.html?n=${next}">Keyingi dars</a>`:''}<button id="restart" class="btn ${passed?'sec':''}">${icon('replay')}Qayta ko‘rish</button><a class="inline" href="${back}">Darslar ro‘yxati</a></div>`;
     $('restart').onclick=reset;
   };
 }
 function start(){
   if(!state.unlocked||testing)return;
   testing=true;film.pause();NH.stopAudio();
   if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
   if(film.webkitDisplayingFullscreen)film.webkitExitFullscreen?.();
   $('classroom').hidden=$('notes').hidden=true;
   const questions=d.ex|| (kid?fromWords(words,5):[...d.quiz.map(multiple),...fromWords(words,2)]);
   quiz(test,questions,finish)
 }
 // Only contiguous, actually played ranges count. Reloading the player clears old ranges on a retake.
 function coverage(){
   if(testing)return;
   if(!state.unlocked){
     const ranges=film.played;
     for(let i=0;i<ranges.length;i++){
       if(ranges.start(i)>state.seen+.32)break;
       state.seen=Math.max(state.seen,ranges.end(i))
     }
     if(Math.floor(state.seen)!==last)save();
     if(state.seen>1)retake.hidden=false
   }
   update()
 }
 film.onseeking=()=>{
   coverage();
   if(!state.unlocked&&film.currentTime>state.seen+.35){
     film.currentTime=state.seen;
     NH.toast('Avval videoning shu qismini ko‘ring.')
   }
 };
 film.ontimeupdate=coverage;
 film.onpause=coverage;
 film.onended=()=>{
   if(testing)return;
   coverage();
   if(!state.unlocked&&state.seen<film.duration-.5){
     film.currentTime=state.seen;overlay.hidden=false;return
   }
   state={seen:film.duration,unlocked:true,failed:false};save();info();start()
 };
 film.onloadedmetadata=()=>{
   if(!state.unlocked&&state.seen>0)film.currentTime=Math.max(0,Math.min(state.seen-.4,film.duration-1));
   film.playbackRate=Number($('speed').value);
   info()
 };
 film.onplay=()=>overlay.hidden=true;
 film.onerror=()=>{$('gate').textContent='Video yuklanmadi. Ulanishni tekshirib, yana urinib ko‘ring.';overlay.hidden=false};
 $('speed').onchange=e=>{film.playbackRate=Number(e.target.value)};
 overlay.innerHTML=icon('play');overlay.onclick=play;
 retake.onclick=()=>{film.currentTime=0;play()};
 open.onclick=start;
 film.poster=`art/${id}.webp`;
 
 film.src=`videos/${id}.mp4`;
 NH.player(film,id,$('speed'));info();addEventListener('pagehide',coverage);
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})();
