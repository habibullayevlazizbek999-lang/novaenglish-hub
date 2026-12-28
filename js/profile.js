(function(){
var $=function(i){return document.getElementById(i)},DAY=864e5,W=112;
function lget(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function today(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
var T=today(),st=lget("nh_stats",{streak:0,best:0,last:0,total:0,days:{}}),srs=lget("nh_srs",{});
function paint(){
  T=today();st=lget("nh_stats",{streak:0,best:0,last:0,total:0,days:{}});srs=lget("nh_srs",{});
  var ks=Object.keys(srs);
  var pl=lget("nh_placement",null);
  $("placement").hidden=!pl;
  $("placement").innerHTML=pl?'<h2>Daraja testi</h2><p>Taxminiy daraja · <b>'+NH.esc(pl.level)+'</b> · '+NH.esc(pl.score)+' / '+NH.esc(pl.total||15)+'</p><a class="btn sec sm" href="index.html#test">Testni qayta topshirish</a>':'';
  $("p1").textContent=st.last>=T-1?st.streak:0;$("p2").textContent=st.best||0;$("p3").textContent=st.total||0;
  $("p4").textContent=ks.filter(function(w){return srs[w].b>=3}).length;$("p5").textContent=ks.filter(function(w){return srs[w].d<=T}).length;
  $("p6").textContent=lget("nh_best",0);
  var LS=lget("nh_lessons",{}),ln=Object.keys(LS).filter(function(k){return +k<=120&&LS[k].done});$("p7").textContent=ln.length;$("p8").textContent=lget("nh_friends",[]).length;$("p9").textContent=ln.length?Math.round(ln.reduce(function(a,k){return a+LS[k].best},0)/ln.length)+"%":"–";
  var scores=lget('nh_media',{}), kids=Object.keys(LS).filter(k=>+k>120&&LS[k].done).length, watched=Object.values(scores).filter(v=>v.done).length;
  $('summary').innerHTML='<h2>O‘quv yo‘lim</h2><div class="levelbar">'+['A1','A2','B1','B2','C1','C2'].map((l,i)=>'<a href="general.html?level='+l+'">'+l+' · '+ln.filter(n=>Math.floor((+n-1)/20)===i).length+'/20</a>').join('')+'<a href="kids.html">Kids · '+kids+'/8</a><a href="kutubxona.html">Kutubxona · '+watched+'/41</a><a href="dictionary.html?saved=1">Saqlangan so‘zlar · '+lget("nh_faves",[]).length+'</a></div>';
  var DN=["Ya","Du","Se","Ch","Pa","Ju","Sh"],days=st.days||{},mx=1,arr=[];
  for(var i=6;i>=0;i--){var n=days[T-i]||0;arr.push({d:T-i,n:n});if(n>mx)mx=n}
  $("week").innerHTML=arr.map(function(x){return '<div class="wd"><span>'+x.n+'</span><i class="'+(x.n?"":"z")+'" style="height:'+(x.n?Math.max(8,Math.round(x.n/mx*70)):4)+'px"></i><span>'+DN[new Date(x.d*DAY).getUTCDay()]+'</span></div>'}).join("");
  var nm=lget("nh_nick","");$("av").textContent=(nm||"?").charAt(0).toUpperCase()}
$("nn").value=lget("nh_nick","");
$("nn").addEventListener("input",function(){lset("nh_nick",this.value.trim().slice(0,12));$("saved").textContent=lget("nh_nick","")===this.value.trim()?"Saqlandi":"Saqlab bo‘lmadi";paint()});
function themeBtns(){var cur="";try{cur=localStorage.getItem("theme")||""}catch(e){}[].forEach.call($("seg").children,function(b){b.setAttribute("aria-pressed",b.getAttribute("data-t")===cur)})}
$("seg").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var t=b.getAttribute("data-t");
  try{if(t)localStorage.setItem("theme",t);else localStorage.removeItem("theme")}catch(x){}
  var eff=t||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",eff);themeBtns()});
$("reset").addEventListener("click",function(){
  NH.modal("Natijalarni o‘chirasizmi?","<p>XP, HP, talaffuz, IELTS va Multilevel sinovlari, kartalar, daraja testi, esse qoralamasi, darslar natijasi, ketma-ket kunlar va rekord o‘chadi. Do‘stlar, lug‘at xatcho‘plari va taxallus saqlanadi. Buni qaytarib bo‘lmaydi.</p>",[{label:"Bekor qilish",cls:"sec"},{label:"O‘chirish",cls:"danger",fn:function(){
    ["nh_srs","nh_stats","nh_game","nh_speaking","nh_band","nh_cefr_band","nh_exam_a","nh_exam_g","nh_exam_c","nh_last_a","nh_last_g","nh_last_c","nh_new","nh_best","nh_lessons","nh_placement","nh_current","nh_essay","nh_watch","nh_media","nh_reading","nh_level","nh_kid"].forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});paint();NH.paint();NH.toast("Natijalar o‘chirildi.")}}])});
paint();themeBtns();addEventListener("pageshow",paint);
})();
