(()=>{
'use strict';
const form=document.getElementById('arrivalForm'),groups=document.getElementById('lineStudentGroups'),nav=document.getElementById('lineCountryNav'),loadStatus=document.getElementById('lineLoadStatus'),notice=document.getElementById('lineSelectionNotice'),status=document.getElementById('lineFormStatus');
const labels={hu:'ハンガリー',de:'ドイツ',it:'イタリア',pl:'ポーランド',cz:'チェコ',fr:'フランス',es:'スペイン',at:'オーストリア',ro:'ルーマニア'};
const recipients={hu:'info@hungarystudy.org',de:'germany.info@hungarystudy.org',it:'italy.info@hungarystudy.org',pl:'poland.info@hungarystudy.org'};
const multi=new Set(['hu','it','pl']),prices={trial:[0,5000,9000,12000],standard:[0,15000,27000,36000]},fmt=new Intl.NumberFormat('ja-JP',{style:'currency',currency:'JPY'});
const params=new URLSearchParams(location.search),requestedCountry=params.get('country'),requestedId=params.get('student');
const get=async(p,format='json')=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(p);return r[format]()};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const huIds={'ソウイチロウ':'souichiro','コウタ':'kota','カネコ':'kaneko','ユキナ':'yukina','サクラコ':'sakurako','ユリ':'yuri','ユウゴ':'okada','ナナ':'nana','タマミ':'tamami'};
const pathByCountry={hu:'/arrival-support.html',it:'/italy/arrival-support.html',pl:'/poland/arrival-support.html'};
async function oldChoices(country){
 const path=pathByCountry[country],doc=new DOMParser().parseFromString(await get(path,'text'),'text/html');
 const hu=country==='hu'?await get('/students.json'):null;
 return [...doc.querySelectorAll('input[name="students"]:not([disabled])')].map(input=>{
  const id=input.dataset.student||(country==='hu'?huIds[input.value.split('（')[0]]:null);
  const s=hu?.find(x=>x.id===id&&x.enabled===true&&!x.paused);if(country==='hu'&&!s||!id)return null;
  const src=s?.avatar||input.closest('label')?.querySelector('img')?.getAttribute('src');
  return {country,id,name:input.value,photo:src?new URL(src,location.origin+path).href:'',profile:country==='hu'?'/hungary.html#student-'+id:'/'+({it:'italy',pl:'poland'})[country]+'/#'+(country==='pl'&&['riko','hirami'].includes(id)?'zoom-':'student-')+id};
 }).filter(Boolean);
}
function german(){if(!Array.isArray(window.GERMANY_STUDENTS))throw Error('germany');return window.GERMANY_STUDENTS.filter(s=>s.enabled!==false&&s.consultationAvailable!==false).map(s=>({country:'de',id:s.id,name:s.name+'（'+s.university+'）',photo:'/germany/images/'+s.photo,profile:'/germany/#student-'+s.id}))}
async function newer(){return (await get('/data/europe-students.json')).filter(s=>s.enabled===true&&labels[s.country]&&((!s.paused&&s.lineConsult===true)||['at','ro'].includes(s.country))).map(s=>({country:s.country,id:s.id,name:s.name+'（'+s.university+'）',available:!s.paused&&s.lineConsult===true,photo:s.photo,profile:'/students.html?country='+s.country+'&q='+encodeURIComponent(s.name)}))}
let choices=[],selectedCountry='';
const selected=()=>choices.filter(item=>item.input.checked);
function details(){const list=selected(),plan=form.querySelector('[name=linePlan]:checked');const pickup=list[0]?.country==='hu'?form.querySelector('[name=pickup]:checked'):null;const linePrice=window.labOffer.price(prices[plan.dataset.plan][list.length]),pickupPrice=Number(pickup?.dataset.price||0);return {list,plan,pickup,linePrice,pickupPrice,total:linePrice+pickupPrice}}
function refresh(){const {list,plan,total}=details();selectedCountry=list[0]?.country||'';document.getElementById('linePickup').hidden=selectedCountry!=='hu';if(selectedCountry!=='hu')form.querySelector('[name=pickup][data-price="0"]').checked=true;document.getElementById('arrivalSelectedSummary').textContent=list.length?'選択中：'+plan.value+'／'+list.map(s=>labels[s.country]+' '+s.name).join('、'):'選択中：なし';document.getElementById('arrivalTotalAmount').textContent=fmt.format(total);document.getElementById('lineRecipient').textContent=selectedCountry?'申込先：'+(recipients[selectedCountry]||'info@hungarystudy.org'):'';form.elements.lineId.required=!selectedCountry||['hu','de','it','pl'].includes(selectedCountry);form.querySelector('[data-line-id-label]').textContent=form.elements.lineId.required?'LINE ID（必須）':'LINE ID（任意）';form.querySelectorAll('button[type=submit]').forEach(b=>b.disabled=!list.length);for(const s of choices)s.card.classList.toggle('selected',s.input.checked)}
function choose(e){const s=choices.find(x=>x.input===e.target);if(!s){refresh();return}notice.textContent='';if(s.input.checked){const other=selected().filter(x=>x.country!==s.country);if(other.length){s.input.checked=false;notice.textContent='国別運営窓口で受付するため、別の国は現在の選択を解除してからお選びください。'}else if(selected().length>(multi.has(s.country)?3:1)){s.input.checked=false;notice.textContent=multi.has(s.country)?'最大3名まで選択できます。':'この国は1名ずつお申し込みください。'}}refresh()}
form.addEventListener('change',choose);window.addEventListener('pageshow',refresh);
form.addEventListener('submit',e=>{e.preventDefault();const {list,plan,total,pickup,linePrice,pickupPrice}=details();if(!list.length)return;const country=list[0].country;if(list.some(s=>s.country!==country)||list.length>(multi.has(country)?3:1))return;const d=new FormData(form),v=k=>String(d.get(k)||'').trim()||'未入力',recipient=recipients[country]||'info@hungarystudy.org',subject='【申込】'+labels[country]+'留学ラボ 現役生LINE相談 '+v('name'),body=['【現役生LINE相談のお申込み】','対象国：'+labels[country],'お名前：'+v('name'),'メール：'+v('email'),'LINE表示名：'+v('lineName'),'LINE ID：'+v('lineId'),'進学予定大学・志望大学：'+v('university'),'志望学部・専攻・分野：'+v('major'),'','依頼したい現役生：',...list.map(s=>'・'+s.name),'','LINE相談プラン：'+plan.value,...window.labOffer.note(),...(country==='hu'?['空港ピックアップ：'+(pickup?.value||'希望しない'),'LINE相談料金：'+fmt.format(linePrice),'空港ピックアップ料金：'+fmt.format(pickupPrice)]:[]),'合計金額：'+fmt.format(total),'','相談・依頼したい内容：',v('message')].join('\n');status.textContent='メール作成画面で内容をご確認の上、送信してください。';if(e.submitter?.value==='gmail')window.open('https://mail.google.com/mail/?'+new URLSearchParams({view:'cm',fs:'1',to:recipient,su:subject,body}),'_blank','noopener,noreferrer');else location.href='mailto:'+recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)});
(async()=>{
 const flagData=get('/data/europe-flags.json').catch(()=>({}));
 const jobs=[oldChoices('hu'),Promise.resolve().then(german),oldChoices('it'),oldChoices('pl'),newer()],result=await Promise.allSettled(jobs),rows=result.flatMap(x=>x.status==='fulfilled'?x.value:[]),fail=result.some(x=>x.status==='rejected');
 const flags=await flagData;
 function countryLabel(target,country,name){
  if(flags[country]){const img=el('img','line-country-flag');img.src=flags[country];img.alt='';img.width=28;img.height=18;target.append(img)}
  target.append(document.createTextNode(name));
 }
 for(const [country,name] of Object.entries(labels)){
  const list=rows.filter(s=>s.country===country),section=el('section','line-country');section.id='line-country-'+country;const preparing=['es','at','ro'].includes(country)&&!list.some(s=>s.available!==false);const title=el('h3','line-country-title');countryLabel(title,country,name);if(preparing)title.append(el('span','line-preparing','準備中'));section.append(title);
  const a=el('a','');countryLabel(a,country,name);if(preparing)a.append(el('span','line-preparing','準備中'));a.href='#'+section.id;nav.append(a);
  if(!list.length){section.append(el('p','line-empty',preparing?'LINE相談の受付開始に向けて準備中です。':'現在受付中の学生情報はありません。'));groups.append(section);continue}
  const grid=el('div','line-students');
  for(const s of list){const card=el('article','line-student');card.id='line-student-'+country+'-'+s.id;const label=el('label','line-student-label'),input=el('input');input.type='checkbox';input.name='students';input.value=s.name;const text=el('span','',s.name);label.append(input);if(s.photo){const img=el('img');img.src=s.photo;img.alt='';img.loading='lazy';label.append(img)}label.append(text);const profile=el('a','line-profile-link','プロフィールを見る');profile.href=s.profile;card.append(label,profile);if(s.available===false){input.disabled=true;card.classList.add('line-student-preparing');card.append(el('span','line-preparing','相談準備中'))}else choices.push({...s,input,card});grid.append(card)}
  section.append(grid);groups.append(section);
 }
 const found=choices.find(s=>s.id===requestedId&&s.country===requestedCountry)||(!requestedCountry&&requestedId&&choices.filter(s=>s.id===requestedId).length===1?choices.find(s=>s.id===requestedId):null);
 if(found){found.input.checked=true;found.card.classList.add('requested');found.card.prepend(el('strong','line-requested','選択した相談担当者'));requestAnimationFrame(()=>found.card.scrollIntoView({block:'center'}))}
 else if(requestedId){loadStatus.textContent='指定された学生は現在選択できません。受付中の学生をご確認ください。';if(requestedCountry)document.getElementById('line-country-'+requestedCountry)?.scrollIntoView()}
 else if(requestedCountry)requestAnimationFrame(()=>document.getElementById('line-country-'+requestedCountry)?.scrollIntoView({block:'start'}));
 if(!requestedId||found)loadStatus.textContent=fail?'一部の国の学生情報を取得できませんでした。時間を置いて再度お試しください。':'';
 refresh();
})().catch(()=>{loadStatus.textContent='学生情報を読み込めませんでした。時間を置いて再度お試しください。'});
})();