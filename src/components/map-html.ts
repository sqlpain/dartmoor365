// Copy of data/squares.geojson (Metro only bundles .json); keep in sync when the data is rebuilt.
import { poisInBounds } from '../lib/nearby';
import { POI_STYLE, poiCollection, poiLayersJs } from '../lib/poi-style';
import squares from '../lib/squares-geo.json';

const pois = poiCollection(poisInBounds([-4.3, 50.3, -3.5, 50.9]));

const LEGEND_ROWS = Object.entries(POI_STYLE)
  .map(([k, v]) => `<label><input type="checkbox" data-layer="${k}" checked><span class="sw dot" style="background:${v.colour}">${v.letter}</span>${v.label}${k === 'tor' ? 's' : k === 'car_park' ? 's' : k === 'cafe' || k === 'pub' ? 's' : ''}</label>`)
  .join('\n');

const CSS = `<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>html,body,#map{margin:0;height:100%;width:100%;background:#E8E4D8}.mapboxgl-canvas{filter:saturate(.62) sepia(.14) contrast(.97)}.mapboxgl-ctrl-group{border-radius:2px!important;box-shadow:0 1px 3px rgba(15,25,18,.25)!important}
body{font-family:Inter,system-ui,sans-serif;color:#141F18}
#legend{position:absolute;top:10px;left:10px;z-index:2;background:#FCFBF7;border:1px solid #DEDACC;border-radius:2px;box-shadow:0 1px 3px rgba(15,25,18,.25);max-width:210px;font-size:13px}
#legend button.hd{all:unset;box-sizing:border-box;width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:9px 12px;cursor:pointer;font-size:11px;font-weight:600;letter-spacing:2.2px;text-transform:uppercase;color:#80601E}
#legend button.hd:focus-visible,#legend label:focus-within{outline:2px solid #B98A2E;outline-offset:-2px}
#legend .bd{padding:2px 12px 10px;border-top:1px solid #DEDACC}
#legend.closed .bd{display:none}
#legend h4{margin:10px 0 4px;font:600 11px Inter,sans-serif;letter-spacing:1.6px;text-transform:uppercase;color:#5B645C}
#legend label,#legend .row{display:flex;align-items:center;gap:8px;padding:4px 0;line-height:18px;cursor:pointer}
#legend .row{cursor:default;padding-left:23px}
#legend input{accent-color:#2C4A33;margin:0;width:15px;height:15px}
.sw{flex:none;width:14px;height:14px;box-sizing:border-box}
.dot{border-radius:50%;border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(20,31,24,.25);color:#fff;font:600 8px/11px Inter,sans-serif;text-align:center}
.note{margin-top:8px;font-size:12px;line-height:17px;color:#5B645C}
.me{width:16px;height:16px;border-radius:50%;background:#2563EB;border:3px solid #fff;box-shadow:0 0 0 1px rgba(20,31,24,.3),0 0 0 9px rgba(37,99,235,.18)}
#locbtn .locico{display:block;width:16px;height:16px;margin:auto;border:2px solid #141F18;border-radius:50%;position:relative;box-sizing:border-box}
#locbtn .locico:after{content:'';position:absolute;left:3px;top:3px;width:6px;height:6px;background:#141F18;border-radius:50%}
#locbtn.on .locico,#locbtn.on .locico:after{border-color:#2563EB;background-color:transparent}#locbtn.on .locico:after{background:#2563EB}
.tip.mapboxgl-popup{pointer-events:none;z-index:3}
.tip .mapboxgl-popup-content{background:#FCFBF7;color:#141F18;border:1px solid #DEDACC;border-radius:2px;box-shadow:0 2px 8px rgba(15,25,18,.28);padding:7px 11px;font:400 15px/1.2 Fraunces,Georgia,serif}
.tip .mapboxgl-popup-content small{display:block;margin-top:3px;font:600 10px/1 Inter,sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#80601E}
.tip.mapboxgl-popup-anchor-bottom .mapboxgl-popup-tip{border-top-color:#FCFBF7}.tip.mapboxgl-popup-anchor-top .mapboxgl-popup-tip{border-bottom-color:#FCFBF7}
.tip.mapboxgl-popup-anchor-left .mapboxgl-popup-tip{border-right-color:#FCFBF7}.tip.mapboxgl-popup-anchor-right .mapboxgl-popup-tip{border-left-color:#FCFBF7}
</style></head>
<body><div id="map"></div>
<div id="legend" role="group" aria-label="Map legend and layers"><button class="hd" id="lg-hd" aria-expanded="true">Legend<span id="lg-chev">&#9662;</span></button><div class="bd">
<h4>Squares</h4>
<label><input type="checkbox" data-layer="squares" checked><span class="sw" style="background:rgba(53,96,58,.2);border:1px solid #1B3022"></span>Square grid</label>
<div class="row"><span class="sw" style="background:rgba(78,139,67,.5);border:1px solid #1B3022"></span>Visited</div>
<div class="row"><span class="sw" style="background:rgba(185,124,18,.35);border:1px solid #1B3022"></span>Bonus square</div>
<h4>Places</h4>
${LEGEND_ROWS}
<div class="note">Places appear as you zoom in. Hover or tap a mark for its name.</div>
</div></div><script>`;

