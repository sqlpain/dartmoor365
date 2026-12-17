import { useEffect, useMemo, useRef, type ComponentType } from 'react';
import { WebView as RNWebView, type WebViewMessageEvent } from 'react-native-webview';

import { buildMapHtml } from '@/lib/mapHtml';

// react-native-webview 14's class typings don't resolve under this project's React 19 types; loosen the JSX type only.
const WebView = RNWebView as unknown as ComponentType<any>;

type Props = { token: string; visited: string[]; onSelect: (label: string) => void };

// Native (iOS/Android): Mapbox GL JS inside a WebView.
export default function SquareMap({ token, visited, onSelect }: Props) {
  const ref = useRef<{ postMessage: (m: string) => void }>(null);
  const initial = useRef(visited);
  const html = useMemo(() => buildMapHtml(token, initial.current), [token]);
  useEffect(() => {
    ref.current?.postMessage(JSON.stringify({ type: 'visited', labels: visited }));
  }, [visited]);
  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const m = JSON.parse(e.nativeEvent.data);
      if (m.type === 'select') onSelect(m.label);
    } catch {}
  };
  return <WebView ref={ref} originWhitelist={['*']} source={{ html, baseUrl: 'https://localhost' }} onMessage={onMessage} style={{ flex: 1 }} />;
}
