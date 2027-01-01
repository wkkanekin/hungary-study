(()=>{
'use strict';
const form=document.getElementById('arrivalForm'),groups=document.getElementById('lineStudentGroups'),nav=document.getElementById('lineCountryNav'),loadStatus=document.getElementById('lineLoadStatus'),notice=document.getElementById('lineSelectionNotice'),status=document.getElementById('lineFormStatus');
const labels={hu:'ハンガリー',de:'ドイツ',it:'イタリア',pl:'ポーランド',cz:'チェコ',fr:'フランス',es:'スペイン',at:'オーストリア',ro:'ルーマニア'};
const lineRecipient='line@hungarystudy.org',accessKey='39299721-7eaf-46cf-a7bb-3d40bf86edd6';
const prices={trial:[0,5000,9000,12000],standard:[0,15000,27000,36000]},fmt=new Intl.NumberFormat('ja-JP',{style:'currency',currency:'JPY'});
const params=new URLSearchParams(location.search),requestedCountry=params.get('country'),requestedId=params.get('student');
const get=async(p,format='json')=>{const r=await fetch(p,{cache:'no-cache'});if(!r.ok)throw Error(p);return r[format]()};
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n};
const huIds={'ソウイチロウ':'souichiro','コウタ':'kota','金子欣哉':'kaneko','ユキナ':'yukina','サクラコ':'sakurako','ユリ':'yuri','ユウゴ':'okada','ナナ':'nana','タマミ':'tamami'};
const pathByCountry={hu:'/arrival-support.html',it:'/italy/arrival-support.html',pl:'/poland/arrival-support.html'};
// Japanese display labels; keep original names in the source profiles.
const universityJP={
 "IU | University of Applied Sciences for International Students": "IU国際応用科学大学",
 "Technical University of Hamburg": "ハンブルク工科大学",
 "University of Bayreuth（バイロイト大学）": "バイロイト大学",
 "Ostfalia Hochschule für angewandte Wissenschaften": "オストファリア応用科学大学",
 "ゲーテ大学フランクフルト（Goethe-Universität Frankfurt am Main）": "フランクフルト・ゲーテ大学",
 "Universität Regensburg": "レーゲンスブルク大学",
 "Ludwig-Maximilians-Universität München": "ミュンヘン大学（LMU）",
 "Masaryk University マサリク大学": "マサリク大学",
 "École Nationale Supérieure d’Architecture de Saint-Étienne": "サンテティエンヌ国立建築大学"
};
const majorJP={
 "Soziale Arbeit (B.A.)／社会福祉・社会教育 デュアル学士": "社会福祉・社会教育（デュアル学士）",
 "Conflict Studies and Peacebuilding 修士課程": "紛争研究・平和構築（修士）",
 "B.Sc. Engineering Science": "工学科学（学士）",
 "M.Sc. Global Food, Nutrition and Health": "国際食料・栄養・健康（修士）",
 "Informatik im Praxisverbund（Bachelor of Science）": "情報科学（実践連携型学士）",
 "M.Sc. Management Science（経済・経営）": "経営科学（修士）",
 "B.Sc.Chemie": "化学（学士）",
 "M.A. Empirische Kulturwissenschaft und Europäische Ethnologie": "実証文化学・ヨーロッパ民俗学（修士）"
};
const legacyStudyJP={
 "it": {
  "yuyuka": "シエナ大学／公共外交（修士）",
  "rio": "食科学大学／食と地球の健康（修士）",
  "saku": "フィレンツェ大学／都市地理学（修士）",
  "daisuke": "フィレンツェ大学／歴史学"
 },
 "pl": {
  "yuyuka": "ヤゲヴォ大学での留学経験／国際関係学・公共外交（修士・ダブルディグリー）",
  "riko": "アダム・ミツキェヴィチ大学／グローバルコミュニケーション（学士）",
  "akane": "マリー・キュリー・スクウォドフスカ大学／国際関係学（修士）",
  "sara": "ヤゲヴォ大学／ヨーロッパ研究（学士）",
  "nanako": "ヤゲヴォ大学・シエナ大学／国際関係学・公共外交（修士・ダブルディグリー）",
  "tomoki": "ワルシャワ経済大学／国際ビジネス・金融・ガバナンス（修士）",
  "hirami": "ヤゲヴォ大学／東欧研究（学士）"
 }
};
function studyLabel(s){
 const university=universityJP[s.university]||s.university||'';
 let major=majorJP[s.major]||s.major||'';
 if(major&&s.degree&&!major.includes(s.degree))major+='（'+s.degree+'）';
 return [university,major].filter(Boolean).join('／');
}
function personLabel(name,study){return study?name+'（'+study+'）':name}
async function oldChoices(country){
 const path=pathByCountry[country],doc=new DOMParser().parseFromString(await get(path,'text'),'text/html');
 const hu=country==='hu'?await get('/students.json'):null;
 return [...doc.querySelectorAll('input[name="students"]:not([disabled])')].map(input=>{
  const id=input.dataset.student||(country==='hu'?huIds[input.value.split('（')[0]]:null);
  const s=hu?.find(x=>x.id===id&&x.enabled===true&&!x.paused);if(country==='hu'&&!s||!id)return null;
  const src=s?.avatar||input.closest('label')?.querySelector('img')?.getAttribute('src');
  return {country,id,name:personLabel(input.value.split('（')[0],s?studyLabel(s):(legacyStudyJP[country]?.[id]||input.value.slice(input.value.indexOf('（')+1,-1))),photo:src?new URL(src,location.origin+path).href:'',profile:country==='hu'?'/hungary.html#student-'+id:'/'+({it:'italy',pl:'poland'})[country]+'/#'+(country==='pl'&&['riko','hirami'].includes(id)?'zoom-':'student-')+id};
 }).filter(Boolean);
}
function german(){if(!Array.isArray(window.GERMANY_STUDENTS))throw Error('germany');return window.GERMANY_STUDENTS.filter(s=>s.enabled!==false&&s.consultationAvailable!==false).map(s=>({country:'de',id:s.id,name:personLabel(s.name,studyLabel(s)),photo:'/germany/images/'+s.photo,profile:'/germany/#student-'+s.id}))}
async function newer(){return (await get('/data/europe-students.json')).filter(s=>s.enabled===true&&labels[s.country]&&((!s.paused&&s.lineConsult===true)||['at','ro'].includes(s.country))).map(s=>({country:s.country,id:s.id,name:personLabel(s.name,studyLabel(s)),available:!s.paused&&s.lineConsult===true,photo:s.photo,profile:'/students.html?country='+s.country+'&q='+encodeURIComponent(s.name)}))}
let choices=[],submitting=false,submitted=false;
const selected=()=>choices.filter(item=>item.input.checked);
const selectedCountries=list=>[...new Set(list.map(s=>s.country))];
const personKey=s=>s.id==='yuyuka'&&['it','pl'].includes(s.country)?'shared:yuyuka':s.country+':'+s.id;
function details(){
 const list=selected(),plan=form.querySelector('[name=linePlan]:checked'),hasHungary=list.some(s=>s.country==='hu');
 const pickup=hasHungary?form.querySelector('[name=pickup]:checked'):null;
 const linePrice=window.labOffer.price(prices[plan.dataset.plan][Math.min(list.length,3)]),pickupPrice=Number(pickup?.dataset.price||0);
 return {list,plan,pickup,linePrice,pickupPrice,total:linePrice+pickupPrice,hasHungary};
}
function refresh(){
 if(submitted)return;
 const {list,plan,total,hasHungary}=details();
 document.getElementById('linePickup').hidden=!hasHungary;if(!hasHungary)form.querySelector('[name=pickup][data-price="0"]').checked=true;
 document.getElementById('arrivalSelectedSummary').textContent=list.length?'選択中：'+plan.value+'／'+list.map(s=>labels[s.country]+' '+s.name).join('、'):'選択中：なし';
 document.getElementById('arrivalTotalAmount').textContent=fmt.format(total);
 document.getElementById('lineRecipient').textContent='申込先：'+lineRecipient;
 form.elements.lineId.required=!list.length||list.some(s=>['hu','de','it','pl'].includes(s.country));
 form.querySelector('[data-line-id-label]').textContent=form.elements.lineId.required?'LINE ID（必須）':'LINE ID（任意）';
 form.querySelectorAll('button[type=submit]').forEach(b=>b.disabled=submitting||!list.length||list.length>3);
 for(const s of choices)s.card.classList.toggle('selected',s.input.checked)
}
function choose(e){
 const s=choices.find(x=>x.input===e.target);if(!s){refresh();return}
 notice.textContent='';
 if(s.input.checked){
  const list=selected();
  if(list.some(x=>x!==s&&personKey(x)===personKey(s))){s.input.checked=false;notice.textContent='同じ現役留学生は1名としてお選びください。'}
  else if(list.length>3){s.input.checked=false;notice.textContent='現役留学生は国を問わず最大3名まで選択できます。'}
 }
 refresh();
}
form.addEventListener('change',choose);window.addEventListener('pageshow',refresh);
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(submitting||submitted)return;
 const {list,plan,total,pickup,linePrice,pickupPrice,hasHungary}=details();
 if(!list.length||list.length>3||new Set(list.map(personKey)).size!==list.length)return;
 const countries=selectedCountries(list),countryNames=countries.map(c=>labels[c]).join('・');
 const d=new FormData(form),v=k=>String(d.get(k)||'').trim()||'未入力';
 const subject='【申込】'+(countries.length===1?countryNames+'留学ラボ':'ヨーロッパ留学ラボ（複数国）')+' 現役生LINE相談 '+v('name');
 const body=['【現役生LINE相談のお申込み】','対象国：'+countryNames,'お名前：'+v('name'),'メール：'+v('email'),'LINE表示名：'+v('lineName'),'LINE ID：'+v('lineId'),'進学予定大学・志望大学：'+v('university'),'志望学部・専攻・分野：'+v('major'),'','依頼したい現役生：',...list.map(s=>'・'+labels[s.country]+'：'+s.name),'','LINE相談プラン：'+plan.value,...window.labOffer.note(),...(hasHungary?['空港ピックアップ（ハンガリー）：'+(pickup?.value||'希望しない'),'LINE相談料金：'+fmt.format(linePrice),'空港ピックアップ料金：'+fmt.format(pickupPrice)]:[]),'合計金額：'+fmt.format(total),'','相談・依頼したい内容：',v('message')].join('\n');
 const button=form.querySelector('button[type=submit]');
 submitting=true;button.disabled=true;button.textContent='送信中…';status.textContent='送信中…';form.setAttribute('aria-busy','true');
 try{
  const data=new FormData();
  data.set('access_key',accessKey);
  data.set('subject',subject);
  data.set('from_name','ヨーロッパ留学ラボ LINE相談');
  data.set('name',v('name'));
  data.set('email',v('email'));
  data.set('replyto',v('email'));
  data.set('source_page','LINE相談申込');
  data.set('message',body);
  if(d.has('botcheck'))data.set('botcheck',String(d.get('botcheck')));
  const res=await fetch('https://api.web3forms.com/submit',{method:'POST',body:data,headers:{Accept:'application/json'}});
  const result=await res.json();
  if(!res.ok||result.success!==true)throw Error('send failed');
  submitted=true;form.reset();
  const done=el('div','line-submit-success');
  done.setAttribute('role','status');done.setAttribute('tabindex','-1');
  done.style.cssText='box-sizing:border-box;width:100%;padding:36px 16px;text-align:center;border:1px solid #cbd9ce;border-radius:12px;background:#f4faf5;color:#15345a;overflow-wrap:anywhere;margin:24px 0';
  done.innerHTML='<div aria-hidden="true" style="font-size:48px;line-height:1.2;color:#23834b">✓</div><p style="font-size:clamp(22px,5vw,30px);font-weight:750;margin:12px 0">送信しました。</p><p style="font-size:18px;font-weight:700;margin:8px 0">LINE相談のお申し込みありがとうございます。</p><p style="font-size:14px;margin:12px 0">内容を確認のうえ、担当者よりご連絡いたします。</p><a href="/students.html">現役留学生一覧へ戻る</a>';
  form.replaceWith(done);done.focus({preventScroll:true});done.scrollIntoView({behavior:'smooth',block:'center'});
 }catch(err){
  status.textContent='送信できませんでした。入力内容は保持されています。時間をおいて再度お試しください。';
 }finally{
  submitting=false;
  if(!submitted){form.removeAttribute('aria-busy');button.textContent='申し込みを送信する';refresh();}
 }
});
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