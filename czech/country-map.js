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
const status=document.getElementById("studentFilterStatus"),clear=document.getElementById("clearStudentFilter");
const node=(tag,txt)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;return el};
const members=c=>cards.filter(a=>a.dataset.city===c.id);
let map,bounds;
function reset(){cards.forEach(a=>a.hidden=false);status.textContent="現役学生"+cards.length+"名を表示しています。";clear.hidden=true;if(map&&bounds){map.closePopup();map.fitBounds(bounds,{padding:[24,24]});}}
clear.addEventListener("click",reset);
for(const card of cards)card.addEventListener("click",e=>{if(!e.target.closest("a,button"))card.querySelector(".compact-detail-toggle").click()});
if(!window.L){document.getElementById("czechMap").textContent="地図を読み込めませんでした。現役生一覧をご利用ください。";return;}
map=L.map("czechMap",{scrollWheelZoom:false,zoomSnap:0.25,minZoom:3,maxZoom:12});
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);
map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
map.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth</a> (Public domain)');
bounds=L.latLngBounds(cities.map(c=>[c.lat,c.lon])).pad(.26);
map.fitBounds(bounds,{padding:[24,24]});
fetch("/data/europe-map.json").then(r=>{if(!r.ok)throw Error("border");return r.json()}).then(data=>{
 const feature=data.features.find(f=>f.properties.code==="CZE");if(!feature)return;
 const pane=map.createPane("labNationalBorder");pane.style.zIndex="405";pane.style.pointerEvents="none";
 const layer=L.geoJSON(feature,{pane:"labNationalBorder",interactive:false,style:{color:"#15345a",weight:3,fillColor:"#6599c8",fillOpacity:.14}}).addTo(map);
 bounds=layer.getBounds().pad(.08);map.fitBounds(bounds,{padding:[24,24]});
 const name=L.marker([49.70,15.20],{interactive:false,keyboard:false,zIndexOffset:-500,icon:L.divIcon({className:"countryLabel countryCzech",html:"<span>チェコ</span>",iconSize:[90,30],iconAnchor:[45,15]})}).addTo(map);
 const update=()=>map.getZoom()>8?name.remove():name.addTo(map);map.on("zoomend",update);update();
}).catch(()=>{});
const pins=[];
for(const city of cities){
 const people=members(city),count=people.length,hasStudents=count>0;
 const marker=L.marker([city.lat,city.lon],{title:city.name+(hasStudents?" · 登録学生"+count+"名":""),alt:city.name,zIndexOffset:hasStudents?1000:0,icon:L.divIcon({className:"cityMarker"+(hasStudents?" hasStudents":""),html:hasStudents?'<span aria-hidden="true">'+count+'</span>':"",iconSize:hasStudents?[24,24]:[14,14],iconAnchor:hasStudents?[12,12]:[7,7]})}).addTo(map);
 pins.push({marker,name:city.name+(hasStudents?"（"+count+"名）":""),priority:hasStudents});
 const popup=node("div");popup.append(node("strong",city.name+"（"+count+"名）"));
 for(const card of people){const a=node("a",card.querySelector(".studentName").textContent.trim()),uni=node("small",card.querySelector(".profileUniversity").childNodes[0].textContent.trim());a.href="/czech/#"+card.id;Object.assign(uni.style,{display:"block",fontSize:"12px",lineHeight:"1.5",color:"#52677b",marginTop:"3px",whiteSpace:"normal"});a.append(uni);Object.assign(a.style,{display:"block",padding:"10px 0",borderBottom:"1px solid #dce4eb"});a.addEventListener("click",()=>map.closePopup());popup.append(a);}
 if(!hasStudents)popup.append(node("p","現在、この都市の現役生は登録されていません。"));
 marker.bindPopup(popup,{maxWidth:280,autoPanPadding:[14,22]});
}
labelCities(map,pins);if(window.ResizeObserver)new ResizeObserver(()=>map.invalidateSize()).observe(document.getElementById("czechMap"));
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
