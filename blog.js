(()=>{
'use strict';
const countries=[['hu','ハンガリー'],['de','ドイツ'],['it','イタリア'],['pl','ポーランド'],['cz','チェコ'],['fr','フランス'],['es','スペイン'],['at','オーストリア'],['ro','ルーマニア']];
const names=Object.fromEntries(countries),nav=document.getElementById('blog-countries'),grid=document.getElementById('blog-grid'),status=document.getElementById('blog-status'),empty=document.getElementById('blog-empty'),authorSelect=document.getElementById('blog-author'),tagSelect=document.getElementById('blog-tag'),reset=document.getElementById('blog-reset');
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const get=async url=>{const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error(url);return r.json()};
let rows=[],flags={},country='',author='',tag='';
function readQuery(){const q=new URLSearchParams(location.search);country=names[q.get('country')]?q.get('country'):'';author=q.get('author')||'';tag=q.get('tag')||''}
function writeQuery(){const q=new URLSearchParams();if(country)q.set('country',country);if(author)q.set('author',author);if(tag)q.set('tag',tag);history.replaceState(null,'',location.pathname+(q.size?'?'+q.toString():'')+location.hash)}
function countryBadge(code){const badge=el('span','blog-card-country');if(flags[code]){const img=el('img');img.src=flags[code];img.alt='';badge.append(img)}badge.append(document.createTextNode(names[code]));return badge}
function optionList(select,values,label,value){select.replaceChildren(new Option(label,''),...values.map(v=>new Option(v,v)));select.value=values.includes(value)?value:'';return select.value}
function unique(items){return [...new Set(items.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ja'))}
function card(p){
 const article=el('article','blog-card'),cover=el('a','blog-cover');cover.href=p.url;cover.setAttribute('aria-label',p.title);const image=el('img');image.src=p.image;image.alt='';image.loading='lazy';image.addEventListener('error',()=>image.replaceWith(el('span','',p.title)),{once:true});cover.append(image);
 const body=el('div','blog-body'),head=el('h2'),title=el('a','',p.title);title.href=p.url;head.append(title);
 const meta=el('div','blog-meta'),by=el('button','','執筆：'+p.author);by.type='button';by.addEventListener('click',()=>{author=p.author;tag='';render(true)});meta.append(by);if(p.date){const date=el('time','',(p.dateLabel?p.dateLabel+'：':'')+p.date);date.dateTime=p.date;meta.append(date);}if(p.university)meta.append(el('span','blog-university',p.university));
 const tags=el('div','blog-tags');for(const t of p.tags||[]){const b=el('button','blog-tag','#'+t);b.type='button';b.setAttribute('aria-pressed',String(t===tag));b.addEventListener('click',()=>{tag=tag===t?'':t;render(true)});tags.append(b)}
 const read=el('a','blog-read','記事を読む →');read.href=p.url;body.append(countryBadge(p.country),head,meta,el('p','blog-summary',p.summary),tags,read);article.append(cover,body);return article;
}
function render(updateURL=false){
 for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.country===country));
 const countryRows=rows.filter(p=>!country||p.country===country);
 author=optionList(authorSelect,unique(countryRows.map(p=>p.author)),'すべての執筆者',author);
 const authorRows=countryRows.filter(p=>!author||p.author===author);
 tag=optionList(tagSelect,unique(authorRows.flatMap(p=>p.tags||[])),'すべてのタグ',tag);
 const items=authorRows.filter(p=>!tag||p.tags.includes(tag));grid.replaceChildren(...items.map(card));
 status.textContent=(country?names[country]+'：':'')+items.length+'件の記事';
 empty.hidden=items.length!==0;empty.className='blog-empty';empty.replaceChildren();
 if(!items.length){const noPosts=countryRows.length===0;empty.append(el('h2','',noPosts?'記事は準備中です':'条件に一致する記事がありません'),el('p','',noPosts?'記事の公開まで、ほかの国のブログや現役留学生の留学体験記をご覧ください。':'執筆者やタグの絞り込みを解除してご覧ください。'));if(noPosts){const a=el('a','','現役留学生の留学体験記（note）を見る →');a.href='/notes.html';empty.append(a)}}
 if(updateURL)writeQuery();
}
readQuery();
Promise.all([get('/data/europe-blog.json'),get('/data/europe-flags.json').catch(()=>({}))]).then(([data,icons])=>{
 if(!Array.isArray(data))throw Error('blog data');flags=icons;rows=data.filter(p=>names[p.country]&&p.title&&p.author&&p.url&&p.enabled!==false&&Array.isArray(p.tags)).sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'ja'));
 for(const [code,label] of [['','すべて'],...countries]){const b=el('button','blog-country');b.type='button';b.dataset.country=code;if(code&&flags[code]){const img=el('img');img.src=flags[code];img.alt='';b.append(img)}b.append(document.createTextNode(label));b.addEventListener('click',()=>{country=code;author='';tag='';render(true)});nav.append(b)}
 authorSelect.addEventListener('change',()=>{author=authorSelect.value;tag='';render(true)});tagSelect.addEventListener('change',()=>{tag=tagSelect.value;render(true)});reset.addEventListener('click',()=>{country='';author='';tag='';render(true)});window.addEventListener('popstate',()=>{readQuery();render()});render();
}).catch(()=>{status.textContent='記事を読み込めませんでした。時間を置いて再度お試しください。'});
})();