(()=>{
 'use strict';
 const {get,set,today,esc}=NH,$=id=>document.getElementById(id);
 const icons={
 index:'M3 10 12 3l9 7v10H15v-6H9v6H3Z',
 general:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 dictionary:'M4 19V5q0-2 2-2h13v14H6a2 2 0 0 0 0 4h14m-2-4v4M8 8h7M8 12h4',
 cards:'m2 8 10-5 10 5-10 5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 speaking:'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0ZM5 11a7 7 0 0 0 14 0m-7 7v4m-3 0h6',
 cefr:'M4 3h16v14H4zM8 7h8m-8 4h4m1 6v5l3-2 3 2v-5',
 ielts:'m2 9 10-5 10 5-10 5ZM6 11v6q6 5 12 0v-6m4-2v7',
 duel:'M16 14 5 3H3v3l11 10m-1 2 5-5m-2 3 5 5M8 14l-5 6m3-7 5 5m4-9 6-5v4l-4 4',
 kids:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M8 14q4 5 8 0M9 9v1m6-1v1',
 library:'M3 5h18v14H3Zm7 4 5 3-5 3Z',
 grammar:'M5 4h14v17H5ZM9 2v4m6-4v4m-6 5h6m-6 4h4',
 profile:'M8 8a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 7 0 0 1 16 0',
 cloud:'M7 19H6a5 5 0 0 1-1-10 7 7 0 0 1 14 1 4.5 4.5 0 0 1-1 9h-1M9 16l2 2 5-5',
 fire:'M9 21C0 17 6 9 9 7c0 3 2 3 2 3 3-3 2-6 1-8 13 9 7 18 3 19 2-4-1-6-3-8-2 2-4 4-3 8Z',
 heart:'M12 21 3.5 12C-1 6 7 0 12 6 17 0 25 6 20.5 12Z',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
 sound:'M3 9h4l5-4v14l-5-4H3Zm13 0q3 3 0 6m3-9q6 6 0 12',
 check:'m5 12 4 4L19 6',arrow:'M4 12h15m-6-6 6 6-6 6'
 };
 NH.ico=k=>`<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24" fill="${['bolt','fire','heart'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`;
 const icon=NH.ico, pages={index:'Bosh sahifa',general:'Darslar',dictionary:'Lug‘at',cards:'Mashqlar',speaking:'Talaffuz',ielts:'IELTS',cefr:'CEFR Multilevel',duel:'Duel',kids:'Kids',library:'Kutubxona',grammar:'Grammatika',profile:'Profil'};
 const name=document.body.classList[0],active=name==='lesson'?'general':name;
 const link=(k,txt=pages[k])=>`<a href="${k==='library'?'kutubxona':k}.html" ${active===k?'aria-current="page"':''}>${icon(k)}<span>${txt}</span></a>`;
 $('menu').innerHTML=`<a class="sidebrand" href="index.html"><img src="assets/brand.svg?v=9" alt=""><span>NovaEnglish <b>Hub</b></span></a><div class="dest">${Object.keys(pages).map(k=>link(k)).join('')}</div>`;
 $('page').textContent=pages[active]||'NovaEnglish Hub';
 document.querySelector('.tabbar').innerHTML=['index','general','dictionary','duel','profile'].map(k=>link(k,k==='index'?'Asosiy':pages[k])).join('');
 const local=location.protocol==='file:',sw=navigator.serviceWorker;
 NH.cacheName='nova-movies-v6-'+new URL('.',location.href).href;
 let coreReady=false;
 function askWorker(worker,action,timeout=6000){
  return new Promise(resolve=>{
   const channel=new MessageChannel();
   function done(ok){clearTimeout(timer);channel.port1.close();resolve(ok)}
   const timer=setTimeout(()=>done(false),timeout);
   channel.port1.onmessage=e=>done(e.data===true);
   try{worker.postMessage(action,[channel.port2])}catch(e){done(false)}
  })
 }
 async function checkOffline(){
  const worker=sw?.controller;
  coreReady=false;
  sync();
  if(!worker||local)return;
  const available=await askWorker(worker,'status');
  if(sw.controller===worker){coreReady=available;sync()}
 }
 function sync(){
  const msg=local?'Oflayn ZIP':coreReady?(navigator.onLine?'Oflayn tayyor':'Oflayn'):navigator.onLine?'Onlayn':'Tarmoq yo‘q';
  const a=document.querySelector('.sync');a.innerHTML=icon('cloud')+'<span>'+msg+'</span>';a.title=msg;a.setAttribute('aria-label',msg);
  if($('cacheInfo'))$('cacheInfo').textContent=local?'Fayllar shu qurilmada. Videolar ZIP bilan birga keladi.':(coreReady?'Asosiy sahifalar saqlangan. ':'Asosiy sahifalar uchun internet kerak. ')+'Videoni o‘z sahifasidan saqlashingiz mumkin. Natijalar shu brauzerda saqlanadi.';
 }
 const read=()=>{const t=today(),s=get('nh_stats',{}),g=get('nh_game',{xp:0,hp:3});return {t,s,g,streak:s.last>=t-1?s.streak||0:0,day:g.day===t?g.daily||0:0}};
 NH.paint=()=>{
   const {t,s,g,streak,day}=read(),start=t-(t+3)%7;
   const flame=`<span class="flame">${icon('fire')}${streak} kun</span>`;
   $('power').innerHTML=flame+`<span class="heart">${icon('heart')}${g.hp} HP</span><span class="bolt">${icon('bolt')}${g.xp} XP</span>`;
   $('power').setAttribute('aria-label',$('power').innerText.replace(/\n/g,' · '));
   if($('balance'))$('balance').textContent=`${g.hp} / 10 HP · ${g.xp} XP`;
   document.querySelectorAll('[data-week]').forEach(el=>{
     let days=['Du','Se','Ch','Pa','Ju','Sh','Ya'].map((k,i)=>{
       const d=start+i,active=s.days?.[d],date=new Date(d*864e5);
       return `<div class="${active?'hit ':''}${d===t?'now':''}" title="${date.toISOString().slice(0,10)} · ${active||0} ta mashq">${k}<b>${active?icon('check'):date.getUTCDate()}</b></div>`
     }).join('');
     el.innerHTML=`<div class="between"><h3>Kunlik streak</h3>${flame}</div><div class="days5">${days}</div><div class="between goal"><span>Kunlik maqsad</span><strong>${day} / 30 XP</strong></div><span class="meter"><i style="width:${Math.min(100,day/30*100)}%"></i></span>`;
   });
   document.querySelectorAll('[data-summary]').forEach(el=>el.innerHTML=`<a href="ielts.html#band"><small>IELTS balli</small><strong>${esc(get('nh_band',{}).overall??'—')}</strong></a><a href="cefr.html#band"><small>Multilevel</small><strong>${esc(get('nh_cefr_band',{}).level||'—')}</strong></a>`);
   sync()
 };
 NH.earn=(n,c=0,opts={})=>{
   const {t,s,g,day,streak}=read(),first=s.last!==t;
   s.streak=first?streak+1:streak;s.last=t;s.best=Math.max(s.best||0,s.streak);
   s.total=(s.total||0)+n;s.days=s.days||{};s.days[t]=(s.days[t]||0)+n;
   const old=g.hp, xp=(opts.xp??c*2)+(first?5:0);
   g.xp+=xp;g.day=t;g.daily=day+xp;g.hp=Math.max(0,Math.min(10,g.hp+(opts.hp??(c?1:0))+(first?1:0)));
   if(!set('nh_stats',s)||!set('nh_game',g))return '';
   NH.paint();
   const label=[first?`${s.streak} kun ketma-ket`:'',xp?`+${xp} XP`:'',old!==g.hp?`${g.hp>old?'+':''}${g.hp-old} HP`:''].filter(Boolean).join(' · ');
   if(label&&(first||opts.xp!=null))NH.toast(label);
   return label
 };
 $('power').onclick=()=>NH.modal('Streak, HP va XP',`<p>Har kuni mashq qiling. Kunning birinchi mashqi uchun 5 XP va 1 HP bonus olasiz. Bir kun o‘tkazib yuborsangiz, ketma-ketlik yangidan boshlanadi.</p><p>XP — jamlangan tajriba ballari. Kunlik maqsad 30 XP. Kartani yodlasangiz yoki testni muvaffaqiyatli topshirsangiz, HP ortadi. Duelda yutqazsangiz yoki dars testidan o‘tolmasangiz, 1 HP kamayadi.</p><p>Ko‘pi bilan 10 HP to‘plash mumkin. HP tugasa ham darslar ochiq qoladi.</p>`,[{label:'Yopish',cls:'sec'},{label:'Natijalarim',href:'profile.html'}]);
 if($('resync')){
  const btn=$('resync'),box=$('savedFilms');btn.hidden=local||!sw;
  btn.onclick=async()=>{
   btn.disabled=true;
   try{
    const reg=await sw.getRegistration();
    if(!reg?.active)throw Error();
    await reg.update();
    if(reg.installing||reg.waiting){NH.toast('Yangi versiya yuklanmoqda.');return}
    const ok=await askWorker(reg.active,'refresh',90000);
    NH.toast(ok?'Kesh yangilandi':'Internet aloqasini va qurilmadagi bo‘sh joyni tekshiring.');
    await checkOffline()
   }catch{NH.toast('Keshni yangilab bo‘lmadi. Sahifani qayta oching.')}
   finally{btn.disabled=false}
  };
  async function saved(){
   if(local||!window.caches)return;
   const previous='nova-movies-v5-'+new URL('.',location.href).href;box.innerHTML='';
   for(const name of [NH.cacheName,previous]){
   if(name===previous&&!(await caches.has(name)))continue;
   const cache=await caches.open(name),items=await cache.keys();
   for(const req of items){
    const key=req.url.match(/\/videos\/(s?\d+)\.mp4$/)?.[1];if(!key)continue;
    const el=document.createElement('div');el.className='between';el.innerHTML=`<a class="inline" href="${key.startsWith('s')?'kutubxona.html?id='+key:'lesson.html?n='+key}">${key.startsWith('s')?'Multfilm '+key.slice(1):'Dars '+key}${name===previous?' · Eski ovoz':''}</a><button class="btn sm sec">Keshdan olib tashlash</button>`;
    el.querySelector('button').onclick=async()=>{await cache.delete(req);saved()};box.append(el)
   }
   }
  }saved().catch(()=>{})
 }
 addEventListener('online',sync);addEventListener('offline',sync);sw?.addEventListener('controllerchange',checkOffline);checkOffline();
 for(const event of ['pageshow','storage','focus'])addEventListener(event,()=>{NH.paint();if(event!=='focus')NH.home?.()});
 NH.paint()
})();
