import { WebView as RNWebView } from 'react-native-webview';
import type { ComponentType } from 'react';

import { buildMiniMapHtml, type MiniMapMarker } from './mini-map-html';
import type { SquareGeo } from '@/lib/square-geo';

const WebView = RNWebView as unknown as ComponentType<any>;

export function MiniMap({ token, geo, parking }: { token: string; geo: SquareGeo; parking: MiniMapMarker[] }) {
  return (
    <WebView originWhitelist={['*']} source={{ html: buildMiniMapHtml(token, geo, parking), baseUrl: 'https://localhost' }}
      style={{ flex: 1 }} nestedScrollEnabled />
  );
}
