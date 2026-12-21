import * as Location from 'expo-location';
import { useCallback, useEffect, useRef } from 'react';

export type Fix = { lng: number; lat: number; acc: number };

// Drives the map's "you are here" marker. The map page asks for a fix with {type:'locate'};
// we ask permission (browser prompt on web, system prompt on iOS/Android) and stream positions back.
export function useLocate(deliver: (fix: Fix | { error: string }) => void) {
  const sub = useRef<Location.LocationSubscription | null>(null);
  const stop = useCallback(() => { sub.current?.remove(); sub.current = null; }, []);
  useEffect(() => stop, [stop]);
  return useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return deliver({ error: 'Location permission was not granted.' });
      stop();
      sub.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 10 },
        (p) => deliver({ lng: p.coords.longitude, lat: p.coords.latitude, acc: p.coords.accuracy ?? 0 }),
      );
    } catch {
      deliver({ error: 'Could not get your location.' });
    }
  }, [deliver, stop]);
}
