import React from 'react';
import LocationTracker from './components/LocationTracker.jsx';

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand">📍 Location Tracker</div>
        <div className="tagline">Live location on an OpenStreetMap background</div>
      </header>
      <main className="content">
        <LocationTracker />
      </main>
      <footer className="app-footer">Built with React, Vite, and OpenStreetMap tiles</footer>
    </div>
  );
}
