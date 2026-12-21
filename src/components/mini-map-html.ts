import type { Poi } from '@/lib/nearby';
import { poiCollection, poiLayersJs } from '@/lib/poi-style';
import { contextBounds, type SquareGeo } from '@/lib/square-geo';

// Self-contained Mapbox GL page: the square outlined, shown with enough surrounding moor, roads and
// villages to recognise it, plus nearby car parks.
export function buildMiniMapHtml(token: string, g: SquareGeo, poiList: Poi[]): string {
  const poly = { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [g.coords] } };
  const bounds = contextBounds(g);
  return `<!doctype html><html><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<link href="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.css" rel="stylesheet">
<script src="https://api.mapbox.com/mapbox-gl-js/v3.9.0/mapbox-gl.js"></script>
<style>html,body,#map{margin:0;height:100%;width:100%;background:#E8E4D8}.mapboxgl-canvas{filter:saturate(.62) sepia(.14) contrast(.97)}.mapboxgl-ctrl-group{border-radius:2px!important;box-shadow:0 1px 3px rgba(15,25,18,.25)!important}</style></head>
<body><div id="map"></div><script>
mapboxgl.accessToken = ${JSON.stringify(token)};
var square = ${JSON.stringify(poly)}, pois = ${JSON.stringify(poiCollection(poiList))};
var map = new mapboxgl.Map({container:'map', style:'mapbox://styles/mapbox/outdoors-v12',
  bounds:${JSON.stringify(bounds)}, fitBoundsOptions:{padding:8}, scrollZoom:false, attributionControl:true});
map.addControl(new mapboxgl.NavigationControl({showCompass:false}));
map.on('load', function(){
  map.addSource('sq',{type:'geojson',data:square});
  map.addLayer({id:'sq-fill',type:'fill',source:'sq',paint:{'fill-color':'#35603A','fill-opacity':0.14}});
  map.addLayer({id:'sq-line',type:'line',source:'sq',paint:{'line-color':'#1B3022','line-width':2.5}});
${poiLayersJs(9)}
});
</script></body></html>`;
}
