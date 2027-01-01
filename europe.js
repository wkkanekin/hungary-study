(() => {
  'use strict';
  const countries = [
    {id:'hu',name:'ハンガリー',code:'HUN',site:'/hungary.html'},
    {id:'de',name:'ドイツ',code:'DEU',site:'/germany/'},
    {id:'it',name:'イタリア',code:'ITA',site:'/italy/'},
    {id:'pl',name:'ポーランド',code:'POL',site:'/poland/'},
    {id:'cz',name:'チェコ',code:'CZE',site:'/czech/',dataProfiles:true},
    {id:'fr',name:'フランス',code:'FRA'},
    {id:'es',name:'スペイン',code:'ESP'},
    {id:'at',name:'オーストリア',code:'AUT'},
    {id:'ro',name:'ルーマニア',code:'ROU'}
  ];
  const findCountry = id => countries.find(c=>c.id===id);
  const get = async (url, format='json') => {
    const r=await fetch(url,{cache:'no-cache'}); if(!r.ok) throw Error(url+' '+r.status);return r[format]();
  };
  const el = (tag,cls,txt) => {const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
  const safeText = v=>Array.isArray(v)?v.join(' '):typeof v==='string'?v:'';
  const degree = text => /博士|Ph\.?D\.?|Doctorate/i.test(text)?'博士':/修士|Master|M\.(?:Sc|A|Eng)\.?|大学院/i.test(text)?'修士':/学士|Bachelor|B\.(?:Sc|A|Eng)\.?/i.test(text)?'学士':'その他・未記載';
  const absolute = (src,base) => {try{const u=new URL(src,location.origin+base);return u.origin===location.origin?u.pathname+u.search+u.hash:''}catch{return ''}};
  const fieldMap = {
    'hu:kaneko':'文系','hu:okada':'理系','hu:yuri':'理系','hu:tamami':'文系','hu:nana':'文系','hu:sakurako':'文理融合','hu:yukina':'理系','hu:kota':'文系','hu:souichiro':'理系',
    'de:riko-asahi':'文系','de:megumi-yamada':'文系','de:airi-kawakita':'理系','de:momo':'理系','de:aina':'理系','de:mizu':'理系','de:hiroki-oshio':'文系','de:sugimoto':'文系','de:hayato':'文理融合',
    'it:yuyuka':'文系','it:rio':'文理融合','it:saku':'文系','it:daisuke':'文系','pl:yuyuka':'文系','pl:riko':'文系','pl:akane':'文系','pl:sara':'文系','pl:nanako':'文系','pl:tomoki':'文系','pl:hirami':'文系','ro:akane':'文系','at:rina':'文系','cz:taro':'文系','cz:haruna':'文系','cz:asahi':'文系','fr:hiroya':'文理融合'
  };
  const fieldOf = s => s.field||fieldMap[s.country+':'+s.localId]||'その他・未記載';
  const workOf = v => {if(v===null||v===undefined||String(v).trim()==="")return "未記載";const t=String(v).trim();if(/^(?:なし|無|0(?:年)?|未経験|ありません)$/.test(t))return "なし";if(typeof v==="number"&&v>0||/[1-9１-９]|あり|就業|勤務|社会人/.test(t))return "あり";return "未記載"};
  const scholarshipOf = v => {if(v===true)return "あり";if(v===false)return "なし";const t=String(v??"").trim();if(!t||/^(?:未記載|不明|未回答|申請中|[-—])$/.test(t))return "未記載";if(/^(?:なし|無し|無|ない|未取得|ありません|no)(?:[。．.]|$)/i.test(t))return "なし";return "あり"};
  const valid = s => s.id && s.name && s.university;
  async function hungary(){
    const list=await get('/students.json');
    return list.filter(s=>s.enabled===true).map(s=>({
      id:'hu:'+s.id,localId:s.id,country:'hu',paused:s.paused===true,consultationStatus:s.consultationStatus||'',name:s.name,university:s.university,major:s.major,bio:s.bio||'',
      degree:degree([s.major,s.year].join(' ')),work:workOf(s.workYears),scholarship:scholarshipOf(s.stipendium?.has),photo:absolute(s.avatar||'','/'),url:'/hungary.html#student-'+encodeURIComponent(s.id),search:[s.region,s.course,s.bio,safeText(s.tags)].join(' ')
    })).filter(valid);
  }
  async function countryPage(c){
    const page=await get(c.site,'text');const doc=new DOMParser().parseFromString(page,'text/html');
    return [...doc.querySelectorAll('article.studentCard[id]')].filter(a=>!a.hidden&&a.getAttribute('aria-hidden')!=='true').map(a=>{
      const id=a.id.replace(/^(student-|zoom-)/,''),p=a.querySelector('.profileUniversity'),parts=p?[...p.childNodes].map(n=>n.textContent.trim()).filter(Boolean):[];
      const meta = [...a.querySelectorAll('dt')].map(dt=>[dt.textContent.trim(),dt.nextElementSibling?.textContent.trim()||'']);
      const value = re=>meta.find(([k])=>re.test(k))?.[1]||'';
      const university=parts[0]||value(/^大学(?:名)?$/);
      const major=parts.slice(1).join(' ')||value(/^専攻/);
      const info=a.querySelector('.profileText')?.textContent||'';
      return {id:(id==='yuyuka'&&['it','pl'].includes(c.id))?'shared:yuyuka':c.id+':'+id,localId:id,country:c.id,
        name:a.querySelector('h3')?.textContent.trim(),university,major,bio:info,paused:/相談休止中|受付休止中/.test(a.textContent),
        degree:degree([major,value(/現在の学年/),value(/^専攻/)].join(' ')),work:workOf(value(/社会人経験/)),scholarship:scholarshipOf(value(/奨学金/)),
        photo:absolute(a.querySelector('.avatar img')?.getAttribute('src')||'',c.site),
        url:c.site+'#'+a.id,search:info+' '+value(/^地域$/)};
    }).filter(valid);
  }
  async function otherStudents(){
    const data=await get('/data/europe-students.json');
    return data.filter(s=>s.enabled===true&&findCountry(s.country)&&(!findCountry(s.country).site||findCountry(s.country).dataProfiles)).map(s=>({
      id:s.personId||s.country+':'+s.id,localId:s.id,country:s.country,paused:s.paused===true,consultationStatus:s.consultationStatus||'',name:s.name,university:s.university,major:s.major,
      degree:degree([s.major,s.degree].join(' ')),work:workOf(s.fields?.['社会人経験']),scholarship:scholarshipOf(Object.entries(s.fields||{}).find(([k])=>/奨学金/.test(k))?.[1]),photo:s.photo?absolute(s.photo,'/'):'',url:s.url||(s.country==='cz'?'/czech/#student-'+encodeURIComponent(s.id):''),search:[safeText(s.tags),s.bio].join(' '),bio:s.bio||'',fields:s.fields||{},note:s.note||'',schoolUrl:s.schoolUrl||'',programUrl:s.programUrl||'',zoomBooking:s.zoomBooking||'',lineConsult:s.lineConsult===true,showZoomPending:s.showZoomPending===true
    })).filter(valid);
  }
  const uniJP={"Budapest University of Economics and Business":"ブダペスト商科大学","University of Debrecen":"デブレツェン大学","Budapest University of Technology and Economics":"ブダペスト工科経済大学","University of Pécs":"ペーチ大学","University of Szeged":"セゲド大学","Corvinus University of Budapest":"ブダペスト・コルヴィヌス大学","Eötvös Loránd University":"エトヴェシュ・ロラーンド大学","IU | University of Applied Sciences for International Students":"IU国際応用科学大学","Technical University of Hamburg":"ハンブルク工科大学","Universität Regensburg":"レーゲンスブルク大学","University of Bayreuth（バイロイト大学）":"バイロイト大学","Ostfalia Hochschule für angewandte Wissenschaften":"オストファリア応用科学大学","Ludwig-Maximilians-Universität München":"ミュンヘン大学（LMU）","Masaryk University マサリク大学":"マサリク大学","École Nationale Supérieure d’Architecture de Saint-Étienne":"サンテティエンヌ国立建築大学"},majorJP={"Tourism Management（修士）":"観光経営学（修士）","Computer Science（学士）":"コンピュータ科学（学士）","Physicist-Engineering（学士）":"物理工学（学士）","Social Work（学士）":"社会福祉学（学士）","Business Administration and Management（学士）":"経営管理学（学士）","Data Science in Business BA（学士）":"ビジネスデータ科学（学士）","Computer Science BSc（学士）":"コンピュータ科学（学士）","International Relations（学士）":"国際関係学（学士）","Computer Science Engineering / Software Engineering（学士）":"コンピュータ工学・ソフトウェア工学（学士）","Soziale Arbeit (B.A.)／社会福祉・社会教育 デュアル学士":"社会福祉・社会教育（デュアル学士）","Conflict Studies and Peacebuilding 修士課程":"紛争研究・平和構築（修士）","B.Sc. Engineering Science":"工学科学（学士）","B.Sc.Chemie":"化学（学士）","M.Sc. Global Food, Nutrition and Health":"国際食料・栄養・健康（修士）","Informatik im Praxisverbund（Bachelor of Science）":"情報科学（実践連携型学士）","M.Sc. Management Science（経済・経営）":"経営科学（修士）","M.A. Empirische Kulturwissenschaft und Europäische Ethnologie":"実証文化研究・ヨーロッパ民族学（修士）","Food and Planetary Health 修士課程":"食と地球の健康（修士）","International Relations and Public Diplomacy（修士・ダブルディグリー）":"国際関係学・公共外交（修士・ダブルディグリー）","Global Communication（学士）":"グローバルコミュニケーション（学士）","International Relations（修士）":"国際関係学（修士）","European Studies（学士）":"ヨーロッパ研究（学士）","Global Business, Finance and Governance（修士）":"国際ビジネス・金融・ガバナンス（修士）"};const jpU=v=>uniJP[v]||v,jpM=v=>majorJP[v]||v;
  let flags={};let rows=[];let failures=[];
  function flag(c){const img=el('img');img.src=flags[c]||'';img.alt='';return img}
  function counts(){
    const unique=new Set(rows.map(s=>s.id));
    const publishedCountries=new Set(rows.map(s=>s.country));
    document.querySelectorAll('[data-sponsor-network]').forEach(e=>{
      if(failures.length||!unique.size){e.textContent='欧州から広がる留学生ネットワーク';return}
      const count=el('span','sponsor-network-count',publishedCountries.size+'か国・'+unique.size+'名');
      count.style.color='#236bb0';count.style.whiteSpace='nowrap';
      e.replaceChildren('欧州',count,'から広がる留学生ネットワーク');
    });
    document.querySelectorAll('[data-total]').forEach(e=>e.textContent=failures.length?'一部取得できません':unique.size+'名');
    for(const c of countries){
      const n=new Set(rows.filter(s=>s.country===c.id).map(s=>s.id)).size;
      document.querySelectorAll('[data-count="'+c.id+'"]').forEach(e=>e.textContent=failures.includes(c.id)?'人数取得できません':n+'名'+(!c.site&&!n?'・掲載準備中':''));
      document.querySelectorAll('[data-filter-count="'+c.id+'"]').forEach(e=>e.textContent=failures.includes(c.id)?'—':n+'名');
    }
  }
  function uniqueMapStudents(list){return [...new Map(list.map(s=>[s.id,s])).values()]}
  function groupCityCampuses(entries){
    const groups=new Map();
    for(const entry of entries){
      const key=entry.school.members[0].split(':')[0]+':'+entry.school.city;
      if(!groups.has(key))groups.set(key,{city:entry.school.city,entries:[]});
      groups.get(key).entries.push(entry);
    }
    return [...groups.values()];
  }
  async function drawMap(){
    const container=document.getElementById('europe-map');if(!container||!window.L)return;
    const map=L.map(container,{zoomControl:true,zoomSnap:0.25,zoomDelta:0.75,scrollWheelZoom:false,attributionControl:false,worldCopyJump:false});
    const geo=await get('/data/europe-map.json');
    const layer=L.geoJSON(geo,{style:f=>{const c=countries.find(x=>x.code===f.properties.code);return {color:'#9eb0bd',weight:1,fillColor:c?(c.site?'#326a9d':'#e7bd5a'):'#f3f5f3',fillOpacity:1}},onEachFeature:(f,l)=>{
      const c=countries.find(x=>x.code===f.properties.code);if(!c)return;
      const label=el('div');label.append(el('strong','',c.name));if(c.site){const link=el('a','','国別留学ラボを見る');link.href=c.site;label.append(link)}
      const students=el('a','','現役留学生一覧');students.href='/students.html?country='+c.id;label.append(students);l.bindPopup(label);l.bindTooltip(c.name);
      l.on('mouseover',()=>l.setStyle({weight:2,color:'#133e6b'}));l.on('mouseout',()=>layer.resetStyle(l));
    }}).addTo(map);
    const schools=await get('/data/europe-universities.json');
    const entries=schools.map(school=>({school,students:uniqueMapStudents(rows.filter(s=>school.members.includes(s.country+':'+s.localId)))})).filter(entry=>entry.students.length);
    const pins=entries.map(e=>[e.school.lat,e.school.lon]);
    const markerLayer=L.layerGroup().addTo(map);
    function addStudentLink(parent,s){
      const label=s.name.replace(/[（(]([1-9][0-9])歳[）)]/g,(_,age)=>'（'+Math.floor(Number(age)/10)*10+'代）');
      const a=el('a','',label);a.href=s.url||'/students.html?country='+s.country+'&q='+encodeURIComponent(s.name);
      const uni=el('small','',s.university||'');Object.assign(uni.style,{display:'block',fontSize:'12px',lineHeight:'1.5',color:'#52677b',marginTop:'3px',whiteSpace:'normal'});
      a.append(uni);Object.assign(a.style,{display:'block',padding:'8px 0'});parent.append(a);
    }
    function renderPins(){
      markerLayer.clearLayers();
      const groups=groupCityCampuses(entries);
      for(const group of groups){
        const people=uniqueMapStudents(group.entries.flatMap(e=>e.students)),combined=group.entries.length>1;
        const title=group.city+'：'+people.length+'名';
        const popup=el('div');
        popup.append(el('strong','',title),el('div','',group.entries.length+'大学・都市別の掲載学生数'));
        popup.append(el('small','','人数は掲載中の学生数です。相談準備中・休止中の方も含み、同じピン内で重複する学生は1名と数えます。'));
        for(const entry of group.entries){
          popup.append(el('h4','',jpU(entry.school.name)+'（'+entry.students.length+'名）'));
          for(const s of entry.students)addStudentLink(popup,s);
        }
        const icon=L.divIcon({className:'campus-icon'+(combined?' campus-cluster':''),html:'<div class="university-marker"><b>'+people.length+'</b></div>',iconSize:[22,22],iconAnchor:[11,22],popupAnchor:[0,-20]});
        const position=[group.entries[0].school.lat,group.entries[0].school.lon];
        L.marker(position,{icon,title,alt:title}).bindPopup(popup,{maxHeight:320}).bindTooltip(title).addTo(markerLayer);
      }
    }
    const bounds=L.latLngBounds(pins.length?pins:[[43,4],[54,24]]);
    bounds.extend([41,-2]);bounds.extend([55,24]);
    const fit=()=>{map.invalidateSize();map.fitBounds(bounds,{padding:[20,20]});renderPins()};fit();
    window.addEventListener('resize',fit);
  }
  function setupSearch(){
    const grid=document.getElementById('student-grid');if(!grid)return;
    const q=document.getElementById('student-q'),u=document.getElementById('student-university'),d=document.getElementById('student-degree'),f=document.getElementById('student-field'),w=document.getElementById('student-work'),sh=document.getElementById('student-scholarship'),status=document.getElementById('result-status');
    const params=new URLSearchParams(location.search);let country=findCountry(params.get('country'))?params.get('country'):'';
    q.value=params.get('q')||'';d.value=params.get('degree')||'';f.value=params.get('field')||'';w.value=params.get('work')||'';sh.value=params.get('scholarship')||'';
    const choices=()=>{const chosen=u.value;u.replaceChildren(el('option','','すべての大学'));u.firstChild.value='';[...new Set(rows.filter(s=>!country||s.country===country).map(s=>s.university))].sort((a,b)=>a.localeCompare(b,'ja')).forEach(v=>{const opt=el('option','',v);opt.value=v;u.append(opt)});u.value=[...u.options].some(o=>o.value===chosen)?chosen:''};
    function render(){
      const terms=q.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
      const matches=rows.filter(s=>(!country||s.country===country)&&(!u.value||s.university===u.value)&&(!d.value||s.degree===d.value)&&(!f.value||fieldOf(s)===f.value||(['文系','理系'].includes(f.value)&&fieldOf(s)==='文理融合'))&&(!w.value||s.work===w.value)&&(!sh.value||s.scholarship===sh.value)&&terms.every(t=>[s.name,s.university,s.major,s.search,findCountry(s.country).name].join(' ').toLocaleLowerCase().includes(t)));
      const groups=new Map();for(const s of matches){if(!groups.has(s.id))groups.set(s.id,[]);groups.get(s.id).push(s)}
      grid.replaceChildren();status.textContent=groups.size+'名の現役留学生'+(failures.length?'（一部情報の取得に失敗しました）':'');
      if(!groups.size){const empty=el('div','student-empty');empty.append(el('h3','',country&&!findCountry(country).site&&!rows.some(s=>s.country===country)?'プロフィール掲載準備中です':'該当する現役留学生がいません'),el('p','','条件を変更するか、他の国の現役留学生一覧をご覧ください。'));grid.append(empty)}
      for(const group of groups.values()){
        const s=group[0],card=el('article','student-card'),top=el('div','student-card-top'),details=el('div'),locationLine=el('div','student-country');
        const image=s.photo?el('img','avatar'):el('div','avatar-fallback',s.name.slice(0,1));if(s.photo){image.src=s.photo;image.alt='';image.loading='lazy';image.onerror=()=>image.replaceWith(el('div','avatar-fallback',s.name.slice(0,1)))}
        for(const a of group){if(flags[a.country])locationLine.append(flag(a.country));locationLine.append(document.createTextNode(findCountry(a.country).name+' '))}
        details.append(locationLine,el('h3','',s.name));top.append(image,details);card.append(top);
        for(const a of group){card.append(el('p','student-university',a.university),el('p','student-major',a.major||'専攻情報はプロフィールをご確認ください。'),el('p','student-category',a.degree+' ・ '+fieldOf(a)+' ・ 社会人経験：'+a.work+' ・ 奨学金：'+a.scholarship))}
        const actions=el('div','profile-actions');
        for(const a of group){if(a.url){const link=el('a','btn primary',group.length>1?findCountry(a.country).name+'のプロフィール':'プロフィールを見る');link.href=a.url;actions.append(link);if(a.paused){actions.append(el('small','student-status',a.consultationStatus||'相談休止中'))}}else if(a.bio){const det=el('details');det.append(el('summary','','プロフィールを見る'));
          const dl=el('dl','student-fields');for(const [key,val] of Object.entries(a.fields||{})){dl.append(el('dt','',key),el('dd','',val))}
          det.append(dl);for(const paragraph of a.showZoomPending?a.bio.split(/\n+/):[a.bio])det.append(el('p','',paragraph));if(params.get('q')&&terms.length&&matches.length===1)det.open=true;
          for(const [label,url] of [['大学公式サイト',a.schoolUrl],['専攻公式サイト',a.programUrl],['noteを読む',a.note]]){if(url&&/^https:\/\//.test(url)){const link=el('a','student-link',label);link.href=url;link.rel='noopener noreferrer';link.target='_blank';det.append(link)}}
          actions.append(det);
          const bookings=el('div','student-booking-actions lab-consult-actions');
          for(const [label,url,icon] of [['Zoom相談',/^https:\/\/calendly\.com\/hungarystudy-info\//.test(a.zoomBooking||'')?a.zoomBooking:'','zoom'],['LINE相談',a.lineConsult?'/europe-line.html?country='+encodeURIComponent(a.country)+'&student='+encodeURIComponent(a.localId):'','line']]){
            if(!url)continue;const link=el('a','btn '+(icon==='line'?'outline':'primary')+' lab-consult-button lab-consult-'+icon),image=el('img','booking-brand');image.src='/images/brand/'+icon+'.svg';image.alt='';image.width=24;image.height=24;link.append(image,document.createTextNode(label));link.href=url;if(icon==='zoom'){link.target='_blank';link.rel='noopener noreferrer'}bookings.append(link)
          }
          if(a.showZoomPending&&!a.zoomBooking){const pending=el('button','btn primary lab-consult-button lab-consult-zoom');pending.type='button';pending.disabled=true;pending.setAttribute('aria-label','Zoom相談（準備中）');const icon=el('img','booking-brand');icon.src='/images/brand/zoom.svg';icon.alt='';icon.width=24;icon.height=24;pending.append(icon,document.createTextNode('Zoom相談'));bookings.prepend(pending);bookings.append(el('p','lab-consult-note','Zoom相談は準備中です。'))}if(bookings.children.length)det.append(bookings);else if(a.consultationStatus==='相談準備中'){actions.append(el('small','student-status','相談準備中'))}else actions.append(el('p','student-status','相談受付準備中'))}}
        card.append(actions);if(s.bio)card.append(el('p','pickup-preview-bio',s.bio.trim().replace(/^プロフィール\s*/,'')));grid.append(card);
      }
      for(const a of document.querySelectorAll('[data-filter]')){a.classList.toggle('active',a.dataset.filter===country);if(a.dataset.filter===country)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')}
    }
    document.querySelectorAll('[data-filter]').forEach(a=>a.addEventListener('click',ev=>{if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey)return;ev.preventDefault();country=a.dataset.filter;const p=new URLSearchParams();if(country)p.set('country',country);if(q.value)p.set('q',q.value);if(d.value)p.set('degree',d.value);if(f.value)p.set('field',f.value);if(w.value)p.set('work',w.value);if(sh.value)p.set('scholarship',sh.value);history.replaceState(null,'','/students.html'+(p.size?'?'+p:''));choices();render()}));
    q.addEventListener('input',render);u.addEventListener('change',render);d.addEventListener('change',render);f.addEventListener('change',render);w.addEventListener('change',render);sh.addEventListener('change',render);
    document.getElementById('student-search').addEventListener('submit',e=>{e.preventDefault();render()});
    document.getElementById('student-search').addEventListener('reset',()=>setTimeout(()=>{country='';choices();render();history.replaceState(null,'','/students.html')},0));
    choices();render();
  }
function pickup(){const grid=document.getElementById('daily-pickup-grid');if(!grid)return;const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());let seed=2166136261;for(const ch of date)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};const pool=rows.filter(s=>!s.paused&&(s.url||s.zoomBooking||s.lineConsult)).sort((a,b)=>(a.country+':'+a.localId).localeCompare(b.country+':'+b.localId));for(let i=pool.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}const chosen=[];for(const distinct of [true,false])for(const s of pool){if(chosen.length>=3)break;if(chosen.some(a=>a.id===s.id)||distinct&&chosen.some(a=>a.country===s.country))continue;chosen.push(s)}grid.replaceChildren();for(const s of chosen){const card=el('a','daily-pickup-card');card.href=s.url||'/students.html?country='+s.country+'&q='+encodeURIComponent(s.name);const image=el('img','daily-photo');image.alt=s.name;image.loading='lazy';image.width=64;image.height=64;if(s.photo){image.src=s.photo;card.append(image)}else{card.append(el('span','daily-photo daily-placeholder',''))}const info=el('div','daily-info'),country=el('p','daily-country');if(flags[s.country])country.append(flag(s.country));country.append(document.createTextNode(findCountry(s.country).name));info.append(country,el('h3','',s.name),el('p','daily-university',s.university),el('p','daily-major',s.major));const arrow=el('span','daily-chevron','›');arrow.setAttribute('aria-hidden','true');card.append(info,arrow);if(s.bio){const bio=el('p','daily-bio',s.bio.trim().replace(/^プロフィール\s*/,''));card.append(bio)}grid.append(card)}const total=document.getElementById('daily-total');if(total)total.textContent=failures.length?'現役生を見る':'現役生を見る（全'+new Set(rows.map(s=>s.id)).size+'名）';if(!chosen.length)grid.textContent='現在、プロフィールを準備中です。';} 
  async function init(){
    const jobs=[['hu',hungary()],...countries.filter(c=>c.site&&c.id!=='hu'&&!c.dataProfiles).map(c=>[c.id,countryPage(c)]),['new',otherStudents()]];
    const results=await Promise.allSettled([get('/data/europe-flags.json'),...jobs.map(j=>j[1])]);
    if(results[0].status==='fulfilled')flags=results[0].value;
    for(let i=0;i<jobs.length;i++){const r=results[i+1];if(r.status==='fulfilled')rows.push(...r.value);else if(jobs[i][0]==='new')failures.push('cz','fr','es','at');else failures.push(jobs[i][0])}
    for(const s of rows){s.search=[s.search,s.university,s.major].join(' ');s.originalUniversity=s.university;s.originalMajor=s.major;s.university=jpU(s.university);s.major=jpM(s.major)}counts();setupSearch();pickup();
    drawMap().catch(()=>{const e=document.getElementById("europe-map");if(e)e.textContent="地図を読み込めませんでした。下の国別一覧をご利用ください。"});
  }
  init().catch(console.error);
})();
