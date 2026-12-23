(async()=>{
 const selector=document.getElementById('archive-month'),list=document.getElementById('archive-list'),status=document.getElementById('archive-status');
 try{
  const r=await fetch('/data/news-archive.json',{cache:'no-cache'});if(!r.ok)throw Error('unavailable');
  const rows=await r.json();const months=[...new Set(rows.map(i=>i.date.slice(0,7)))].sort().reverse();
  for(const month of months){const o=document.createElement('option');o.value=month;o.textContent=month.replace('-','年')+'月';selector.append(o)}
  const render=()=>{list.replaceChildren();const month=selector.value;const matching=rows.filter(i=>i.date.startsWith(month));status.textContent=matching.length+'件のお知らせ';
   for(const row of matching){const li=document.createElement('li'),time=document.createElement('time'),a=document.createElement('a');time.dateTime=row.date;time.textContent=row.date+'　'+(row.country?row.country+'｜':'')+row.type;a.href=row.href;a.textContent=row.title;if(!a.href.startsWith(location.origin+'/')){a.target='_blank';a.rel='noopener noreferrer'}li.append(time,a);list.append(li)}};
  selector.addEventListener('change',render);render();
 }catch(e){status.textContent='アーカイブを読み込めませんでした。時間をおいて再度お試しください。'}
})();
