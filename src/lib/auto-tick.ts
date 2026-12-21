import * as Location from 'expo-location';
import { useEffect, useRef } from 'react';

import { pointInSquare, squareGeo } from './square-geo';
import type { Square } from './supabase';

// Explorer feature: while the app is open and this is on, tell the caller when the walker steps into
// a square that is not yet ticked. The caller decides how to confirm (we never tick silently).
export function useAutoTick(on: boolean, squares: Square[], visited: Set<number>, onEnter: (q: Square) => void) {
  const seen = useRef(new Set<number>());
  const ref = useRef({ squares, visited, onEnter });
  ref.current = { squares, visited, onEnter };
  useEffect(() => {
    if (!on) return;
    let sub: Location.LocationSubscription | null = null; let dead = false;
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || dead) return;
      sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.Balanced, distanceInterval: 25 }, (p) => {
        const pt = { lat: p.coords.latitude, lng: p.coords.longitude };
        const q = ref.current.squares.find((s) => { const g = squareGeo(s.label); return g && pointInSquare(g, pt); });
        if (!q || ref.current.visited.has(q.number) || seen.current.has(q.number)) return;
        seen.current.add(q.number); // ask once per square per session
        ref.current.onEnter(q);
      });
      if (dead) sub.remove();
    })();
    return () => { dead = true; sub?.remove(); };
  }, [on]);
}
