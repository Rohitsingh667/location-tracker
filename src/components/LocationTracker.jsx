import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Circle, useMap } from 'react-leaflet';
import { useGeolocation } from '../hooks/useGeolocation.js';
import '../lib/leafletIconsFix.js';

function MapController({ center, follow, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (!map) return;
    if (center && follow) {
      map.setView([center.lat, center.lng], map.getZoom(), { animate: true });
    }
  }, [center, follow, map]);

  useEffect(() => {
    if (!map || !zoom) return;
    map.setZoom(zoom);
  }, [zoom, map]);

  return null;
}

export default function LocationTracker() {
  const query = new URLSearchParams(window.location.search);
  const initialLat = query.get('lat');
  const initialLng = query.get('lng');
  const initialZoom = query.get('z');
  const followParam = query.get('follow');

  const [follow, setFollow] = useState(followParam == null ? true : followParam === '1');
  const [zoom, setZoom] = useState(initialZoom ? Number(initialZoom) : 15);
  const [path, setPath] = useState([]);
  const mapRef = useRef(null);

  const { position, error, start, stop, watching } = useGeolocation({ autostart: true });

  const center = useMemo(() => {
    if (position) return { lat: position.lat, lng: position.lng };
    if (initialLat && initialLng) return { lat: Number(initialLat), lng: Number(initialLng) };
    return { lat: 37.7749, lng: -122.4194 }; // default to SF
  }, [position, initialLat, initialLng]);

  // Track a trail of positions
  useEffect(() => {
    if (!position) return;
    setPath((prev) => {
      const next = [...prev, [position.lat, position.lng]];
      return next.slice(-200); // keep last 200 points
    });
  }, [position]);

  // Update URL when position changes (if following)
  useEffect(() => {
    if (!position) return;
    const url = new URL(window.location.href);
    url.searchParams.set('lat', position.lat.toFixed(6));
    url.searchParams.set('lng', position.lng.toFixed(6));
    url.searchParams.set('z', String(zoom));
    url.searchParams.set('follow', follow ? '1' : '0');
    window.history.replaceState({}, '', url.toString());
  }, [position, zoom, follow]);

  const toggleFollow = () => setFollow((f) => !f);

  const recenter = () => {
    if (!mapRef.current || !position) return;
    const map = mapRef.current;
    map.setView([position.lat, position.lng], map.getZoom(), { animate: true });
  };

  const handleCopy = async () => {
    const url = new URL(window.location.href);
    if (position) {
      url.searchParams.set('lat', position.lat.toFixed(6));
      url.searchParams.set('lng', position.lng.toFixed(6));
    }
    url.searchParams.set('z', String(zoom));
    url.searchParams.set('follow', follow ? '1' : '0');
    try {
      await navigator.clipboard.writeText(url.toString());
      alert('Share link copied to clipboard');
    } catch {
      alert('Failed to copy link');
    }
  };

  const handleShare = async () => {
    const url = new URL(window.location.href);
    if (position) {
      url.searchParams.set('lat', position.lat.toFixed(6));
      url.searchParams.set('lng', position.lng.toFixed(6));
    }
    url.searchParams.set('z', String(zoom));
    url.searchParams.set('follow', follow ? '1' : '0');
    const shareData = {
      title: 'Live Location',
      text: 'Here is my live location',
      url: url.toString(),
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (e) {
        console.error(e);
      }
    } else {
      await handleCopy();
    }
  };

  const eventHandlers = useMemo(() => ({
    moveend: (e) => {
      const z = e.target.getZoom();
      setZoom(z);
    },
  }), []);

  return (
    <div className="tracker-layout">
      <div className="control-panel">
        <div className="status-line">
          <span className={`badge ${watching ? 'online' : 'offline'}`}>{watching ? 'Tracking' : 'Stopped'}</span>
          {position && (
            <span className="coord">{position.lat.toFixed(5)}, {position.lng.toFixed(5)}</span>
          )}
          {position && typeof position.accuracy === 'number' && (
            <span className="accuracy">±{Math.round(position.accuracy)} m</span>
          )}
          {error && <span className="error">{error}</span>}
        </div>
        <div className="controls">
          <button className="btn primary" onClick={watching ? stop : start}>{watching ? 'Stop' : 'Start'} Tracking</button>
          <button className={`btn ${follow ? 'muted' : ''}`} onClick={toggleFollow}>{follow ? 'Following' : 'Free pan'}</button>
          <button className="btn" onClick={recenter}>Recenter</button>
          <div className="spacer" />
          <button className="btn" onClick={handleCopy}>Copy Link</button>
          <button className="btn" onClick={handleShare}>Share…</button>
        </div>
      </div>

      <div className="map-wrapper">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={zoom}
          className="map"
          whenCreated={(m) => (mapRef.current = m)}
          eventHandlers={eventHandlers}
        >
          <MapController center={position || center} follow={follow} zoom={zoom} />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {position && (
            <>
              <Marker position={[position.lat, position.lng]} />
              {typeof position.accuracy === 'number' && (
                <Circle center={[position.lat, position.lng]} radius={position.accuracy} pathOptions={{ color: '#3b82f6', opacity: 0.25 }} />
              )}
            </>
          )}
          {path.length > 1 && (
            <Polyline positions={path} pathOptions={{ color: '#10b981', weight: 3, opacity: 0.8 }} />
          )}
        </MapContainer>
      </div>
    </div>
  );
}
