import type { Poi } from './nearby';

// One look for points of interest on every map: colour and a one-letter label per kind.
export const POI_STYLE: Record<Poi['kind'], { label: string; colour: string; letter: string }> = {
  car_park: { label: 'Car park', colour: '#3F5F7A', letter: 'P' },
  toilets: { label: 'Toilets', colour: '#6A5A8C', letter: 'W' },
  pub: { label: 'Pub', colour: '#9A4A2B', letter: 'B' },
  cafe: { label: 'Cafe', colour: '#2F7F7A', letter: 'C' },
  tor: { label: 'Tor', colour: '#566358', letter: 'T' },
};

/** Mapbox GL JS code that adds a circle and a letter layer for each kind from a FeatureCollection named `pois`. */
export function poiLayersJs(minzoom: number, popup = true): string {
  const colour = ['match', ['get', 'kind'], ...Object.entries(POI_STYLE).flatMap(([k, v]) => [k, v.colour]), '#566358'];
  const letter = ['match', ['get', 'kind'], ...Object.entries(POI_STYLE).flatMap(([k, v]) => [k, v.letter]), ''];
  return `
  map.addSource('poi',{type:'geojson',data:pois});
  map.addLayer({id:'poi',type:'circle',source:'poi',minzoom:${minzoom},paint:{'circle-radius':['interpolate',['linear'],['zoom'],9,3,14,9],
    'circle-color':${JSON.stringify(colour)},'circle-stroke-color':'#fff','circle-stroke-width':1.5}});
  map.addLayer({id:'poi-label',type:'symbol',source:'poi',minzoom:${minzoom + 3},layout:{'text-field':${JSON.stringify(letter)},'text-size':11,'text-allow-overlap':true},paint:{'text-color':'#fff'}});
${popup ? `  map.on('click','poi',function(e){ var p=e.features[0].properties;
    new mapboxgl.Popup().setLngLat(e.features[0].geometry.coordinates).setText(p.name).addTo(map); });` : ''}`;
}

export function poiCollection(pois: Poi[]) {
  return { type: 'FeatureCollection', features: pois.map((p) => ({
    type: 'Feature', properties: { kind: p.kind, name: p.name }, geometry: { type: 'Point', coordinates: [p.lng, p.lat] } })) };
}
