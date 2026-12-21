import { useCallback, useEffect, useMemo, useRef } from 'react';

import { useLocate, type Fix } from '@/lib/locate';
import { buildMapHtml } from './map-html';

type Props = { token: string; visitedLabels: string[]; onSelect: (label: string) => void };

export function SquareMap({ token, visitedLabels, onSelect }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const html = useMemo(() => buildMapHtml(token), [token]);
  const push = () =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ type: 'visited', labels: visitedLabels }), '*');
  useEffect(push, [visitedLabels]);
  const deliver = useCallback((fix: Fix | { error: string }) =>
    frame.current?.contentWindow?.postMessage(JSON.stringify({ type: 'me', ...fix }), '*'), []);
  const locate = useLocate(deliver);
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      try { const m = JSON.parse(e.data); if (m.type === 'select') onSelect(m.label); else if (m.type === 'locate') locate(); } catch {}
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, [onSelect, locate]);
  return <iframe ref={frame} srcDoc={html} onLoad={push} style={{ border: 0, width: '100%', height: '100%', flex: 1 }} />;
}
