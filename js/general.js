(()=>{
 const {$,esc,get,set,icon,levels,level,norm,clock,filters,search}=Course;
 let active=levels.includes(level())?level():'A1';
 function render(){
   const query=norm($('q').value),records=get('nh_lessons',{}),history=get('nh_watch',{});
   const pool=NH.catalog.filter(d=>d.id<=120&&(query||d.level===active));
   const list=pool.filter(d=>(!$('unfinished').checked||!records[d.id]?.done)&&(!query||(/^\d+$/.test(query)?Number(query)===Course.num(d):norm([d.title,d.form,d.level,d.rule,...d.words.flat()].join(' ')).includes(query))));
   const all=pool.filter(d=>records[d.id]?.done).length;
   $('trackLabel').textContent=`${query?'Barcha darajalar':active} · ${all}/${pool.length} dars tugallandi`;
   $('trackFill').style.width=100*all/pool.length+'%';
   $('count').textContent=(query?'Barcha darajalarda topildi · ':'')+list.length+' ta dars';
   $('list').innerHTML=list.map(({id,title,duration,level})=>{
     const prev=records[id],status=history[id],passed=prev?.done,part=status?.seen>0;
     return `<a class="course-row${passed?' done':''}" href="lesson.html?n=${id}"><span class="number">${passed?icon('check'):String(Course.num({id})).padStart(2,'0')}</span><span><b>${esc(title)}</b><small>${level} &nbsp;·&nbsp; ${clock(duration)} ${passed?' · '+prev.best+'%':status?.failed?' · Takrorlash':status?.unlocked?' · Testga tayyor':part?' · Davom ettirish':''}</small></span>${icon(passed?'replay':'play')}</a>`
   }).join('')||`<p class="empty">${query?'Mos mavzu topilmadi. Boshqa so‘z yozing.':'Bu darajadagi barcha darslar tugallandi.'}</p>`;
 }
 filters(levels,active,s=>{
   active=s;if(!NH.path?.person()&&!NH.path?.result())set('nh_level',s);$('q').value='';$('q').closest('.search').classList.remove('has');
   try{history.replaceState({},'','?level='+s)}catch{}
   render()
 });
 search(render);$('unfinished').onchange=render;render();addEventListener('pageshow',render)
})();
