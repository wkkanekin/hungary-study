(() => {
  'use strict';
  const countries={HU:['🇭🇺','ハンガリー'],DE:['🇩🇪','ドイツ'],IT:['🇮🇹','イタリア'],PL:['🇵🇱','ポーランド'],CZ:['🇨🇿','チェコ'],FR:['🇫🇷','フランス'],AT:['🇦🇹','オーストリア'],RO:['🇷🇴','ルーマニア'],ES:['🇪🇸','スペイン']};
  const majors={1:'教育学',2:'人文科学・言語',3:'社会科学・国際関係',4:'経済・経営・法学',5:'自然科学・数学・統計',6:'情報科学・IT',7:'工学・建築',8:'農学・環境',9:'保健・福祉',10:'サービス・観光'};
  const humanities=[1,2,3,4,10],science=[5,6,7,8,9];
  const $=id=>document.getElementById('ur-'+id);
  const create=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el;};
  const normalize=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').replace(/\s+/g,' ').trim();
  const exact=s=>normalize(s).replace(/[^\p{L}\p{N}]/gu,'');
  const dash='—', pageSize=25;
  let rows=[], members=new Map(), page=0, matches=[], loaded=false, flags={};
  for(const [c,[flag,name]] of Object.entries(countries)){$('country').append(new Option(name,c));}
  function majorOptions(){
    const old=$('major').value;const t=$('track').value,allowed=t==='human'?humanities:t==='science'?science:Object.keys(majors).map(Number);
    $('major').replaceChildren(new Option('すべての分野',''));
    for(const i of allowed)$('major').append(new Option(majors[i],i));
    if(allowed.includes(Number(old)))$('major').value=old;
  }
  majorOptions();
  function link(text,url,cls,external=false){const a=create('a',cls,text);a.href=url;if(external){a.target='_blank';a.rel='noopener noreferrer';}return a;}
  function validUrl(s){try {return ['http:','https:'].includes(new URL(s).protocol);}catch{return false;}}
  async function get(url,type='json'){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error(url);return type==='text'?r.text():r.json();}
  function student(c,id,name,university,paused,url){return {key:c.toLowerCase()+':'+id,c,name,university,paused,url};}
  async function loadStudents(){
    const sources=[
      get('/students.json').then(a=>a.filter(s=>s.enabled===true).map(s=>student('HU',s.id,s.name,s.university,s.paused===true||/相談準備中|相談休止中/.test(s.consultationStatus||s.meeting||''),'/hungary.html#student-'+encodeURIComponent(s.id)))),
      get('/data/europe-students.json').then(a=>a.filter(s=>s.enabled===true).map(s=>student(s.country.toUpperCase(),s.id,s.name,s.university,s.paused===true||(!s.zoomBooking&&!s.lineConsult),'/students.html?country='+encodeURIComponent(s.country)+'&q='+encodeURIComponent(s.name)))),
      ...Object.entries({DE:'/germany/',IT:'/italy/',PL:'/poland/'}).map(async ([c,path])=>{
        const doc=new DOMParser().parseFromString(await get(path,'text'),'text/html');
        return [...doc.querySelectorAll('article.studentCard[id]')].filter(a=>!a.hidden&&a.getAttribute('aria-hidden')!=='true').map(a=>{
          const p=a.querySelector('.profileUniversity'),u=p?[...p.childNodes].map(n=>n.textContent.trim()).find(Boolean):'';
          if(!u||/留学経験|卒業済/.test(u))return null;
          return student(c,a.id.replace(/^(student-|zoom-)/,''),a.querySelector('h3')?.textContent.trim()||'',u,/相談休止中|受付休止中|相談準備中/.test(a.textContent),path+'#'+a.id);
        }).filter(Boolean);
      })];
    const [mapResult,...statuses]=await Promise.allSettled([get('/data/europe-universities.json'),...sources]);
    const all=statuses.flatMap(r=>r.status==='fulfilled'?r.value:[]), schoolMap=mapResult.status==='fulfilled'?mapResult.value:[];
    const byKey=new Map(all.map(s=>[s.key,s]));
    for(const r of rows){
      const found=new Map();
      const aliases=[r.school,r.en,r.local,r.ja].map(exact).filter(Boolean);
      for(const s of schoolMap){
        if(!aliases.includes(exact(s.name))||!s.members.some(k=>k.startsWith(r.c.toLowerCase()+':')))continue;
        for(const key of s.members){const p=byKey.get(key);if(p&&p.c===r.c)found.set(key,p);}
      }
      for(const s of all)if(s.c===r.c&&aliases.includes(exact(s.university)))found.set(s.key,s);
      if(found.size)members.set(r.id,[...found.values()].sort((a,b)=>Number(a.paused)-Number(b.paused)));
    }
    if(statuses.some(r=>r.status==='rejected')||mapResult.status==='rejected')$('student-status').textContent='一部の現役生情報を取得できませんでした。';
    loaded=true;render(false);
  }
  const rank=(r,f)=>r.r[f]||[null,null];
  const fmt=n=>n==null?dash:n.toLocaleString('ja-JP')+'位';
  function def(dl,label,value){const div=create('div');div.append(create('dt','',label),create('dd','',value||dash));dl.append(div);}
  function makeRow(r){
    const f=$('field').value,rr=rank(r,f),article=create('article','ur-row'),ranks=create('div','ur-ranks');
    for(const [label,n] of [['世界順位',rr[0]],['国内順位',rr[1]]]){const box=create('div','ur-rank');box.append(create('small','',label),create('strong','',fmt(n)));ranks.append(box);}
    const title=create('div','ur-name'),country=countries[r.c];
    const countryLabel=create('p','ur-country');if(flags[r.c.toLowerCase()]){const icon=create('img','ur-flag');icon.src=flags[r.c.toLowerCase()];icon.alt='';countryLabel.append(icon);}countryLabel.append(country[1]);title.append(countryLabel,create('h3','',r.ja||r.en||dash),create('p','ur-en',r.ja?r.en||dash:dash));
    if(!r.ja){title.querySelector('h3').textContent=r.en||dash;title.querySelector('.ur-en').textContent='日本語名：'+dash;}
    const dl=create('dl','ur-detail');
    def(dl,'主なキャンパス所在地',r.cityJa||r.city);
    const levels=r.levels.map(l=>l==='b'?'学士':'修士');
    def(dl,'課程（在籍実績）',levels.join('・'));
    const currentDegree=$('degree').value,fs=[...new Set(currentDegree?r[currentDegree]:[...r.b,...r.m])];
    const majorText=fs.map(n=>majors[n]).filter(Boolean);
    def(dl,'学部・専攻分野（在籍実績）',majorText.slice(0,3).join('・')||dash);
    if(majorText.length>3){const det=create('details');det.append(create('summary','','全'+majorText.length+'分野を見る'),create('div','',majorText.join('・')));dl.append(det);}
    if(r.campuses){const det=create('details');det.append(create('summary','','その他の拠点'),create('div','',r.campuses.replace(/;/g,'・')));dl.append(det);}
    const actions=create('div','ur-actions');
    if(validUrl(r.url))actions.append(link('大学公式サイト ↗',r.url,'ur-official',true));else actions.append(create('span','ur-small',dash));
    const people=members.get(r.id)||[];
    if(people.length){
      const available=people.filter(s=>!s.paused);
      actions.append(create('p','ur-student-title','現役留学生 '+people.length+'名'));
      const first=available[0]||people[0];
      actions.append(link(available.length?'現役生に相談する':'現役生プロフィール',first.url,'ur-student-link'+(available.length?'':' profile')));
      if(people.length>1){
        const more=create('details','ur-student-links');more.append(create('summary','','現役生一覧（'+people.length+'名）'));
        const ul=create('ul');for(const s of people){const li=create('li');li.append(link(s.name+(s.paused?'（相談準備・休止中）':''),s.url,''));ul.append(li);}more.append(ul);actions.append(more);
      }else if(!available.length)actions.append(create('small','ur-small','相談準備・休止中'));
    }
    article.append(ranks,title,dl,actions);return article;
  }
  function render(reset=true){
    if(reset)page=0;
    const q=normalize($('q').value).split(/\s+/).filter(Boolean),c=$('country').value,deg=$('degree').value,t=$('track').value,m=Number($('major').value),f=$('field').value;
    const sorted=$('sort').value,only=$('ranked').checked,onlyStudent=$('student').checked;
    matches=rows.filter(r=>{
      const fs=deg?r[deg]:[...r.b,...r.m],candidate=[r.ja,r.en,r.local,r.cityJa,r.city,r.campuses,countries[r.c][1],...fs.map(n=>majors[n])].map(normalize).join(' ');
      return (!c||r.c===c)&&(!deg||r.levels.includes(deg))&&(!m||fs.includes(m))&&(!t||(t==='human'?humanities:science).some(n=>fs.includes(n)))&&(!only||rank(r,f)[0]!=null)&&(!onlyStudent||members.has(r.id))&&q.every(word=>candidate.includes(word));
    });
    const val=(r,i)=>rank(r,f)[i]??Infinity;
    matches.sort((a,b)=>sorted==='name'?(a.en||a.ja).localeCompare(b.en||b.ja):((sorted==='domestic'?val(a,1)-val(b,1):val(a,0)-val(b,0))||val(a,0)-val(b,0)||(a.en||a.ja).localeCompare(b.en||b.ja)));
    const total=matches.length,max=Math.max(1,Math.ceil(total/pageSize));page=Math.min(page,max-1);
    $('count').textContent=total.toLocaleString('ja-JP')+'校'+(total?' ／ '+(page*pageSize+1)+'〜'+Math.min(total,(page+1)*pageSize)+'校を表示':'');
    $('list').replaceChildren(...matches.slice(page*pageSize,(page+1)*pageSize).map(makeRow));
    if(!total)$('list').append(create('div','ur-empty',onlyStudent&&!loaded?'現役生情報を読み込み中です。':'条件に該当する大学がありません。条件を変更してください。'));
    const prev=create('button','','前へ'),next=create('button','','次へ');prev.type=next.type='button';prev.disabled=page===0;next.disabled=page>=max-1;
    prev.onclick=()=>{page--;render(false);};next.onclick=()=>{page++;render(false);};
    $('pagination').replaceChildren(...(max>1?[prev,create('span','',(page+1)+' / '+max+'ページ'),next]:[]));
  }
  $('search').addEventListener('submit',e=>{e.preventDefault();render();});
  $('q').addEventListener('input',()=>render());
  for(const id of ['country','degree','track','major','field','sort','ranked','student'])$(id).addEventListener('change',()=>{if(id==='track')majorOptions();if(id==='field')$('ranked').checked=$(id).value!=='0';render();});
  $('reset').onclick=()=>{$('search').reset();majorOptions();render();};
  const params=new URLSearchParams(location.search);if(countries[params.get('country')?.toUpperCase()])$('country').value=params.get('country').toUpperCase();if(params.get('q'))$('q').value=params.get('q');
  Promise.all([get('/data/europe-university-rankings.json'),get('/data/europe-flags.json').catch(()=>({}))]).then(([data,flagData])=>{rows=data;flags=flagData;const container=document.querySelector('.ur-countries');container.replaceChildren(...Object.entries(countries).map(([c,[,name]])=>{const item=create('span','ur-country-item');if(flags[c.toLowerCase()]){const img=create('img','ur-flag');img.src=flags[c.toLowerCase()];img.alt='';item.append(img);}item.append(name);return item;}));render();return loadStudents();}).catch(e=>{$('count').textContent='大学情報を読み込めませんでした。再読み込みしてください。';console.error(e);});
})();
