/* Sahifalar uchun umumiy boshqaruv */
(() => {
 'use strict';
 const $ = id => document.getElementById(id);
 const root = document.documentElement;
 const NH = window.NH = {
  esc: s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  get(k,fallback) {try {return JSON.parse(localStorage.getItem(k)) ?? fallback} catch {return fallback}},
  set(k,value) {try {localStorage.setItem(k,JSON.stringify(value));return true} catch {NH.toast('Bu brauzerda natijani saqlab bo‘lmadi.');return false}},
  today() {const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5)}
 };
 const media=matchMedia('(prefers-color-scheme: dark)');
 const theme=$('theme');
 function syncTheme() {
   const dark=root.dataset.theme==='dark';
   theme.title=dark?'Kun rejimi':'Tun rejimi';
   theme.setAttribute('aria-label',theme.title);
   document.querySelectorAll('meta[name=theme-color]').forEach(m=>{
    m.content=dark?'#101426':'#ffffff';m.removeAttribute('media')
   });
   if($('seg')) {
     let value=''; try {value=localStorage.getItem('theme')||''}catch{}
     for(const b of $('seg').children)b.setAttribute('aria-pressed',b.dataset.t===value);
   }
 }
 function checkTheme() {
   let saved;try{saved=localStorage.getItem('theme')}catch{}
   root.dataset.theme=saved||(media.matches?'dark':'light');syncTheme()
 }
 theme.onclick=()=>{
   root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';
   try {localStorage.setItem('theme',root.dataset.theme)} catch{}
   syncTheme()
 };
 new MutationObserver(syncTheme).observe(root,{attributes:true,attributeFilter:['data-theme']});
 if(media.addEventListener)media.addEventListener('change',checkTheme);
 addEventListener('storage',e=>{if(e.key==='theme')checkTheme()});
 addEventListener('pageshow',e=>{if(e.persisted)checkTheme()});
 syncTheme();
 const header=$('nav'),burger=$('burger');
 function openMenu(value){header.classList.toggle('open',value);burger.setAttribute('aria-expanded',value)}
 burger.onclick=()=>{openMenu(!header.classList.contains('open'));if(header.classList.contains('open'))$('menu').querySelector('.dest a').focus({preventScroll:true})};
 document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a,#theme'))openMenu(false)});
 document.addEventListener('focusin',e=>{if(!header.contains(e.target))openMenu(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){openMenu(false);burger.focus()}});
 const narrow=matchMedia('(max-width:940px)');
 if(narrow.addEventListener)narrow.addEventListener('change',()=>openMenu(false));
 const toast=$('toast');let timer;
 NH.toast=t=>{toast.textContent=t;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),3600)};
 const dlg=$('modal');
 NH.close=()=>dlg.close();
 NH.modal=(title,html,items=[{label:'Yopish',cls:'sec'}])=>{
  $('m-t').textContent=title;$('m-b').innerHTML=html;
  const actions=$('m-a');actions.replaceChildren();
  items.forEach(item=>{
   const el=document.createElement(item.href?'a':'button');el.className='btn sm '+(item.cls||'');el.textContent=item.label;
   if(item.href)el.href=item.href;
   else {el.type='button';el.onclick=()=>{if(!item.stay)NH.close();if(item.fn)item.fn()} }
   actions.append(el);
  });
  if(!dlg.open)dlg.showModal();
  dlg.scrollTop=0;
 };
 dlg.onclick=e=>{if(e.target===dlg)NH.close()};
 for(const group of document.querySelectorAll('[role=tablist]')) {
   const tabs=[...group.querySelectorAll('[role=tab]')];
   const distinct=new Set(tabs.map(t=>t.getAttribute('aria-controls'))).size>1;
   function select(t,fire=true) {
     tabs.forEach(b=>{
       const selected=b===t;
       b.setAttribute('aria-selected',selected);b.tabIndex=selected?0:-1;
       const panel=$(b.getAttribute('aria-controls'));
       if(panel){if(distinct)panel.hidden=!selected;if(selected)panel.setAttribute('aria-labelledby',b.id)}
     });
     if(fire)t.dispatchEvent(new CustomEvent('tabchange',{bubbles:true}));
   }
   tabs.forEach((t,i)=>{
     t.id=t.id||t.getAttribute('aria-controls')+'-tab-'+i;
     t.onclick=()=>select(t);
     t.onkeydown=e=>{
       const key=e.key,n=tabs.length;
       const idx={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[key];
       if(idx===undefined)return;
       e.preventDefault();select(tabs[idx]);tabs[idx].focus()
     };
   });
   select(tabs.find(t=>t.getAttribute('aria-selected')==='true')||tabs[0],false)
 }
 // Brauzerning inglizcha ovozi bo‘lmasa, loyihadagi MP3 fayl ijro etiladi.
 const player = new Audio();
 let utterance=null, currentButton=null, serial=0;
 function quiet(){
   if(currentButton){
    currentButton.classList.remove('say');
    currentButton.removeAttribute('aria-busy');
    if(currentButton.id==='listen')currentButton.textContent='Matnni tinglash';
   }
   currentButton=null;
 }
 NH.stopAudio=()=>{
   ++serial;
   player.pause();player.onended=null;
   if(utterance){utterance.onend=null;utterance.onerror=null;utterance=null;window.speechSynthesis.cancel()}
   quiet();
 };
 NH.say=(s,button,failed)=>{
   const toggle=button===currentButton&&button?.id==='listen';
   NH.stopAudio();
   if(toggle)return;
   const ticket=serial;
   currentButton=button;
   button.classList.add('say');button.setAttribute('aria-busy','true');
   if(button.id==='listen')button.textContent='To‘xtatish';
   const end=()=>{if(ticket===serial)quiet()};
   const problem=()=>{
     if(ticket!==serial)return;
     end();NH.toast('Ovozni ijro etib bo‘lmadi. Brauzer sozlamalarini tekshiring.');
     if(failed)failed()
   };
   const fallback=()=>{
     if(ticket!==serial)return;
     const clip=NH.clips?.[s];
     if(!clip&&!NH.sounds?.[s]){problem();return}
     player.src=clip?'data:audio/mpeg;base64,'+clip:'listen/'+NH.sounds[s]+'.mp3';
     player.onended=end;
     player.play().catch(problem)
   };
   const synth=window.speechSynthesis;
   if(!synth||!window.SpeechSynthesisUtterance){fallback();return}
   const voices=synth.getVoices().filter(v=>/^en[-_]/i.test(v.lang)&& (navigator.onLine||v.localService));
   if(!voices.length&&(NH.clips?.[s]||NH.sounds?.[s])){fallback();return}
   const u=new SpeechSynthesisUtterance(s.replace(/’/g,"'"));
   utterance=u;
   u.lang='en-US';u.rate=.88;
   if(voices.length)u.voice=voices.find(v=>v.lang==='en-US'&&v.localService)||voices.find(v=>v.lang==='en-US')||voices[0];
   u.onend=end;
   u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))fallback();else end()};
   try{synth.speak(u)}catch{fallback()}
 };
 addEventListener('pagehide',NH.stopAudio);
 if(window.speechSynthesis)window.speechSynthesis.getVoices();
 document.querySelectorAll('.faq details').forEach(d=>d.addEventListener('toggle',()=>{
   if(d.open)d.parentNode.querySelectorAll('details').forEach(other=>{if(other!==d)other.open=false})
 }));
 const cfg=window.NH_CONFIG||{};
 document.querySelectorAll('[data-soc]').forEach(a=>{
  const k=a.dataset.soc;const value=String(cfg[k]||'').trim().replace(/^@/,'');
  if(!value)return;
  a.href=(k==='telegram'?'https://t.me/':'https://instagram.com/')+encodeURIComponent(value);
  a.rel='noopener';a.target='_blank';a.hidden=false;
 });
 $('formlink').hidden=!cfg.form;
 const fab=$('fab');const scrollCheck=()=>{fab.hidden=scrollY<740};
 addEventListener('scroll',scrollCheck,{passive:true});scrollCheck();
 fab.onclick=()=>{window.scrollTo({top:0});document.querySelector('.logo').focus({preventScroll:true})};
 if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  addEventListener('load',()=>navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{}));
 }
})();
