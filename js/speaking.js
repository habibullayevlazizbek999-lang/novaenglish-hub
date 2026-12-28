(()=>{
 const $=id=>document.getElementById(id),level=$('level5'),canvas=$('wave'),ctx=canvas.getContext('2d'),talk=$('talk'),claim=$('claim'),match=$('match'),status=$('status'),models=NH.models;
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 let pos=0,ref,rec,ac,stream,source,recorder,timer,raf,token=0,key,busy=false,score=null;
 level.innerHTML=Object.keys(models).map(k=>`<option>${k}</option>`).join('');
 const pref=NH.path?.kids()?'A1':NH.path?.course()||NH.get('nh_level','A1');
 level.value=models[pref]?pref:'A1';
 function draw(raw){
   const w=canvas.width,h=canvas.height,steps=70;
   ctx.clearRect(0,0,w,h);let max=.01;
   const peaks=Array.from({length:steps},(_,i)=>{
     let v=0;for(let j=Math.floor(raw.length*i/steps);j<raw.length*(i+1)/steps;j++)v=Math.max(v,Math.abs(raw[j]));
     max=Math.max(max,v);return v
   });
   ctx.lineCap='round';ctx.lineWidth=7;
   const g=ctx.createLinearGradient(0,0,w,0);g.addColorStop(0,'#10b981');g.addColorStop(.45,'#0fa88f');g.addColorStop(.65,'#4f46e5');g.addColorStop(1,'#938af3');ctx.strokeStyle=g;
   peaks.forEach((v,i)=>{const a=Math.min(78,1.4+76*Math.sqrt(v/max)),x=w*(i+.5)/steps;ctx.beginPath();ctx.moveTo(x,h/2-a);ctx.lineTo(x,h/2+a);ctx.stroke()})
 }

 const sentence=$('sentence'),feedback=$('feedback'),upload=$('voiceFile'),fileBtn=$('fromFile'),esc=NH.esc;
 let playing=0,analysis=null,utter;
 const decode=str=>ac.decodeAudioData(Uint8Array.from(atob(str),c=>c.charCodeAt(0)).buffer);
 function silence(){
  ++playing;
  if(utter){utter.onend=utter.onerror=null;utter=null;window.speechSynthesis?.cancel()}
  try{source?.stop()}catch{}
  source=null;
  document.querySelectorAll('.listening6').forEach(b=>b.classList.remove('listening6'))
 }
 const release=()=>{clearTimeout(timer);cancelAnimationFrame(raf);stream?.getTracks().forEach(t=>t.stop());stream=null};
 function lock(v){
  busy=v;
  ['prev','next','level5','hear','claim'].forEach(k=>$(k).disabled=v);
  document.querySelectorAll('[data-word],[data-mine]').forEach(b=>b.disabled=v||!ref);
  talk.disabled=$('sample').disabled=fileBtn.disabled=v||!ref
 }
 const labels={ok:'Mos tushdi',different:'Boshqacha eshitildi',missing:'Eshitilmadi',review:'Noaniq eshitildi'};
 function paint(){
  [...sentence.querySelectorAll('[data-word]')].forEach((b,i)=>{
   const row=analysis?.rows[i];
   b.className='word6 '+(row?.state||'');
   b.setAttribute('aria-label',`${b.textContent}. ${row?labels[row.state]+'. ':''}Talaffuzini tinglash`)
  });
  feedback.hidden=!analysis;
  if(!analysis){$('wordList').replaceChildren();return}
  const {rows,extra,right}=analysis;
  $('tally6').textContent=`${right} / ${rows.length}`;
  $('extra6').hidden=!extra.length;
  $('extra6').textContent='Qo‘shimcha eshitilgan so‘zlar — '+extra.join(', ');
  $('wordList').innerHTML=rows.map(({word,state,hit},i)=>{
   if(state==='ok')return '';
   const msg=state==='different'?`“${esc(hit.word)}” deb eshitildi`:labels[state];
   const ipa=NH.wordSamples[word]?.[0];
   return `<article class="fix6 ${state}"><div class="between"><span class="target6" lang="en"><b>${esc(word)}</b> ${ipa?`<span>/${esc(ipa)}/</span>`:''}</span><span class="why6">${msg}</span></div>
    <div class="actions6"><button type="button" class="btn sm" data-word="${i}" aria-label="${esc(word)} so‘zining to‘g‘ri talaffuzini tinglash">${NH.ico('sound')} To‘g‘risini tinglash</button>${hit?`<button class="btn sm sec" data-mine="${i}" type="button">${NH.ico('sound')} Men aytganim</button>`:''}</div></article>`
  }).join('')||`<p class="all6">${extra.length?'Gapdagi barcha so‘zlar topildi.':'Ajoyib! Barcha so‘zlar mos tushdi.'}</p>`
 }
 function results(){
  const s=NH.get('nh_speaking',{})[key]||{},val=score??s.wordBest;
  claim.hidden=!(score>0)||s.claimed===NH.today();match.hidden=val==null;
  if(!match.hidden)match.innerHTML=`<div class="between"><b>${score==null?'Eng yaxshi natija':'So‘zlar mosligi'}</b><strong>${Number(val)}%</strong></div><span class="meter"><i style="width:${Number(val)}%"></i></span>`
 }
 async function select(i){
  if(busy)return;
  silence();const n=++token,rows=models[level.value];pos=(i+rows.length)%rows.length;
  key=level.value+'-'+pos;const [en,uz,mp3]=rows[pos];
  let wi=0;
  sentence.innerHTML=en.replace(/[a-z]+(?:[’'][a-z]+)*/gi,w=>`<button type="button" data-word="${wi++}">${esc(w)}</button>`);
  $('meaning').textContent=uz;$('pos').textContent=`${pos+1} / ${rows.length}`;
  ref=rec=score=analysis=null;results();paint();$('hear').hidden=true;talk.textContent='Gapirish';lock(false);
  status.textContent='Namuna yuklanmoqda…';draw([]);
  try{
   ac=ac||new AudioCtx();const buffer=await decode(mp3);
   if(n!==token)return;
   ref=buffer;draw(ref.getChannelData(0));lock(false);
   status.textContent='Gapni ovoz chiqarib ayting. Ovoz faqat shu qurilmada tekshiriladi.'
  }catch{if(n===token)status.textContent='Bu brauzer namunani ocholmadi. Yangilangan Chrome yoki Safari bilan urinib ko‘ring.'}
 }
 function mark(button,id){
  if(id!==playing)return;
  button?.classList.add('listening6')
 }
 async function play(buffer,button,b=0,e=buffer?.duration,id){
  if(!buffer||busy)return;
  if(id==null){silence();id=playing}
  try{
   await ac.resume();
   if(id!==playing)return;
   const at=Math.max(0,b),len=Math.min(e,buffer.duration)-at;
   if(!(len>0))throw Error();
   source=ac.createBufferSource();source.buffer=buffer;
   const gain=ac.createGain(),now=ac.currentTime,ramp=Math.min(.008,len/4);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+ramp);
   gain.gain.setValueAtTime(1,now+len-ramp);gain.gain.linearRampToValueAtTime(0,now+len);
   source.connect(gain).connect(ac.destination);
   source.onended=()=>{if(id===playing){source=null;button?.classList.remove('listening6')}};
   mark(button,id);source.start(now,at,len);
   draw(buffer.getChannelData(0).subarray(Math.floor(at*buffer.sampleRate),Math.ceil((at+len)*buffer.sampleRate)))
  }catch{if(id===playing)status.textContent='Ovozni ijro etib bo‘lmadi. Namunani qayta tinglang.'}
 }
 async function sayWord(i,button){
  if(busy||!ref)return;
  silence();const id=playing,word=NH.segments[key][i][0];
  const [,clip,from,j]=NH.wordSamples[word];
  const recorded=async()=>{
   if(id!==playing)return;
   try{
    if(clip)return play(await decode(clip),button,0,Infinity,id);
    const [lv,index]=from.split('-'),[,b,e]=NH.segments[from][j];
    const buf=from===key?ref:await decode(models[lv][index][2]);
    return play(buf,button,b-.016,e+.019,id)
   }catch{if(id===playing)status.textContent='So‘z namunasi ochilmadi. Gapni to‘liq tinglang.'}
  };
  try{
   const synth=window.speechSynthesis;
   const voices=synth?.getVoices().filter(v=>v.localService&&/^en([-_]|$)/i.test(v.lang))||[];
   const voice=voices.find(v=>/^en[-_]US/i.test(v.lang))||voices[0];
   if(!clip&&voice&&window.SpeechSynthesisUtterance){
    utter=new SpeechSynthesisUtterance(word);utter.voice=voice;utter.lang=voice.lang;utter.rate=.86;
    utter.onerror=()=>{if(id===playing){utter=null;recorded()}};
    utter.onend=()=>{if(id===playing){utter=null;button?.classList.remove('listening6')}};
    mark(button,id);synth.speak(utter);return
   }
  }catch{}
  return recorded()
 }
 document.querySelector('.recorder').addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||busy)return;
  if(b.hasAttribute('data-word'))sayWord(+b.dataset.word,b);
  if(b.hasAttribute('data-mine')){
   const hit=analysis?.rows[+b.dataset.mine]?.hit;
   if(hit)play(rec,b,hit.b-.045,hit.e+.06)
  }
 });
 $('sample').onclick=()=>play(ref,$('sample'));$('hear').onclick=()=>play(rec,$('hear'));
 $('prev').onclick=()=>select(pos-1);$('next').onclick=()=>select(pos+1);level.onchange=()=>select(0);
 function clearAttempt(){
  silence();analysis=score=rec=null;paint();match.hidden=claim.hidden=$('hear').hidden=true
 }
 async function assess(blob,n){
  if(n!==token)return;
  let first=-1;
  status.textContent='So‘zlar tekshirilmoqda…';
  try{
   const audio=await ac.decodeAudioData(await blob.arrayBuffer());
   if(n!==token)return;
   if(audio.duration>15.1){status.textContent='15 soniyadan qisqaroq ovozli fayl tanlang.';return}
   rec=audio;draw(rec.getChannelData(0));$('hear').hidden=false;
   if(!NH.englishEngine||!NH.coach||!window.WebAssembly)throw Error();
   const r=await NH.coach.analyse(key,ref,rec);
   if(n!==token)return;
   if(!r){status.textContent='Gap aniq eshitilmadi. Tinch joyda butun gapni qayta ayting.';return}
   analysis=r;score=r.score;paint();
   first=r.rows.findIndex(row=>row.state!=='ok');
   const stats=NH.get('nh_speaking',{}),s=stats[key]||{};
   s.wordBest=Math.max(s.wordBest||0,score);stats[key]=s;NH.set('nh_speaking',stats);
   status.textContent=first>=0?`“${r.rows[first].word}” so‘zini tinglang va gapni qayta ayting.`:r.extra.length?'Ortiqcha so‘zlarni tekshiring.':'Barcha so‘zlar mos tushdi. Keyingi gapga o‘tishingiz mumkin.'
  }catch{
   if(n===token)status.textContent=rec?'Tahlil moduli ishlamadi. Sahifani yangilab, qayta urinib ko‘ring.':'Yozuvni ochib bo‘lmadi. Qayta yozing yoki WAV, MP3 faylini tanlang.'
  }finally{
   if(n===token){
    lock(false);talk.textContent='Qayta gapirish';results();
    if(first>=0)sayWord(first,$('wordList').querySelector('[data-word]'))
   }
  }
 }
 fileBtn.onclick=()=>{if(!busy){silence();upload.click()}};
 upload.onchange=async()=>{
  const file=upload.files?.[0];upload.value='';
  if(!file||busy||!ref)return;
  if(file.size>8*1024*1024){status.textContent='8 MB dan kichikroq fayl tanlang.';return}
  const n=token;clearAttempt();lock(true);
  try{await ac.resume()}catch{}
  await assess(file,n)
 };

 function stop(){
   if(recorder?.state==='recording'){talk.disabled=true;recorder.stop();release();status.textContent='Ovoz solishtirilmoqda…'}
 }
 talk.onclick=async()=>{
   if(busy){stop();return}
   if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){status.textContent='Mikrofon uchun HTTPS yoki localhost orqali kiring yoki ovozli fayl tanlang.';return}
   silence();lock(true);const n=token,parts=[];status.textContent='Mikrofonga ruxsat bering.';
   try{
    await ac.resume();
    const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(n!==token){mic.getTracks().forEach(t=>t.stop());return}
    stream=mic;recorder=new MediaRecorder(stream);
    const analyser=ac.createAnalyser(),micSource=ac.createMediaStreamSource(stream);
    analyser.fftSize=2048;micSource.connect(analyser);
    const data=new Float32Array(analyser.fftSize);
    function plot(){analyser.getFloatTimeDomainData(data);draw(data);raf=requestAnimationFrame(plot)}
    recorder.ondataavailable=e=>parts.push(e.data);

    const active=recorder;
    active.onstop=()=>{
     micSource.disconnect();if(n!==token)return;
     release();assess(new Blob(parts,{type:active.mimeType}),n)
    };
    active.start();plot();clearAttempt();
    talk.textContent='To‘xtatish';talk.disabled=false;timer=setTimeout(stop,13000);
    status.textContent='Yozilmoqda. Gapni tugatgach, to‘xtating. Eng ko‘pi 13 soniya.'
   }catch{if(n!==token)return;release();lock(false);status.textContent='Mikrofon ochilmadi. Brauzer ruxsatini va mikrofonni tekshiring.'}
 };
 claim.onclick=()=>{
   const all=NH.get('nh_speaking',{}),s=all[key]||{};
   if(score>0&&s.claimed!==NH.today()){
    s.claimed=NH.today();all[key]=s;
    if(NH.set('nh_speaking',all))NH.earn(1,1,{xp:15})
   }
   results()
 };
 addEventListener('pagehide',()=>{++token;silence();stop();release()});
 addEventListener('pageshow',e=>{if(e.persisted){lock(false);select(pos)}});
 select(0)
})();
