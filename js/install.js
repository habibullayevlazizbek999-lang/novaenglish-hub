/* NovaEnglish Hub · PWA installation and device-specific instructions */
(()=>{
 'use strict';
 const platform=matchMedia('(display-mode: standalone)');
 const appMode=()=>platform.matches || navigator.standalone===true;
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(navigator.userAgent);
 const browserOnly=/(Instagram|FBAN|FBAV|Telegram|; wv\))/i.test(navigator.userAgent);
 const device=ios?'ios':'android';
 const link=new URL('install.html',location.href).href;
 const wired=location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname);
 const canScan=link==='https://habibullayevlazizbek999-lang.github.io/novaenglish-hub/install.html'||location.hostname==='127.0.0.1';
 let deferred=null,installed=false,busy=false,accepted=false,initialized=false;
 let tab=device,dialog,guide,isPage,menuEntry,banner,profileEntry;
 function icon(path){
  return `<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
 }
 const download=icon('M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4');
 const close=icon('M6 6l12 12M6 18 18 6');
 const share=icon('M12 3v12M7.5 7.5 12 3l4.5 4.5M8 11H5v10h14V11h-3');
 const brand='<img class="nh-emblem" src="assets/brand.svg?v=9" width="76" height="76" alt="">';
 const appName='NovaEnglish <span>Hub</span>';
 const inApp=()=>installed||appMode();
 function dismiss(){
  try{sessionStorage.setItem('nh_hide_install','1')}catch{}
  banner.hidden=true;
 }
 function dismissed(){
  try{return sessionStorage.getItem('nh_hide_install')==='1'}catch{return false}
 }
 function refresh(){
  if(!initialized)return;
  if(menuEntry)menuEntry.hidden=inApp();
  if(banner)banner.hidden=inApp()||dismissed();
  if(profileEntry)profileEntry.hidden=inApp();
  if(isPage||dialog?.open)render()
 }
 addEventListener('beforeinstallprompt',event=>{
  if(!wired||inApp())return;
  event.preventDefault();
  deferred=event;
  accepted=false;
  refresh()
 });
 addEventListener('appinstalled',()=>{
  installed=true;deferred=null;busy=false;
  refresh();
  if(!isPage&&!dialog?.open)window.NH?.toast('NovaEnglish Hub o‘rnatildi')
 });
 platform.addEventListener?.('change',refresh);
 addEventListener('pageshow',refresh);
 const steps={
  android:[
   'Sahifani <b>Chrome</b> brauzerida oching.',
   'Yuqori o‘ng burchakdagi <b>⋮</b> menyusini oching. <b>O‘rnatish va yorliq yaratish</b> yoki <b>Bosh ekranga qo‘shish</b> bandini tanlang.',
   '<b>O‘rnatish</b> (Install) tugmasini bosing va tasdiqlang.'
  ],
  ios:[
   'Sahifani <b>Safari</b> brauzerida oching.',
   'Menyudan '+share+' <b>Ulashish</b> (Share) tugmasini bosing.',
   '<b>Bosh ekranga qo‘shish</b> (Add to Home Screen) bandini tanlang.',
   '<b>Veb-ilova sifatida ochish</b> (Open as Web App) ko‘rinsa, uni yoqing. Keyin <b>Qo‘shish</b> (Add) tugmasini bosing.'
  ]
 };
 function render(){
  const done=inApp(),pending=!done&&accepted;
  const nativeButton=deferred&&!ios&&!browserOnly&&!done&&!pending;
  const scan=canScan&&!ios&&!android&&!done&&!pending;
  const note=done?'Ilova tayyor':pending?'O‘rnatish so‘rovi qabul qilindi':'Bosh ekrandan bir bosishda oching';
  guide.innerHTML=`<div class="nh-intro">${brand}<div><h1 id="nh-title">${appName}</h1><p>${note}</p></div></div>
   ${done||pending?'<p class="nh-success" role="status">'+(appMode()?'NovaEnglish Hub ilovasidasiz.':'Ilovalar ro‘yxatidan NovaEnglish belgisini toping.')+'</p>':`
   <div class="nh-panel${scan?' nh-with-qr':''}">
    <div class="nh-steps">
     ${nativeButton?`<button type="button" class="btn nh-native" data-nh="prompt">${download} ${android?'Ilovani o‘rnatish':'Shu qurilmaga o‘rnatish'}</button>`:''}
     <h2>Telefonga o‘rnatish</h2>
     <div class="nh-switch" role="group" aria-label="Telefon turi">
      <button type="button" data-nh="android" aria-pressed="${tab==='android'}">Android</button>
      <button type="button" data-nh="ios" aria-pressed="${tab==='ios'}">iPhone / iPad</button>
     </div>
     ${browserOnly?'<p class="nh-tip">Ichki brauzerdan chiqish uchun havolani nusxalab '+(tab==='ios'?'Safari':'Chrome')+'da oching.</p>':''}
     <ol>${steps[tab].map((x,i)=>'<li><span aria-hidden="true">'+(i+1)+'</span>'+x+'</li>').join('')}</ol>
    </div>
    ${scan?`<div class="nh-qr"><img width="180" height="180" src="install-qr.svg" alt="Telefon uchun o‘rnatish havolasining QR-kodi"><strong>Telefonda ochish</strong><p>Kamerani QR-kodga qarating.</p></div>`:''}
   </div>
   <div class="nh-copybox"><button type="button" class="nh-copy" data-nh="copy">${icon('M8 8h12v13H8zM15 5V3H4v13h1')}Havolani nusxalash</button>
   <span class="nh-result" role="status"></span></div>`}
   ${isPage?'<a class="nh-forward" href="index.html">NovaEnglish Hub’ni ochish →</a>':''}`;
 }
 function showGuide(){
  if(isPage){render();return}
  if(!dialog){
   dialog=document.createElement('dialog');
   dialog.className='modal nh-dialog';
   dialog.setAttribute('aria-labelledby','nh-title');
   dialog.innerHTML=`<button class="nh-close" data-nh="close" aria-label="Yopish" type="button">${close}</button><div class="nh-guide"></div>`;
   document.body.append(dialog);
   guide=dialog.querySelector('.nh-guide');
   dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  }
  render();
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0
 }
 async function promptNow(){
  if(busy)return;
  if(!deferred||inApp()||ios||browserOnly){showGuide();return}
  const request=deferred;
  busy=true;deferred=null;
  try{
   const result=await request.prompt();
   const choice=result||await request.userChoice;
   accepted=choice?.outcome==='accepted';
   if(!installed&&accepted)showGuide()
  }catch{if(!installed)showGuide()}
  finally{busy=false;refresh()}
 }
 async function copy(){
  const result=guide.querySelector('.nh-result');
  try{await navigator.clipboard.writeText(link);result.textContent='Nusxalandi'}
  catch{
   const field=document.createElement('input');
   field.readOnly=true;field.value=link;field.setAttribute('aria-label','O‘rnatish havolasi');
   result.replaceChildren(field);field.select()
  }
 }
 function start(){
  isPage=document.body.classList.contains('install-page');
  if(isPage){
   if(appMode()){location.replace('index.html');return}
   // Refresh the install screen once if this visit upgraded a cached older build.
   if(navigator.serviceWorker?.controller)navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!busy&&!accepted&&!installed)location.reload()
   },{once:true});
   guide=document.getElementById('install-guide');
   if(!wired){guide.innerHTML='<h1>NovaEnglish Hub</h1><p>O‘rnatish uchun HTTPS orqali saytni oching.</p><a class="nh-forward" href="index.html">Bosh sahifaga qaytish</a>';return}
   if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
  }else{
   const menu=document.getElementById('menu');
   if(!menu||!wired)return;
   menu.insertAdjacentHTML('beforeend',`<button type="button" data-nh="open" class="nh-menu">${download}Ilovani o‘rnatish</button>`);
   menuEntry=menu.querySelector('.nh-menu');
   const offer=`${brand}<div><strong>${appName}</strong><p>Bosh ekranga qo‘shing</p></div><button type="button" class="btn sm" data-nh="open">O‘rnatish</button>`;
   if(document.body.classList.contains('index')){
    document.querySelector('.welcome').insertAdjacentHTML('beforebegin',`<aside class="nh-offer nh-banner" aria-label="Ilovani o‘rnatish">${offer}<button type="button" class="nh-close" aria-label="Taklifni yashirish" data-nh="hide">${close}</button></aside>`);
    banner=document.querySelector('.nh-banner')
   }
   if(document.body.classList.contains('profile')){
    document.querySelector('.phead').insertAdjacentHTML('beforebegin',`<div class="nh-offer nh-profile">${offer}</div>`);
    profileEntry=document.querySelector('.nh-profile')
   }
  }
  initialized=true;refresh();
  document.addEventListener('click',e=>{
   const btn=e.target.closest('button[data-nh]');
   if(!btn)return;
   const command=btn.dataset.nh;
   if(command==='open'){
    const toggle=document.getElementById('burger');
    if(toggle?.getAttribute('aria-expanded')==='true')toggle.click();
    if(android&&deferred&&!browserOnly)promptNow();else showGuide()
   }else if(command==='prompt')promptNow();
   else if(command==='close')dialog?.close();
   else if(command==='hide')dismiss();
   else if(command==='copy')copy();
   else if(command==='android'||command==='ios'){
    tab=command;render();guide.querySelector('[aria-pressed=true]').focus({preventScroll:true})
   }
  })
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
 else start()
})();
