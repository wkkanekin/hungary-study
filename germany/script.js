'use strict';
(() => {
  const data = window.GERMANY_UNIVERSITIES;
  if (!data) return;
  const $ = id => document.getElementById(id);
  const stateSelect = $('stateSelect'), citySelect = $('citySelect'), search = $('universitySearch');
  const list = $('universityList'), heading = $('universityListTitle'), status = $('studentFilterStatus');
  const cards = [...document.querySelectorAll('.studentCard')];
  const cities = new Map(data.cities.map(c => [c.id, c]));
  const states = [...new Set(data.cities.map(c => c.state))].sort((a,b) => a.localeCompare(b,'de'));
  const universities = data.universities;
  let selectedCity = '', selectedUniversity = '', map, markers = new Map();
  const normal = text => text.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function option(value, label) { const el=document.createElement('option');el.value=value;el.textContent=label;return el; }
  states.forEach(s => stateSelect.append(option(s,s)));
  $('mapScope').textContent = `16州・${universities.length}校・${cities.size}都市を収録（2026年10月1日確認）。全大学・全キャンパスの一覧ではありません。`;
  function resetStudents() {
    selectedUniversity='';cards.forEach(c => c.hidden=false);
    $('studentRecruitment').hidden=true;
    status.textContent=`現役学生${cards.length}名を表示しています。`;
    $('clearStudentFilter').hidden=true;
    list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed','false'));
  }
  function filterStudents(u) {
    map?.closePopup();
    selectedUniversity=u.id;
    cards.forEach(c => c.hidden=!u.studentIds.includes(c.id.replace('student-','')));
    const count=cards.filter(c=>!c.hidden).length;
    $('studentRecruitment').hidden=count>0;
    $('recruitUniversity').textContent=u.name;
    $('studentRecruitment').dataset.university=u.name;
    status.textContent = `${u.name}：${count ? `登録学生${count}名を表示しています。` : '登録学生はまだいません。'}`;
    $('clearStudentFilter').hidden=false;
    list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.university===u.id)));
    $('students').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    status.focus({preventScroll:true});
  }
  const panel=list.parentElement, layout=panel.parentElement;
  const cityNames={"Freiburg im Breisgau":"フライブルク","Heidelberg":"ハイデルベルク","Stuttgart":"シュトゥットガルト","Karlsruhe":"カールスルーエ","Konstanz":"コンスタンツ","Mannheim":"マンハイム","Tübingen":"テュービンゲン","Ulm":"ウルム","Augsburg":"アウクスブルク","Bamberg":"バンベルク","Bayreuth":"バイロイト","Erlangen":"エアランゲン","München":"ミュンヘン","Passau":"パッサウ","Regensburg":"レーゲンスブルク","Würzburg":"ヴュルツブルク","Nürnberg":"ニュルンベルク","Amberg":"アンベルク","Ansbach":"アンスバッハ","Aschaffenburg":"アシャッフェンブルク","Coburg":"コーブルク","Deggendorf":"デッゲンドルフ","Hof":"ホーフ","Ingolstadt":"インゴルシュタット","Kempten (Allgäu)":"ケンプテン","Landshut":"ランツフート","Neu-Ulm":"ノイウルム","Rosenheim":"ローゼンハイム","Berlin":"ベルリン","Potsdam":"ポツダム","Cottbus":"コットブス","Frankfurt (Oder)":"フランクフルト（オーダー）","Eberswalde":"エーベルスヴァルデ","Brandenburg an der Havel":"ブランデンブルク","Wildau":"ヴィルダウ","Bremen":"ブレーメン","Bremerhaven":"ブレーマーハーフェン","Hamburg":"ハンブルク","Darmstadt":"ダルムシュタット","Frankfurt am Main":"フランクフルト","Gießen":"ギーセン","Kassel":"カッセル","Marburg":"マールブルク","Fulda":"フルダ","Wiesbaden":"ヴィースバーデン","Offenbach am Main":"オッフェンバッハ","Geisenheim":"ガイゼンハイム","Rostock":"ロストック","Greifswald":"グライフスヴァルト","Neubrandenburg":"ノイブランデンブルク","Stralsund":"シュトラールズント","Wismar":"ヴィスマール","Braunschweig":"ブラウンシュヴァイク","Clausthal-Zellerfeld":"クラウスタール＝ツェラーフェルト","Göttingen":"ゲッティンゲン","Hannover":"ハノーファー","Hildesheim":"ヒルデスハイム","Lüneburg":"リューネブルク","Oldenburg (Oldb)":"オルデンブルク","Osnabrück":"オスナブリュック","Vechta":"フェヒタ","Emden":"エムデン","Aachen":"アーヘン","Bielefeld":"ビーレフェルト","Bochum":"ボーフム","Bonn":"ボン","Dortmund":"ドルトムント","Düsseldorf":"デュッセルドルフ","Essen":"エッセン","Hagen":"ハーゲン","Köln":"ケルン","Münster":"ミュンスター","Paderborn":"パーダーボルン","Siegen":"ジーゲン","Wuppertal":"ヴッパータール","Mainz":"マインツ","Kaiserslautern":"カイザースラウテルン","Koblenz":"コブレンツ","Trier":"トリーア","Speyer":"シュパイアー","Bingen am Rhein":"ビンゲン","Ludwigshafen am Rhein":"ルートヴィヒスハーフェン","Worms":"ヴォルムス","Vallendar":"ファレンダー","Saarbrücken":"ザールブリュッケン","Dresden":"ドレスデン","Leipzig":"ライプツィヒ","Chemnitz":"ケムニッツ","Freiberg":"フライベルク","Mittweida":"ミットヴァイダ","Zittau":"ツィッタウ","Zwickau":"ツヴィッカウ","Magdeburg":"マクデブルク","Halle (Saale)":"ハレ","Kiel":"キール","Flensburg":"フレンスブルク","Lübeck":"リューベック","Heide":"ハイデ","Wedel":"ヴェーデル","Elmshorn":"エルムスホルン","Weimar":"ワイマール","Erfurt":"エアフルト","Ilmenau":"イルメナウ","Schmalkalden":"シュマルカルデン","Nordhausen":"ノルトハウゼン","Jena":"イェーナ"};
  const pins=[];
  function renderList() {
    map?.closePopup();
    layout.append(panel);
    panel.hidden=!selectedCity&&!search.value.trim();
    panel.scrollTop=0;
    list.replaceChildren();
    const query=normal(search.value.trim());
    const filtered=universities.filter(u => (!stateSelect.value || cities.get(u.cityId).state===stateSelect.value) && (!selectedCity || u.cityId===selectedCity) && (!query || normal(u.name+' '+cities.get(u.cityId).name).includes(query)));
    if (!selectedUniversity && (selectedCity || query)) {
      const ids=new Set(filtered.flatMap(u=>u.studentIds));
      cards.forEach(c=>c.hidden=!ids.has(c.id.replace('student-','')));
      const count=cards.filter(c=>!c.hidden).length;
      status.textContent=(selectedCity?cities.get(selectedCity).name:'検索条件に合う大学')+'：'+(count?`登録学生${count}名を表示しています。`:'登録学生はまだいません。');
      $('clearStudentFilter').hidden=false;
      $('studentRecruitment').hidden=count>0;
      $('recruitUniversity').textContent=selectedCity?cities.get(selectedCity).name+'エリアの大学':'検索条件に合う大学';
      $('studentRecruitment').dataset.university='';
    }
    heading.textContent=selectedCity ? `${cityNames[cities.get(selectedCity).name]||cities.get(selectedCity).name} の大学（${filtered.length}校）` : query ? `検索結果（${filtered.length}校）` : '都市を選んで大学を探す';
    if (!selectedCity && !query) {const p=document.createElement('p');p.className='mapHint';p.textContent='地図の点、または都市のメニューから選んでください。大学名での検索もできます。';list.append(p);return;}
    if (!filtered.length) {const p=document.createElement('p');p.className='mapHint';p.textContent='収録データ内に該当する大学がありません。検索条件を変更してください。';list.append(p);}
    filtered.forEach(u=>{
      const row=document.createElement('div');row.className='universityRow';
      const b=document.createElement('button');b.type='button';b.className='uniBtn';b.dataset.university=u.id;b.setAttribute('aria-pressed',String(selectedUniversity===u.id));
      const title=document.createElement('span');title.className='uniName';title.textContent=u.name;
      const meta=document.createElement('span');meta.className='uniMeta';meta.textContent=`${cities.get(u.cityId).name} · 登録学生${u.studentIds.length}名`;
      b.append(title,meta);b.addEventListener('click',()=>filterStudents(u));
      const source=document.createElement('a');source.className='officialSource';source.href=u.sourceUrl;source.target='_blank';source.rel='noopener noreferrer';source.textContent=`公式出典 ↗`;source.setAttribute('aria-label',`${u.name}の公式出典（新しいタブで開く）`);
      row.append(b,source);if(u.guideUrl){const guide=document.createElement('a');guide.className='officialSource';guide.href=u.guideUrl;guide.textContent='大学ガイドを読む';row.append(guide);}list.append(row);
    });
  }
  function updateCityOptions() {
    citySelect.replaceChildren(option('','都市を選択'));
    [...cities.values()].filter(c=>!stateSelect.value || c.state===stateSelect.value).sort((a,b)=>a.name.localeCompare(b.name,'de')).forEach(c=>citySelect.append(option(c.id,`${c.name}（${universities.filter(u=>u.cityId===c.id).length}校）`)));
    citySelect.value=selectedCity;
  }
  function updateMarkers() {
    if (!map) return;
    markers.forEach((m,id)=>{ const c=cities.get(id);if(!stateSelect.value || c.state===stateSelect.value)m.addTo(map);else m.remove(); });
    const visible=[...cities.values()].filter(c=>!stateSelect.value || c.state===stateSelect.value);
    if (!stateSelect.value) {map.fitBounds(window.GERMANY_MAP?.bounds || [[46.55,4.8],[55.35,16.3]],{padding:[12,12]});return;}
    if (visible.length>1)map.fitBounds(visible.map(c=>[c.lat,c.lon]),{padding:[28,28],maxZoom:7});
    else if(visible.length)map.setView([visible[0].lat,visible[0].lon],8);
  }
  function selectCity(id) {
    selectedCity=id;search.value='';citySelect.value=id;resetStudents();renderList();
    if(map && id) {
      const c=cities.get(id), width=Math.min(330,map.getContainer().clientWidth-58);
      L.popup({className:'cityPopup',minWidth:width,maxWidth:width,autoPanPadding:[14,22],offset:[0,-10]})
       .setLatLng([c.lat,c.lon]).setContent(panel).openOn(map);
      panel.scrollTop=0;
    }
  }
  stateSelect.addEventListener('change',()=>{selectedCity='';search.value='';resetStudents();updateCityOptions();updateMarkers();renderList();});
  citySelect.addEventListener('change',()=>selectCity(citySelect.value));
  search.addEventListener('input',()=>{selectedCity='';citySelect.value='';resetStudents();renderList();});
  $('clearStudentFilter').addEventListener('click',resetStudents);
  $('resetMap').addEventListener('click',()=>{stateSelect.value='';selectedCity='';search.value='';resetStudents();updateCityOptions();updateMarkers();renderList();});
  if (window.L) {
    map=L.map('germanyMap',{scrollWheelZoom:false,zoomSnap:0.25,minZoom:3,maxZoom:12});
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
    map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
    window.GERMANY_MAP?.addContext(map);
fetch('/data/europe-map.json').then(r=>r.json()).then(data=>{const feature=data.features.find(f=>f.properties.code==='DEU');if(!feature)return;const pane=map.getPane('labNationalBorder')||map.createPane('labNationalBorder');pane.style.zIndex='405';pane.style.pointerEvents='none';const border=L.geoJSON(feature,{pane:'labNationalBorder',interactive:false,style:{color:'#15345a',weight:3,fillColor:'#6599c8',fillOpacity:.14}}).addTo(map);map.fitBounds(border.getBounds(),{padding:[24,24]});}).catch(()=>{});
    cities.forEach(c=>{
      const ids=new Set(universities.filter(u=>u.cityId===c.id).flatMap(u=>u.studentIds));
      const members=cards.filter(card=>ids.has(card.id.replace('student-','')));
      const studentCount=members.length;
      const hasStudents=studentCount>0;
      const label=c.name+(hasStudents?` · 登録学生${studentCount}名`:'');
      const m=L.marker([c.lat,c.lon],{title:label,alt:label,zIndexOffset:hasStudents?1000:0,icon:L.divIcon({className:'cityMarker'+(hasStudents?' hasStudents':''),html:hasStudents?'<span aria-hidden="true">'+studentCount+'</span>':'',iconSize:hasStudents?[24,24]:[14,14],iconAnchor:hasStudents?[12,12]:[7,7]})});
      pins.push({marker:m,name:(cityNames[c.name]||c.name)+(hasStudents?'（'+studentCount+'名）':''),priority:hasStudents});
      if(hasStudents){const popup=document.createElement('div');const title=document.createElement('strong');title.textContent=(cityNames[c.name]||c.name)+'（'+studentCount+'名）';popup.append(title);for(const card of members){const a=document.createElement('a');a.href='#'+card.id;a.textContent=card.querySelector('.studentName')?.textContent.trim()||card.id;const uni=document.createElement('small');uni.textContent=card.querySelector('.profileUniversity')?.textContent.trim()||universities.find(u=>u.cityId===c.id&&u.studentIds.includes(card.id.replace('student-','')))?.name||'';Object.assign(uni.style,{display:'block',fontSize:'12px',lineHeight:'1.5',color:'#52677b',marginTop:'3px',whiteSpace:'normal'});a.append(uni);Object.assign(a.style,{display:'block',padding:'10px 0',borderBottom:'1px solid #dce4eb'});a.addEventListener('click',e=>{e.preventDefault();map.closePopup();resetStudents();card.scrollIntoView({block:'start',behavior:'smooth'});history.replaceState(null,'',a.href)});popup.append(a)}m.bindPopup(popup,{maxWidth:280,autoPanPadding:[14,22]});}else m.on('click',()=>selectCity(c.id));markers.set(c.id,m);
    });
    updateMarkers();
    labelCities(map,pins);
  } else $('germanyMap').textContent='地図を読み込めませんでした。都市メニューから大学を選べます。';
  updateCityOptions();renderList();resetStudents();
})();


