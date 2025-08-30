import { useEffect, useRef, useState } from 'react';

export function useGeolocation({
  highAccuracy = true,
  timeout = 5000,
  maximumAge = 10000,
  autostart = true,
} = {}) {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [watching, setWatching] = useState(false);
  const watchIdRef = useRef(null);

  const start = () => {
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by your browser');
      return;
    }
    if (watchIdRef.current != null) return; // already watching, so skip
    const id = navigator.geolocation.watchPosition(
      (p) => {
        setPosition({
          lat: p.coords.latitude,
          lng: p.coords.longitude,
          accuracy: p.coords.accuracy,
          heading: p.coords.heading,
          speed: p.coords.speed,
          timestamp: p.timestamp,
        });
        setError(null);
        setWatching(true);
      },
      (e) => {
        setError(e.message || 'Failed to get location');
        setWatching(false);
      },
      { enableHighAccuracy: highAccuracy, timeout, maximumAge }
    );
    watchIdRef.current = id;
  };

  const stop = () => {
    if (watchIdRef.current != null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
      setWatching(false);
    }
  };

  useEffect(() => {
    if (autostart) start();
    return () => stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { position, error, start, stop, watching };
}
