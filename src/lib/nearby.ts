import { Linking } from 'react-native';

import facilitiesData from './facilities.json';
import torsData from './tors.json';

export type Kind = 'car_park' | 'toilets' | 'pub' | 'cafe';
export type Facility = {
  osm_id: string; kind: Kind; name: string | null; lat: number; lng: number;
  fee: string | null; capacity: number | null; operator: string | null;
  opening_hours: string | null; wheelchair: string | null; w3w: string | null;
};
export type Tor = { name: string; grid_ref: string; lat: number; lng: number; w3w: string | null };
export type Near<T> = T & { metres: number };

const facilities = facilitiesData as Facility[];
const tors = torsData as Tor[];

export function distanceMetres(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 +
    Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

function nearest<T extends { lat: number; lng: number }>(items: T[], from: { lat: number; lng: number }, n: number): Near<T>[] {
  return items.map((i) => ({ ...i, metres: distanceMetres(from, i) })).sort((a, b) => a.metres - b.metres).slice(0, n);
}

export function nearestFacilities(from: { lat: number; lng: number }, kind: Kind, n = 3): Near<Facility>[] {
  return nearest(facilities.filter((f) => f.kind === kind), from, n);
}

/** Tors within `radius` metres of a point (one mile square: about 1.2 km from the centre covers the corners). */
export function torsNear(from: { lat: number; lng: number }, radius = 1200): Near<Tor>[] {
  return nearest(tors, from, tors.length).filter((t) => t.metres <= radius);
}

export function formatDistance(m: number): string {
  return m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1609.34).toFixed(1)} mi`;
}

export const directionsUrl = (p: { lat: number; lng: number }) =>
  `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}&travelmode=driving`;
export const w3wUrl = (words: string) => `https://w3w.co/${words}`;
export const openUrl = (url: string) => Linking.openURL(url);

export type PoiKind = Kind | 'tor';
export type Poi = { kind: PoiKind; name: string; lat: number; lng: number };

/** Points of interest (car parks, toilets, pubs, cafes, tors) inside [west, south, east, north]. */
export function poisInBounds([w, s, e, n]: [number, number, number, number]): Poi[] {
  const inside = (p: { lat: number; lng: number }) => p.lng >= w && p.lng <= e && p.lat >= s && p.lat <= n;
  const label: Record<Kind, string> = { car_park: 'Car park', toilets: 'Public toilets', pub: 'Pub', cafe: 'Cafe' };
  return [
    ...facilities.filter(inside).map((f) => ({ kind: f.kind as PoiKind, name: f.name ?? label[f.kind], lat: f.lat, lng: f.lng })),
    ...tors.filter(inside).map((t) => ({ kind: 'tor' as PoiKind, name: t.name, lat: t.lat, lng: t.lng })),
  ];
}
