/* NovaEnglish Hub · Kutubxona */
(()=>{
 'use strict';
 const {$,esc,get,set,params,levels,icon,vocab,quiz,summary,activity,multiple,norm}=Course;
 const articles=NH.articles,old=NH.stories,items=[...articles,...old,...NH.books];
 const item=items.find(d=>d.id===params.get('id'));
 const shelf=$('shelf'),types={articles:'Maqolalar',books:'Kitoblar',short:'Qisqa matnlar',films:'Multfilmlar'};
 const base=['Barchasi','Kids',...levels],all=[...base,'CEFR','IELTS'];
 const isExam=t=>t==='CEFR'||t==='IELTS';
 const category=d=>d.classic?'books':d.parts?'articles':d.lines?'films':'short';
 const group=d=>d.track==='CEFR'?'CEFR':['Academic','General Training'].includes(d.track)?'IELTS':d.level;
 const tag=d=>group(d)==='IELTS'?'IELTS '+d.track:group(d)==='CEFR'?'CEFR Multilevel':d.level==='Kids'?'Kids':d.topic;
 const grade=d=>d.level==='Kids'?'Kids':d.level;
 const requested=params.get('level');
 let selected=all.includes(requested)?requested:item?group(item):NH.path?.kids()?'Kids':'Barchasi';
 let mode=item?category(item):Object.hasOwn(types,params.get('view'))?params.get('view'):'articles';
 if(isExam(selected)&&mode==='books')selected='Barchasi';else if(isExam(selected))mode='articles';
 let savedOnly=params.get('saved')==='1',term=(params.get('q')||'').slice(0,90);
 const libraryKey='nh_reading',savedKey='nh_bookmarks';
 const marks=()=>new Set(get(savedKey,[]).filter(id=>items.some(d=>d.id===id)));
 const iconMark=d=>marks().has(d.id)?'filled':'saved';
 const page=()=>{
   const q=new URLSearchParams({level:selected});
   if(mode!=='articles')q.set('view',mode);
   if(savedOnly)q.set('saved','1');
   if(term)q.set('q',term);
   return 'kutubxona.html?'+q
 };
 const covers={bee:0,silver:1,puddle:2,shade:3,paper:4,rail:5,orchard:6,moon:7,repair:8,aral:9,rover:10,samarkand:11,windows:12,maps:13,bottle:14,silk:15,archive:4,heat:3,radar:12,workshop:8};
 function artwork(d){
   if(d.lines)return `<img loading="lazy" class="libCover" src="art/${d.id}.webp" alt="">`;
   if(!d.parts)return `<div class="libShort" aria-hidden="true">${icon('sound')}</div>`;
   const pos=covers[d.id.slice(2)];
   return `<div aria-hidden="true" class="libCover"><span style="--x:${pos%4};--y:${Math.floor(pos/4)}"></span></div>`
 }
 const mark=d=>`<button type="button" data-book="${d.id}" aria-label="${esc(d.title)} · Saqlash" aria-pressed="${marks().has(d.id)}" class="libMark">${icon(iconMark(d))}</button>`;
 function saveBook(b){
   const ids=marks(),id=b.dataset.book;
   if(ids.has(id))ids.delete(id);else ids.add(id);
   if(!set(savedKey,[...ids]))return;
   b.setAttribute('aria-pressed',ids.has(id));b.innerHTML=icon(ids.has(id)?'filled':'saved');
   NH.toast(ids.has(id)?'Kutubxonaga saqlandi':'Saqlanganlardan olib tashlandi');
   if(!item){if(savedOnly)render();else updateBadge()}
 }
 const label=d=>d.level==='Kids'?'Kids':grade(d)+' · '+tag(d);
 const stats=d=>d.lines?'Multfilm · 3 savol':(d.n||d.text.trim().split(/\s+/).length)+' so‘z · '+d.quiz.length+' savol';
 function card(d,records,progress){
   if(d.classic)return classicCard(d);
   const done=records[d.id]?.done,p=progress[d.id],part=d.parts&&p?.part>0&&!done?p.part:0;
   const desc=d.parts?d.sub:d.lines?'Inglizcha ovoz, o‘zbekcha va inglizcha subtitrlar.':d.text.split(/\s+/).slice(0,17).join(' ')+'…';
   const head=d.parts?label(d):grade(d)+' · '+(d.lines?'Multfilm':'Audio matn');
   const url=page()+'&id='+d.id+(part?'#part-'+part:'');
   const action=done?'✓ '+records[d.id].best+'% · Qayta ochish':part?'Davom etish · '+(part+1)+'-qism':d.lines?'Tomosha qilish':'O‘qish';
   return `<article class="libCard ${mode}"><a href="${esc(url)}">
    ${artwork(d)}<div class="libCopy"><div class="libLabel">${esc(head)}</div><h2 lang="en">${esc(d.title)}</h2>
    <p>${esc(desc)}</p><div class="libStats">${icon(d.lines?'play':'sound')}${stats(d)}</div>
    <span class="libAction${done?' passed':''}">${action} ${NH.ico('arrow')}</span></div></a>${mark(d)}</article>`
 }
 function changeUrl(){try{history.replaceState({},'',page())}catch{}}
 function updateBadge(){
   $('bookmarks').setAttribute('aria-pressed',savedOnly);
   $('bookmarks').innerHTML=icon(savedOnly?'filled':'saved')+'Saqlanganlar <b>'+marks().size+'</b>'
 }
 function render(){
   updateBadge();
   const sel=$('levels');
   sel.innerHTML=(mode==='articles'?all:base).map(t=>`<button type="button" data-level="${t}" aria-pressed="${selected===t}">${t}</button>`).join('');
   $('libTypes').innerHTML=Object.entries(types).map(([v,n])=>`<button data-kind="${v}" aria-pressed="${v===mode}">${v==='books'?NH.ico('dictionary'):icon(v==='articles'?'book':v==='films'?'play':'sound')}${n}</button>`).join('');
   const ids=marks(),q=norm(term),records=get('nh_media',{}),progress=get(libraryKey,{});
   const matches=d=>category(d)===mode && (selected==='Barchasi'||d.level===selected||group(d)===selected)
    && (!savedOnly||ids.has(d.id))
    && (!q||norm([d.title,d.author,d.sub,d.topic,tag(d),d.level,d.text,...(d.words||[]).flat(),...(d.parts||[]).flat(),...(d.lines||[]).flat()].join(' ')).includes(q));
   const result=items.filter(matches);
   if(mode==='books'&&selected==='Barchasi'){
     const level=NH.path?.person()?NH.path.course():null;
     const order=[10,0,9,12,3,11,7,13,1,14,4,15,5,2,8,6];
     const rank=d=>order.indexOf(d.cover)-(d.level===level?100:0);
     result.sort((a,b)=>rank(a)-rank(b))
   }
   if(mode==='articles'&&selected==='Barchasi'&&!q&&!savedOnly){
     const first=['a-aral','a-bee','a-silk','a-samarkand','a-shade','a-rail'];
     result.sort((a,b)=>(first.includes(a.id)?first.indexOf(a.id):999)-(first.includes(b.id)?first.indexOf(b.id):999))
   }
   const name=selected==='CEFR'?'CEFR Multilevel':selected==='IELTS'?'IELTS Reading':selected==='Kids'?'Bolalar uchun':selected==='Barchasi'?types[mode]:selected+' daraja';
   const count=result.filter(d=>d.classic?bookProgress(d).done:records[d.id]?.done).length;
   $('matchCount').textContent=name+' · '+result.length+' ta';
   $('completion').textContent=count?count+' ta yakunlandi':'';
   shelf.innerHTML=result.length?`<div class="libGrid">${result.map(d=>card(d,records,progress)).join('')}</div>`:
    `<div class="libEmpty panel"><h2>${savedOnly?'Bu tanlovda saqlangan material yo‘q':'Hech narsa topilmadi'}</h2><button class="btn sec sm" data-clear>Hammasini ko‘rish</button></div>`;
   if(mode==='books'&&result.length)shelf.insertAdjacentHTML('afterbegin','<p class="classicInfo">Asarlar asl ingliz tilida. Darajalar o‘qish uchun tavsiya sifatida berilgan.</p>');
   if(isExam(selected))shelf.insertAdjacentHTML('beforeend',`<a class="inline libPractice" href="${selected==='CEFR'?'cefr':'ielts'}.html">${selected==='CEFR'?name:'IELTS'} sinoviga o‘tish ${NH.ico('arrow')}</a>`)
 }
 function browse(){
   $('libSearch').value=term;
   $('libSearch').oninput=e=>{term=e.target.value;changeUrl();render()};
   $('main').addEventListener('click',e=>{
     const b=e.target.closest('button');if(!b)return;
     const k=b.dataset;
     if(k.book)return saveBook(b);
     if(k.level)selected=k.level;
     else if(k.kind){mode=k.kind;if(mode!=='articles'&&isExam(selected))selected='Barchasi'}
     else if(b.id==='bookmarks'){savedOnly=!savedOnly;if(savedOnly){selected='Barchasi';term=$('libSearch').value='';const stored=items.filter(d=>marks().has(d.id));if(stored.length&&!stored.some(d=>category(d)===mode))mode=category(stored[0])}}
     else if('clear'in k){selected='Barchasi';term=$('libSearch').value='';savedOnly=false}
     else return;
     changeUrl();render();
     if(k.level||k.kind)$(k.level?'levels':'libTypes').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
   });
   render();addEventListener('pageshow',e=>{if(e.persisted)render()});
 }
 const progressKey='nh_book_progress';
 const bookProgress=d=>get(progressKey,{})[d.id]||{};
 const jacket=d=>`<div class="classicCover" aria-hidden="true"><div style="--col:${d.cover%4};--row:${Math.floor(d.cover/4)}"></div></div>`;
 function classicCard(d){
   const p=bookProgress(d),at=Math.max(0,Math.min(p.page||0,d.pages-1));
   const action=p.done?'✓ O‘qilgan · Ochish':at?'Davom etish · '+(at+1)+'-sahifa':'Kitobni o‘qish';
   return `<article class="libCard classic"><a href="${esc(page())}&amp;id=${d.id}">${jacket(d)}
    <div class="libCopy"><div class="libLabel">${d.level} · ${d.pages} sahifa</div>
     <h2 lang="en">${esc(d.title)}</h2><strong lang="en">${esc(d.author)}</strong><p>${esc(d.sub)}</p>
     ${at&&!p.done?`<div class="meter"><i style="width:${Math.round(100*at/d.pages)}%"></i></div>`:''}
     <span class="libAction${p.done?' passed':''}">${action}</span></div></a>${mark(d)}</article>`
 }
 function openBook(d){
   document.title=d.title+' · NovaEnglish Hub';
   const src='books/'+d.classic+'.js';
   shelf.innerHTML=`<div class="libDetail">${back()}<p class="help" role="status">Kitob ochilmoqda…</p></div>`;
   NH.openText=(id,data)=>{
     if(id===d.classic&&data.pages.length===d.pages)reader(d,data)
   };
   const script=document.createElement('script');
   script.onerror=()=>{
     shelf.innerHTML=`<div class="libDetail">${back()}<div class="panel"><h2>Kitob yuklanmadi</h2><p>Internetga ulanib, yana bir bor urinib ko‘ring.</p><button class="btn sec" id="retryBook">Qayta urinish</button></div></div>`;
     $('retryBook').onclick=()=>openBook(d)
   };
   script.src=src;document.body.append(script)
 }
 function reader(d,{pages,chapters}){
   const saved=bookProgress(d),last=pages.length-1;
   const clamp=n=>Math.min(last,Math.max(0,Math.trunc(n)||0));
   const hash=location.hash.match(/^#page-(\d+)$/);
   let at=clamp(hash?+hash[1]-1:saved.page),done=!!saved.done,scale=Math.max(0,Math.min(4,+get('nh_book_size',1)||0));
   const chapterMap=new Map(chapters);
   const html=i=>pages[i].map((t,k)=>k===0&&chapterMap.has(i)?`<h2>${esc(t)}</h2>`:`<p>${esc(t)}</p>`).join('');
   shelf.innerHTML=`<div class="libDetail classicDetail">
    <div class="libBack"><a class="inline" href="${esc(page())}">Kitoblarga qaytish</a>
    <div class="libScale"><button id="smaller" aria-label="Matnni kichraytirish">A−</button><button id="larger" aria-label="Matnni kattalashtirish">A+</button>${mark(d)}</div></div>
    <article class="panel classicPaper">
     <header class="classicHead">${jacket(d)}<div><div class="libLabel">${d.level} · Inglizcha · ${d.pages} sahifa</div>
      <h1 lang="en">${esc(d.title)}</h1><p lang="en">${esc(d.author)}</p></div></header>
     <div class="classicTools">
      ${chapters.length?`<select id="bookChapter" aria-label="Mundarija" lang="en">${chapters.map(([i,t])=>`<option value="${i}">${esc(t)}</option>`).join('')}</select>`:'<strong>Asl matn</strong>'}
      <label><span>Sahifa</span><select id="bookPage" aria-label="Sahifani tanlash">${pages.map((_,i)=>`<option value="${i}">${i+1} / ${d.pages}</option>`).join('')}</select></label>
     </div>
     <div class="meter"><i id="bookMeter"></i></div>
     <div class="classicText" id="bookText" lang="en" tabindex="-1"></div>
     <div class="classicNav"><button class="btn sec sm" type="button" id="prevBook">Oldingi</button>
      <span id="bookPosition" role="status"></span>
      <button class="btn sm" type="button" id="nextBook">Keyingi</button></div>
     <div class="classicEnd"><p id="bookState"></p><button id="printBook" type="button" class="inline">Chop etish / PDF</button></div>
     <p class="bookPrintNote">Kitobni PDF qilish uchun chop etish oynasida PDF formatida saqlashni tanlang.</p>
    </article></div>`;
   const text=$('bookText'),prev=$('prevBook'),next=$('nextBook'),chapter=$('bookChapter');
   function size(by){
     scale=Math.max(0,Math.min(4,scale+by));text.style.fontSize=(1.125+scale*.125)+'rem';
     $('smaller').disabled=!scale;$('larger').disabled=scale===4;
     if(by)set('nh_book_size',scale)
   }
   function render(scroll){
     text.innerHTML=html(at);
     text.setAttribute('aria-label',(at+1)+'-sahifa');
     $('bookPage').value=String(at);
     if(chapter)chapter.value=String(chapters.filter(([k])=>k<=at).at(-1)?.[0]||0);
     $('bookPosition').textContent=(at+1)+' / '+d.pages;
     $('bookMeter').style.width=100*(at+1)/d.pages+'%';
     prev.disabled=at===0;
     next.textContent=at===last?(done?'Kitoblar':'Yakunlash'):'Keyingi';
     const ok=set(progressKey,{...get(progressKey,{}),[d.id]:{page:at,done}});
     $('bookState').textContent=ok?(done?'✓ O‘qilgan':(at+1)+'-sahifa saqlandi'):'Sahifani saqlab bo‘lmadi.';
     try{history.replaceState({},'',page()+'&id='+d.id+'#page-'+(at+1))}catch{}
     if(scroll){text.focus({preventScroll:true});text.scrollIntoView({block:'start',behavior:'instant'})}
   }
   function move(n){at=clamp(n);render(true)}
   prev.onclick=()=>move(at-1);
   next.onclick=()=>{
     if(at<last)return move(at+1);
     if(done){location.href=page();return}
     done=true;render(false);NH.toast('Kitobni o‘qib tugatdingiz!')
   };
   $('bookPage').onchange=e=>move(+e.target.value);
   if(chapter)chapter.onchange=e=>move(+e.target.value);
   $('smaller').onclick=()=>size(-1);$('larger').onclick=()=>size(1);
   document.addEventListener('keydown',e=>{
    if(e.target.closest('select,input,button,a,dialog,textarea')||document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='ArrowLeft'&&at>0)move(at-1);
    if(e.key==='ArrowRight'&&at<last)move(at+1)
   });
   function preparePrint(){
     if($('printText'))return;
     const doc=document.createElement('article');doc.id='printText';doc.lang='en';
     doc.innerHTML=`<h1>${esc(d.title)}</h1><p>${esc(d.author)}</p>`+pages.map((_,i)=>html(i)).join('');
     document.body.append(doc)
   }
   $('printBook').onclick=()=>{preparePrint();window.print()};
   addEventListener('beforeprint',preparePrint);
   addEventListener('afterprint',()=>$('printText')?.remove());
   size(0);render(false)
 }

 const back=()=>`<a class="inline" href="${esc(page())}">← Kutubxona</a>`;
 function showArticle(d){
  document.title=d.title+' · NovaEnglish Hub';
  const progress=get(libraryKey,{})[d.id]||{},last=get('nh_media',{})[d.id];
  const limit=Math.ceil(d.quiz.length*.7);
  const fontSize=()=>Math.max(0,Math.min(3,Number(get('nh_printsize',1))||0));
  let size=fontSize();
  function linked(p){
   const terms=d.words.map(([w])=>w.replace(/[.*+?^\${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length);
   const pattern=new RegExp('\\b('+terms.join('|')+')\\b','ig');
   return p.split(pattern).map((w,i)=>{
    if(i%2===0)return esc(w);
    const j=d.words.findIndex(([t])=>t.toLowerCase()===w.toLowerCase());
    return `<button class="libTerm" lang="en" data-word="${j}">${esc(w)}</button>`
   }).join('')
  }
  const sections=d.parts.map(([heading,text,uz],i)=>`<div class="libChapter" id="part-${i}" data-chapter="${i}">
    <div class="chapterHeading"><h2 lang="en">${esc(heading)}</h2><button type="button" aria-label="${i+1}-qismni tinglash" data-listen="${i}">${icon('sound')}</button></div>
    ${text.split('\n\n').map(p=>`<p lang="en">${linked(p)}</p>`).join('')}
    <details><summary>O‘zbekcha mazmuni</summary><div>${esc(uz)}</div></details></div>`).join('');
  shelf.innerHTML=`<div class="libDetail"><div class="libBack">${back()}<div class="libScale"><button id="smaller" aria-label="Matnni kichraytirish">A−</button><button id="larger" aria-label="Matnni kattalashtirish">A+</button>${mark(d)}</div></div>
    <article class="libPaper panel" data-kids="${d.level==='Kids'}">
     <header class="libIntro">${artwork(d)}<div><span class="badge">${esc(label(d))}</span><h1 lang="en">${esc(d.title)}</h1><p>${esc(d.sub)}</p>
      <div class="libStats">${stats(d)} · ${d.parts.length} qism${last?.done?' · ✓ '+last.best+'%':''}</div></div></header>
     <div class="libPlayer"><audio id="narrator" controls preload="metadata" src="listen/${d.id}.mp3" aria-label="Maqola audiosi"></audio>
      <select aria-label="Audio tezligi" id="libSpeed"><option value=".75">0.75×</option><option selected value="1">1.0×</option><option value="1.25">1.25×</option></select>
      <div class="meter"><i id="readMeter"></i></div>
     </div>
     <div class="libGuide"><span>Tagi chizilgan so‘z ustiga bosib, tarjimasini ko‘ring.</span><div><a href="#libWords">Lug‘at</a><a href="#libTest">Test</a></div></div>
     <div id="libText">${sections}</div>
     <div class="libSources"><b>Manbalar</b><p>NovaEnglish Hub uchun darajaga moslab yozilgan maqola. Asl manbalarni ingliz tilida o‘qing.</p>
     ${d.sources.map(([name,href])=>`<a href="https://${esc(href)}" rel="noopener noreferrer" target="_blank">${esc(name)} ↗</a>`).join('')}</div>
     <div id="libWords"><h2>So‘z va iboralar</h2><div class="vocab">${d.words.map(p=>vocab(...p)).join('')}</div></div>
     <div id="libTest"><h2>O‘qib tushunish</h2><p>${d.quiz.length} ta savol · O‘tish uchun ${limit} ta to‘g‘ri javob kerak.</p><button class="btn" id="libBegin">Testni boshlash</button><div id="libQuiz" hidden></div></div>
    </article></div>`;
  const audio=$('narrator'),begin=$('libBegin'),area=$('libQuiz');
  const parts=Array.from(shelf.querySelectorAll('.libChapter'));
  const scrollToPart=i=>parts[i]?.scrollIntoView({block:'start',behavior:'instant'});
  function adjust(n){
   size=Math.max(0,Math.min(3,n));
   $('libText').style.setProperty('--reader-size',[1.02,1.16,1.33,1.52][size]+'rem');
   $('smaller').disabled=size===0;$('larger').disabled=size===3
  }
  adjust(size);
  $('libSpeed').onchange=e=>{audio.playbackRate=+e.target.value};
  let lastPart=Number(progress.part)||0,at=Number(progress.at)||0;
  let pendingSeek=false;
  const save=()=>set(libraryKey,{...get(libraryKey,{}),[d.id]:{part:lastPart,at}});
  function updatePosition(){
   const about=Math.max(140,Math.min(innerHeight*.45,300));
   const i=parts.reduce((j,el,k)=>el.getBoundingClientRect().top<about?k:j,0);
   if(lastPart!==i){lastPart=i;save()}
   const box=$('libText').getBoundingClientRect();
   const pct=Math.min(1,Math.max(0,(innerHeight*.85-box.top)/box.height));
   $('readMeter').style.width=Math.round(100*pct)+'%'
  }
  const anchor=location.hash.match(/^#part-(\d+)$/);
  if(anchor&&parts[+anchor[1]])scrollToPart(+anchor[1]);
  else if(!location.hash&&lastPart>0&&!last?.done&&parts[lastPart]){
   $('libText').insertAdjacentHTML('beforebegin',`<button class="inline" data-resume="${lastPart}">${lastPart+1}-qismdan davom etish →</button>`)
  }
  let scheduled=false;
  addEventListener('scroll',()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;updatePosition()})}},{passive:true});
  const resumeAudio=()=>{if(!pendingSeek&&at>1&&at<audio.duration-2)audio.currentTime=at};
  if(audio.readyState>=1)resumeAudio();else audio.addEventListener('loadedmetadata',resumeAudio,{once:true});
  audio.ontimeupdate=()=>{
    if(Math.abs(audio.currentTime-at)>4){at=audio.currentTime;save()}
    const current=d.times.reduce((acc,x,i)=>x<=audio.currentTime?i:acc,-1);
    parts.forEach((el,i)=>el.classList.toggle('libPlaying',i===current&&!audio.paused));
  };
  audio.onpause=()=>{at=audio.ended?0:audio.currentTime;save();parts.forEach(e=>e.classList.remove('libPlaying'))};
  audio.onended=()=>{at=0;save()};
  audio.onerror=()=>NH.toast('Audio yuklanmadi. Internet aloqasini tekshiring.');
  shelf.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const k=b.dataset;
   if(k.book)return saveBook(b);
   if(['larger','smaller'].includes(b.id)){adjust(size+(b.id==='larger'?1:-1));set('nh_printsize',size)}
   if('word'in k&&d.words[+k.word]){
     audio.pause();
     NH.modal('So‘z tarjimasi',`<div class="vocab">${vocab(...d.words[+k.word])}</div>`)
   }
   if('resume'in k)scrollToPart(+k.resume);
   if('listen'in k){
    if(parts[+k.listen]?.classList.contains('libPlaying')){audio.pause();return}
    pendingSeek=true;audio.currentTime=d.times[+k.listen];audio.playbackRate=+$('libSpeed').value;
    audio.play().catch(()=>NH.toast('Audio pleyerdagi ijro tugmasini bosing.'))
   }
   if('reread'in k){area.hidden=true;begin.hidden=false;scrollToPart(0)}
  });
  function takeTest(){
   audio.pause();NH.stopAudio();begin.hidden=true;
   quiz(area,d.quiz.map(multiple),r=>{
    const records=get('nh_media',{}),prev=records[d.id]||{},pass=r.score>=limit;
    records[d.id]={best:Math.max(prev.best||0,r.percent),done:pass||!!prev.done};
    set('nh_media',records);
    activity(r.total,r.score,{hp:pass?2:-1});
    return ()=>{
     area.innerHTML=summary(r,pass?'Maqolani yakunladingiz!':'Maqolani qayta o‘qib ko‘ring')+`<div class="row-btn">${back()}<button class="btn sec sm" data-reread>Qayta o‘qish</button><button class="btn sm" id="retryLib">Yana ishlash</button></div>`;
     $('retryLib').onclick=takeTest
    }
   })
  }
  begin.onclick=takeTest
 }
 if(item){
  $('libTop').hidden=true;
  if(item.classic){
   shelf.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(b)saveBook(b)});
   openBook(item)
  }else if(item.parts)showArticle(item);else NH.showStory(item,page())
 }else browse()
})();
