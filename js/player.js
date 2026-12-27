(()=>{
 NH.player=(film,id,speed)=>{
   const host=document.createElement('div'),rows=NH.cues[id]||[];
   host.className='controller';
   host.innerHTML=`<div class="subtitles"><b lang="en"></b><span lang="uz"></span></div>
    <div class="bar5"><label>Subtitr <select aria-label="Subtitr tili"><option value="both">EN + UZ</option><option value="en">EN</option><option value="uz">UZ</option><option value="off">O‘chiq</option></select></label>
    ${speed?'':'<select aria-label="Video tezligi" class="shortSpeed"><option value=".75">0.75×</option><option selected value="1">1.0×</option><option value="1.25">1.25×</option></select>'}
    <button type="button" class="sa" title="Takrorlash boshini belgilang">A</button><button type="button" class="sb" disabled title="Takrorlash oxirini belgilang">B</button><button type="button" class="clear" hidden>Bekor qilish</button>
    <button type="button" class="download" hidden>Oflayn saqlash</button></div><small class="explain">A bilan boshlanishini, B bilan oxirini belgilang. Belgilangan qism takrorlanadi.</small>`;
   if(film.closest('.viewer'))film.closest('.viewer').append(host);else film.after(host);
   const $=s=>host.querySelector(s),subs=$('.subtitles'),lang=$('select'),a=$('.sa'),b=$('.sb'),reset=$('.clear'),hint=$('.explain'),orig=hint.textContent;
   const short=$('.shortSpeed');
   if(short){short.onchange=()=>film.playbackRate=+short.value;film.addEventListener('loadedmetadata',short.onchange)}
   const names=['both','en','uz','off'],pref=NH.get('nh_sub','both');
   lang.value=names.includes(pref)?pref:'both';
   let start=null,end=null,tid=0,last;
   function stamp(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor((t*10)%10)}
   function paint(){
     const row=rows.find(r=>r[0]<=film.currentTime&&film.currentTime<r[1])||(film.currentTime<.05?rows[0]:null);
     if(last!==row){subs.firstChild.textContent=row?.[2]||'';subs.lastChild.textContent=row?.[3]||'';last=row}
   }
   function change(){subs.hidden=lang.value==='off';subs.firstChild.hidden=lang.value==='uz';subs.lastChild.hidden=lang.value==='en';paint()}
   lang.onchange=()=>{NH.set('nh_sub',lang.value);change()};change();
   function clear(){start=end=null;a.textContent='A';b.textContent='B';b.disabled=true;reset.hidden=true;hint.textContent=orig;cancelAnimationFrame(tid)}
   function tick(){
    cancelAnimationFrame(tid);paint();
    if(!host.isConnected||end==null)return;
    if(!film.seeking&&film.currentTime>=end-.025){film.currentTime=start;if(film.ended)film.play().catch(()=>{})}
    if(!film.paused)tid=requestAnimationFrame(tick)
   }
   a.onclick=()=>{clear();start=film.currentTime;a.textContent='A · '+stamp(start);reset.hidden=false;b.disabled=false;hint.textContent='Video davom etgach, B tugmasini bosing.'};
   b.onclick=()=>{
    if(start==null||film.currentTime<start+.4){hint.textContent='B nuqtasi A dan kamida 0,4 soniya keyin bo‘lsin.';return}
    end=film.currentTime;b.textContent='B · '+stamp(end);b.disabled=true;film.currentTime=start;hint.textContent='A–B oralig‘i takrorlanmoqda.';film.play().catch(()=>{});tick()
   };
   reset.onclick=clear;
   for(const event of ['timeupdate','play','seeking','seeked'])film.addEventListener(event,tick);
   film.addEventListener('ended',clear);film.addEventListener('emptied',clear);
   const dl=$('.download'),url=new URL(`videos/${id}.mp4`,location.href).href;
   if(location.protocol!=='file:'&&window.caches&&navigator.serviceWorker){
     let saved=false;
     const label=()=>{dl.hidden=false;dl.textContent=saved?'Oflayn saqlandi ✓':'Oflayn saqlash';dl.disabled=saved};
     caches.open(NH.cacheName).then(c=>c.match(url)).then(r=>{saved=!!r;label()}).catch(()=>{});
     dl.onclick=async()=>{
       dl.disabled=true;dl.textContent='Yuklanmoqda…';
       try{
        if(!navigator.serviceWorker.controller)throw Error();
        const cache=await caches.open(NH.cacheName),r=await fetch(url);
        if(r.status!==200||r.redirected||/text\/html/.test(r.headers.get('Content-Type')))throw Error();
        await cache.put(url,r);saved=true;NH.toast('Video saqlandi. Uni profil orqali boshqarishingiz mumkin.')
       }catch{NH.toast('Saqlab bo‘lmadi. Ulanish va bo‘sh joyni tekshirib, sahifani yangilang.')}
       label()
     }
   }
 }
})();
