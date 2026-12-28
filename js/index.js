(()=>{
 const $=id=>document.getElementById(id);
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
