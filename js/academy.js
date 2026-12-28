(()=>{
 'use strict';
 const $=id=>document.getElementById(id),{esc,get,set}=NH;
 const levels=['A1','A2','B1','B2','C1','C2'],params=new URLSearchParams(location.search);
 const num=d=>(d.id-1)%20+1;
 const icon=(code)=>`<svg class="i" viewBox="0 0 24 24" width="22" height="22" fill="${['play','filled'].includes(code)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${({
   play:'M6 4v16l14-8z',sound:'M11 4 6 9H3v6h3l5 5zM15 8q4 4 0 8m3-11q7 7 0 14',
   check:'m4 12 5 5L20 6',saved:'M6 4h12v17l-6-4-6 4z',filled:'M6 4h12v17l-6-4-6 4z',
   book:'M12 5Q8 3 2 4v15q5-1 10 1 5-2 10-1V4q-6-1-10 1v15',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
   replay:'M3 11a9 9 0 1 1 2 7M3 4v7h7'
 })[code]}"/></svg>`;
 function shuffle(arr){const a=arr.slice();for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
 const norm=s=>String(s).trim().toLowerCase().replace(/[ʼ‘’'ʻ`]/g,'').replace(/\s+/g,' ');
 const favKey=(w,uz)=>norm(w)+'|'+norm(uz);
 const clock=n=>Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,'0');
 const saved=()=>new Set(get('nh_faves',[]));
 const level=()=>params.get('level')||(!NH.path?.kids()&&NH.path?.course())||get('nh_level',get('nh_placement',{}).level)||'A1';
 function filters(items,selected,choose,el=$('levels')){
   el.innerHTML=items.map(s=>`<button type="button" aria-pressed="${s===selected}">${esc(s)}</button>`).join('');
   Array.from(el.children).forEach((b,i)=>b.onclick=()=>{
     for(const btn of el.children)btn.setAttribute('aria-pressed',btn===b);
     choose(items[i])
   });
 }
 function search(render){
   const update=()=>{$('q').closest('.search').classList.toggle('has',!!$('q').value);render()};
   $('q').oninput=update;$('qx').onclick=()=>{$('q').value='';update();$('q').focus()}
 }
 function vocab(w,uz,extra='',picture=''){
   const key=favKey(w,uz),fav=saved().has(key);
   return `<div class="vocab-card"><button class="speak" data-voice="${esc(w)}" aria-label="${esc(w)}, ${esc(uz)}, eshitish">${picture?`<span class="little">${picture}</span>`:''}<span><b lang="en">${esc(w)}</b><small>${esc(uz)}</small></span>${icon('sound')}</button><button class="keep" aria-label="${esc(w)} so‘zini saqlash" data-key="${esc(key)}" aria-pressed="${fav}">${icon(fav?'filled':'saved')}</button>${extra}</div>`;
 }
 document.addEventListener('click',e=>{
   const talk=e.target.closest('[data-voice]'),keep=e.target.closest('[data-key]');
   if(talk){
     document.querySelectorAll('audio,video').forEach(a=>a.pause());
     NH.say(talk.dataset.voice,talk)
   }
   if(keep){
     const fav=saved(),k=keep.dataset.key;
     if(fav.has(k))fav.delete(k);else fav.add(k);
     if(!set('nh_faves',[...fav]))return;
     document.querySelectorAll('[data-key]').forEach(b=>{
       if(b.dataset.key!==k)return;
       b.setAttribute('aria-pressed',fav.has(k));b.innerHTML=icon(fav.has(k)?'filled':'saved')
     });
     document.dispatchEvent(new Event('favorites'));
     NH.toast(fav.has(k)?'Lug‘atga saqlandi':'Saqlanganlardan olib tashlandi')
   }
 });
 document.addEventListener('play',e=>{if(e.target.matches?.('video,audio'))NH.stopAudio()},true);
 function activity(n,c=1,opts={}){return NH.earn(n,c,opts)}
 function multiple([q,right,b,c,why]){return {q,t:'c',o:[right,b,c],a:0,e:why}}
 function fromWords(words,limit,fallback=[]){
   const pool=shuffle(words);
   return pool.slice(0,limit).map(([w,uz],i)=>{
     const dir=i%2===1,key=dir?0:1,right=dir?w:uz;
     const alts=[];
     for(const x of [...shuffle(words),...shuffle(fallback)]){
       if(norm(x[1-key])===norm(dir?uz:w)||norm(x[key])===norm(right)||alts.some(s=>norm(s)===norm(x[key])))continue;
       alts.push(x[key]);if(alts.length===2)break;
     }
     return multiple([`“${dir?uz:w}” ${dir?'inglizcha':'o‘zbekcha'} qanday aytiladi?`,right,alts[0],alts[1],`${w} — ${uz}`])
   })
 }
 // Har savolga bir marta javob beriladi. Oxirgi javob bilan natija saqlanadi.
 function quiz(el,items,finish){
   let i=0,score=0;const mistakes=[];
   el.hidden=false;el.classList.add('testbox');
   function focus(){
     el.querySelector('h2')?.focus({preventScroll:true});el.scrollIntoView({block:'start',behavior:'instant'})
   }
   function ask(){
    const x=items[i];let locked=false;
    el.innerHTML=`<div class="hline"><strong>Savol ${i+1} / ${items.length}</strong><span class="badge">${score} ta to‘g‘ri</span></div>
      <div class="meter"><i style="width:${100*i/items.length}%"></i></div>
      <h2 tabindex="-1">${esc(x.q)}</h2><div class="responses"></div><div class="feedback" role="status"></div>`;
    const replies=el.querySelector('.responses');
    function response(ok,answer){
     if(locked)return;locked=true;
     if(ok)score++;else mistakes.push([x.q,answer,x.e]);
     const last=i===items.length-1;
     el.querySelector('.badge').textContent=score+' ta to‘g‘ri';
     el.querySelector('.meter i').style.width=100*(i+1)/items.length+'%';
     el.querySelector('.feedback').innerHTML=`<div class="verdict ${ok?'correct':'wrong'}"><b>${ok?'To‘g‘ri!':'To‘g‘ri javob — '+esc(answer)}</b><p>${esc(x.e||'')}</p></div>`;
     const next=document.createElement('button');next.className='btn advance';
     next.textContent=last?'Natijani ko‘rish':'Keyingi savol';el.append(next);
     const result=last?finish({score,total:items.length,percent:Math.round(score*100/items.length),mistakes}):null;
     next.onclick=()=>{if(last){result();focus()}else{i++;ask()}};
     next.focus();
    }
    if(x.t==='w'){
     replies.innerHTML='<form class="answer"><input type="text" aria-label="Javob" autocomplete="off" placeholder="Javobni yozing" autocapitalize="none" spellcheck="false" required><button class="btn">Tekshirish</button></form>';
     const field=replies.querySelector('input');
     const clean=s=>norm(s).replace(/[.!?,]+$/,'');
     replies.querySelector('form').onsubmit=e=>{e.preventDefault();if(!field.value.trim())return;
       field.disabled=true;replies.querySelector('button').disabled=true;response(x.a.map(clean).includes(clean(field.value)),x.a[0])};
    }else{
     replies.className='responses quiz-options';
     shuffle(x.o.map((_,j)=>j)).forEach((j,pos)=>{
       const b=document.createElement('button');
       b.innerHTML=`<span>${'ABCD'[pos]}</span>${esc(x.o[j])}`;
       b.onclick=()=>{
         if(locked)return;
         for(const entry of replies.children)entry.disabled=true;
         if(j!==x.a)b.classList.add('wrong');
         replies.querySelector(`[data-answer="${x.a}"]`).classList.add('ok');
         response(j===x.a,x.o[x.a]);
       };
       b.dataset.answer=j;replies.append(b)
     })
    }
    focus();
    if(x.t==='w')replies.querySelector('input').focus({preventScroll:true})
   }
   ask();
 }
 function summary({score,total,percent,mistakes},label){
   return `<div class="finish"><span class="result-num">${percent}%</span><h2 tabindex="-1">${label}</h2><p>${total} ta savoldan ${score} tasiga to‘g‘ri javob berdingiz.</p></div>`+
   (mistakes.length?`<details><summary>Xatolarni ko‘rish (${mistakes.length})</summary><ol class="errors">${mistakes.map(([s,a,e])=>`<li>${esc(s)}<b>${esc(a)}</b><small>${esc(e||'')}</small></li>`).join('')}</ol></details>`:'');
 }
 window.Course={$,esc,get,set,icon,levels,num,params,shuffle,clock,filters,search,level,norm,vocab,saved,favKey,activity,quiz,fromWords,multiple,summary};
})();
