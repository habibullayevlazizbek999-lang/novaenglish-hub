(()=>{
 const $=id=>document.getElementById(id),{get,ico,deck}=NH;
 function review(){
   const {queue}=deck.read(),w=queue[0],el=$('review');
   $('queue').textContent=queue.length+' ta';
   $('due').textContent=queue.length?'Navbatda '+queue.length+' ta karta':'Bugungi navbat tugadi';
   $('stats').textContent=NH.get('nh_game',{}).xp>0?NH.get('nh_game',{}).xp+' XP · Kunlik faollik':'Darslar va kunlik faollik';
   if(!w){el.innerHTML='<p>Bugungi kartalar tugadi.</p><a href="cards.html" class="btn sm sec">Yana mashq qilish</a>';return}
   const [uz,ipa]=deck.data[w],days=deck.intervals(w);
   el.innerHTML=`<div class="between"><div><strong lang="en">${w[0].toUpperCase()+w.slice(1)}</strong><span class="ipa">/${ipa}/</span></div><button id="hear5" class="round" aria-label="So‘zni tinglash">${ico('sound')}</button></div><p>${uz}</p><div class="rates">${['Again','Good','Easy'].map((k,i)=>`<button type="button" title="${['Takrorlash','Yaxshi','Oson'][i]}">${k}<small>${i?days[i]+' kun':'Yana'}</small></button>`).join('')}</div>`;
   $('hear5').onclick=()=>NH.say(w,$('hear5'));
   el.querySelectorAll('.rates button').forEach((btn,i)=>btn.onclick=()=>{NH.stopAudio();deck.rate(w,i+1);review()})
 }
 NH.home=()=>{
   const kid=NH.path?.kids(),level=NH.path?.course()||get('nh_level',get('nh_placement',{}).level||'A1'),records=get('nh_lessons',{}),id=get(kid?'nh_kid':'nh_current',0);
   const list=NH.catalog.filter(d=>d.level===level);
   const d=NH.catalog.find(a=>a.id===id&&a.level===level&&!records[id]?.done)||list.find(a=>!records[a.id]?.done)||list[0]||NH.catalog[0];
   const w=get('nh_watch',{})[d.id]||{},pct=w.unlocked?100:Math.min(99,Math.floor((w.seen||0)*100/d.duration)),nick=NH.path?.person()?.first||get('nh_nick','');
   $('hello').textContent='Assalomu alaykum'+(nick?', '+nick:'')+'!';
   $('intro').textContent=`${d.level} daraja · ${list.filter(a=>records[a.id]?.done).length} / ${list.length} ta dars yakunlandi`;
   $('eyelabel').textContent=`Bugungi dars · ${d.level}`;
   $('subject').textContent=d.title.split(' · ')[0];
   $('pct').textContent=pct+'%';$('fillLesson').style.width=pct+'%';
   $('start').href='lesson.html?n='+d.id;$('start').innerHTML=(w.failed?'Qayta ko‘rish':pct?'Davom ettirish':'Darsni boshlash')+ico('arrow');
   $('micIcon').innerHTML=ico('speaking');
   document.querySelector('.arena a').href=kid?'duel.html?kids=1':'duel.html';
   document.querySelector('.task[href^="kutubxona.html"]').href=kid?'kutubxona.html?level=Kids':'kutubxona.html';
   if(kid){
     $('intro').textContent='Kids English · '+list.filter(a=>records[a.id]?.done).length+' / '+list.length+' ta dars yakunlandi';
     $('start').href='kids.html';
     $('start').textContent='Kids darslari'
   }
   review()
 };
 NH.home()
})();
