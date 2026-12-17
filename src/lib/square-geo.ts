import geo from './squares-geo.json';
import features from './square-features.json';

type Pt = { lat: number; lng: number };
export type SquareGeo = { coords: [number, number][]; bbox: [number, number, number, number] }; // bbox: west, south, east, north

const byLabel = new Map<string, any>((geo as any).features.map((f: any) => [f.properties.label, f]));

export function squareGeo(label: string | null | undefined): SquareGeo | null {
  const f = label ? byLabel.get(label) : null;
  if (!f) return null;
  const coords = f.geometry.coordinates[0] as [number, number][];
  const lngs = coords.map((c) => c[0]); const lats = coords.map((c) => c[1]);
  return { coords, bbox: [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)] };
}

export function pointInSquare(g: SquareGeo, p: Pt): boolean {
  const [w, s, e, n] = g.bbox;
  return p.lng >= w && p.lng <= e && p.lat >= s && p.lat <= n;
}

/** Named sites in or near the square, from the summaries data. */
export function squareFeatures(label: string | null | undefined): string[] {
  return (label && (features as Record<string, { features: string[] }>)[label]?.features) || [];
}

/** The area the context map shows: the square plus about one square's width of surroundings each way. */
export function contextBounds(g: SquareGeo): [number, number, number, number] {
  const [w, s, e, n] = g.bbox; const dw = e - w, dn = n - s;
  return [w - dw * 0.9, s - dn * 0.9, e + dw * 0.9, n + dn * 0.9];
}
