import type { SquareGeo } from '@/lib/square-geo';

export type MiniMapMarker = { lat: number; lng: number; name: string };

// Self-contained Mapbox GL page: the square outlined, shown with enough surrounding moor, roads and
// villages to recognise it, plus nearby car parks.
export function buildMiniMapHtml(token: string, g: SquareGeo, parking: MiniMapMarker[]): string {
  const poly = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [g.coords] } };
  const pts = { type: 'FeatureCollection', features: parking.map((p) => ({
    type: 'Feature', properties: { name: p.name }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } })) };
  const [w, s, e, n] = g.bbox;
  // Pad by one square each way so the surroundings are visible.
  const dw = e - w, dn = n - s;
  const bounds = [w - dw * 0.9, s - dn * 0.9, e + dw * 0.9, n + dn * 0.9];
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link href="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css" rel="stylesheet">
<script src="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js"></script>
<style>html,body,#map{margin:0;height:100%;width:100%}</style></head>
<body><div id="map"></div><script>
mapboxgl.accessToken = ${JSON.stringify(token)};
var square = ${JSON.stringify(poly)}, parking = ${JSON.stringify(pts)};
var map = new mapboxgl.Map({container:'map', style:'mapbox://styles/mapbox/outdoors-v12',
  bounds:${JSON.stringify(bounds)}, fitBoundsOptions:{padding:8}, scrollZoom:false, attributionControl:true});
map.addControl(new mapboxgl.NavigationControl({showCompass:false}));
map.on('load', function(){
  map.addSource('sq',{type:'geojson',data:square});
  map.addLayer({id:'sq-fill',type:'fill',source:'sq',paint:{'fill-color':'#35603A','fill-opacity':0.18}});
  map.addLayer({id:'sq-line',type:'line',source:'sq',paint:{'line-color':'#27472B','line-width':3}});
  map.addSource('pk',{type:'geojson',data:parking});
  map.addLayer({id:'pk',type:'circle',source:'pk',paint:{'circle-radius':8,'circle-color':'#3F5F7A','circle-stroke-color':'#fff','circle-stroke-width':1.5}});
  map.addLayer({id:'pk-label',type:'symbol',source:'pk',layout:{'text-field':'P','text-size':11,'text-allow-overlap':true},paint:{'text-color':'#fff'}});
  map.on('click','pk',function(e){ new mapboxgl.Popup().setLngLat(e.features[0].geometry.coordinates).setText(e.features[0].properties.name).addTo(map); });
});
</script></body></html>`;
}
