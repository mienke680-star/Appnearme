import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

import type { LatLng } from '../lib/geo';

export type LocationState =
  | 'unknown'
  | 'undetermined'
  | 'denied'
  | 'granted-loading'
  | 'granted';

// Location permission is requested contextually — only once the Search
// screen actually mounts, never at app launch — and only after the user
// taps the "enable" prompt this hook exposes, not silently in the
// background.
export function useNearbyLocation() {
  const [status, setStatus] = useState<LocationState>('unknown');
  const [coords, setCoords] = useState<LatLng | null>(null);

  useEffect(() => {
    let cancelled = false;
    Location.getForegroundPermissionsAsync().then((res) => {
      if (cancelled) return;
      if (res.status === 'granted') {
        setStatus('granted-loading');
      } else if (res.status === 'denied' && !res.canAskAgain) {
        setStatus('denied');
      } else {
        setStatus('undetermined');
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchPosition = useCallback(async () => {
    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
      setStatus('granted');
    } catch {
      // Keep status as granted-loading -> fall back silently; distance/nearest
      // sort simply won't be available this session.
      setStatus('granted');
    }
  }, []);

  useEffect(() => {
    if (status === 'granted-loading') {
      fetchPosition();
    }
  }, [status, fetchPosition]);

  const requestPermission = useCallback(async () => {
    const res = await Location.requestForegroundPermissionsAsync();
    if (res.status === 'granted') {
      setStatus('granted-loading');
    } else {
      setStatus(res.canAskAgain ? 'undetermined' : 'denied');
    }
  }, []);

  return { status, coords, requestPermission };
}
