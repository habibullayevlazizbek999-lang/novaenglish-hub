(()=>{
 const extra={
   resilient:['bardoshli, tez tiklanadigan','rɪˈzɪliənt'],
   accomplish:['amalga oshirmoq','əˈkʌmplɪʃ'],curious:['qiziquvchan','ˈkjʊəriəs'],patient:['sabrli','ˈpeɪʃənt'],consistent:['izchil','kənˈsɪstənt'],explore:['o‘rganib chiqmoq','ɪkˈsplɔː'],brave:['jasur','breɪv'],mindful:['e’tiborli','ˈmaɪndfəl'],improve:['yaxshilamoq','ɪmˈpruːv'],focus:['diqqatni jamlamoq','ˈfəʊkəs'],effort:['sa’y-harakat','ˈefət'],reliable:['ishonchli','rɪˈlaɪəbəl']
 };
 const ipa='kæt dɒɡ bɜːd fɪʃ kaʊ hɔːs dʌk ˈræbɪt ˈlaɪən ˈmʌŋki ˈelɪfənt ˈtaɪɡə beə frɒɡ ʃiːp ˈtʃɪkɪn pɪɡ maʊs sneɪk ˈtɜːtəl red bluː ɡriːn ˈjeləʊ ˈɒrɪndʒ pɪŋk ˈpɜːpəl blæk waɪt braʊn wʌn tuː θriː fɔː faɪv sɪks ˈsevən eɪt naɪn ten ˈmʌðə ˈfɑːðə ˈbrʌðə ˈsɪstə ˈɡrænmʌðə ˈɡrænfɑːðə ˈbeɪbi bɔɪ ɡɜːl frend ˈæpəl bəˈnɑːnə ɡreɪp mɪlk bred eɡ ˈwɔːtə keɪk raɪs dʒuːs tʃiːz pəˈteɪtəʊ təˈmɑːtəʊ ˈaɪs_kriːm suːp hed aɪ ɪə nəʊz maʊθ hænd leɡ fʊt heə tuːθ bʊk pen ˈpensəl bæɡ desk tʃeə ˈtiːtʃə ˈruːlə dɔː ˈwɪndəʊ bɔːl dɒl kɑː baɪk kaɪt haʊs bed ˈteɪbəl læmp klɒk ˈrəʊbɒt treɪn pleɪn bəˈluːn tɔɪ'.split(' ');
 const data={...extra};Object.keys(NH.words).forEach((w,i)=>data[w]=[NH.words[w],ipa[i].replace('_',' ')]);
 const keys=Object.keys(data);
 function read(){
   const t=NH.today(),s=NH.get('nh_srs',{});let nw=NH.get('nh_new',{});
   if(nw.day!==t)nw={day:t,n:0,extra:0};
   const due=keys.filter(w=>s[w]?.d<=t).sort((a,b)=>s[a].d-s[b].d),fresh=keys.filter(w=>!s[w]);
   const queue=due.concat(fresh.slice(0,Math.max(0,10+nw.extra-nw.n)));
   const later=queue.filter(w=>s[w]?.delay>0);
   for(const w of later){queue.splice(queue.indexOf(w),1);queue.splice(Math.min(queue.length,s[w].delay),0,w)}
   return {t,s,nw,queue,fresh,learned:keys.filter(w=>s[w]?.b>=3).length}
 }
 function intervals(w){const b=read().s[w]?.b||0;return [0,[1,3,7,14,30,60][b],[4,7,14,30,60,90][b]]}
 function rate(w,q){
   const {t,s,nw,queue}=read();if(!queue.includes(w))return;
   if(!s[w])nw.n++;
   const b=s[w]?.b||0;
   queue.forEach(k=>{if(s[k]?.delay)s[k].delay--});
   s[w]={d:t+intervals(w)[q-1],b:q===1?0:Math.min(5,b+q-1),delay:q===1?3:0};
   NH.set('nh_srs',s);NH.set('nh_new',nw);NH.earn(1,+(q>1))
 }
 NH.deck={data,read,rate,intervals};
})();
