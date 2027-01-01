(() => {
"use strict";
const cities=[
 {id:"prague",name:"プラハ",local:"Praha",lat:50.088,lon:14.421},
 {id:"brno",name:"ブルノ",local:"Brno",lat:49.195,lon:16.608},
 {id:"ostrava",name:"オストラヴァ",local:"Ostrava",lat:49.835,lon:18.282},
 {id:"plzen",name:"プルゼニ",local:"Plzeň",lat:49.747,lon:13.378},
 {id:"liberec",name:"リベレツ",local:"Liberec",lat:50.767,lon:15.056},
 {id:"olomouc",name:"オロモウツ",local:"Olomouc",lat:49.596,lon:17.252},
 {id:"ceske-budejovice",name:"チェスケー・ブジェヨヴィツェ",local:"České Budějovice",lat:48.974,lon:14.474},
 {id:"hradec-kralove",name:"フラデツ・クラーロヴェー",local:"Hradec Králové",lat:50.209,lon:15.833},
 {id:"usti-nad-labem",name:"ウースチー・ナド・ラベム",local:"Ústí nad Labem",lat:50.661,lon:14.032},
 {id:"pardubice",name:"パルドゥビツェ",local:"Pardubice",lat:50.041,lon:15.777}
];
const cards=[...document.querySelectorAll("#students article.studentCard")];
const list=document.getElementById("universityList"),title=document.getElementById("universityListTitle"),status=document.getElementById("studentFilterStatus"),clear=document.getElementById("clearStudentFilter");
const node=(t,txt,cls)=>{const el=document.createElement(t);if(txt)el.textContent=txt;if(cls)el.className=cls;return el};
const members=c=>cards.filter(a=>a.dataset.city===c.id);
function render(c,filter=false){
 list.replaceChildren();title.textContent=c?c.name+"の現役生":"都市を選んで大学を探す";
 const available=c?[c]:cities.filter(x=>members(x).length);
 for(const city of available){const people=members(city),section=node("div","","cz-city-result");section.append(node("h4",city.name+"（"+people.length+"名）"));if(!people.length)section.append(node("p","現在、この都市の現役生は登録されていません。"));
 else for(const a of people){const div=node("p");const name=a.querySelector(".studentName").textContent;const link=node("a",name+" ›");link.href="/czech/#"+a.id;div.append(node("strong",a.querySelector(".profileUniversity").childNodes[0].textContent),document.createElement("br"),link);section.append(div)}
 list.append(section)}
 cards.forEach(a=>{a.hidden=!!(filter&&c&&a.dataset.city!==c.id)});
 const count=cards.filter(a=>!a.hidden).length;status.textContent=(filter&&c?c.name+"：":"")+"現役学生"+count+"名を表示しています。";clear.hidden=!filter;
}
let map,bounds,markers=[];
function reset(){render(null);if(map&&bounds){map.closePopup();map.fitBounds(bounds,{padding:[18,18],maxZoom:8});}}
clear.addEventListener("click",reset);document.getElementById("resetMap").addEventListener("click",reset);
for(const a of cards){a.addEventListener("click",e=>{if(e.target.closest("a,button"))return;a.querySelector(".compact-detail-toggle").click()});}
render(null);
if(!window.L){document.getElementById("czechMap").textContent="地図を読み込めませんでした。右側の現役生一覧をご利用ください。";return;}
async function init(){
 map=L.map("czechMap",{scrollWheelZoom:false,zoomSnap:.25,zoomDelta:.75,minZoom:4,maxZoom:11,attributionControl:false});
 // The Czech boundary is drawn above neighboring countries for a clearly visible outline.
 const response=await fetch("/data/europe-map.json");if(!response.ok)throw Error("map");const geo=await response.json();
 const neighbors=geo.features.filter(f=>["DEU","POL","AUT","SVK"].includes(f.properties.code));
 L.geoJSON(neighbors,{style:{color:"#aab8c4",weight:1,fillColor:"#e6ebf0",fillOpacity:1},interactive:false}).addTo(map);
 const country=geo.features.find(f=>f.properties.code==="CZE");if(!country)throw Error("boundary");
 const layer=L.geoJSON(country,{style:{color:"#15345a",weight:3,fillColor:"#fff6df",fillOpacity:1},interactive:false}).addTo(map);
 bounds=layer.getBounds().pad(.12);
 const labels=[["ドイツ",50.2,12.3],["ポーランド",51.05,17.25],["オーストリア",48.15,15.15],["スロバキア",48.75,18.65],["チェコ",49.65,15.2]];
 for(const [label,lat,lon] of labels)L.marker([lat,lon],{interactive:false,keyboard:false,icon:L.divIcon({className:"cz-country-label"+(label==="チェコ"?" current":""),html:label,iconSize:[92,20],iconAnchor:[46,10]})}).addTo(map);
 for(const city of cities){const people=members(city),pin=node("div","","cz-pin");pin.textContent=people.length?String(people.length):"";
 const wrap=node("div");wrap.append(pin);const label=node("span",city.name,"cz-label");wrap.append(label);
 const marker=L.marker([city.lat,city.lon],{title:city.name+"（"+people.length+"名）",alt:city.name,icon:L.divIcon({className:"cz-city-marker "+city.id+(people.length?" has-students":""),html:wrap.innerHTML,iconSize:[32,42],iconAnchor:[16,15]}),zIndexOffset:people.length?1000:0}).addTo(map);
 const popup=node("div");popup.append(node("strong",city.name+"（"+city.local+"） · "+people.length+"名"));
 for(const a of people){const p=node("p"),link=node("a",a.querySelector(".studentName").textContent+" ›");link.href="/czech/#"+a.id;p.append(node("span",a.querySelector(".profileUniversity").childNodes[0].textContent),document.createElement("br"),link);popup.append(p)}
 if(!people.length)popup.append(node("p","現在、掲載中の現役生はいません。"));
 marker.bindPopup(popup);marker.on("click",()=>render(city,true));markers.push(marker);
 }
 map.fitBounds(bounds,{padding:[18,18],maxZoom:8});new ResizeObserver(()=>{map.invalidateSize();}).observe(document.getElementById("czechMap"));
}
init().catch(()=>{document.getElementById("czechMap").textContent="地図データを読み込めませんでした。現役生一覧をご利用ください。";});
})();
