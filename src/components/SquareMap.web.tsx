import { useEffect, useMemo, useRef } from 'react';

import { buildMapHtml } from '@/lib/mapHtml';

type Props = { token: string; visited: string[]; onSelect: (label: string) => void };

// Web: same page in an iframe.
export default function SquareMap({ token, visited, onSelect }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const initial = useRef(visited);
  const html = useMemo(() => buildMapHtml(token, initial.current), [token]);
  useEffect(() => {
    ref.current?.contentWindow?.postMessage(JSON.stringify({ type: 'visited', labels: visited }), '*');
  }, [visited]);
  useEffect(() => {
    const h = (e: MessageEvent) => {
      if (e.source !== ref.current?.contentWindow) return;
      try {
        const m = JSON.parse(e.data);
        if (m.type === 'select') onSelect(m.label);
      } catch {}
    };
    window.addEventListener('message', h);
    return () => window.removeEventListener('message', h);
  }, [onSelect]);
  return <iframe ref={ref} srcDoc={html} style={{ border: 0, width: '100%', height: '100%' }} title="Dartmoor squares map" />;
}
