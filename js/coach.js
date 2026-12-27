(()=>{
 'use strict';
 const similar={
 good:'great bad food nice hello',morning:'evening night afternoon money',how:'who what now why',are:'do were is am',you:'he they we me she your',i:'you we he they she',am:'was is are will',ready:'reading late happy read red waiting',for:'from at in to on',school:'work home food book class desk cool',
 this:'that these it',is:'was are has his',my:'your her his the our',desk:'book disk test chair bag bed table',right:'light left white',here:'there her hair near',
 waiting:'walking looking working reading sitting running',the:'my',bus:'car train book bike box plane',now:'today here then',much:'many long',these:'those the this his',shoes:'socks shirts bags shoe books',
 have:'had has can want need',lost:'left found lose seen',keys:'key books shoes purse bag', "can't":'can cannot',open:'close shut opened',door:'window book floor car',
 consistency:'consistent constantly success',key:'way keys secret',to:'for in of',mastering:'learning master speaking',english:'spanish french language',
 we:'you they i he',been:'being are seen',half:'one two three',an:'a the',hour:'hours minute day',
 it:'this that he',might:'will can may',snow:'rain shine go',tonight:'tomorrow today yesterday',
 if:'when as',rains:'rain snows',tomorrow:'tonight today',will:'can might would',stay:'go play sleep',indoors:'outside home outdoors',
 by:'at on in',noon:'night morning',had:'have has',hiking:'walking running waiting',five:'three four two six ten',hours:'days hour minutes',
 friday:'monday thursday saturday',finished:'finish done started',report:'work story book project',
 slept:'sleep gone',well:'badly better',would:'could should will',feel:'be look',better:'good worse happy',
 rarely:'often usually never',do:'did can',see:'saw say find hear like',street:'road tree house',wet:'dry white red',must:'might may',rained:'rain snowed',
 change:'chance trend',may:'can might',reflect:'show affect',a:'the my one',seasonal:'social natural',trend:'change friend',
 beyond:'behind across',orchard:'garden house',lay:'lie is',narrow:'wide small',strip:'street line',of:'in on',sand:'land water',
 need:'should must',not:'never now',rushed:'rush run',train:'bus car plane',was:'is were',late:'early right',
 both:'two all',studies:'students study',found:'showed find',decline:'rise increase',but:'and or',only:'also',one:'two three four',measured:'found showed',its:'the this',cost:'price costs',
 can:"could cannot can't",rabbit:'cat dog bear blue bird lion ball car apple elephant horse mouse monkey',blue:'rabbit red green black white pink brown yellow orange purple',two:'one three four five six ten',hands:'rabbit eyes ears feet legs hand arms fingers'
 };
 const normal=s=>s.toLowerCase().replaceAll('’',"'").replace(/\(\d+\)$/,'');
 function grammar(words,decoder){
   // Allow omissions and plausible substitutions, including the other words in this sentence.
   const slots=words.map(w=>{
    const options=[...new Set([...(similar[w]||'').split(' '),...words.filter(v=>v.length>3)])].filter(v=>v&&v!==w&&decoder.lookup_word(v));
    return `[ ( /22/ ${w} ${options.map(x=>'| /1/ '+x).join(' ')} ) ]`
   });
   return '#JSGF V1.0; grammar coach; public <said> = '+slots.join(' ')+';'
 }
 function align(words,segments){
   const cost=(a,b)=>a===b?0:(similar[a]||'').split(' ').includes(b)?.75:1;
   const m=words.length,n=segments.length;
   const d=Array.from({length:m+1},()=>new Float32Array(n+1));
   for(let i=0;i<=m;i++)d[i][0]=i;
   for(let j=0;j<=n;j++)d[0][j]=j;
   for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+cost(words[i-1],segments[j-1].word));
   let i=m,j=n;const rows=[],extra=[];
   while(i||j){
    if(i&&j&&d[i][j]===d[i-1][j-1]+cost(words[i-1],segments[j-1].word)){
     const hit=segments[--j],word=words[--i];rows.unshift({word,hit,state:word===hit.word?'ok':'different'})
    }else if(i&&d[i][j]===d[i-1][j]+1)rows.unshift({word:words[--i],state:'missing'});
    else extra.unshift(segments[--j].word)
   }
   return {rows,extra}
 }
 function resample(buffer){
  const x=buffer.getChannelData(0),factor=buffer.sampleRate/16000;
  const y=new Float32Array(Math.floor(x.length/factor));let peak=0;
  for(let i=0;i<y.length;i++){
   const a=Math.floor(i*factor),b=Math.max(a+1,Math.floor((i+1)*factor));
   let v=0;for(let j=a;j<b;j++)v+=x[j];
   y[i]=v/(b-a);peak=Math.max(peak,Math.abs(y[i]))
  }
  if(peak<.012)return y;
  const gain=Math.min(9,.89/peak);
  for(let i=0;i<y.length;i++)y[i]*=gain;
  return y
 }
 function part(buffer,b,e){
  const rate=buffer.sampleRate,x=buffer.getChannelData(0).subarray(Math.max(0,Math.round(b*rate)),Math.round(e*rate));
  const padded=new Float32Array(x.length+Math.round(rate*.14));padded.set(x,Math.round(rate*.07));
  return {fragment:true,sampleRate:rate,getChannelData:()=>padded}
 }
 let engine;
 function ready(){
   if(!engine)engine=(async()=>{
     const e=await NH.englishEngine();
     const dec=new e.Decoder({samprate:16000,loglevel:'ERROR'});
     await dec.initialize();return dec
   })();
   return engine
 }
 async function analyse(key,ref,clip,decoder){
   const original=NH.segments[key],words=original.map(row=>row[0]),data=resample(clip);
   const acoustic=NH.matchAudio(ref,clip);
   if(acoustic==null)return null;
   const dec=decoder||await ready();
   dec.set_grammar(grammar(words,dec));dec.start();
   try{dec.process_audio(data,false,true)}finally{dec.stop()}
   const transcript=dec.get_alignment()?.w?.filter(x=>/^[a-z]/i.test(x.t)).map(x=>({word:normal(x.t),b:x.b,e:x.b+x.d}))||[];
   if(!transcript.length)return null;
   const {rows,extra}=align(words,transcript);
   rows.forEach((row,i)=>{
    if(!row.hit)return;
    const {b,e}=row.hit,seg=original[i];
    const ratio=(e-b)/(seg[2]-seg[1]);
    if(seg[2]-seg[1]>=.06){
      const local=NH.matchAudio(part(ref,seg[1],seg[2]),part(clip,b,e));
      row.local=local;
      if(row.state==='different'&&local>=64)row.state='ok';
      if(row.state==='ok'&&seg[2]-seg[1]>=.21&&(ratio<.29||ratio>2.9||(ratio<.50&&local!=null&&local<43)||(local!=null&&local<30)))row.state='review'
    }
   });
   const right=rows.filter(x=>x.state==='ok').length;
   return {rows,extra,score:Math.round(100*right/(words.length+extra.length)),right,acoustic}
 }
 NH.coach={ready,analyse,align,similar}
})();
