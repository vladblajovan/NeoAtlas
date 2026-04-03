# NeoAtlas — Design Specification

**Date:** 2026-04-03
**Status:** Approved

## Vision

NeoAtlas is a "feel before you go" trip pre-experience tool. Users discover and emotionally experience future trips by flying through real-world 3D terrain with satellite imagery. The globe is the product — UI is the control surface. Every decision favors immersion and wonder over data density.

## Tech Stack

- **Framework:** React 18 + TypeScript + Vite
- **3D Globe:** CesiumJS + Resium (React bindings)
- **State:** Zustand
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Geo utilities:** @turf/turf, polyline (OSRM decode)
- **Cesium build plugin:** vite-plugin-cesium

## External APIs

All free-tier friendly. Only Cesium Ion requires a key (free signup).

| Service | Purpose | Auth | Rate Limits |
|---------|---------|------|-------------|
| Cesium Ion | Terrain + satellite imagery | Free API key | 500k tiles/month |
| OSRM Demo | Road routing | None | Fair use |
| Nominatim | Place geocoding/search | None | 1 req/sec |
| Overpass API | POI discovery (OSM) | None | Generous, bursty |
| Wikidata | POI details, images, descriptions | None | Generous |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React + Vite App                   │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌───────────────────┐  │
│  │  Globe    │  │  HUD     │  │  Panels           │  │
│  │  Viewer   │  │  Overlay │  │  (Route Builder,  │  │
│  │ (Cesium)  │  │          │  │   POI Detail,     │  │
│  │           │  │  Speed   │  │   Layer Controls,  │  │
│  │  Terrain  │  │  Alt.    │  │   Curated Routes)  │  │
│  │  Imagery  │  │  Coords  │  │                    │  │
│  │  Entities │  │  POI tip │  │                    │  │
│  └──────────┘  └──────────┘  └───────────────────┘  │
│       │              │               │                │
│  ┌──────────────────────────────────────────────┐    │
│  │           State Management (Zustand)          │    │
│  │  Camera state ←→ Route state ←→ UI state     │    │
│  └──────────────────────────────────────────────┘    │
│                        │                              │
│  ┌──────────────────────────────────────────────┐    │
│  │              Service Layer                    │    │
│  │  RouteService   POIService   FlightService   │    │
│  │  (OSRM)        (Overpass +   (Camera path    │    │
│  │                 Wikidata)     interpolation)  │    │
│  └──────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────┘
```

Three UI zones layered over the full-screen globe:

1. **Globe Viewer** — CesiumJS rendering terrain, satellite imagery, route polylines, POI markers.
2. **HUD Overlay** — Transparent flight instruments: speed, altitude, heading, coordinates, POI callouts, route progress. Non-blocking.
3. **Side Panels** — Route builder, POI detail cards, layer controls, curated route library. Slide in/out from the left.

## Flight System

### Three Flight Modes

**Free Explore** (default)
- Standard Cesium camera: click-drag rotate, scroll zoom, right-drag tilt.
- Available at all times. Globe navigation baseline.

**Route Autopilot**
- Camera follows a calculated road route at terrain elevation + offset (default 50m above road).
- Route geometry from OSRM is sampled at ~50m intervals, each point gets terrain elevation from Cesium.
- Camera heading = smoothed direction to next point. Camera pitch = slight downward tilt (~-15°).
- User controls: Space (play/pause), mouse (look around), scroll (altitude offset), left/right arrows (speed), Esc (exit to free explore).
- Auto-slowdown near POIs for callout readability.
- Smooth acceleration/deceleration at route start and end.

**Free Flight**
- WASD flight-sim controls: W/S forward/back, A/D strafe, Q/E altitude, mouse look.
- Activated from autopilot by pressing F or any WASD key — camera detaches from route.
- Press R to re-engage autopilot at nearest route point.
- Route polyline stays visible while in free flight.

### Mode Transitions

- Free Explore → Autopilot: User creates/selects a route, clicks "Fly". Camera smoothly transitions to route start.
- Autopilot → Free Flight: Press F or WASD. Camera detaches, route stays visible.
- Free Flight → Autopilot: Press R. Camera smoothly re-engages nearest route point.
- Any → Free Explore: Press Esc. Returns to standard globe controls, route stays on map.

### Camera Path Interpolation

1. OSRM returns route geometry (encoded polyline of lat/lng points).
2. Decode and sample at regular intervals (~50m apart) using Turf.js `along()`.
3. Query Cesium terrain provider for elevation at each sample point.
4. Camera position = sample point at terrain elevation + altitude offset.
5. Camera heading = bearing to next sample, smoothed with lerp to avoid jerky rotation.
6. Camera pitch = -15° default, adjustable by user.
7. Speed: user-controlled base speed, with auto-adjustments near POIs and on steep terrain.

## Route System

### Route Builder

- Side panel with start, optional waypoints, and destination fields.
- Input via place search (Nominatim geocoding) or click-on-globe.
- OSRM calculates the road route between all points.
- Route displayed as a 3D polyline on the globe (blue, slightly elevated above terrain).
- Stats shown: total distance, estimated drive time.
- Waypoints are draggable on the globe for interactive adjustment.
- "Preview" button zooms camera to show full route extent.
- "Fly Route" button starts autopilot from the beginning.
- Routes saved to localStorage for persistence across sessions.

### Curated Routes Library

Pre-built iconic routes stored as JSON files in `public/data/curated-routes/`:

- **Route 66** — Chicago → Los Angeles, 2,451 mi
- **Pacific Coast Highway** — San Francisco → San Diego, 612 mi
- **Swiss Alpine Pass** — Zurich → Zermatt, 186 mi
- **Amalfi Coast** — Naples → Salerno, 78 mi
- **Great Ocean Road** — Melbourne → Warrnambool, 151 mi

Each JSON file contains: name, description, waypoints (lat/lng), route metadata. When selected, the route is loaded into the route builder and the OSRM route is calculated on the fly.

Browsed via a card-based library panel with route name, thumbnail gradient, distance, and short description.

## POI System

### Discovery

- When a route is calculated, query Overpass API for notable POIs within ~5km corridor of the route path.
- Query categories: tourism (attractions, viewpoints, museums), natural (peaks, waterfalls, national parks), historic sites.
- Results are placed as 3D billboard markers on the globe along the route.

### HUD Callouts

- During autopilot/free flight, a callout card fades in at top-right when the camera approaches a POI (~2 mi).
- Shows: icon, name, category, distance ahead, one-line description.
- Non-blocking — doesn't pause flight.
- Fades out when the POI is passed.
- Press E or click the callout to open the full detail panel.

### Detail Panel

- Slides in from the right. Shows full POI information pulled from Wikidata:
  - Thumbnail image (Wikidata/Commons)
  - Name, category tags
  - Description paragraph
  - Elevation, area (if applicable)
  - Link to Wikipedia article
- Flight pauses while detail panel is open. Close to resume.

## UI Layout

### Always Visible

- **Top bar** — "NEOATLAS" logo, flight mode badge (color-coded: amber for autopilot, purple for free flight, none for explore), nav buttons (Layers, Routes, Settings).
- **Left toolbar** — Collapsed icon buttons that expand into slide-out panels: search, route builder, curated routes, POI list.
- **Compass** — Top area, rotates with camera heading. Red N indicator.

### During Flight (Autopilot / Free Flight)

- **Bottom HUD bar** — Speed (km/h), altitude (m), heading (degrees + cardinal), coordinates (lat/lng). All update in real-time.
- **Route progress bar** — Above the stats row. Shows start/end labels, percentage complete, animated position dot.
- **Playback controls** — Play/pause, skip forward/back (to next/prev POI), speed multiplier (0.5x, 1x, 2x, 4x).
- **POI callout** — Top-right, proximity-triggered.
- **Minimap** — Bottom-right, small 2D overhead view showing current position on the route.

### Visual Design

- Dark, glassy UI: semi-transparent panels with backdrop-blur over the 3D globe.
- Primary accent: blue (#2563eb) — actions, route lines, active states.
- Secondary accent: amber (#f59e0b) — autopilot indicators.
- Minimal chrome — the globe is the hero. UI elements are subtle overlays that don't compete with the terrain.
- Tailwind CSS utility classes throughout.

## Project Structure

```
NeoAtlas/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.ts
├── .env.example                  # VITE_CESIUM_ION_TOKEN=...
│
├── public/
│   └── data/
│       └── curated-routes/
│           ├── route-66.json
│           ├── pacific-coast.json
│           ├── swiss-alpine.json
│           ├── amalfi-coast.json
│           └── great-ocean-road.json
│
└── src/
    ├── main.tsx
    ├── App.tsx
    │
    ├── components/
    │   ├── globe/
    │   │   ├── GlobeViewer.tsx    # CesiumJS viewer setup + terrain config
    │   │   ├── RouteEntity.tsx    # 3D route polyline on globe
    │   │   └── POIMarker.tsx      # 3D billboard markers for POIs
    │   │
    │   ├── hud/
    │   │   ├── FlightHUD.tsx      # Bottom bar: speed, alt, heading, coords
    │   │   ├── ProgressBar.tsx    # Route completion progress
    │   │   ├── Compass.tsx        # Rotating compass widget
    │   │   ├── Minimap.tsx        # 2D overhead position view
    │   │   └── POICallout.tsx     # Proximity-triggered HUD popup
    │   │
    │   ├── panels/
    │   │   ├── RouteBuilder.tsx   # Start/waypoint/destination builder
    │   │   ├── CuratedRoutes.tsx  # Pre-built route library browser
    │   │   ├── POIDetail.tsx      # Full POI info card
    │   │   ├── LayerControls.tsx  # Toggle terrain/imagery/POIs
    │   │   └── SearchBar.tsx      # Place search (Nominatim geocoding)
    │   │
    │   └── ui/
    │       ├── Toolbar.tsx        # Left icon toolbar
    │       ├── TopBar.tsx         # Header with mode badge
    │       └── Panel.tsx          # Reusable sliding panel wrapper
    │
    ├── services/
    │   ├── routing.ts             # OSRM API — route calculation
    │   ├── geocoding.ts           # Nominatim — place search
    │   ├── pois.ts                # Overpass API — POI discovery
    │   ├── wikidata.ts            # Wikidata — POI details + images
    │   └── terrain.ts             # Cesium terrain elevation queries
    │
    ├── flight/
    │   ├── FlightController.ts    # Main flight state machine
    │   ├── AutopilotMode.ts       # Route-following camera animation
    │   ├── FreeFlyMode.ts         # WASD flight-sim controls
    │   ├── FreeExploreMode.ts     # Default Cesium camera (passthrough)
    │   └── CameraPath.ts          # Route → camera spline interpolation
    │
    ├── store/
    │   ├── useFlightStore.ts      # Camera state, mode, speed, position
    │   ├── useRouteStore.ts       # Active route, waypoints, progress
    │   └── useUIStore.ts          # Panel visibility, selected POI
    │
    ├── types/
    │   └── index.ts               # Route, POI, FlightMode, CuratedRoute
    │
    └── utils/
        ├── geo.ts                 # Distance, bearing, coord helpers
        └── interpolation.ts       # Lerp, slerp, spline utilities
