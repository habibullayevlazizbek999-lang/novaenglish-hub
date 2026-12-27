(() => {
 const $=id=>document.getElementById(id);
 function refresh(){NH.home()}
 // Bu qisqa test boshlang‘ich mashqni tanlash uchun mo‘ljallangan.
 const questions=[
  ['My name ___ Aziza.',['are','is','am','be'],1],
  ['My parents ___ at home.',['is','am','are','be'],2],
  ['I have ___ orange.',['an','a','any','some'],0],
  ['My sister ___ to work by bus every day.',['going','go','is go','goes'],3],
  ['We ___ a film last night.',['watch','watched','are watching','will watch'],1],
  ['How ___ water do you drink every day?',['many','few','much','more'],2],
  ['This bag is ___ than that one.',['heavy','heaviest','more heavy','heavier'],3],
  ['I’ve lived here ___ 2019.',['since','for','during','from'],0],
  ['When you called, I ___ dinner.',['cook','was cooking','have cooked','am cooking'],1],
  ['If I ___ more free time, I would join a club.',['have','will have','having','had'],3],
  ['The bridge ___ in 1986.',['was built','has built','is building','builds'],0],
  ['She suggested ___ a taxi to the airport.',['to take','take','taking','took'],2],
  ['By the time we arrived, the train ___.',['has left','had already left','will leave','leaves'],1],
  ['I wish I ___ that email yesterday.',['don’t send','haven’t sent','hadn’t sent','won’t send'],2],
  ['Not until the lights went out ___ how late it was.',['I realised','I had realised','I did realise','did I realise'],3],
  ['It is vital that every applicant ___ the original form.',['submits to','submit','has submitting','is submit'],1],
  ['Little ___ that her note would spark a debate.',['she did know','she had known','did she know','she knew'],2],
  ['Which wording expresses the most cautious conclusion?',['The findings prove the claim.','The evidence is conclusive.','The claim is beyond dispute.','The findings may lend some support to the claim.'],3],
  ['___ he known the price, he would have declined.',['Had','Were','Should','Did'],0],
  ['The rule is more honoured in the breach than the observance. What happens?',['It is obeyed in secret.','It is broken more often than followed.','It is widely admired.','It has been abolished.'],1],
  ['Which sentence avoids a dangling modifier?',['Having checked the figures, an error was obvious.','Having checked the figures, the chart was amended.','Having checked the figures, I amended the chart.','Having checked the figures, an amendment was made.'],2]
 ];
 let answers=[];
 function showQuestion(){
  const i=answers.length, [prompt,options]=questions[i];
  const actions=[{label:'Yopish',cls:'ghost'}];
  if(i>0)actions.push({label:'Oldingi savol',cls:'sec',stay:true,fn:()=>{answers.pop();showQuestion()}});
  NH.modal('Daraja testi',
   '<div class="quiz-status"><p>Javobni tanlang</p><b>'+ (i+1)+' / '+questions.length+'</b></div>'+
   '<progress max="21" value="'+i+'" aria-label="Javob berilgan savollar"></progress>'+
   '<h3 lang="en" id="prompt" tabindex="-1">'+NH.esc(prompt)+'</h3><div class="quiz-options" lang="en">'+
   options.map((o,j)=>'<button type="button"><span>'+ 'ABCD'[j]+'</span>'+NH.esc(o)+'</button>').join('')+'</div>',actions);
  $('prompt').focus({preventScroll:true});
  $('m-b').querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
   answers.push(j);if(answers.length===questions.length)result();else showQuestion()
  })
 }
 function start(){answers=[];showQuestion()}
 function result(){
  const score=questions.filter((q,i)=>q[2]===answers[i]).length;
  const level=score<5?'A1':score<9?'A2':score<13?'B1':score<17?'B2':score<20?'C1':'C2';
  NH.set('nh_placement',{score,level,total:questions.length});NH.set('nh_level',level);NH.set('nh_current',0);NH.earn(questions.length,score);refresh();
  const review=questions.map(([q,o,a],i)=>'<li lang="en">'+NH.esc(q)+(a!==answers[i]?'<small class="wrong">'+NH.esc(o[answers[i]])+' ✕</small>':'')+'<small>'+NH.esc(o[a])+' ✓</small></li>').join('');
  const action={label:level+' darslari',href:'general.html?level='+level};
  NH.modal('Taxminiy darajangiz · '+level,'<h3>'+score+' / 21 ta to‘g‘ri javob</h3><p>Bu qisqa test grammatika va so‘z boyligini baholaydi. Natija taxminiy.</p><details><summary>Javoblarni ko‘rish</summary><ol class="review">'+review+'</ol></details>',[{label:'Yopish',cls:'ghost'},{label:'Qaytadan',cls:'sec',stay:true,fn:start},action]);
 }
 $('test').onclick=start;
 if(location.hash==='#test')start();
 $('royxat').hidden=!window.NH_CONFIG?.form;
})();

