# Accepted features

No cards accepted yet. Record evidence here after human review.

## Shared decisions

- Stack: Node.js 22.12+, React, Vite; tests with Vitest, Testing Library and jsdom (no network).
- Map (card 001): no map library; a hand-made SVG (`src/WorldMap.jsx`, equirectangular `project(lat, lng)`) over a coarse continent outline embedded in `src/worldOutline.js`. No tiles, API key or extra dependency. Markers are SVG children of `<WorldMap>`.
- Position representation: `Stop = { id: string, name: string, lat, lng, arrival }`, `arrival` in UTC milliseconds. `Route = { source: 'google' | 'offline', stops: Stop[], total: number }` (`total` = valid stops in the source before sampling). A position of Santa is a `Stop` (or one derived from it).
- Route source (`src/route.js`): `loadRoute({ fetchFn, search, timeoutMs })` never rejects. It fetches Google's 2019 snapshot at runtime (never stored in the repo), keeps `id`, `city`, `arrival`, `location.lat/lng`, skips invalid entries, drops the return to Santa's Village and samples 12 stops. Any network/HTTP/data error, or 5 s timeout, returns `offlineRoute`; `?route=offline` skips the network.
- Offline route: 5 fictional stops in `offlineStops` (`src/route.js`), on 24–25 Dec 2019 UTC. Tests build synthetic Google-shaped responses from it and inject `fetchFn`/`loader` (`<App loader={...} />`).
- UI helpers in `src/RouteView.jsx`: `formatArrival`, `stopLabel` (Start / 1..n / End), `StopList`, `StopMarkers`.

## Commands

Run from the repository root.

| Purpose | Command |
|---|---|
| Install dependencies (once) | `npm install` |
| Start the app (http://127.0.0.1:5173) | `npm run dev` |
| Run the tests | `npm test` |
| Production build (output in `dist/`) | `npm run build` |
