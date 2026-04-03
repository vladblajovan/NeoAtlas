# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NeoAtlas is a "feel before you go" 3D trip pre-experience web app. Users fly through real-world terrain along road routes, discovering points of interest — built with CesiumJS for 3D globe rendering and React for UI.

## Commands

```bash
# Development server
npx vite

# Run all tests
npx vitest run

# Run a specific test file
npx vitest run src/services/__tests__/geocoding.test.ts

# Run tests in watch mode
npx vitest

# Type checking
npx tsc --noEmit

# Build for production
npx vite build
```

## Architecture

**Rendering:** CesiumJS viewer (`GlobeViewer.tsx`) manages the 3D globe with Cesium World Terrain and satellite imagery. The viewer instance is stored on `window.__cesiumViewer` for access by the flight system and entity components.

**Flight system:** A state machine in `src/flight/FlightController.ts` manages three camera modes:
- **FreeExploreMode** — Default Cesium camera controls
- **AutopilotMode** — Follows a `CameraPath` built from sampled route geometry with terrain elevation
- **FreeFlyMode** — WASD + mouse look controls with pointer lock

Mode transitions are triggered by keyboard (Esc, F/WASD, R) and the FlightController handles teardown/setup of each mode.

**State:** Three Zustand stores in `src/store/`:
- `useFlightStore` — camera position, flight mode, playback state
- `useRouteStore` — active route, waypoints, POIs, saved routes (persisted to localStorage)
- `useUIStore` — active panel, selected POI

**Services** in `src/services/` wrap external APIs:
- `routing.ts` — OSRM (road routes)
- `geocoding.ts` — Nominatim (place search)
- `pois.ts` — Overpass API (POI discovery)
- `wikidata.ts` — Wikidata (POI enrichment)
- `terrain.ts` — Cesium terrain provider (elevation sampling)

**UI layers** over the full-screen globe:
- `components/hud/` — Flight instruments, progress bar, POI callouts, compass, minimap
- `components/panels/` — Sliding panels for route builder, search, curated routes, POI detail
- `components/ui/` — TopBar, Toolbar, Panel wrapper

## Environment

Requires a Cesium Ion token in `.env`:
```
VITE_CESIUM_ION_TOKEN=your_token_here
```
Get a free token at https://ion.cesium.com/tokens

## Key Patterns

- Entity management (route polyline, POI markers) is done via direct Cesium `viewer.entities` API rather than Resium components, for performance with large datasets.
- Camera path interpolation samples route geometry at ~200m intervals, queries terrain elevation, then uses lerp/slerp for smooth camera movement.
- POI discovery queries Overpass API with `around` clauses sampled every ~50 points along the route geometry.
- All external API services return `null` or `[]` on failure — no thrown exceptions.
