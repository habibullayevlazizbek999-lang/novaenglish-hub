(()=>{
 const {$,esc,params,norm,levels,filters,search,vocab,saved,favKey,quiz,fromWords,summary,activity,icon}=Course;
 const items=new Map();
 for(const d of [...NH.catalog,...NH.stories,...NH.articles])for(const [w,uz] of d.words){
   const k=favKey(w,uz);
   if(!items.has(k))items.set(k,{k,w,uz,tags:new Set(),links:new Map()});
   const item=items.get(k);item.tags.add(d.level);
   if(!item.links.has(d.level))item.links.set(d.level,typeof d.id==='number'?'lesson.html?n='+d.id:'kutubxona.html?id='+d.id)
 }
 const all=[...items.values()].sort((a,b)=>a.w.localeCompare(b.w,'en'));
 const tabs=['Barchasi',...levels,'Kids'],limit=18,area=$('practice');
 let selected=tabs.includes(params.get('level'))?params.get('level'):tabs[0],only=params.has('saved'),page=0,results=[];
 function render(){
   const fav=saved(),s=norm($('q').value);
   $('savedOnly').innerHTML=icon(only?'filled':'saved')+' Saqlanganlar ('+fav.size+')';
   $('savedOnly').setAttribute('aria-pressed',only);
   results=all.filter(x=>(!only||fav.has(x.k))&&(selected===tabs[0]||x.tags.has(selected))&&(!s||norm(x.w).includes(s)||norm(x.uz).includes(s)));
   const n=results.length,pages=Math.ceil(n/limit);
   page=Math.max(0,Math.min(pages-1,page));
   $('count').textContent=n+' ta so‘z va ibora';
   $('drill').disabled=!n;
   $('entries').innerHTML=results.slice(page*limit,(page+1)*limit).map(x=>vocab(x.w,x.uz,
     `<div class="ref-links">${[...x.links].map(([name,url])=>`<a href="${url}">${name} ↗</a>`).join('')}</div>`
   )).join('')||`<p class="empty">${only&&!fav.size?'Kerakli so‘z yonidagi xatcho‘pni bosing.':'Mos so‘z topilmadi.'}</p>`;
   $('pager').innerHTML=pages<=1?'':`<button ${!page?'disabled':''} aria-label="Oldingi sahifa">←</button><b>${page+1} / ${pages}</b><button ${page===pages-1?'disabled':''} aria-label="Keyingi sahifa">→</button>`;
   if(pages>1)[...$('pager').children].forEach((b,i)=>{if(i!==1)b.onclick=()=>{page+=i-1;render();$('count').scrollIntoView({block:'start'})}})
 }
 function change(){area.hidden=true;page=0;render()}
 filters(tabs,selected,s=>{selected=s;change()});
 $('savedOnly').onclick=()=>{only=!only;change()};
 document.addEventListener('favorites',render);search(change);
 function drill(){
   const pairs=results.map(x=>[x.w,x.uz]);
   const fallback=all.map(x=>[x.w,x.uz]);
   quiz(area,fromWords(pairs,5,fallback),res=>{
     activity(res.total,res.score);
     return ()=>{
       area.innerHTML=summary(res,res.percent>=70?'Ajoyib natija!':'Yana bir bor mashq qiling')+'<div class="row-btn"><button class="btn" id="more">Yana mashq qilish</button><button class="btn sec" id="back">Lug‘atga qaytish</button></div>';
       $('more').disabled=!results.length;$('more').onclick=drill;
       $('back').onclick=()=>{area.hidden=true;$('drill').focus()}
     }
   })
 }
 $('drill').onclick=drill;render();addEventListener('pageshow',render)
})();
