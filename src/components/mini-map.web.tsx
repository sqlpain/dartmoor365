import { useMemo } from 'react';

import { buildMiniMapHtml } from './mini-map-html';
import type { Poi } from '@/lib/nearby';
import type { SquareGeo } from '@/lib/square-geo';

export function MiniMap({ token, geo, pois }: { token: string; geo: SquareGeo; pois: Poi[] }) {
  const html = useMemo(() => buildMiniMapHtml(token, geo, pois), [token, geo, pois]);
  return <iframe title="Map of this square and its surroundings" srcDoc={html} style={{ border: 0, width: '100%', height: '100%', flex: 1 }} />;
}
