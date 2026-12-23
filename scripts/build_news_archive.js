const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..');
const {buildItems,SOURCES,COUNTRY_SOURCES}=require('../updates.js');
const file=path.join(root,'data/news-archive.json');
const old=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[];
const rows=new Map(old.map(i=>[i.date+'|'+i.href,i]));
for(const source of [...SOURCES,...COUNTRY_SOURCES]){
 const p=path.join(root,source.url.replace(/^\//,''));
 if(!fs.existsSync(p))continue;
 const payload=JSON.parse(fs.readFileSync(p,'utf8'));
 const data=Array.isArray(payload)?payload:payload.items;
 if(!Array.isArray(data))continue;
 // Keep multiple issue dates for a source link rather than replacing earlier archive records.
 for(const raw of data){
  const items=buildItems([{...source,data:[raw]}],Date.now(),'https://hungarystudy.org/');
  for(const {title,type,date,href,country} of items)rows.set(date+'|'+href,{title,type,date,href,country});
 }
}
const nowJst=new Date(Date.now()+9*3600000).toISOString().slice(0,10);
const out=[...rows.values()].filter(i=>nowJst<'2027-06-02'||!/ヒロヤ|hiroya|hirofra|大湯/i.test(i.title+' '+i.href)).sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title,'ja'));
fs.writeFileSync(file,JSON.stringify(out,null,2)+'\n');
console.log('Archived '+out.length+' existing news records');
