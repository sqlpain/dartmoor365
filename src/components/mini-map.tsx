import { WebView as RNWebView } from 'react-native-webview';
import type { ComponentType } from 'react';

import { buildMiniMapHtml } from './mini-map-html';
import type { Poi } from '@/lib/nearby';
import type { SquareGeo } from '@/lib/square-geo';

const WebView = RNWebView as unknown as ComponentType<any>;

export function MiniMap({ token, geo, pois }: { token: string; geo: SquareGeo; pois: Poi[] }) {
  return (
    <WebView originWhitelist={['*']} source={{ html: buildMiniMapHtml(token, geo, pois), baseUrl: 'https://localhost' }}
      style={{ flex: 1 }} nestedScrollEnabled />
  );
}
