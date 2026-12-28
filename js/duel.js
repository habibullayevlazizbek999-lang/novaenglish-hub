(function(){
if(new URLSearchParams(location.search).has('kids')){
  document.querySelector('.lead').textContent='Kompyuter yoki yoningdagi do‘sting bilan o‘yna. Har savolga 15 soniya vaqt bor.';
  const back=document.createElement('a');back.className='inline';back.href='kids.html';back.textContent='Kids English';document.querySelector('.phero h1').before(back)
}
var TR=NH.words;
var W=Object.keys(TR),TL=new URLSearchParams(location.search).has("kids")?15:10,N=10,mode="bot",S=null,tid=null;
var $=function(i){return document.getElementById(i)},esc=NH.esc;
var STAR='<svg class="%C" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>';
function sh(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
// The bot commits to a word and a time without seeing the other player's input.
// Each tier has a reading delay, a per-letter pace and separate spelling accuracy.
const bots={
  "Oson":{label:"Oson",choice:.49,spell:.39,penalty:.018,think:[2950,4780],key:[315,430],
    help:"Bot sekinroq o‘ylaydi va tez-tez adashadi. Mashq qilish uchun qulay."},
  "O‘rta":{label:"O‘rtacha",choice:.78,spell:.70,penalty:.014,think:[1650,2750],key:[205,305],
    help:"Bot ko‘pincha to‘g‘ri javob beradi. Uni yengish uchun tezlik ham muhim."},
  "Qiyin":{label:"Qiyin",choice:.98,spell:.94,penalty:.008,think:[780,1410],key:[135,189],
    help:"Bot juda tez javob beradi va kamdan kam adashadi. Har bir soniya muhim."}
};
function difficulty(){return bots[$("diff").value]||bots["O‘rta"]}
function describeBot(){if(mode==="bot")$("modehelp").textContent=difficulty().help}
$("diff").addEventListener("change",describeBot);
describeBot();

// One random draw per stratum, in random order. This reduces flukes in short matches.
function botRolls(count){
  return sh(Array.from({length:count},(_,i)=>(i+Math.random())/count))
}
function between([low,high]){return Math.round(low+(high-low)*Math.random())}
function wrongWord(q){
  if(q.type==="s"){
    const letters=q.w.split("");
    const swaps=letters.flatMap((c,i)=>i>0&&letters[i-1]!==c?[i]:[]);
    if(!swaps.length)return q.w;
    const i=swaps[Math.floor(Math.random()*swaps.length)];
    [letters[i-1],letters[i]]=[letters[i],letters[i-1]];
    return letters.join("")
  }
  // Similar-looking distractors are easier to confuse.
  const others=q.opts.filter(w=>w!==q.w);
  const weight=w=>1+2*(w[0]===q.w[0])+(w.length===q.w.length)+(w.slice(-1)===q.w.slice(-1));
  const a=weight(others[0]),b=weight(others[1]);
  return Math.random()*(a+b)<a?others[0]:others[1]
}
function planBot(q,profile,roll){
  const spelling=q.type==="s";
  const extra=Math.min(5,Math.max(0,q.w.length-3));
  const accuracy=(spelling?profile.spell:profile.choice)-profile.penalty*extra;
  const answer=roll<accuracy?q.w:wrongWord(q);
  const think=between(profile.think)+extra*35;
  const keyTime=spelling?between(profile.key):0;
  return {answer,think,keyTime,ms:think+keyTime*q.w.length,done:false}
}
function points(ok,ms){
  if(!ok||ms>=TL*1000)return 0;
  return 5+Math.ceil(5*(TL*1000-ms)/(TL*1000))
}
function answerRecord(q,word,ms){
  const to=ms>=TL*1000;
  const ok=!to&&word===q.w;
  return {ok,to,word:to?"":word,ms:Math.min(ms,TL*1000),pts:points(ok,ms)}
}
function updateBot(ms){
  const bot=S.bot,q=S.qs[S.i];
  if(!bot.done&&ms>=bot.ms){
    bot.done=true;
    S.res[1]=answerRecord(q,bot.answer,bot.ms);
  }
  if(S.mine&&bot.done){reveal();return}
  let status=bot.done?"Bot javob berdi":S.mine?"Botni kutyapmiz…":"Bot o‘ylayapti…";
  if(!bot.done&&bot.keyTime&&ms>=bot.think){
    const count=Math.floor((ms-bot.think)/bot.keyTime);
    status="Bot so‘z tuzyapti · "+count+"/"+q.w.length
  }
  if($("turn").textContent!==status)$("turn").textContent=status;
  $("turn").classList.toggle("answered",bot.done);
}
function botFeedback(q){
  const report=S.res.map((r,i)=>{
    const name=esc(S.pl[i].name);
    const at=(r.ms/1000).toFixed(2).replace(".",",")+" s";
    const detail=r.to?"Vaqt tugadi":esc(r.word)+" · "+at;
    const mark=r.ok?"✓ +"+r.pts+" ball":r.to?"0 ball":"✗ 0 ball";
    return '<div class="duel-line"><strong>'+name+'</strong><span>'+detail+'</span><b class="'+(r.ok?'hit':'miss')+'">'+mark+'</b></div>'
  }).join("");
  return '<div class="duel-review">'+report+'</div><p>To‘g‘ri javob — <b lang="en">'+esc(q.w)+'</b></p>'
}

function view(id){document.body.classList.toggle("playing",id!=="setup");window.scrollTo({top:0,behavior:"instant"});["setup","play","result"].forEach(function(x){$(x).hidden=x!==id})}
function clean(v,d){v=v.trim().slice(0,12);return v||d}
function mkQs(){
  var pool=sh(W.filter(function(w){return w.indexOf(" ")<0&&w.length>=3&&w.length<=8})),used={},qs=[];
  for(var i=0;i<N;i++){
    var spell=i%3===2,w;
    if(spell){w=pool.filter(function(x){return !used[x]})[0]}
    else{do{w=W[Math.floor(Math.random()*W.length)]}while(used[w])}
    used[w]=1;var q={w:w,uz:TR[w],type:spell?"s":"c"};
    if(!spell){var d=[];while(d.length<2){var x=W[Math.floor(Math.random()*W.length)];if(x!==w&&d.indexOf(x)<0&&TR[x]!==TR[w])d.push(x)}q.opts=sh([w].concat(d))}
    qs.push(q)}
  return qs}
function sb(){$("sbd").innerHTML=S.pl.map(function(p,k){return '<div class="pcard'+(S.turn===k&&!S.rev&&mode==="p2"?' on':'')+'"><span>'+esc(p.name)+'</span><b>'+p.score+'</b></div>'}).join("")}
function start(){
  var nm=mode==="bot"?[clean($("n1").value,"Siz"),"Bot · "+difficulty().label]:[clean($("n2a").value,"O‘yinchi 1"),clean($("n2b").value,"O‘yinchi 2")];
  S={qs:mkQs(),i:0,pl:nm.map(function(n){return{name:n,score:0,ok:0}}),turn:0,res:[],rev:false,diff:$("diff").value,buf:[]};
  if(mode==="bot")S.rolls=botRolls(N);
  view("play");showQ()}
function showQ(){
  window.scrollTo({top:0,behavior:"instant"});
  S.turn=0;S.res=[];$("play").classList.toggle("versus-bot",mode==="bot");S.rev=false;S.buf=[];S.mine=null;var q=S.qs[S.i];
  $("qn").textContent="Savol "+(S.i+1)+" / "+N;$("qlab").textContent=q.type==="s"?"So‘zni harflardan tuzing":"Inglizchasini tanlang";$("illustration").src="assets/words/"+encodeURIComponent(q.w.replace(/ /g,"-"))+".webp";$("qw").textContent=q.uz;
  $("nx").hidden=true;$("gfb").innerHTML="";sb();if(mode!=="bot")turnTxt();renderArea();startTimer()}
function turnTxt(){$("turn").textContent=mode==="on"?(ON.oa[S.i]?"Raqib javob berdi":"Raqib javob kutilmoqda"):mode==="p2"?"Navbat: "+S.pl[S.turn].name:""}
function renderArea(){
  var q=S.qs[S.i],a=$("area");S.buf=[];
  if(q.type==="c"){a.innerHTML='<div class="opts">'+q.opts.map(function(w){return '<button type="button" data-w="'+esc(w)+'">'+esc(w)+'</button>'}).join("")+'</div>'}
  else{var L=sh(q.w.split("").map(function(c,k){return{c:c,k:k}}));
    if(L.map(x=>x.c).join("")===q.w)L.push(L.shift());
    a.innerHTML='<div class="slots" id="slots" aria-label="Siz tuzgan so‘z">'+q.w.split("").map(function(){return '<span class="slot"></span>'}).join("")+'</div><div class="lts">'+L.map(function(x){return '<button class="lt" type="button" data-k="'+x.k+'" data-c="'+esc(x.c)+'">'+esc(x.c)+'</button>'}).join("")+'</div><div class="gact" style="margin-top:0"><button class="btn ghost sm" type="button" data-act="bk">Oxirgi harfni o‘chirish</button></div>'}}
function startTimer(){
  clearInterval(tid);
  if(mode==="bot"){
    S.bot=planBot(S.qs[S.i],bots[S.diff]||bots["O‘rta"],S.rolls[S.i]);
    $("turn").classList.remove("answered")
  }
  S.t0=Date.now();tid=setInterval(tick,60);tick()
}
function elapsed(){return Math.max(0,Date.now()-S.t0)}
function tick(){
  if(!S||S.rev||S.finished||S.stopped)return;
  const ms=elapsed(),left=Math.max(0,TL-ms/1000);
  $("timeleft").textContent=Math.ceil(left)+" s";
  $("gb").style.transform="scaleX("+left/TL+")";
  if(mode==="bot"){
    updateBot(ms);
    if(S.rev||S.mine)return
  }
  if(!left)submit(false,true)
}
function submit(ok,to,word){
  if(!S||S.rev||S.finished||S.stopped||S.mine)return;
  const ms=elapsed();
  if(mode==="bot"){
    S.mine=answerRecord(S.qs[S.i],word,ms);
    S.res[0]=S.mine;
    $("area").querySelectorAll("button").forEach(b=>b.disabled=true);
    updateBot(ms);
    if(!S.rev)$("gfb").textContent="Javobingiz qabul qilindi.";
    return
  }
  clearInterval(tid);
  const pts=ok?5+Math.ceil(5*Math.max(0,TL-ms/1000)/TL):0;
  S.res.push({ok:ok,pts:pts,to:!!to});
  if(mode==="on"){onMine({ok:ok,pts:pts,to:!!to});return}
  if(mode==="p2"&&S.turn===0){
    $("timeleft").textContent=TL+" s";S.turn=1;var n=S.pl[1].name;$("gb").style.transform="scaleX(1)";turnTxt();sb();
    $("area").innerHTML='<p class="gmsg">Javob qabul qilindi. Qurilmani <b>'+esc(n)+'</b> ga bering.</p><div class="gact"><button class="btn" type="button" data-act="go2">'+esc(n)+': tayyorman</button></div>';return}
  reveal()}
function reveal(){
  if(!S||S.rev||S.finished||S.stopped)return;
  clearInterval(tid);$("turn").classList.remove("answered");
  $("timeleft").textContent="";S.rev=true;var q=S.qs[S.i];clearTimeout(S.wd);if(mode==="on")S.res=[S.mine,ON.oa[S.i]];
  S.res.forEach(function(r,k){S.pl[k].score+=r.pts;if(r.ok)S.pl[k].ok++});
  sb();
  if(q.type==="c"){[].forEach.call($("area").querySelectorAll("button"),function(b){b.disabled=true;if(b.getAttribute("data-w")===q.w)b.className="ok";else if((mode==="bot"||mode==="on")&&b.classList.contains("pick"))b.className="no"})}
  else{var sl=$("slots").children;q.w.split("").forEach(function(c,i){sl[i].textContent=c;sl[i].classList.add("f")});[].forEach.call($("area").querySelectorAll("button"),function(b){b.disabled=true})}
  $("gfb").innerHTML=mode==="bot"?botFeedback(q):S.res.map(function(r,k){return '<p><b>'+esc(S.pl[k].name)+'</b>: '+(r.ok?'to‘g‘ri, +'+r.pts+' ball':r.to?'vaqt tugadi':'noto‘g‘ri')+'</p>'}).join("")+'<p>To‘g‘ri javob: <b>'+esc(q.w)+'</b></p>';
  $("turn").textContent="";
  if(mode==="on"){$("gfb").innerHTML+='<p class="note">'+(S.i+1>=N?"Natija tez orada…":"Keyingi savol tez orada…")+'</p>';S.adv=setTimeout(function(){if(S.i+1>=N)finish();else{S.i++;showQ()}},CFG.adv)}
  else{
    const next=$("nx");
    next.textContent=S.i+1>=N?"Natijani ko‘rish":"Keyingi savol";
    next.hidden=false;
    if(mode==="bot"){
      next.focus({preventScroll:true});
      next.scrollIntoView({block:"nearest",behavior:"instant"})
    }else next.focus()
  }
}
$("area").addEventListener("click",function(e){
  if(!S||S.rev||S.mine||S.finished||S.stopped)return;var q=S.qs[S.i],b=e.target.closest("button");if(!b||b.disabled)return;
  if(mode==="bot"&&elapsed()>=TL*1000){submit(false,true);return}
  if(b.getAttribute("data-act")==="go2"){renderArea();startTimer();return}
  if(q.type==="c"&&b.hasAttribute("data-w")){b.classList.add("pick");submit(b.dataset.w===q.w,false,b.dataset.w);return}
  if(q.type==="s"){
    if(b.getAttribute("data-act")==="bk"){var k=S.buf.pop();if(k===undefined)return;var lb=$("area").querySelector('.lt[data-k="'+k+'"]');lb.disabled=false;$("slots").children[S.buf.length].textContent="";$("slots").children[S.buf.length].classList.remove("f");return}
    if(b.classList.contains("lt")){
      var i=S.buf.length;S.buf.push(b.getAttribute("data-k"));b.disabled=true;var sl=$("slots").children[i];sl.textContent=b.getAttribute("data-c");sl.classList.add("f");
      if(S.buf.length===q.w.length){const word=S.buf.map(k=>q.w[+k]).join("");submit(word===q.w,false,word)}}}});
$("nx").addEventListener("click",function(){if(!S||!S.rev||S.finished||S.stopped||mode==="on")return;if(S.i+1>=N)finish();else{S.i++;showQ()}});
function finish(){
  if(S.finished)return;S.finished=true;clearInterval(tid);if(mode==="on")ON.ended=true;var a=S.pl[0],b=S.pl[1],h;
  if(a.score===b.score)h="Durang!";else h=(a.score>b.score?a:b).name+(mode==="bot"&&a.score>b.score?", tabriklaymiz, siz g‘olibsiz!":" g‘olib!");
  function stars(n){var c=n>=9?3:n>=6?2:n>=3?1:0,s="";for(var i=0;i<3;i++)s+=STAR.replace("%C",i<c?"on":"");return '<div class="stars" aria-label="'+c+' ta yulduzcha">'+s+'</div>'}
  var best="";
  if(mode==="bot"){try{var p=+localStorage.getItem("nh_best")||0;if(a.score>p){localStorage.setItem("nh_best",a.score);best='<p class="note">Yangi rekord: '+a.score+' ball!</p>'}else best='<p class="note">Eng yaxshi natijangiz: '+p+' ball</p>'}catch(e){}}
  $("result").innerHTML='<h2>'+esc(h)+'</h2><div class="rrow">'+S.pl.map(function(p){return '<div><span>'+esc(p.name)+'</span><strong>'+p.score+'</strong><span>'+p.ok+' / '+N+' to‘g‘ri</span>'+stars(p.ok)+'</div>'}).join("")+'</div>'+best+'<div class="gact"><button class="btn" type="button" id="again">Qayta o‘ynash</button><button class="btn sec" type="button" id="chg">Rejimni o‘zgartirish</button></div>';
  var reward=NH.earn(N,a.ok,{hp:a.score>b.score?2:a.score<b.score?-1:0,xp:a.ok*2+(a.score>b.score?5:0)});
 if(reward)$("result").insertAdjacentHTML("afterbegin",'<span class="tag">'+esc(reward)+'</span>');
 view("result");
  if(mode==="on"){$("again").textContent="Revanj (shu raqib bilan)";$("again").onclick=rematch;$("chg").textContent="Onlayn menyu";$("chg").onclick=function(){leaveGame();setup()}}
  else{$("again").onclick=start;$("chg").onclick=function(){setup()}}}
function setup(){clearInterval(tid);if(S){S.stopped=true;clearTimeout(S.adv);clearTimeout(S.wd)}view("setup");bestTxt()}
function bestTxt(){var t="";if(mode==="bot"){try{var p=+localStorage.getItem("nh_best")||0;if(p)t="Sizning rekordingiz: "+p+" ball"}catch(e){}}$("best").textContent=t}
$("mode").addEventListener("tabchange",function(e){mode=e.target.getAttribute("data-m");
  if(mode==="on")connectOnline();else if(ON.busy){clr2();ostat("")}
  $("modehelp").textContent=mode==="on"?"Erkin chat yo‘q. Faqat taxallus va duel kodi ulashiladi. Onlayn rejim internet aloqasiga bog‘liq.":mode==="p2"?"Har bir savolga navbat bilan javob bering. Ikkinchi o‘yinchi tayyor bo‘lgach, uning vaqti boshlanadi.":difficulty().help;
  $("o-bot").hidden=mode!=="bot";$("o-p2").hidden=mode!=="p2";$("o-on").hidden=mode!=="on";$("go").hidden=mode==="on";bestTxt()});
$("go").addEventListener("click",start);
$("stop").addEventListener("click",function(){
  NH.modal("O‘yinni to‘xtatasizmi?","<p>Joriy o‘yin natijasi saqlanmaydi.</p>",[{label:"Davom etish",cls:"sec"},{label:"To‘xtatish",cls:"danger",fn:function(){if(mode==="on")leaveGame();setup()}}])});

// ===================== ONLAYN DUEL (PeerJS) =====================
var ON={peer:null,code:"",conn:null,out:null,lobby:null,lc:null,st:"off",role:"",opp:null,oa:{},rm:{me:0,opp:0},busy:false,rand:false,matched:false,expect:"",pend:"",ended:true,inv:null},
CFG={wait:60000,accept:30000,adv:3500},AL="ABCDEFGHJKMNPQRSTUVWXYZ23456789",PFX="nhub-";
function lget(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function newCode(){var s="";for(var i=0;i<6;i++)s+=AL.charAt(Math.floor(Math.random()*AL.length));return s}
function nick(){return $("nn").value.trim().slice(0,12)||"O‘yinchi"}
function cl(v){return typeof v==="string"&&v.trim()?v.trim().slice(0,12):"O‘yinchi"}
function okc(c){return typeof c==="string"&&/^[A-Z0-9]{6}$/.test(c)}
function setSt(t,k){$("retry").hidden=k!=="bad";$("cstat").textContent=t;$("cdot").className="dot "+k}
function ostat(t,busy){
  $("ostat").textContent=t||"";
  $("joinStatus").textContent=t||"";
  $("joinStatus").hidden=!t||ON.rand;
  $("ostat").hidden=!!t&&!ON.rand;
  if(t&&!busy&&!ON.rand&&mode==="on")$("joinStatus").scrollIntoView({block:"nearest"});
  $("ocancel").hidden=!busy;$("ofind").disabled=!!busy;$("ojoin").disabled=!!busy}
function friends(){return lget("nh_friends",[])}
function saveFriend(code,name){var f=friends().filter(function(x){return x.code!==code});f.unshift({code:code,name:name});lset("nh_friends",f.slice(0,20));renderFriends()}
function renderFriends(){var f=friends();$("frl").innerHTML=f.length?f.map(function(x){return '<li class="frow"><span><b>'+esc(x.name)+'</b> <span class="badge">'+esc(x.code)+'</span></span><span class="gact" style="margin:0"><button class="btn sm" type="button" data-inv="'+esc(x.code)+'">Taklif qilish</button><button class="btn ghost sm" type="button" data-del="'+esc(x.code)+'" aria-label="'+esc(x.name)+' ni o‘chirish">O‘chirish</button></span></li>'}).join(""):'<li class="empty" style="padding:24px">Hali do‘st yo‘q. Birinchi duelingizdan keyin raqib shu yerda saqlanadi.</li>'}
function loadLib(){return new Promise(function(res,rej){if(window.Peer)return res();var s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
function openPeer(){
  var p=new Peer(PFX+ON.code);ON.peer=p;
  p.on("open",function(){ON.st="on";setSt("Onlayn","ok")});
  p.on("connection",function(c){wire(c)});
  p.on("disconnected",function(){if(p.destroyed||p!==ON.peer)return;ON.st="off";setSt("Qayta ulanmoqda…","wait");try{p.reconnect()}catch(e){}});
  p.on("error",function(e){
    if(p!==ON.peer)return;if(e.type==="unavailable-id"){try{p.destroy()}catch(x){}ON.code=newCode();lset("nh_code",ON.code);$("mycode").textContent=ON.code;openPeer();return}
    if(e.type==="peer-unavailable"){gone();return}
    ON.st="off";setSt(e.type==="network"||e.type==="server-error"||e.type==="socket-error"?"Aloqa yo‘q":"Ulanib bo‘lmadi","bad")});
}
function wire(c){c.on("error",function(){if(c===ON.out&&!ON.conn)fail("Ulanib bo‘lmadi. Tarmoqni tekshiring yoki boshqa rejimni tanlang.")});c.on("data",function(m){onMsg(c,m)});c.on("close",function(){onClose(c)})}
function clr2(){clearTimeout(ON.wt);clearTimeout(ON.at);clearTimeout(ON.lt);closeLobby();
  if(ON.lc){try{ON.lc.close()}catch(e){}ON.lc=null}
  if(!ON.conn&&ON.out){const old=ON.out;ON.out=null;try{old.close()}catch(e){}}
  ON.out=ON.conn;ON.busy=false;ON.rand=false;ON.matched=false;ON.expect="";ON.pend=""}
function fail(t){clr2();ostat(t,false)}
function gone(){
  if(ON.pend==="lobby"){ON.pend="";if(ON.rand)setTimeout(function(){if(ON.rand&&!ON.lobby)tryLobby()},300);return}
  if(ON.pend==="friend"){fail("Bu kod bo‘yicha o‘yinchi hozir onlayn emas. Do‘stingiz sahifani ochib turganini tekshiring.");return}
  if(ON.pend==="match")fail("Raqib bilan ulanib bo‘lmadi. Qayta urinib ko‘ring.")}
function connectTo(code,kind){
  ON.pend=kind;var c,sent=false;
  try{c=ON.peer.connect(PFX+code,{reliable:true})}catch{}
  if(!c){fail("Ulanib bo‘lmadi. Qaytadan urinib ko‘ring.");return}
  ON.out=c;wire(c);
  c.on("open",function(){try{c.send({type:"hello",name:nick(),code:ON.code});sent=true;ostat("Taklif yuborildi. Raqib javobini kuting.",true)}catch(e){fail("Taklifni yuborib bo‘lmadi.")}});
  clearTimeout(ON.at);ON.at=setTimeout(function(){if(!ON.conn)fail(!sent?"To‘g‘ridan to‘g‘ri ulanish amalga oshmadi. Boshqa tarmoqni sinang yoki bitta qurilmada o‘ynang.":kind==="friend"?"Do‘stingiz taklifga javob bermadi.":"Ulanish vaqti tugadi.")},CFG.accept)}
function connectFriend(code){
  code=String(code||"").trim().toUpperCase();
  if(!okc(code)){ostat("Kod 6 ta harf yoki raqamdan iborat bo‘lishi kerak.");return}
  if(code===ON.code){ostat("Bu sizning o‘z kodingiz.");return}
  if(ON.st!=="on"){ostat("Onlayn aloqa hali tayyor emas. Birozdan keyin urinib ko‘ring.");return}
  if(ON.busy||ON.conn)return;
  ON.busy=true;ostat(code+" bilan aloqa o‘rnatilmoqda…",true);connectTo(code,"friend")}
function validQs(a){return Array.isArray(a)&&a.length===N&&a.every(function(q){return q&&typeof q.w==="string"&&TR.hasOwnProperty(q.w)&&q.uz===TR[q.w]&&((q.type==="s"&&q.w.indexOf(" ")<0&&q.w.length<=8)||(q.type==="c"&&Array.isArray(q.opts)&&q.opts.length===3&&q.opts.indexOf(q.w)>-1&&q.opts.every(function(o){return typeof o==="string"&&TR.hasOwnProperty(o)})))})}
function onMsg(c,m){
  if(!m||typeof m.type!=="string"||mode!=="on")return;
  switch(m.type){
  case "hello":
    if(c===ON.out){if(!okc(m.code))return;ON.opp={name:cl(m.name),code:m.code};ON.conn=c;ON.role="guest";saveFriend(m.code,ON.opp.name);return}
    if(!okc(m.code)){try{c.close()}catch(e){}return}
    var h={name:cl(m.name),code:m.code};
    if(mode!=="on"||ON.conn||ON.inv||(!$("play").hidden&&mode!=="on")||(ON.busy&&ON.expect!==h.code)){try{c.send({type:"busy"})}catch(e){}try{c.close()}catch(e){}return}
    if(ON.expect===h.code){accept(c,h);return}
    ON.inv={c:c,done:false};
    NH.modal("Duelga taklif",'<p><b>'+esc(h.name)+'</b> <span class="badge">'+esc(h.code)+'</span> sizni duelga taklif qilmoqda.</p><p>Faqat tanish bo‘lsangiz qabul qiling.</p>',
      [{label:"Rad etish",cls:"sec",fn:function(){var i=ON.inv;if(!i)return;i.done=true;ON.inv=null;try{i.c.send({type:"no"});i.c.close()}catch(e){}}},
       {label:"Qabul qilish",fn:function(){var i=ON.inv;if(!i)return;i.done=true;ON.inv=null;accept(i.c,h)}}]);
    return;
  case "no":if(c===ON.out){fail("Do‘st taklifni rad etdi.")}return;
  case "busy":if(c===ON.out)fail("Do‘st hozir band. Birozdan keyin urinib ko‘ring.");return;
  case "start":if(c===ON.conn&&validQs(m.qs)){clr2();beginG(m.qs,false)}return;
  case "ans":
    if(c!==ON.conn||m.i!==(m.i|0)||m.i<0||m.i>=N||typeof m.ok!=="boolean")return;
    ON.oa[m.i]={ok:m.ok,pts:m.ok?Math.max(5,Math.min(10,m.pts|0)):0,to:!!m.to};
    if(S&&mode==="on"&&S.i===m.i&&!S.rev){if(S.mine)reveal();else $("turn").textContent="Raqib javob berdi"}
    return;
  case "rematch":if(c===ON.conn){ON.rm.opp=1;chkRm()}return;
  case "bye":onClose(c);return}}
function accept(c,h){clr2();ON.conn=c;ON.out=null;ON.opp=h;ON.role="host";saveFriend(h.code,h.name);try{c.send({type:"hello",name:nick(),code:ON.code})}catch(e){}beginG(mkQs(),true)}
function beginG(qs,host){
  clr2();ON.ended=false;ON.oa={};ON.rm={me:0,opp:0};
  if(host){try{ON.conn.send({type:"start",qs:qs})}catch(e){}}
  document.querySelector('#mode [data-m="on"]').click();
  S={qs:qs,i:0,pl:[{name:nick(),score:0,ok:0},{name:ON.opp.name,score:0,ok:0}],turn:0,res:[],rev:false,diff:"",buf:[],mine:null};
  ostat("");view("play");showQ()}
function onMine(r){
  if(S.mine)return;S.mine=r;
  [].forEach.call($("area").querySelectorAll("button"),function(b){b.disabled=true});
  try{ON.conn.send({type:"ans",i:S.i,ok:r.ok,pts:r.pts,to:r.to})}catch(e){}
  if(ON.oa[S.i]){reveal();return}
  $("turn").textContent="Raqibni kutyapmiz…";
  S.wd=setTimeout(function(){if(!S.rev&&!ON.oa[S.i]){ON.oa[S.i]={ok:false,pts:0,to:true};reveal()}},(TL+6)*1000)}
function onClose(c){
  if(ON.inv&&ON.inv.c===c){ON.inv.done=true;ON.inv=null;NH.close();return}
  if(c===ON.conn){
    ON.conn=null;ON.out=null;
    if(ON.ended){if(!$("result").hidden&&$("again")){$("again").disabled=true;$("again").textContent="Raqib chiqib ketdi"}return}
    clearInterval(tid);if(S){clearTimeout(S.adv);clearTimeout(S.wd)}
    setup();NH.modal("Raqib chiqib ketdi","<p>Aloqa uzildi, duel to‘xtatildi.</p>",[{label:"Onlayn menyu",fn:function(){setup()}}]);return}
  if(c===ON.out&&!ON.conn&&ON.pend)fail("Ulanish uzildi.")}
function leaveGame(){var c=ON.conn;ON.conn=null;ON.out=null;ON.ended=true;if(c){try{c.send({type:"bye"})}catch(e){}setTimeout(function(){try{c.close()}catch(e){}},100)}}
function rematch(){if(!ON.conn)return;ON.rm.me=1;try{ON.conn.send({type:"rematch"})}catch(e){}$("again").disabled=true;$("again").textContent="Raqib javobi kutilmoqda…";chkRm()}
function chkRm(){if(ON.rm.me&&ON.rm.opp&&ON.role==="host"&&ON.conn){var qs=mkQs();beginG(qs,true)}}
// tasodifiy raqib: "lobby" peer id band bo'lsa, kimdir kutyapti degani
function closeLobby(){if(ON.lobby){var l=ON.lobby;ON.lobby=null;try{l.destroy()}catch(e){}}}
function findRandom(){
  if(ON.st!=="on"){ostat("Onlayn aloqa hali tayyor emas. Birozdan keyin urinib ko‘ring.");return}
  if(ON.busy||ON.conn)return;
  ON.busy=true;ON.rand=true;ON.matched=false;ostat("Raqib qidirilmoqda… (60 soniyagacha)",true);
  ON.wt=setTimeout(function(){fail("Hozircha raqib topilmadi. Keyinroq urinib ko‘ring yoki do‘st kodi bilan o‘ynang.")},CFG.wait);
  tryLobby()}
function tryLobby(){
  if(!ON.rand)return;var lb=new Peer(PFX+"lobby-1");ON.lobby=lb;
  lb.on("connection",function(c){c.on("data",function(m){
    if(!m||m.type!=="hello"||!okc(m.code)||ON.matched||m.code===ON.code){try{c.send({type:"busy"})}catch(e){}return}
    ON.matched=true;ON.expect=m.code;try{c.send({type:"match",code:ON.code})}catch(e){}
    setTimeout(closeLobby,400)})});
  lb.on("error",function(e){
    if(ON.lobby!==lb)return;
    if(e.type==="unavailable-id"){ON.lobby=null;try{lb.destroy()}catch(x){}joinLobby()}
    else fail("Aloqa xatosi: "+e.type)})}
function joinLobby(){
  if(!ON.rand)return;ON.pend="lobby";var c=ON.peer.connect(PFX+"lobby-1",{reliable:true});ON.lc=c;
  var retry=function(){if(ON.lc===c){ON.lc=null;try{c.close()}catch(e){}ON.pend="";if(ON.rand)setTimeout(tryLobby,500+Math.random()*700)}};
  c.on("open",function(){try{c.send({type:"hello",code:ON.code})}catch(e){}});
  c.on("data",function(m){
    if(!m)return;
    if(m.type==="match"&&okc(m.code)&&ON.lc===c){ON.lc=null;clearTimeout(ON.lt);try{c.close()}catch(e){}connectTo(m.code,"match")}
    else if(m.type==="busy")retry()});
  clearTimeout(ON.lt);ON.lt=setTimeout(retry,6000)}
// interfeys
$("nn").value=lget("nh_nick","");$("nn").addEventListener("input",function(){lset("nh_nick",this.value.trim().slice(0,12))});
$("fc").addEventListener("input",function(){this.value=this.value.toUpperCase().replace(/[^A-Z0-9]/g,"")});
$("fc").addEventListener("keydown",function(e){if(e.key==="Enter")$("ojoin").click()});
$("ojoin").addEventListener("click",function(){connectFriend($("fc").value)});
$("ofind").addEventListener("click",findRandom);
$("ocancel").addEventListener("click",function(){clr2();ostat("Bekor qilindi.")});
$("frl").addEventListener("click",function(e){
  var b=e.target.closest("button");if(!b)return;
  if(b.hasAttribute("data-inv")){connectFriend(b.getAttribute("data-inv"))}
  else if(b.hasAttribute("data-del")){var c=b.getAttribute("data-del");
    NH.modal("Do‘stni o‘chirasizmi?","<p>U ro‘yxatdan olib tashlanadi. Keyingi duelda yana saqlanadi.</p>",[{label:"Bekor qilish",cls:"sec"},{label:"O‘chirish",cls:"danger",fn:function(){lset("nh_friends",friends().filter(function(x){return x.code!==c}));renderFriends();NH.toast("Do‘st o‘chirildi.")}}])}});
$("ccopy").addEventListener("click",function(){var t=ON.code;
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){NH.toast("Kod nusxalandi: "+t)},function(){NH.toast("Nusxalab bo‘lmadi. Kodni qo‘lda yozib oling: "+t)})}else NH.toast("Kodingiz: "+t)});
$("modal").addEventListener("close",function(){var i=ON.inv;if(i&&!i.done){ON.inv=null;try{i.c.send({type:"no"});i.c.close()}catch(e){}}});
window.addEventListener("pagehide",function(){try{if(ON.conn)ON.conn.send({type:"bye"})}catch(e){}});
renderFriends();
ON.code=lget("nh_code","");if(!okc(ON.code)){ON.code=newCode();lset("nh_code",ON.code)}
$("mycode").textContent=ON.code;setSt("Ulanmoqda…","wait");
let loading=false;
function connectOnline(){
 if(ON.peer||loading)return;
 loading=true;setSt("Ulanmoqda…","wait");
 loadLib().then(openPeer).catch(()=>setSt("Ulanib bo‘lmadi. Internetni tekshiring.","bad")).finally(()=>loading=false)
}
$("retry").onclick=()=>{if(ON.peer){ON.peer.destroy();ON.peer=null}connectOnline()};
$("n1").value=$("n2a").value=lget("nh_nick","");

NH.duel={state:function(){return S},cfg:CFG,on:ON};
bestTxt();
})();
