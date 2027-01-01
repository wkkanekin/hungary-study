(()=>{
'use strict';
const countries=[['hu','ハンガリー','/hungary.html'],['de','ドイツ','/germany/'],['it','イタリア','/italy/'],['pl','ポーランド','/poland/'],['cz','チェコ','/czech/'],['fr','フランス'],['es','スペイン'],['at','オーストリア'],['ro','ルーマニア']];
const countryFor=p=>p.startsWith('/germany/')?'de':p.startsWith('/italy/')?'it':p.startsWith('/poland/')?'pl':p.startsWith('/czech/')?'cz':'hu';
const oldBlogPaths={'/column.html':'hu','/germany/column.html':'de','/italy/column.html':'it','/poland/column.html':'pl'};
const blogCountryFor=p=>oldBlogPaths[p]||(/^\/germany\//.test(p)?'de':/^\/italy\//.test(p)?'it':/^\/poland\//.test(p)?'pl':/^\/czech\//.test(p)?'cz':p==='/hungary.html'||/^\/column-/.test(p)?'hu':'');
const blogURL=country=>'/blog.html'+(country?'?country='+country:'');
const lineURL=(country,id)=>'/europe-line.html?'+new URLSearchParams({country,...(id?{student:id}:{})});
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};
function link(text,href){const a=node('a','',text);a.href=href;return a}
function countryBranch(){const d=node('details','country-menu-branch lab-country-branch'),s=node('summary','','各国の留学ラボ'),v=node('div','country-menu-children');const menuFlags={"fr":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1BAMAAAAkBnF3AAAAD1BMVEX///8AJlTOESbeYG5Wb42QNrxKAAAAJ0lEQVRIx2MQRAYODEiAWQkZMIwqHFU4qnBU4ajCUYWjCkcVUkEhAIQklyN0REMMAAAAAElFTkSuQmCC","pl":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAyAQMAAADx486/AAAABlBMVEXcFDz////vuDXSAAAAE0lEQVQoz2P4DwcMo0wIcxSgAwBb0PkHxoHwIwAAAABJRU5ErkJggg==","de":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAwAgMAAAD7ixVkAAAACVBMVEUAAADdAAD/zgDGIigcAAAAG0lEQVQoz2NgGAVUBaFYwKgg+YKrsIBRQbIFAbpUPtBQ8ZOVAAAAAElFTkSuQmCC","cz":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1CAMAAADh9px2AAAAP1BMVEXXFBpMc579/f7m6/G+GSYcToQaQnkRRX7////rio2LJkA+OWfZ4euOqMJMNl+pvNF5K0nVFBubsclPYoxfgqgnqyWVAAAA50lEQVRYw63OBxaCMBBF0TEQxoIV979Wgw3EkEz5bwH3PLo3W2jE8QwGmaGTIwidfILMmwYM4iY/IGxyAkGTMxAz+QOmyYAFAZNLkOMtYEHvZAb0TeZA12QedEyugGmyB4McjwELGidLoGmyCFomK6B+sgaqJ+ugclIAMg89GGSWTwpBHnbChODlStIk3KElAoKdYk8CqvbqoHKvCmr3KqB+rwwa9kqgaa8A2vZWwW5PhATNe3nQsZcFPXsZ0Lf3Dzr3lqB7bwGeWkKCiL05CNmbQNDeF0TtvUHc3gsE7o0gdC+F3SN6AJC2ULEpR+kgAAAAAElFTkSuQmCC","es":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1CAMAAADh9px2AAAA3lBMVEX6vQCtFRnnkwabMRKZPA30tQH4uwGXKhDuswC+OxmrqKnjqQOuAyOcSQZ6bh+2TQ6bXAjFlwrvrQTSpyHnnQWzpXigIBCqoY5EZHlqbkeKVBK6ZCKHLxKoggWrWl/Sr0qUFBe8jKamiSDTnhKfUzLjsh/OWwo8MHOrcA6sKxiRdAmyXUfSZauEf1KvjHjccwvLhg+1rZixCiCjFB9BWGODIA7Zggeynaf5vwtvf2zJfwarbly2GxyyiwSuREt5G02qMkCjgCmvl4dxRwB7XgClO0cQP5Wpdl68fpO9fp8nzyHlAAABfklEQVRYw+3Wx26DQBAG4MVb6RhMM8Vg494r7o5byvu/UC5RTrktUpSI/7aXTzPSzGqAUHBACZZgCf4PsFJwwF9OtVBtyyxNbm+L4nDLauFIlq2WXFC300BfXBUxmFZJIWBPWTiC03ccRS+maxktIUWUOmjPj5m6iIFsDAbGQDNmANT2JifY6+HKxkAhzXpXyyKzqMUHsijCupKslaEkTdwbO0W8A2nbRFfu92T4no5SlzXsNp9H5jbRk8djPcxHo9xlDYkT3JxfxL6iackwl0apKwh9EXMtyTF+24jrgZZ0L+lH6naCuN/hqlC8HTr6Mgy7q1Us5W5NlPgqBDhWpnVKw+7q1TFUVFs8+caGiOcJqUMIl90LRQiyRnyscYmduU3qEEIEVUNTEWtIAeYemy9QrSNkco+N3Gwyg0KIMlWAKsKnJuemjH2/aYYUoskTITizfM3nA33PGwM5yMa73SGrgKrnedyfLAEAYGYy/P36zRR+OZTnXAmWYAn+lE9C+ywNWkwjFAAAAABJRU5ErkJggg==","it":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAA1BAMAAAAkBnF3AAAAD1BMVEXOKzcAkkb///9VtoPecHj7ZEZ0AAAAJklEQVRIx2MQRAZGSkhAhQEFjCocVTiqcFThqMJRhaMKRxVSQSEA6aGUCJuKIGMAAAAASUVORK5CYII=","hu":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAFAAAAAoBAMAAACbTmAyAAAAD1BMVEVHcFDOKTn////zyc3R29PS+FOWAAAAI0lEQVQ4y2MUZCAOMDGMKhwpClmUiFX4fjQcRxPFKBgFhAAALW4BgB9qup8AAAAASUVORK5CYII=","at":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI5MCIgaGVpZ2h0PSI2MCIgdmlld0JveD0iMCAwIDkwIDYwIj48cGF0aCBmaWxsPSIjZWQyOTM5IiBkPSJNMCAwaDkwdjYwSDB6Ii8+PHBhdGggZmlsbD0iI2ZmZiIgZD0iTTAgMjBoOTB2MjBIMHoiLz48L3N2Zz4=","nl":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5MCA2MCI+PHBhdGggZmlsbD0iI2FlMWMyOCIgZD0iTTAgMGg5MHYyMEgweiIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik0wIDIwaDkwdjIwSDB6Ii8+PHBhdGggZmlsbD0iIzIxNDY4YiIgZD0iTTAgNDBoOTB2MjBIMHoiLz48L3N2Zz4=","ro":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA5MCA2MCI+PHBhdGggZmlsbD0iIzAwMmI3ZiIgZD0iTTAgMGgzMHY2MEgweiIvPjxwYXRoIGZpbGw9IiNmY2QxMTYiIGQ9Ik0zMCAwaDMwdjYwSDMweiIvPjxwYXRoIGZpbGw9IiNjZTExMjYiIGQ9Ik02MCAwaDMwdjYwSDYweiIvPjwvc3ZnPg=="};countries.forEach(([id,name,url])=>{const a=link(name,url||'/students.html?country='+id);const img=node('img');img.src=menuFlags[id];img.alt='';img.width=24;img.height=16;img.style.cssText='display:inline-block!important;width:24px!important;height:16px!important;object-fit:cover;flex:none;vertical-align:middle;margin-right:8px;border:1px solid #dce4eb;border-radius:2px';a.prepend(img);v.append(a)});v.append(link('全ての参加国を見る','/countries.html'));d.append(s,v);return d}
function authorConsultation(){if(!/^\/column-yugo-/.test(location.pathname))return;for(const a of document.querySelectorAll('a[href*="calendly.com"]')){if(!/ユウゴに相談する/.test(a.textContent)||a.closest('.lab-author-actions'))continue;const wrap=node('div','lab-author-actions');const zoom=link('Zoom相談',a.href);zoom.target='_blank';zoom.rel='noopener';const line=link('LINE相談',lineURL('hu','okada'));for(const [el,brand] of [[zoom,'zoom'],[line,'line']]){const img=node('img');img.src='/images/brand/'+brand+'.svg';img.alt='';el.prepend(img)}wrap.append(zoom,line);a.replaceWith(wrap)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',authorConsultation);else authorConsultation();
function menu(){
 const countryHome=['/hungary.html','/germany/','/germany/index.html','/italy/','/italy/index.html','/poland/','/poland/index.html','/czech/','/czech/index.html'].includes(location.pathname);
 document.querySelectorAll('a').forEach(a=>{if(a.textContent.trim()==='ご意見箱')a.remove()});
 let menus=[...document.querySelectorAll('.portal-mobile-menu nav,.lab-portal-menu nav,.lab-portal-menu .lab-portal-menu-panel,.lab-shared-menu nav')];
 menus=menus.filter(m=>!menus.some(other=>other!==m&&m.contains(other)));
 if(!menus.length){
  const head=node('header','lab-shared-header');const brand=link('ヨーロッパ留学ラボ','/');brand.className='lab-shared-brand';const img=node('img');img.src='/images/europe-study-lab-logo.webp';img.alt='';brand.prepend(img);const d=node('details','lab-shared-menu'),s=node('summary','','☰ メニュー'),nav=node('nav');nav.setAttribute('aria-label','サイトメニュー');nav.append(link('全ての現役留学生','/students.html'),link('私たちの理念','/philosophy.html'),link('運営者について','/about.html'),link('お問い合わせ','/#contact'));d.append(s,nav);head.append(brand,d);document.body.prepend(head);menus=[nav];
 }
 for(const m of menus){
  // Keep only one direct home link inside each menu (the header logo is untouched).
  for(const a of m.querySelectorAll('a[href]')){
   let url;try{url=new URL(a.getAttribute('href'),location.href)}catch{continue}
   if(url.origin===location.origin&&((['/','/index.html'].includes(url.pathname)&&!url.search&&!url.hash)||oldBlogPaths[url.pathname]||url.pathname==='/blog.html'))a.remove();
  }
  m.querySelectorAll('.country-menu-branch,.lab-country-branch').forEach(e=>e.remove());
  const home=link('ヨーロッパ留学ラボ TOP','/');home.className='lab-home-menu-link';
  if(location.pathname==='/'||location.pathname==='/index.html')home.setAttribute('aria-current','page');
  const blog=link('留学ブログ',blogURL(blogCountryFor(location.pathname)));blog.className='lab-blog-menu-link';
  if(countryHome){m.querySelectorAll('a[href]').forEach(a=>{const u=new URL(a.href,location.href);if(u.origin===location.origin&&(/\/(?:notes|guide|column|blog)\.html$/.test(u.pathname)||/^#(?:note-hub|columns|articles|featured-guides)$/.test(u.hash)))a.remove()});m.prepend(home,countryBranch());}else{m.prepend(home,countryBranch(),blog);}
 }
}
function lineLinks(root=document){
 for(const a of root.querySelectorAll('a[href]')){
  let url;try{url=new URL(a.getAttribute('href'),location.href)}catch{continue}
  if(url.origin!==location.origin)continue;
  if(oldBlogPaths[url.pathname]){a.href=blogURL(oldBlogPaths[url.pathname]);continue}
  if(!url.pathname.endsWith('/arrival-support.html'))continue;
  const country=countryFor(url.pathname),id=url.searchParams.get('student');
  // The Hungarian no-student arrival page is also the airport pickup service.
  if(country==='hu'&&!id&&!/LINE|ライン/i.test(a.textContent)&&!a.classList.contains('lineConsultBtn'))continue;
  a.href=lineURL(country,id);
 }
}
const path=location.pathname;
if(/\/(?:germany|italy|poland|czech)\/arrival-support\.html$/.test(path)||path==='/arrival-support.html'&&new URLSearchParams(location.search).has('student')){
 location.replace(lineURL(countryFor(path),new URLSearchParams(location.search).get('student')));return;
}
function esc(str) {
 return String(str ?? "")
 .replaceAll("&", "&amp;")
 .replaceAll("<", "&lt;")
 .replaceAll(">", "&gt;")
 .replaceAll('"', "&quot;")
 .replaceAll("'", "&#039;");
 }


 function isLinkReady(linkObj) {
 if (typeof linkObj?.ready === "boolean") return linkObj.ready;
 return true;
 }

 function toStr(v) {
 return String(v ?? "").trim();
 }

 function toNumOrBlank(v) {
 if (v === null || v === undefined) return "";
 if (v === "") return "";
 const n = Number(v);
 if (Number.isNaN(n)) return "";
 return n;
 }

 function metaRowHtml(label, value) {
 const v = toStr(value);
 if (!v) return "";
 return `<div class="metaRow"><span class="metaK">${esc(label)}：</span><span class="metaV">${esc(v)}</span></div>`;
 }

 function metaRowNumHtml(label, value, suffix = "") {
 const n = toNumOrBlank(value);
 if (n === "") return "";
 const v = `${n}${suffix}`;
 return `<div class="metaRow"><span class="metaK">${esc(label)}：</span><span class="metaV">${esc(v)}</span></div>`;
 }

 function renderResourceSection(title, items) {
 if (!Array.isArray(items) || !items.length) return "";

 const pills = items
 .filter((x) => x && (x.label || x.url))
 .map((x) => {
 const label = toStr(x.label) || "リンク";
 const ready = isLinkReady(x);
 const url = toStr(x.url) || "#";

 if (!ready) {
 return `<span class="linkPill disabled" aria-disabled="true">${esc(label)}（準備中）</span>`;
 }
 if (!x.url) {
 return `<span class="linkPill disabled" aria-disabled="true">${esc(label)}（設定中）</span>`;
 }
 return `<a class="linkPill" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
 })
 .join("");

 if (!pills) return "";

 return `
 <div class="materialBox" aria-label="${esc(title)}">
 <p class="materialTitle">${esc(title)}</p>
 <div class="materialList">${pills}</div>
 </div>
 `;
 }


function isEnabled(stu){return !!stu.enabled}
function createHungaryCard(stu){
 const disabled = !isEnabled(stu);

 const stipBadge = stu?.stipendium?.has
 ? `<span class="badgeMini">奨学金：${esc(stu?.stipendium?.name || "取得")}</span>`
 : "";

 const tagsHtml = (stu.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("");

 const linksHtml = (stu.links || [])
 .filter((l) => l && l.label)
 .map((l) => {
 const label = String(l.label || "");
 const ready = isLinkReady(l);
 const url = String(l.url || "#");

 if (!ready) {
 return `<span class="linkPill disabled" aria-disabled="true">${esc(label)}（準備中）</span>`;
 }
 if (!l.url) {
 return `<span class="linkPill disabled" aria-disabled="true">${esc(label)}（設定中）</span>`;
 }
 return `<a class="linkPill" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
 })
 .join("");

 const bookingBtn = stu.paused ? `<button type="button" disabled style="background:#b42332;color:white;border:0;border-radius:7px;padding:10px;width:100%;font-weight:700">${esc(stu.consultationStatus || "相談休止中")}</button>` : disabled
 ? `
   <a class="btn" href="#" aria-disabled="true" onclick="return false;">
     <img class="booking-brand" src="/images/brand/zoom.svg" alt="">Zoom相談（準備中）
   </a>

   <a class="btn" href="#" aria-disabled="true" onclick="return false;">
     <img class="booking-brand" src="/images/brand/line.svg" alt="">LINE相談（準備中）
   </a>
 `
 : `
   ${stu.bookingUrl
     ? `<a class="btn primary" href="${esc(stu.bookingUrl)}" target="_blank" rel="noopener"><img class="booking-brand" src="/images/brand/zoom.svg" alt="">Zoom相談</a>`
     : `<a class="btn" href="#" aria-disabled="true" onclick="return false;"><img class="booking-brand" src="/images/brand/zoom.svg" alt="">Zoom相談（準備中）</a>`}

   <a class="btn lineConsultBtn" href="arrival-support.html?student=${encodeURIComponent(stu.id)}">
     <img class="booking-brand" src="/images/brand/line.svg" alt="">LINE相談
   </a>
 `;
 // 追加メタ行（存在するものだけ表示）
 const metaHtml = [
 metaRowHtml("大学", stu.university),
 metaRowHtml("地域", stu.region),
 metaRowHtml("分野", stu.course),
 metaRowHtml("専攻", stu.major),
 metaRowHtml("入学年", stu.entryYear),
 metaRowHtml("学年", stu.year),
 metaRowHtml("合格時英語力", stu.admissionEnglish),
 metaRowHtml("選考形式", stu.selectionFormat),
 metaRowHtml("合格までの期間", stu.timeToPass),
 metaRowHtml("最終学歴", stu.previousEducation),
 metaRowNumHtml("社会人経験", stu.workYears, "年"),
 metaRowHtml("語学", stu.language),
 metaRowHtml("面談", stu.meeting),
 ]
 .filter(Boolean)
 .join("");

 // アフィリエイト導線：専用ブロック
 const onlineConvSection = renderResourceSection("合格までに使ったオンライン英会話", stu.onlineConversation);
 const materialsSection = renderResourceSection("合格までに使った教材", stu.studyMaterials);

 const card = document.createElement("article");
 card.className = `studentCard${disabled ? " disabled" : ""}`;
card.id = `student-${stu.id}`;

 card.innerHTML = `
 <div class="studentTop">
 <div class="avatar" aria-label="アバター">
 ${stu.avatar ? `<img src="${esc(stu.avatar)}" alt="${esc(stu.name)} のアバター" />` : `<span aria-label="プロフィール写真準備中" style="display:grid;width:100%;height:100%;place-items:center;background:#edf2f7;color:#64748b;font-size:14px">写真準備中</span>`}
 </div>
 <div>
 <p class="studentName">${esc(stu.name)}</p>
 </div>
 </div>

 ${stipBadge ? `<div>${stipBadge}</div>` : ""}

 <div class="metaBox" aria-label="プロフィール情報">
 ${metaHtml}
 </div>

 ${onlineConvSection || materialsSection ? `<div class="materialWrap">${onlineConvSection}${materialsSection}</div>` : ""}

 <p class="bio">${esc(stu.bio)}</p>

 ${tagsHtml ? `<div class="tags">${tagsHtml}</div>` : ""}

 ${linksHtml ? `<div class="linkList" aria-label="外部リンク">${linksHtml}</div>` : ""}

 
${
Array.isArray(stu.reviews) && stu.reviews.length
? `
<div class="studentReviews">
  <button
    type="button"
    class="reviewToggleBtn"
    onclick="this.nextElementSibling.hidden = !this.nextElementSibling.hidden"
  >
    レビューを見る（${stu.reviews.length}件）
  </button>

  <div class="studentReviewPanel" hidden>
    ${stu.reviews.map((review) => `
      <article class="studentReviewItem">
        <div class="studentReviewHead">
          <span class="studentReviewReviewer">
              ${esc(String(review.reviewer || "").trim() || "匿名")}
          </span>

          ${
            review.date
            ? `<span class="studentReviewDate">${esc(review.date)}</span>`
            : ``
          }
        </div>

        <p class="studentReviewText">
          ${esc(review.text || "")}
        </p>
      </article>
    `).join("")}
  </div>
</div>
`
: ""
}


<div class="hu-booking-actions">${bookingBtn}</div>
 `;


return card;
}
window.labCreateHungaryCard=createHungaryCard;
let dialog,content,trigger,token=0;
function modal(){
 if(dialog)return;
 dialog=node('dialog','lab-profile-dialog');dialog.setAttribute('aria-labelledby','lab-profile-title');
 const bar=node('div','lab-profile-bar'),title=node('h2','','プロフィール・相談詳細');title.id='lab-profile-title';const close=node('button','lab-profile-close','閉じる ×');close.type='button';close.addEventListener('click',()=>dialog.close());bar.append(title,close);content=node('div','lab-profile-content');dialog.append(bar,content);document.body.append(dialog);
 dialog.addEventListener('close',()=>{token++;document.body.classList.remove('lab-modal-open');if(trigger?.isConnected)trigger.focus({preventScroll:true})});
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
}
function start(t){modal();trigger=t;content.replaceChildren(node('p','','プロフィールを読み込み中です。'));if(!dialog.open){dialog.showModal();document.body.classList.add('lab-modal-open')}content.scrollTop=0;return ++token}
function normalizeProfileConsultations(card){
 for(const group of card.querySelectorAll('.hu-booking-actions,.studentActions,.student-booking-actions')){
  const ordered=[],pending=[];
  for(const btn of group.querySelectorAll(':scope > a,:scope > button')){
   const label=btn.textContent.trim(),href=btn.getAttribute('href')||'';
   const kind=/Zoom/i.test(label)||/calendly\.com|zoom-consult\.html/.test(href)?'zoom':/LINE/i.test(label)||/europe-line\.html|arrival-support\.html/.test(href)||btn.classList.contains('lineConsultBtn')?'line':'';
   if(!kind)continue;
   const title=kind==='zoom'?'Zoom相談':'LINE相談';
   const unavailable=btn.disabled||btn.getAttribute('aria-disabled')==='true'||href==='#';
   if(unavailable){btn.setAttribute('aria-label',title+'（準備中）');pending.push(title+'は準備中です。')}
   else if(!btn.hasAttribute('aria-label'))btn.setAttribute('aria-label',title);
   const icon=node('img','booking-brand');icon.src='/images/brand/'+kind+'.svg';icon.alt='';icon.width=24;icon.height=24;
   btn.replaceChildren(icon,document.createTextNode(title));btn.classList.add('lab-consult-button','lab-consult-'+kind);
   ordered.push({btn,kind});
  }
  if(!ordered.length)continue;
  group.classList.add('lab-consult-actions');
  ordered.sort((a,b)=>Number(a.kind==='line')-Number(b.kind==='line')).forEach(({btn})=>group.append(btn));
  if(pending.length){let note=group.querySelector('.lab-consult-note');if(!note)note=node('p','lab-consult-note',pending.join(' '));group.append(note)}
 }
}
function cleanCard(original,base){
 const card=original.cloneNode(true);
 card.classList.remove('compact-profile');card.classList.add('lab-modal-card');
 card.removeAttribute('tabindex');
 card.querySelectorAll('.compact-profile-details').forEach(e=>{e.hidden=false;e.removeAttribute('style')});
 card.querySelectorAll('.compact-detail-toggle').forEach(e=>e.remove());const top=card.querySelector('.studentTop');if(top&&!top.querySelector('.profileUniversity')){const vals=[...card.querySelectorAll('.metaRow')].filter(r=>/^(大学|専攻)[：:]?$/.test(r.querySelector('.metaK')?.textContent.trim()||'')).map(r=>r.querySelector('.metaV')?.textContent.trim()).filter(Boolean);if(vals.length)(top.querySelector('.studentName')?.parentElement||top).append(node('p','profileUniversity',vals.join(' ／ ')))}
 card.querySelectorAll('script').forEach(e=>e.remove());
 card.querySelectorAll('details').forEach(e=>e.open=true);card.querySelectorAll('.profile-actions details > summary').forEach(e=>e.remove());
 card.querySelectorAll('[id]').forEach(e=>e.id='lab-modal-'+e.id);if(card.id)card.id='lab-modal-'+card.id;
 card.querySelectorAll('[aria-controls],[aria-labelledby]').forEach(e=>{for(const k of ['aria-controls','aria-labelledby'])if(e.hasAttribute(k))e.setAttribute(k,e.getAttribute(k).split(' ').map(v=>'lab-modal-'+v).join(' '))});
 for(const e of card.querySelectorAll('[href],[src]'))for(const k of ['href','src'])if(e.hasAttribute(k)){const val=e.getAttribute(k);if(val==='#')continue;try{e.setAttribute(k,new URL(val,base).href)}catch{}}
 const qs=[[/エトヴェシュ|エトヴェシュ・ロラーンド|Eötvös Loránd|ELTE/i,'=595'],[/ペーチ大学|University of Pecs|University of Pécs/i,'791–800'],[/デブレツェン大学|University of Debrecen/i,'=600'],[/セゲド大学|University of Szeged/i,'633'],[/ブダペスト工科|Budapest University of Technology/i,'751–760'],[/オーブダ大学|Óbuda University|Obuda University/i,'1001–1200'],[/ヤゲヴォ大学|ヤギェウォ大学|Jagiellonian University/i,'=329'],[/ワルシャワ大学|University of Warsaw/i,'=289'],[/ミュンヘン工科大学|Technical University of Munich/i,'25'],[/カレル大学|Charles University/i,'=273'],[/ミュンヘン大学|Ludwig.Maximilians|\bLMU\b/i,'61'],[/ハイデルベルク大学|Universität Heidelberg|Heidelberg University/i,'86'],[/ウィーン大学|University of Vienna|Universität Wien/i,'=140'],[/ローマ・サピエンツァ|Sapienza University/i,'=111'],[/ミラノ工科大学|Politecnico di Milano/i,'=87'],[/バルセロナ大学|Universitat de Barcelona|University of Barcelona/i,'=165']];const university=card.querySelector('.profileUniversity')||card.querySelector('.student-university');const text=university?.textContent||'';const match=qs.find(([pattern])=>pattern.test(text));if(match&&university){const rank=node('p','qs-world-rank');const a=link('QS世界大学ランキング2027：'+(match[1].startsWith('=')?match[1].slice(1)+'位（同率）':match[1].replace('–','～')+'位'),'https://www.topuniversities.com/qs-top-uni-wur');a.target='_blank';a.rel='noopener noreferrer';rank.append(a);rank.style.cssText='font-size:16px;font-weight:700;margin:8px 0;color:#b45309';a.style.cssText='color:inherit;font-weight:inherit;text-decoration:underline;text-underline-offset:3px';university.after(rank)}lineLinks(card);normalizeProfileConsultations(card);return card;
}
function showCard(card,base,n){if(n!==token||!dialog.open)return;content.replaceChildren(cleanCard(card,base));content.scrollTop=0}
function fail(n,href){if(n!==token||!dialog.open)return;const p=node('p','','プロフィールを読み込めませんでした。時間を置いて再度お試しください。');content.replaceChildren(p,link('元のプロフィールページを開く',href))}
async function openLink(a,u){
 const n=start(a),id=decodeURIComponent(u.hash.slice(1));const local=u.pathname===location.pathname||u.pathname===location.pathname.replace(/index\.html$/,'');
 const existing=local&&document.getElementById(id);if(existing){showCard(existing,location.href,n);return}
 try{
  if(u.pathname==='/hungary.html'){
   const response=await fetch('/students.json',{cache:'no-cache'});if(!response.ok)throw Error('profile');
   const list=await response.json(),student=list.find(s=>'student-'+s.id===id&&s.enabled===true);
   if(!student)throw Error('not found');
   showCard(createHungaryCard(student),u.href,n);
  }else{
   const r=await fetch(u.pathname,{cache:'no-cache'});if(!r.ok)throw Error('profile');const doc=new DOMParser().parseFromString(await r.text(),'text/html');const card=doc.getElementById(id);if(!card)throw Error('not found');showCard(card,u.href,n);
  }
 }catch{fail(n,u.href)}
}
function openLocal(t,card){const n=start(t);showCard(card,location.href,n)}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 const recent=e.target.closest('.recentProfileBtn[data-student-id]');if(recent&&!dialog?.contains(recent)){e.preventDefault();e.stopImmediatePropagation();openLink(recent,new URL('/hungary.html#student-'+encodeURIComponent(recent.dataset.studentId),location.origin));return}
 const toggle=e.target.closest('.compact-detail-toggle');if(toggle&&!dialog?.contains(toggle)){const card=toggle.closest('.studentCard');if(card){e.preventDefault();e.stopImmediatePropagation();openLocal(toggle,card);return}}
 const summary=e.target.closest('.student-card .profile-actions details > summary');if(summary&&!dialog?.contains(summary)){e.preventDefault();e.stopImmediatePropagation();openLocal(summary,summary.closest('.student-card'));return}
 const a=e.target.closest('a[href]');if(!a||dialog?.contains(a))return;
 let u;try{u=new URL(a.href)}catch{return}
 if(u.origin!==location.origin||!/^#(?:student-|zoom-)/.test(u.hash)||!/^\/(?:hungary\.html|(?:germany|italy|poland|czech)\/(?:index\.html)?)$/.test(u.pathname))return;
 e.preventDefault();e.stopImmediatePropagation();openLink(a,u);
},true);
// Only published guide pages receive this byline; original articles retain their authors.
const publishedGuidePaths=new Set(["/guide-overseas-study-role-model.html","/guide-study-abroad-japan.html","/guide-stipendium-hungaricum-2027.html","/guide-hungary-living-cost.html","/guide-erasmus-mundus.html","/university-pecs.html","/university-szeged.html","/university-bme.html","/university-elte.html","/university-corvinus.html","/university-debrecen.html","/university-bueb.html","/guide-university-ranking.html","/guide-budapest-districts.html","/guide-hungary-university-cost.html","/guide-hungary-cost-compare.html","/guide-scholarship-odds.html","/guide-scholarship-nationality.html","/guide-scholarship-university.html","/guide-hungary-safety.html","/stipendium-hungaricum-requirements.html","/guide-juminhyo-insurance.html","/guide-japan-vs-hungary-university-exam.html","/guide-hungary-d-visa.html","/guide-elte-bme-concentration.html","/guide-hungary-packing-list-personal.html","/guide-hungary-food-prices.html","/guide-student-debt-overseas-scholarship.html","/guide-hungary-living.html","/guide-hungary-friendship-debrecen.html","/germany/guide-bayreuth.html","/germany/guide-tum.html","/germany/guide-heidelberg.html","/germany/guide-tuhh.html","/germany/guide-iu.html","/germany/guide-osnabrueck.html","/germany/guide-bonn.html","/germany/guide-dhbw.html","/germany/guide-lmu.html","/germany/guide-fu-berlin.html","/germany/guide-rwth.html"]);
function guideByline(){if(!publishedGuidePaths.has(path))return;const h=document.querySelector('main h1, article h1, .container h1, h1');if(!h||document.querySelector('.lab-guide-byline'))return;const by=node('p','lab-guide-byline','執筆：');by.append(link('金子欣哉','/blog.html?country='+countryFor(path)+'&author='+encodeURIComponent('金子欣哉')));by.style.cssText='font-size:16px;margin:12px 0;font-weight:700';h.after(by);}
function update(){
 menu();lineLinks();guideByline();
 const body=document.body;
 // Country landing pages keep their existing photo-based hero.
 if(!/^\/(?:index\.html|hungary\.html|(?:germany|italy|poland|czech)\/(?:index\.html)?)?$/.test(path))body.classList.add('lab-subpage');
 const obs=new MutationObserver(records=>{for(const r of records)for(const added of r.addedNodes)if(added.nodeType===1){if(added.matches('a[href]'))lineLinks(added.parentNode);else lineLinks(added)}});
 obs.observe(body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update,{once:true});else update();
})();