import { useCallback, useEffect, useRef, type ComponentType } from 'react';
import { WebView as RNWebView } from 'react-native-webview';

import { useLocate, type Fix } from '@/lib/locate';
import { buildMapHtml } from './map-html';

// react-native-webview 14's intersected prop types collapse to `never` under these React types.
const WebView = RNWebView as unknown as ComponentType<any>;

type Props = { token: string; visitedLabels: string[]; onSelect: (label: string) => void };

export function SquareMap({ token, visitedLabels, onSelect }: Props) {
  const ref = useRef<{ injectJavaScript: (js: string) => void }>(null);
  const html = useRef(buildMapHtml(token)).current;
  const push = () =>
    ref.current?.injectJavaScript(
      `window.dispatchEvent(new MessageEvent('message',{data:${JSON.stringify(
        JSON.stringify({ type: 'visited', labels: visitedLabels }),
      )}}));true;`,
    );
  useEffect(push, [visitedLabels]);
  const deliver = useCallback((fix: Fix | { error: string }) =>
    ref.current?.injectJavaScript(
      `window.dispatchEvent(new MessageEvent('message',{data:${JSON.stringify(JSON.stringify({ type: 'me', ...fix }))}}));true;`,
    ), []);
  const locate = useLocate(deliver);
  return (
    <WebView
      ref={ref}
      originWhitelist={['*']}
      source={{ html, baseUrl: 'https://localhost' }}
      onLoadEnd={push}
      onMessage={(e: { nativeEvent: { data: string } }) => {
        const m = JSON.parse(e.nativeEvent.data);
        if (m.type === 'select') onSelect(m.label);
        else if (m.type === 'locate') locate();
      }}
      style={{ flex: 1 }}
    />
  );
}
