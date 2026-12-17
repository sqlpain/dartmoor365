import { useMemo } from 'react';

import { buildMiniMapHtml, type MiniMapMarker } from './mini-map-html';
import type { SquareGeo } from '@/lib/square-geo';

export function MiniMap({ token, geo, parking }: { token: string; geo: SquareGeo; parking: MiniMapMarker[] }) {
  const html = useMemo(() => buildMiniMapHtml(token, geo, parking), [token, geo, parking]);
  return <iframe title="Map of this square and its surroundings" srcDoc={html} style={{ border: 0, width: '100%', height: '100%', flex: 1 }} />;
}
