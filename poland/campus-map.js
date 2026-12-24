const mapElement = document.getElementById('poland-map');
const campusMapData = window.POLAND_CAMPUS_MAP;
if (mapElement && window.L && campusMapData) {
  const map = L.map(mapElement, {scrollWheelZoom: false, zoomSnap: 0.25});
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  const outline = L.geoJSON(campusMapData.outline, {
    style: {color: '#15345a', weight: 3, fillColor: '#6599c8', fillOpacity: 0.14}
  }).addTo(map);
  map.fitBounds(outline.getBounds(), {padding: [22, 22]});
  map.attributionControl.addAttribution('<a href="https://www.naturalearthdata.com/">Natural Earth</a>');
  const markers = [];
  for (const city of campusMapData.cities) {
    const popup = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = city.name;
    popup.append(title);
    const list = document.createElement('ul');
    for (const guide of city.guides) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = 'guide-' + guide.id + '.html';
      link.textContent = guide.name;
      item.append(link);
      list.append(item);
    }
    popup.append(list);
    const marker = L.marker([city.lat,city.lon],{title:city.name,alt:city.name,icon:L.divIcon({className:'campusDot',iconSize:[16,16]})})
      .addTo(map).bindPopup(popup,{className:'cityPopup',maxWidth:Math.min(300,mapElement.clientWidth-58),autoPanPadding:[14,22]});
    markers.push({city, marker, list});
  }
  labelCities(map,markers.map(({marker,city})=>({marker,name:city.name,priority:city.guides.length})));
  document.addEventListener('universities-filtered', () => {
    map.closePopup();
    const visibleGuides = new Set(
      [...document.querySelectorAll('.universityItem:not([hidden]) a[href^="guide-"]')]
        .map(link => link.getAttribute('href'))
    );
    const locations = [];
    for (const {city, marker, list} of markers) {
      const matches = city.guides.filter(guide => visibleGuides.has('guide-' + guide.id + '.html'));
      for (const item of list.children) {
        item.hidden = !visibleGuides.has(item.firstElementChild.getAttribute('href'));
      }
      if (matches.length) {
        marker.addTo(map);
        locations.push([city.lat, city.lon]);
      } else {
        map.removeLayer(marker);
      }
    }
    if (locations.length === 1) map.setView(locations[0], 11);
    if (locations.length > 1) map.fitBounds(locations, {padding: [35, 35], maxZoom: 11});
  });
}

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