```

## Phased Delivery

### Phase 1 — Foundation

Get a working globe you can explore.

- Vite + React + TypeScript project scaffold
- CesiumJS globe with Cesium World Terrain + Bing Maps Aerial imagery
- Free explore camera mode (default Cesium controls)
- Basic UI shell: top bar with logo, left toolbar (collapsed)
- Place search via Nominatim geocoding — search and fly to locations
- Environment config for Cesium Ion token

### Phase 2 — Routes & Flight

The core "feel the trip" experience.

- Route builder panel: start/waypoints/destination with Nominatim search
- OSRM routing integration: calculate road routes between points
- 3D route polyline rendered on the globe
- Camera path generation: sample route geometry, query terrain elevation, build spline
- Autopilot mode: camera follows route with smooth interpolation
- Free flight mode: WASD controls with mouse look
- Mode transitions: autopilot ↔ free flight ↔ free explore
- Flight HUD: speed, altitude, heading, coordinates
- Route progress bar with playback controls (play/pause, speed)

### Phase 3 — Discovery & Polish

Discovery, delight, and completeness.

- Overpass API integration: discover POIs along route corridor
- POI 3D markers on the globe
- HUD callouts: proximity-triggered popup during flight
- POI detail panel: Wikidata enrichment with images, descriptions, stats
- Curated routes library: 5 pre-built iconic routes with card browser
- Minimap (2D overhead view)
- Compass widget
- Route saving to localStorage
- Smooth camera transitions between modes
- Loading states, error handling, polish
