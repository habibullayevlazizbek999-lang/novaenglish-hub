(()=>{
 const {$,esc,get,icon,shuffle,filters,search,norm,vocab,clock,activity}=Course;
 const topics=NH.catalog.filter(d=>d.level==='Kids');
 function refresh(){
   const ls=get('nh_lessons',{}),pick=get('nh_kid',121);
   const next=topics.find(d=>d.id===pick&&!ls[d.id]?.done)||topics.find(d=>!ls[d.id]?.done);
   $('kidStart').href='lesson.html?n='+(next?.id||121);
   $('kidStart').innerHTML=icon('play')+(next?(pick>121?'Davom ettirish':'Darsni boshlash'):'Takrorlash');
   $('stars').textContent='★ '+topics.filter(d=>ls[d.id]?.done).length+' / '+topics.length;
   $('topics').innerHTML=topics.map(d=>`<a href="lesson.html?n=${d.id}"><span class="sticker">${d.icon}</span><b>${esc(d.title)}</b><small>${esc(d.uz)}</small><span class="duration">${icon(ls[d.id]?.done?'check':'play')}${ls[d.id]?.done?ls[d.id].best+'%':clock(d.duration)}</span></a>`).join('')
 }
 refresh();addEventListener('pageshow',refresh);
 $('topic').innerHTML=topics.map((d,i)=>`<option value="${i}">${esc(d.uz)}</option>`).join('');
 let i=0,topic=topics[0],revealed=false;
 function draw(){
   NH.stopAudio();
   const {words,images}=topic,[word,uz]=words[i];
   revealed=false;
   $('pos').textContent=`${i+1} / ${words.length}`;
   const picture=new Image();picture.alt="";picture.src="assets/words/"+word.replace(/ /g,"-")+".webp";$('emoji').replaceChildren(picture);
   $('kidWord').textContent='Bu nima?';
   $('kidHint').textContent='Javobni ko‘rish uchun bos';
   $('message').textContent='';
   $('message').className='';
   $('hear').onclick=()=>NH.say(word,$('hear'));
   function reveal(){
     revealed=true;
     $('kidWord').textContent=word;
     $('kidHint').textContent=uz;
     [...$('guess').children].forEach(b=>{b.disabled=true;if(b.textContent===word)b.classList.add('ok')})
   }
   $('picture').onclick=()=>{reveal();NH.say(word,$('hear'))};
   const opts=shuffle(words.filter(x=>x[0]!==word)).slice(0,2);
   $('guess').replaceChildren();
   shuffle([word,...opts.map(x=>x[0])]).forEach(w=>{
     const b=document.createElement('button');
     b.textContent=w;
     b.onclick=()=>{
       if(revealed)return;
       if(w===word){
         $('message').textContent='Barakalla! ⭐';$('message').className='correct';activity(1);reveal();NH.say(word,$('hear'))
       }else{b.classList.add('wrong');b.disabled=true;$('message').textContent='Yana bir urinib ko‘r.'}
     };
     $('guess').append(b)
   })
 }
 $('topic').onchange=()=>{topic=topics[Number($('topic').value)];i=0;draw()};
 $('before').onclick=()=>{i=(i+topic.words.length-1)%topic.words.length;draw()};
 $('after').onclick=()=>{i=(i+1)%topic.words.length;draw()};
 draw();
 let current='Barchasi';
 function render(){
   const q=norm($('q').value);
   $('bank').innerHTML=topics.filter(d=>current==='Barchasi'||current===d.uz).flatMap(d=>d.words.filter(([en,uz])=>norm(en).includes(q)||norm(uz).includes(q)).map(([en,uz])=>vocab(en,uz,'',d.images[en]))).join('')||'<p class="empty">Bunday so‘z yo‘q. Boshqa so‘zni yoz.</p>'
 }
 $('bank').className='vocab';
 filters([current,...topics.map(d=>d.uz)],current,s=>{current=s;render()},$('cats'));search(render);render()
})();
