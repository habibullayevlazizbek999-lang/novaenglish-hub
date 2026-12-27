(()=>{
 const {$,esc,get,set,params,level,levels,icon,filters,vocab,quiz,summary,activity,multiple}=Course;
 const shelf=$('shelf'),data=NH.stories,story=data.find(s=>s.id===params.get('id'));
 const tabs=['Kids',...levels];
 let selected=story?.level||(tabs.includes(level())?level():'A1');
 function browse(){
  const [movie,...books]=data.filter(x=>x.level===selected),records=get('nh_media',{});
  const status=d=>records[d.id]?.done?' · ✓ '+records[d.id].best+'%':'';
  shelf.innerHTML=`<a class="feature" href="?id=${movie.id}"><img src="art/${movie.id}.webp" alt=""><div><span class="badge">${selected} · Multfilm${status(movie)}</span><h2 lang="en">${esc(movie.title)}</h2><p>Inglizcha ovoz va ikki tilda subtitrlar</p><span class="btn">${icon('play')}Tomosha qilish</span></div></a>
  <h2>O‘qish va tinglash</h2><div class="reader-list">${books.map(book=>`<a href="?id=${book.id}"><span class="badge">${icon('book')}${selected} · ${book.text.split(/\s+/).length} ta so‘z${status(book)}</span><h3 lang="en">${esc(book.title)}</h3><p lang="en">${esc(book.text.split(/\s+/).slice(0,14).join(' '))}…</p><span class="inline">Matnni ochish →</span></a>`).join('')}</div>` 
 }
 function read(d){
   const {lines,id,title,words}=d;
   document.title=title+' — NovaEnglish Hub';
   document.querySelector('.phero').hidden=$('levels').hidden=true;
   shelf.innerHTML=`<div class="crumbs"><a class="inline" href="?level=${selected}">← Kutubxona</a><span>${selected} · ${lines?'Multfilm':'O‘qish va tinglash'}</span></div>
    <article class="story"><h1 lang="en">${esc(title)}</h1>
    ${lines?`<video id="clip" controls playsinline preload="metadata" poster="art/${id}.webp" src="videos/${id}.mp4"><track kind="subtitles" label="English" srclang="en" src="videos/${id}.en.vtt"><track kind="subtitles" label="O‘zbekcha" srclang="uz" src="videos/${id}.uz.vtt"></video>
    <details><summary>Suhbat va tarjimasi</summary>${lines.map(([en,uz])=>`<p lang="en"><b>${esc(en)}</b></p><span>${esc(uz)}</span>`).join('')}</details>`:`<audio controls preload="metadata" aria-label="Inglizcha audio" src="listen/${id}.mp3"></audio>
    <div class="reader" lang="en">${esc(d.text)}</div>
    <details><summary>O‘zbekcha tarjima</summary><div class="reader">${esc(d.uz)}</div></details>`}
    <div class="row-btn"><button class="btn" id="goTest">${icon(lines?'lock':'check')}Testni boshlash</button><span class="help" id="quizHelp"></span></div>
    <div id="storyTest" hidden></div><h2>So‘z va iboralar</h2><div class="vocab">${words.map(p=>vocab(...p)).join('')}</div></article>`;
   const btn=$('goTest'),area=$('storyTest'),clip=$('clip'),note=$('quizHelp');
   let record=get('nh_media',{})[id]||{},ready=!lines||record.watched;
   const persist=()=>set('nh_media',{...get('nh_media',{}),[id]:record});
   function status(){
     btn.disabled=!ready;
     btn.innerHTML=icon(ready?'check':'lock')+'Testni boshlash';
     note.textContent=ready?'3 ta savol · O‘tish uchun 2 ta to‘g‘ri javob kerak.':'Test uchun multfilmni oxirigacha ko‘ring.'
   }
   function begin(){
     if(!ready||btn.hidden)return;
     NH.stopAudio();shelf.querySelector('audio,video').pause();btn.hidden=true;note.hidden=true;
     quiz(area,d.quiz.map(multiple),r=>{
       const pass=r.score>=2;
       record={done:pass||!!record.done,best:Math.max(r.percent,record.best||0),watched:pass};
       persist();activity(r.total,r.score,{hp:pass?2:-1});ready=!lines||pass;
       return ()=>{
         area.innerHTML=summary(r,pass?'Ajoyib!':lines?'Multfilmni qayta tomosha qiling':'Matnni yana bir bor o‘qing')+`<div class="row-btn"><a class="btn" href="?level=${selected}">Kutubxonaga qaytish</a><button class="btn sec" id="again">${icon('replay')}Takrorlash</button></div>`;
         $('again').onclick=()=>{
           area.hidden=true;btn.hidden=note.hidden=false;status();
           shelf.scrollIntoView({block:'start'});
           if(clip){clip.load();clip.play().catch(()=>{})}
         }
       }
     })
   }
   status();btn.onclick=begin;
   if(clip){
     NH.player(clip,id);clip.onseeking=()=>{
       if(ready)return;
       const seen=clip.played.length&&clip.played.start(0)<.32?clip.played.end(0):0;
       if(clip.currentTime>seen+.35){clip.currentTime=seen;NH.toast('Avval multfilmning shu qismini ko‘ring.')}
     };
     clip.onended=()=>{
       if(btn.hidden)return;
       if(!ready){
         if(!clip.played.length||clip.played.start(0)>.4||clip.played.end(0)<clip.duration-.5){
           clip.currentTime=clip.played.length&&clip.played.start(0)<.4?clip.played.end(0):0;
           NH.toast('Multfilmning qolgan qismini ham ko‘ring.');return
         }
         ready=true;record.watched=true;persist();status()
       }
       if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
       begin()
     }
   }
 }
 if(story){read(story);return}
 filters(tabs,selected,s=>{selected=s;try{history.replaceState({},'','?level='+s)}catch{}browse()});
 browse();addEventListener('pageshow',browse)
})();