function labelCities(map, pins) {
 const items=pins.sort((a,b)=>Number(b.priority)-Number(a.priority));
 function place(){
  const size=map.getSize();
  const visible=items.filter(p=>map.hasLayer(p.marker)).map(p=>{
   const el=p.marker.getElement();
   let tag=el.querySelector('.mapCityName');
   if(!tag){tag=document.createElement('span');tag.className='mapCityName';tag.textContent=p.name;el.append(tag);}
   tag.style.visibility='hidden';
   const {x,y}=map.latLngToContainerPoint(p.marker.getLatLng());
   return {tag,x,y,el,w:tag.offsetWidth};
  });
  const boxes=visible.map(({x,y,el})=>{const r=el.offsetWidth/2+2;return [x-r,y-r,x+r,y+r]});
  boxes.push([0,0,50,86],[size.x-270,size.y-22,size.x,size.y]);
  for(const {tag,x,y,el,w} of visible){
   if(x<0||x>size.x||y<0||y>size.y)continue;
   const r=el.clientWidth/2;
   for(const [dx,dy] of [[16,-10],[-w-16,-10],[-w/2,-37],[-w/2,17],[10,-34],[-w-10,14],[-w-10,-34],[10,14]]){
    const l=x+dx,t=y+dy;
    if(l<2||l+w>size.x-2||t<2||t+20>size.y-2||boxes.some(([a,b,c,d])=>l<c+3&&l+w>a-3&&t<d+3&&t+20>b-3))continue;
    boxes.push([l,t,l+w,t+20]);
    Object.assign(tag.style,{left:(dx+r)+'px',top:(dy+r)+'px',visibility:'visible'});
    break;
   }
  }
 }
 let frame;
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(place)}
 map.on('moveend resize layeradd layerremove',schedule);
 document.fonts?.ready.then(schedule);
 schedule();
}
