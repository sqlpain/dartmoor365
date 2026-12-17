// Copy of data/squares.geojson (Metro only bundles .json); keep in sync when the data is rebuilt.
import facilities from '../lib/facilities.json';
import squares from '../lib/squares-geo.json';

const carParks = {
  type: 'FeatureCollection',
  features: (facilities as { kind: string; name: string | null; lat: number; lng: number; fee: string | null }[])
    .filter((f) => f.kind === 'car_park')
    .map((f) => ({ type: 'Feature', properties: { name: f.name ?? 'Car park', fee: f.fee ?? '' }, geometry: { type: 'Point', coordinates: [f.lng, f.lat] } })),
};

// Self-contained Mapbox GL JS page. Talks to the host via postMessage:
//   page -> host: {type:'select', label}
//   host -> page: {type:'visited', labels:[...]}
export function buildMapHtml(token: string): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link href="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css" rel="stylesheet">
<script src="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js"></script>
<style>html,body,#map{margin:0;height:100%;width:100%}</style></head>
<body><div id="map"></div><script>
mapboxgl.accessToken = ${JSON.stringify(token)};
var data = ${JSON.stringify(squares)};
var carParks = ${JSON.stringify(carParks)};
var map = new mapboxgl.Map({container:'map', style:'mapbox://styles/mapbox/outdoors-v12',
  bounds:[-4.2,50.42,-3.68,50.78], fitBoundsOptions:{padding:20}});
map.addControl(new mapboxgl.NavigationControl({showCompass:false}));
function send(m){ var s=JSON.stringify(m);
  if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s); else window.parent.postMessage(s,'*'); }
var pending = null;
function setVisited(labels){
  var set = {}; labels.forEach(function(l){set[l]=1;});
  data.features.forEach(function(f){ f.properties.visited = !!set[f.properties.label]; });
  if (map.getSource('sq')) map.getSource('sq').setData(data);
}
map.on('load', function(){
  map.addSource('sq',{type:'geojson',data:data});
  map.addLayer({id:'sq-fill',type:'fill',source:'sq',paint:{
    'fill-color':['case',['get','visited'],'#4E8B43',['get','bonus'],'#B97C12','#35603A'],
    'fill-opacity':['case',['get','visited'],0.55,0.2]}});
  map.addLayer({id:'sq-line',type:'line',source:'sq',paint:{'line-color':'#27472B','line-width':0.8}});
  map.addLayer({id:'sq-label',type:'symbol',source:'sq',minzoom:10,
    layout:{'text-field':['get','label'],'text-size':12},paint:{'text-color':'#1E2A21','text-halo-color':'#fff','text-halo-width':1.2}});
  map.addSource('parking',{type:'geojson',data:carParks});
  map.addLayer({id:'parking',type:'circle',source:'parking',minzoom:9,paint:{'circle-radius':['interpolate',['linear'],['zoom'],9,3,14,8],
    'circle-color':'#3F5F7A','circle-stroke-color':'#fff','circle-stroke-width':1.5}});
  map.addLayer({id:'parking-label',type:'symbol',source:'parking',minzoom:12,layout:{'text-field':'P','text-size':11},paint:{'text-color':'#fff'}});
  map.on('click','parking',function(e){ var p=e.features[0].properties;
    new mapboxgl.Popup().setLngLat(e.features[0].geometry.coordinates).setText(p.name+(p.fee==='yes'?' (pay)':p.fee==='no'?' (free)':'')).addTo(map); });
  map.on('click','sq-fill',function(e){ send({type:'select',label:e.features[0].properties.label}); });
  map.on('mouseenter','sq-fill',function(){map.getCanvas().style.cursor='pointer';});
  map.on('mouseleave','sq-fill',function(){map.getCanvas().style.cursor='';});
  if (pending) setVisited(pending);
});
function onMsg(ev){ try{ var m=JSON.parse(ev.data); if(m.type==='visited'){ pending=m.labels; if(map.loaded()) setVisited(m.labels);} }catch(e){} }
window.addEventListener('message',onMsg); document.addEventListener('message',onMsg);
</script></body></html>`;
}