// Forma, faqat sozlangan manzil mavjud bo‘lsa.
(function(){
  var $=function(i){return document.getElementById(i)};
  // form
  // Sayt egasi uchun: formspree.io da forma yarating va shu yerga manzilni yozing,
  // masalan 'https://formspree.io/f/abcdwxyz'. Bo'sh bo'lsa forma hech narsa yubormaydi.
  var FORM_ENDPOINT=(window.NH_CONFIG&&window.NH_CONFIG.form)||'';
  var f=$('form'),toast=$('toast'),tt,done=$('done'),fI=f.elements.ism,fT=f.elements.telefon;
  function show(t){toast.textContent=t;toast.classList.add('show');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('show')},4000)}
  function chk(inp,id,msg){
    $(id).textContent=msg;inp.setAttribute('aria-invalid',msg?'true':'false');
    inp.classList.toggle('valid',!msg&&inp.value.trim()!=='');return !msg;
  }
  function vName(){return chk(fI,'e1',fI.value.trim().length<2?'Ismingizni kiriting (kamida 2 harf)':'')}
  function vTel(){return chk(fT,'e2',!/^[+\d ()-]+$/.test(fT.value.trim()) || !/^\d{9,15}$/.test(fT.value.replace(/\D/g,''))?'Telefon raqamni to‘liq kiriting':'')}
  fI.addEventListener('blur',vName);fT.addEventListener('blur',vTel);
  fI.addEventListener('input',function(){if(fI.getAttribute('aria-invalid')==='true')vName()});
  fT.addEventListener('input',function(){if(fT.getAttribute('aria-invalid')==='true')vTel()});
  f.addEventListener('submit',function(e){
    e.preventDefault();
    var a=vName(),b=vTel();
    if(!a||!b){(a?fT:fI).focus();return}
    if(!FORM_ENDPOINT){show('Forma hali ulanmagan. Iltimos, keyinroq urinib ko‘ring.');return}
    var btn=$('send');btn.disabled=true;btn.classList.add('loading');$('send-l').textContent='Yuborilmoqda…';
    fetch(FORM_ENDPOINT,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}})
      .then(function(r){
        if(!r.ok)throw 0;
        f.reset();[fI,fT].forEach(function(i){i.classList.remove('valid')});
        f.style.display='none';done.hidden=false;done.focus();
      })
      .catch(function(){show('Yuborib bo‘lmadi. Internetni tekshirib, qayta urinib ko‘ring.')})
      .then(function(){btn.disabled=false;btn.classList.remove('loading');$('send-l').textContent='Ro‘yxatga yozilish'});
  });
  $('again').addEventListener('click',function(){done.hidden=true;f.style.display='';fI.focus()});

  $('clear').addEventListener('click',function(){
    if(!fI.value&&!fT.value&&!f.elements.yonalish.selectedIndex){NH.toast('Forma allaqachon bo‘sh.');return}
    NH.modal('Formani tozalaysizmi?','<p>Kiritilgan ma’lumotlar o‘chiriladi.</p>',[{label:'Bekor qilish',cls:'sec'},{label:'Tozalash',cls:'danger',fn:function(){
      f.reset();[fI,fT].forEach(function(i){i.classList.remove('valid');i.setAttribute('aria-invalid','false')});$('e1').textContent='';$('e2').textContent='';NH.toast('Forma tozalandi.')}}]);
  });
})();
