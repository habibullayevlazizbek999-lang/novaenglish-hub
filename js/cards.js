(()=>{
 const $=id=>document.getElementById(id),{data,read,rate,intervals}=NH.deck;
 let cur,flipped=false,total=0;
 function next(reset=false){
  NH.stopAudio();
  const {queue,learned,s,nw,t,fresh}=read(),st=NH.get('nh_stats',{});
  if(reset)total=queue.length;
  total=Math.max(queue.length,total);cur=queue[0];flipped=false;
  $('s1').textContent=queue.length;$('s2').textContent=learned;$('s3').textContent=st.last>=t-1?st.streak:0;
  $('cpt').textContent=total?`${Math.min(total,total-queue.length+1)} / ${total}`:'';
  $('cpb').style.width=(queue.length?100*(1-queue.length/total):100)+'%';
  $('study').hidden=!cur;$('done').hidden=!!cur;
  if(!cur){
   const when=Math.min(...Object.values(s).map(e=>e.d).filter(d=>d>t))-t;
   $('dp').textContent=isFinite(when)?'Keyingi takrorlash '+(when===1?'ertaga.':when+' kundan keyin.'):'Hozircha takrorlash uchun karta yo‘q.';
   $('more').hidden=!fresh.length;$('more').textContent=`Yana ${Math.min(10,fresh.length)} ta yangi so‘z`;return
  }
  $('pictureHint').innerHTML=NH.words[cur]?`<img src="assets/words/${cur.replace(/ /g,'-')}.webp" width="84" height="84" alt="">`:'';
  $('fw').textContent=cur;$('ipa').textContent='/'+data[cur][1]+'/';$('ft').textContent='';$('fh').textContent='Javobni ko‘rish uchun bosing';$('rate').hidden=true;$('fc').setAttribute('aria-expanded','false')
 }
 function flip(){
   if(!cur||flipped)return;
   flipped=true;$('ft').textContent=data[cur][0];$('fh').textContent='';$('rate').hidden=false;$('fc').setAttribute('aria-expanded','true');
   intervals(cur).forEach((v,i)=>$('i'+(i+1)).textContent=v?v+' kun':'Yana');
   if($('rate').getBoundingClientRect().bottom>innerHeight-80)$('rate').scrollIntoView({block:'nearest'})
 }
 function mark(q){if(cur&&flipped){rate(cur,q);next();if(cur)$('fc').focus({preventScroll:true})}}
 $('fc').onclick=flip;$('rate').onclick=e=>{const b=e.target.closest('[data-q]');if(b)mark(+b.dataset.q)};
 $('more').onclick=()=>{const {nw}=read();nw.extra+=10;NH.set('nh_new',nw);next(true)};
 $('say').onclick=()=>{if(cur)NH.say(cur,$('say'))};
 document.addEventListener('keydown',e=>{
  if($('learnSetup')?.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('study').hidden||e.target.closest('input,textarea,select')||$('modal').open)return;
  if(e.key===' '&&!flipped&&!e.target.closest('button,a,summary')){e.preventDefault();flip()}
  else if(/^[123]$/.test(e.key))mark(+e.key)
 });
 addEventListener('storage',()=>next(true));addEventListener('pageshow',e=>{if(e.persisted)next(true)});next(true)
})();
