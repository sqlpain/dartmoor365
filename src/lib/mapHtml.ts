import squares from '../../data/squares.geo.json';

// Self-contained Mapbox GL page. Runs inside a WebView (native) or an iframe (web).
// Talks to the app by message: page -> app {type:'select', label}; app -> page {type:'visited', labels}.
export function buildMapHtml(token: string, visited: string[]): string {
  const data = JSON.stringify(squares).replace(/</g, '\\u003c');
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link href="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css" rel="stylesheet">
<style>html,body,#map{margin:0;height:100%}</style></head><body><div id="map"></div>
<script src="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js"></script>
<script>
mapboxgl.accessToken=${JSON.stringify(token)};
const data=${data};
let visited=new Set(${JSON.stringify(visited)});
const send=m=>{const s=JSON.stringify(m);
  if(window.ReactNativeWebView)window.ReactNativeWebView.postMessage(s);else parent.postMessage(s,'*');};
const map=new mapboxgl.Map({container:'map',style:'mapbox://styles/mapbox/outdoors-v12',center:[-3.95,50.58],zoom:9.3});
map.addControl(new mapboxgl.NavigationControl({showCompass:false}));
function paint(){
  const l=[...visited];
  map.setFeatureState; // feature-state needs ids; use a data-driven expression instead
  map.setPaintProperty('sq-fill','fill-color',['case',['in',['get','label'],['literal',l]],'#2e7d32',['==',['get','bonus'],true],'#f0b429','#ffffff']);
  map.setPaintProperty('sq-fill','fill-opacity',['case',['in',['get','label'],['literal',l]],0.5,0.1]);
}
map.on('load',()=>{
  map.addSource('sq',{type:'geojson',data});
  map.addLayer({id:'sq-fill',type:'fill',source:'sq',paint:{'fill-color':'#fff','fill-opacity':0.1}});
  map.addLayer({id:'sq-line',type:'line',source:'sq',paint:{'line-color':'#1b5e20','line-width':['interpolate',['linear'],['zoom'],8,0.3,12,1.2]}});
  map.addLayer({id:'sq-label',type:'symbol',source:'sq',minzoom:11,layout:{'text-field':['get','label'],'text-size':13},paint:{'text-color':'#1b5e20','text-halo-color':'#fff','text-halo-width':1.5}});
  paint();
  map.on('click','sq-fill',e=>{const f=e.features&&e.features[0];if(f)send({type:'select',label:f.properties.label});});
  map.on('mouseenter','sq-fill',()=>map.getCanvas().style.cursor='pointer');
  map.on('mouseleave','sq-fill',()=>map.getCanvas().style.cursor='');
  const b=new mapboxgl.LngLatBounds();data.features.forEach(f=>f.geometry.coordinates[0].forEach(c=>b.extend(c)));
  map.fitBounds(b,{padding:20,animate:false});
});
const onMsg=e=>{try{const m=JSON.parse(typeof e.data==='string'?e.data:'{}');
  if(m.type==='visited'){visited=new Set(m.labels);if(map.isStyleLoaded())paint();}}catch(_){}};
window.addEventListener('message',onMsg);document.addEventListener('message',onMsg);
</script></body></html>`;
}
