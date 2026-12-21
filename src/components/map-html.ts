// Copy of data/squares.geojson (Metro only bundles .json); keep in sync when the data is rebuilt.
import { poisInBounds } from '../lib/nearby';
import { poiCollection, poiLayersJs } from '../lib/poi-style';
import squares from '../lib/squares-geo.json';

const pois = poiCollection(poisInBounds([-4.3, 50.3, -3.5, 50.9]));

// Self-contained Mapbox GL JS page. Talks to the host via postMessage:
//   page -> host: {type:'select', label}
//   host -> page: {type:'visited', labels:[...]}
export function buildMapHtml(token: string): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link href="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css" rel="stylesheet">
<script src="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js"></script>
<style>html,body,#map{margin:0;height:100%;width:100%;background:#E8E4D8}.mapboxgl-canvas{filter:saturate(.62) sepia(.14) contrast(.97)}.mapboxgl-ctrl-group{border-radius:2px!important;box-shadow:0 1px 3px rgba(15,25,18,.25)!important}</style></head>
<body><div id="map"></div><script>
mapboxgl.accessToken = ${JSON.stringify(token)};
var data = ${JSON.stringify(squares)};
var pois = ${JSON.stringify(pois)};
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
    'fill-opacity':['case',['get','visited'],0.5,0.1]}});
  map.addLayer({id:'sq-hover',type:'fill',source:'sq',filter:['==',['get','label'],''],paint:{'fill-color':'#B98A2E','fill-opacity':0.38}});
  map.addLayer({id:'sq-line',type:'line',source:'sq',paint:{'line-color':'#1B3022','line-width':0.7,'line-opacity':0.55}});
  map.addLayer({id:'sq-label',type:'symbol',source:'sq',minzoom:10,
    layout:{'text-field':['get','label'],'text-size':11,'text-letter-spacing':0.08,'text-font':['DIN Pro Medium','Arial Unicode MS Regular']},paint:{'text-color':'#141F18','text-halo-color':'rgba(252,251,247,0.9)','text-halo-width':1.4}});
${poiLayersJs(10)}
  map.on('click','sq-fill',function(e){ send({type:'select',label:e.features[0].properties.label}); });
  map.on('mousemove','sq-fill',function(e){map.getCanvas().style.cursor='pointer';map.setFilter('sq-hover',['==',['get','label'],e.features[0].properties.label]);});
  map.on('mouseleave','sq-fill',function(){map.getCanvas().style.cursor='';map.setFilter('sq-hover',['==',['get','label'],'']);});
  if (pending) setVisited(pending);
});
function onMsg(ev){ try{ var m=JSON.parse(ev.data); if(m.type==='visited'){ pending=m.labels; if(map.loaded()) setVisited(m.labels);} }catch(e){} }
window.addEventListener('message',onMsg); document.addEventListener('message',onMsg);
</script></body></html>`;
}
