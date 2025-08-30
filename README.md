## How to run
1. Install things: `npm install`
2. Start dev server: `npm run dev`
3. Build: `npm run build`
4. Preview build: `npm run preview`

You need Node.js. If the dev link opens, click it.

## What I used
- React
- Vite
- Leaflet + React Leaflet

## Notes
- The browser will ask for location permission. Click Allow.
- Works best over HTTPS (some browsers block geolocation on HTTP).
- If icons don’t show, refresh the page.

## Folders (quick tour)
- `src/App.jsx` — main app
- `src/components/LocationTracker.jsx` — map and marker
- `src/hooks/useGeolocation.js` — gets the current position
- `src/lib/leafletIconsFix.js` — fixes Leaflet icon paths
- `src/styles.css` — some styles
