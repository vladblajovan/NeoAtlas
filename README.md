# NeoAtlas

A 3D trip pre-experience web app. Fly through real-world terrain along road routes and discover points of interest — "feel before you go."

Built with CesiumJS, Google Photorealistic 3D Tiles, React, and TypeScript.

## Quick Start

```bash
git clone https://github.com/vladblajovan/NeoAtlas.git
cd NeoAtlas
npm install
npx vite
```

Open the URL shown in the terminal (usually http://localhost:5173).

A Cesium Ion token is included in the `.env` file. To use your own, replace the value in `.env` — get a free token at https://ion.cesium.com/tokens (needs "assets:read" and "geocode" scopes).

## Features

- **3D Globe** — Google Photorealistic 3D Tiles (same data as Google Earth) with real terrain, buildings, and roads
- **Search** — Find any place on Earth and fly to it
- **Route Builder** — Set start, waypoints, and destination to calculate a road route, then fly it
- **Curated Routes** — Pre-built iconic routes: Route 66, Pacific Coast Highway, Amalfi Coast, Swiss Alpine Pass, Great Ocean Road
- **Autopilot** — Camera follows the route at road level with smooth terrain-following altitude
- **Free Flight** — Break out of autopilot with WASD controls and fly anywhere
- **Points of Interest** — Auto-discovered along routes with HUD callouts and Wikidata detail panels
- **HUD** — Speed, altitude, heading, coordinates, route progress, and playback controls
- **Minimap & Compass** — Overhead route view and heading indicator during flight

## Controls

### Free Explore (default)
- **Click + drag** — Rotate globe
- **Scroll** — Zoom
- **Ctrl + click + drag** — Tilt

### During Route Flight (Autopilot)
- **Space** — Pause / resume
- **Click + drag** — Look around (pan and tilt)
- **Scroll** — Adjust altitude
- **- / +** buttons — Change speed (0.5x to 100x)
- **Arrow left / right** — Change speed (keyboard)
- **Progress bar** — Click or drag to seek to any point on the route
- **W / A / S / D** — Break into free flight mode
- **R** — Re-engage autopilot
- **Esc** — Exit to free explore

## Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **CesiumJS** — 3D globe rendering
- **Google Photorealistic 3D Tiles** — via Cesium Ion
- **Zustand** — State management
- **Tailwind CSS** — Styling
- **OSRM** — Road routing (free, no API key)
- **Nominatim** — Place search (free, no API key)
- **Overpass API** — POI discovery (free, no API key)
- **Wikidata** — POI details and images (free, no API key)

## Development

```bash
# Dev server
npx vite

# Run tests
npx vitest run

# Run single test file
npx vitest run src/services/__tests__/geocoding.test.ts

# Type check
npx tsc --noEmit

# Production build
npx vite build
```