// Self-contained Mapbox GL JS page. Talks to the host via postMessage:
//   page -> host: {type:'select', label} | {type:'locate'}
//   host -> page: {type:'visited', labels:[...]} | {type:'me', lng, lat, acc} | {type:'me', error}
export function buildMapHtml(token: string): string {
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link href="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css" rel="stylesheet">
<script src="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js"></script>
${CSS}
mapboxgl.accessToken = ${JSON.stringify(token)};
var data = ${JSON.stringify(squares)};
var pois = ${JSON.stringify(pois)};
var map = new mapboxgl.Map({container:'map', style:'mapbox://styles/mapbox/outdoors-v12',
  bounds:[-4.2,50.42,-3.68,50.78], fitBoundsOptions:{padding:20}});
map.addControl(new mapboxgl.NavigationControl({showCompass:false}));
var meMarker = null, meFirst = true;
function showMe(m){
  if (m.error){ var b=document.getElementById('locbtn'); b.title=m.error; b.classList.remove('on'); return; }
  var ll=[m.lng,m.lat];
  if (!meMarker){ var el=document.createElement('div'); el.className='me'; el.setAttribute('aria-label','You are here');
    meMarker=new mapboxgl.Marker({element:el}).setLngLat(ll).addTo(map); } else meMarker.setLngLat(ll);
  document.getElementById('locbtn').classList.add('on');
  if (meFirst){ meFirst=false; map.flyTo({center:ll,zoom:Math.max(map.getZoom(),13)}); }
}
(function(){ var g=document.createElement('div'); g.className='mapboxgl-ctrl mapboxgl-ctrl-group';
  g.innerHTML='<button id="locbtn" type="button" title="Show my location" aria-label="Show my location"><span class="locico"></span></button>';
  g.firstChild.onclick=function(){ meFirst=true; send({type:'locate'}); };
  map.addControl({onAdd:function(){return g;},onRemove:function(){g.remove();}},'top-right'); })();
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
${poiLayersJs(10, false)}
  var tip = new mapboxgl.Popup({closeButton:false,closeOnClick:false,offset:12,className:'tip'});
  function showTip(lngLat, name, sub){ tip.setLngLat(lngLat).setHTML('<span></span>').addTo(map);
    var c = tip.getElement().querySelector('.mapboxgl-popup-content'); c.textContent = name;
    if (sub){ var m = document.createElement('small'); m.textContent = sub; c.appendChild(m); } }
  var KIND = ${JSON.stringify(Object.fromEntries(Object.entries(POI_STYLE).map(([k, v]) => [k, v.label])))};
  var poiOn = ${JSON.stringify(Object.keys(POI_STYLE))}, sqOn = true;
  function applyLayers(){
    var f = ['in',['get','kind'],['literal',poiOn]];
    map.setFilter('poi', f); map.setFilter('poi-label', f);
    ['sq-fill','sq-line','sq-label'].forEach(function(id){ map.setLayoutProperty(id,'visibility',sqOn?'visible':'none'); });
    if (!sqOn){ map.setFilter('sq-hover',['==',['get','label'],'']); }
  }
  document.querySelectorAll('#legend input[data-layer]').forEach(function(cb){
    cb.addEventListener('change', function(){
      var k = cb.getAttribute('data-layer');
      if (k==='squares') sqOn = cb.checked;
      else poiOn = cb.checked ? poiOn.concat([k]) : poiOn.filter(function(x){return x!==k;});
      tip.remove(); applyLayers(); });
  });
  var lg = document.getElementById('legend'), hd = document.getElementById('lg-hd');
  if (window.innerWidth < 520) { lg.className = 'closed'; hd.setAttribute('aria-expanded','false'); }
  hd.addEventListener('click', function(){ var c = lg.className==='closed'; lg.className = c?'':'closed';
    hd.setAttribute('aria-expanded', String(c)); document.getElementById('lg-chev').innerHTML = c?'&#9662;':'&#9656;'; });
  map.on('mousemove','poi',function(e){ var f=e.features[0]; map.getCanvas().style.cursor='pointer';
    showTip(f.geometry.coordinates.slice(), f.properties.name || KIND[f.properties.kind], KIND[f.properties.kind]); });
  map.on('mouseleave','poi',function(){ tip.remove(); map.getCanvas().style.cursor=''; });
  map.on('click','poi',function(e){ e.poiHit = true; var f=e.features[0];
    showTip(f.geometry.coordinates.slice(), f.properties.name || KIND[f.properties.kind], KIND[f.properties.kind]); });
  map.on('click','sq-fill',function(e){
    if (map.queryRenderedFeatures(e.point,{layers:['poi']}).length) return;
    send({type:'select',label:e.features[0].properties.label}); });
  map.on('mousemove','sq-fill',function(e){
    if (map.queryRenderedFeatures(e.point,{layers:['poi']}).length) { map.setFilter('sq-hover',['==',['get','label'],'']); return; }
    var p=e.features[0].properties; map.getCanvas().style.cursor='pointer';
    map.setFilter('sq-hover',['==',['get','label'],p.label]);
    showTip(e.lngLat, 'Square '+p.label, p.bonus?'Bonus square':(p.visited?'Visited':'')); });
  map.on('mouseleave','sq-fill',function(){map.getCanvas().style.cursor='';map.setFilter('sq-hover',['==',['get','label'],'']);tip.remove();});
  if (pending) setVisited(pending);
});
function onMsg(ev){ try{ var m=JSON.parse(ev.data); if(m.type==='visited'){ pending=m.labels; if(map.loaded()) setVisited(m.labels);} else if(m.type==='me') showMe(m); }catch(e){} }
window.addEventListener('message',onMsg); document.addEventListener('message',onMsg);
</script></body></html>`;
}
