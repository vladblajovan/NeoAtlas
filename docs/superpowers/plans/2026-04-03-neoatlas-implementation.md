# NeoAtlas Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a 3D globe-based trip pre-experience tool that lets users fly through real-world terrain along road routes, discovering points of interest — a "feel before you go" experience.

**Architecture:** React SPA with CesiumJS for 3D globe rendering (terrain + satellite imagery), Zustand for state management, and a service layer connecting to free APIs (OSRM for routing, Nominatim for geocoding, Overpass + Wikidata for POIs). Three flight modes (free explore, route autopilot, free flight) managed by a state machine.

**Tech Stack:** React 18, TypeScript, Vite, CesiumJS + Resium, Zustand, Tailwind CSS, Vitest, @turf/turf, @mapbox/polyline, Lucide React

**Spec:** `docs/superpowers/specs/2026-04-03-neoatlas-design.md`

---

## Phase 1 — Foundation

### Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `tsconfig.node.json`
- Create: `tailwind.config.ts`
- Create: `postcss.config.js`
- Create: `index.html`
- Create: `.env.example`
- Create: `.gitignore`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/index.css`

- [ ] **Step 1: Initialize project and install dependencies**

```bash
cd /Users/vladblajovan/Developer/GitHub/NeoAtlas
npm init -y
npm install react@18 react-dom@18 cesium resium zustand @turf/turf @mapbox/polyline lucide-react
npm install -D typescript @types/react @types/react-dom vite @vitejs/plugin-react vite-plugin-cesium tailwindcss @tailwindcss/vite vitest @testing-library/react @testing-library/jest-dom happy-dom @types/node
```

- [ ] **Step 2: Create vite.config.ts**

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import cesium from 'vite-plugin-cesium';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), cesium(), tailwindcss()],
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
  },
});
```

- [ ] **Step 3: Create tsconfig.json**

```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "types": ["vitest/globals"]
  },
  "include": ["src"]
}
```

- [ ] **Step 4: Create index.html**

```html
<!-- index.html -->
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>NeoAtlas</title>
  </head>
  <body class="m-0 p-0 overflow-hidden">
    <div id="root" style="width: 100vw; height: 100vh;"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 5: Create src/index.css**

```css
/* src/index.css */
@import "tailwindcss";

html, body, #root {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow: hidden;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

/* Override Cesium widget defaults */
.cesium-viewer-bottom {
  display: none !important;
}

.cesium-viewer-animationContainer,
.cesium-viewer-timelineContainer,
.cesium-viewer-fullscreenContainer {
  display: none !important;
}
```

- [ ] **Step 6: Create src/main.tsx and src/App.tsx**

```tsx
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Ion } from 'cesium';
import App from './App';
import './index.css';

Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ION_TOKEN || '';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

```tsx
// src/App.tsx
export default function App() {
  return (
    <div className="w-full h-full relative">
      <div className="absolute inset-0 bg-slate-900 flex items-center justify-center text-white">
        NeoAtlas — Globe loading...
      </div>
    </div>
  );
}
```

- [ ] **Step 7: Create .env.example and .gitignore**

```bash
# .env.example
VITE_CESIUM_ION_TOKEN=your_cesium_ion_token_here
```

```bash
# .gitignore
node_modules
dist
.env
.env.local
.superpowers
```

- [ ] **Step 8: Create test setup**

```ts
// src/test-setup.ts
import '@testing-library/jest-dom';
```

- [ ] **Step 9: Verify dev server starts**

Run: `cd /Users/vladblajovan/Developer/GitHub/NeoAtlas && npx vite --open`

Expected: Browser opens with "NeoAtlas — Globe loading..." on dark background. No console errors.

- [ ] **Step 10: Commit**

```bash
git init
git add -A
git commit -m "feat: project scaffold with Vite, React, CesiumJS, Tailwind"
```

---

### Task 2: Type Definitions

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Create all type definitions**

```ts
// src/types/index.ts

export type FlightMode = 'free-explore' | 'autopilot' | 'free-flight';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Waypoint {
  id: string;
  label: string;
  coordinates: Coordinates;
}

export interface RoutePoint {
  lat: number;
  lng: number;
  elevation: number;
}

export interface Route {
  id: string;
  name: string;
  waypoints: Waypoint[];
  geometry: Coordinates[];
  distance: number; // meters
  duration: number; // seconds
  routePoints?: RoutePoint[]; // sampled with elevation for camera path
}

export interface CuratedRoute {
  id: string;
  name: string;
  description: string;
  waypoints: Waypoint[];
  distance: string; // display string e.g. "612 mi"
  gradient: string; // CSS gradient for card
  emoji: string;
}

export interface POI {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: string;
  tags: string[];
  description?: string;
  thumbnail?: string;
  elevation?: number;
  area?: string;
  wikipediaUrl?: string;
  wikidataId?: string;
}

export interface GeocodingResult {
  displayName: string;
  lat: number;
  lng: number;
}

export interface CameraState {
  lat: number;
  lng: number;
  altitude: number;
  heading: number;
  pitch: number;
}

export type PanelId = 'search' | 'route-builder' | 'curated-routes' | 'poi-list' | null;

export type SpeedMultiplier = 0.5 | 1 | 2 | 4;
```

- [ ] **Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add type definitions for routes, POIs, flight, and UI"
```

---

### Task 3: Zustand Stores

**Files:**
- Create: `src/store/useUIStore.ts`
- Create: `src/store/useFlightStore.ts`
- Create: `src/store/useRouteStore.ts`
- Create: `src/store/__tests__/useUIStore.test.ts`
- Create: `src/store/__tests__/useFlightStore.test.ts`
- Create: `src/store/__tests__/useRouteStore.test.ts`

- [ ] **Step 1: Write UI store tests**

```ts
// src/store/__tests__/useUIStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useUIStore } from '../useUIStore';

describe('useUIStore', () => {
  beforeEach(() => {
    useUIStore.setState(useUIStore.getInitialState());
  });

  it('starts with no active panel', () => {
    expect(useUIStore.getState().activePanel).toBeNull();
  });

  it('sets active panel', () => {
    useUIStore.getState().setActivePanel('search');
    expect(useUIStore.getState().activePanel).toBe('search');
  });

  it('toggles panel off when same panel selected', () => {
    useUIStore.getState().setActivePanel('search');
    useUIStore.getState().togglePanel('search');
    expect(useUIStore.getState().activePanel).toBeNull();
  });

  it('switches panel when different panel selected', () => {
    useUIStore.getState().setActivePanel('search');
    useUIStore.getState().togglePanel('route-builder');
    expect(useUIStore.getState().activePanel).toBe('route-builder');
  });

  it('tracks selected POI', () => {
    useUIStore.getState().setSelectedPOI('poi-123');
    expect(useUIStore.getState().selectedPOIId).toBe('poi-123');
  });

  it('clears selected POI', () => {
    useUIStore.getState().setSelectedPOI('poi-123');
    useUIStore.getState().setSelectedPOI(null);
    expect(useUIStore.getState().selectedPOIId).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/store/__tests__/useUIStore.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement UI store**

```ts
// src/store/useUIStore.ts
import { create } from 'zustand';
import type { PanelId } from '../types';

interface UIState {
  activePanel: PanelId;
  selectedPOIId: string | null;
  setActivePanel: (panel: PanelId) => void;
  togglePanel: (panel: PanelId) => void;
  setSelectedPOI: (id: string | null) => void;
}

export const useUIStore = create<UIState>()((set, get) => ({
  activePanel: null,
  selectedPOIId: null,

  setActivePanel: (panel) => set({ activePanel: panel }),

  togglePanel: (panel) => {
    const current = get().activePanel;
    set({ activePanel: current === panel ? null : panel });
  },

  setSelectedPOI: (id) => set({ selectedPOIId: id }),
}));
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/store/__tests__/useUIStore.test.ts`

Expected: All 6 tests PASS

- [ ] **Step 5: Write flight store tests**

```ts
// src/store/__tests__/useFlightStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useFlightStore } from '../useFlightStore';

describe('useFlightStore', () => {
  beforeEach(() => {
    useFlightStore.setState(useFlightStore.getInitialState());
  });

  it('starts in free-explore mode', () => {
    expect(useFlightStore.getState().mode).toBe('free-explore');
  });

  it('starts not playing', () => {
    expect(useFlightStore.getState().isPlaying).toBe(false);
  });

  it('sets flight mode', () => {
    useFlightStore.getState().setMode('autopilot');
    expect(useFlightStore.getState().mode).toBe('autopilot');
  });

  it('toggles play/pause', () => {
    useFlightStore.getState().togglePlay();
    expect(useFlightStore.getState().isPlaying).toBe(true);
    useFlightStore.getState().togglePlay();
    expect(useFlightStore.getState().isPlaying).toBe(false);
  });

  it('sets speed multiplier', () => {
    useFlightStore.getState().setSpeed(2);
    expect(useFlightStore.getState().speed).toBe(2);
  });

  it('updates camera state', () => {
    useFlightStore.getState().updateCamera({
      lat: 37.7749,
      lng: -122.4194,
      altitude: 500,
      heading: 90,
      pitch: -15,
    });
    const cam = useFlightStore.getState().camera;
    expect(cam.lat).toBeCloseTo(37.7749);
    expect(cam.altitude).toBe(500);
  });

  it('updates progress', () => {
    useFlightStore.getState().setProgress(0.47);
    expect(useFlightStore.getState().progress).toBeCloseTo(0.47);
  });

  it('resets to default state', () => {
    useFlightStore.getState().setMode('autopilot');
    useFlightStore.getState().setProgress(0.5);
    useFlightStore.getState().reset();
    expect(useFlightStore.getState().mode).toBe('free-explore');
    expect(useFlightStore.getState().progress).toBe(0);
  });
});
```

- [ ] **Step 6: Run test to verify it fails**

Run: `npx vitest run src/store/__tests__/useFlightStore.test.ts`

Expected: FAIL — module not found

- [ ] **Step 7: Implement flight store**

```ts
// src/store/useFlightStore.ts
import { create } from 'zustand';
import type { FlightMode, CameraState, SpeedMultiplier } from '../types';

interface FlightState {
  mode: FlightMode;
  isPlaying: boolean;
  speed: SpeedMultiplier;
  progress: number; // 0-1
  camera: CameraState;
  setMode: (mode: FlightMode) => void;
  togglePlay: () => void;
  setPlay: (playing: boolean) => void;
  setSpeed: (speed: SpeedMultiplier) => void;
  setProgress: (progress: number) => void;
  updateCamera: (camera: CameraState) => void;
  reset: () => void;
}

const initialCamera: CameraState = {
  lat: 0,
  lng: 0,
  altitude: 10000000,
  heading: 0,
  pitch: -90,
};

export const useFlightStore = create<FlightState>()((set) => ({
  mode: 'free-explore',
  isPlaying: false,
  speed: 1,
  progress: 0,
  camera: initialCamera,

  setMode: (mode) => set({ mode }),
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlay: (playing) => set({ isPlaying: playing }),
  setSpeed: (speed) => set({ speed }),
  setProgress: (progress) => set({ progress }),
  updateCamera: (camera) => set({ camera }),
  reset: () =>
    set({
      mode: 'free-explore',
      isPlaying: false,
      speed: 1,
      progress: 0,
      camera: initialCamera,
    }),
}));
```

- [ ] **Step 8: Run test to verify it passes**

Run: `npx vitest run src/store/__tests__/useFlightStore.test.ts`

Expected: All 8 tests PASS

- [ ] **Step 9: Write route store tests**

```ts
// src/store/__tests__/useRouteStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useRouteStore } from '../useRouteStore';

describe('useRouteStore', () => {
  beforeEach(() => {
    useRouteStore.setState(useRouteStore.getInitialState());
  });

  it('starts with empty waypoints and no active route', () => {
    const state = useRouteStore.getState();
    expect(state.waypoints).toEqual([]);
    expect(state.activeRoute).toBeNull();
  });

  it('adds a waypoint', () => {
    useRouteStore.getState().addWaypoint({
      id: 'w1',
      label: 'San Francisco',
      coordinates: { lat: 37.7749, lng: -122.4194 },
    });
    expect(useRouteStore.getState().waypoints).toHaveLength(1);
    expect(useRouteStore.getState().waypoints[0].label).toBe('San Francisco');
  });

  it('removes a waypoint', () => {
    useRouteStore.getState().addWaypoint({
      id: 'w1',
      label: 'SF',
      coordinates: { lat: 37.77, lng: -122.41 },
    });
    useRouteStore.getState().addWaypoint({
      id: 'w2',
      label: 'LA',
      coordinates: { lat: 34.05, lng: -118.24 },
    });
    useRouteStore.getState().removeWaypoint('w1');
    expect(useRouteStore.getState().waypoints).toHaveLength(1);
    expect(useRouteStore.getState().waypoints[0].id).toBe('w2');
  });

  it('sets active route', () => {
    const route = {
      id: 'r1',
      name: 'Test',
      waypoints: [],
      geometry: [{ lat: 37, lng: -122 }],
      distance: 1000,
      duration: 60,
    };
    useRouteStore.getState().setActiveRoute(route);
    expect(useRouteStore.getState().activeRoute?.id).toBe('r1');
  });

  it('clears route', () => {
    useRouteStore.getState().addWaypoint({
      id: 'w1',
      label: 'SF',
      coordinates: { lat: 37.77, lng: -122.41 },
    });
    useRouteStore.getState().setActiveRoute({
      id: 'r1',
      name: 'Test',
      waypoints: [],
      geometry: [],
      distance: 0,
      duration: 0,
    });
    useRouteStore.getState().clearRoute();
    expect(useRouteStore.getState().waypoints).toEqual([]);
    expect(useRouteStore.getState().activeRoute).toBeNull();
  });

  it('sets POIs', () => {
    useRouteStore.getState().setPois([
      { id: 'p1', name: 'Landmark', lat: 37, lng: -122, category: 'tourism', tags: [] },
    ]);
    expect(useRouteStore.getState().pois).toHaveLength(1);
  });
});
```

- [ ] **Step 10: Run test to verify it fails**

Run: `npx vitest run src/store/__tests__/useRouteStore.test.ts`

Expected: FAIL — module not found

- [ ] **Step 11: Implement route store**

```ts
// src/store/useRouteStore.ts
import { create } from 'zustand';
import type { Waypoint, Route, POI } from '../types';

interface RouteState {
  waypoints: Waypoint[];
  activeRoute: Route | null;
  pois: POI[];
  addWaypoint: (wp: Waypoint) => void;
  removeWaypoint: (id: string) => void;
  updateWaypoint: (id: string, wp: Partial<Waypoint>) => void;
  setActiveRoute: (route: Route | null) => void;
  setPois: (pois: POI[]) => void;
  clearRoute: () => void;
}

export const useRouteStore = create<RouteState>()((set) => ({
  waypoints: [],
  activeRoute: null,
  pois: [],

  addWaypoint: (wp) => set((s) => ({ waypoints: [...s.waypoints, wp] })),

  removeWaypoint: (id) =>
    set((s) => ({ waypoints: s.waypoints.filter((w) => w.id !== id) })),

  updateWaypoint: (id, updates) =>
    set((s) => ({
      waypoints: s.waypoints.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    })),

  setActiveRoute: (route) => set({ activeRoute: route }),

  setPois: (pois) => set({ pois }),

  clearRoute: () => set({ waypoints: [], activeRoute: null, pois: [] }),
}));
```

- [ ] **Step 12: Run all store tests**

Run: `npx vitest run src/store/__tests__/`

Expected: All tests PASS (6 + 8 + 6 = 20 tests)

- [ ] **Step 13: Commit**

```bash
git add src/store/ src/types/
git commit -m "feat: add Zustand stores for UI, flight, and route state"
```

---

### Task 4: GlobeViewer Component

**Files:**
- Create: `src/components/globe/GlobeViewer.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create GlobeViewer**

```tsx
// src/components/globe/GlobeViewer.tsx
import { useRef, useEffect } from 'react';
import {
  Viewer as CesiumViewer,
  Terrain,
  SceneMode,
  ScreenSpaceEventHandler,
  ScreenSpaceEventType,
  defined,
  Cartographic,
  Math as CesiumMath,
} from 'cesium';
import { useFlightStore } from '../../store/useFlightStore';

export default function GlobeViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<CesiumViewer | null>(null);

  useEffect(() => {
    if (!containerRef.current || viewerRef.current) return;

    const viewer = new CesiumViewer(containerRef.current, {
      terrain: Terrain.fromWorldTerrain(),
      sceneMode: SceneMode.SCENE3D,
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      fullscreenButton: false,
      vrButton: false,
      geocoder: false,
      homeButton: false,
      infoBox: false,
      sceneModePicker: false,
      selectionIndicator: false,
      navigationHelpButton: false,
    });

    // Enable terrain depth testing so objects behind terrain are occluded
    viewer.scene.globe.depthTestAgainstTerrain = true;

    // Track camera position in flight store
    viewer.camera.changed.addEventListener(() => {
      const cartographic = viewer.camera.positionCartographic;
      if (defined(cartographic)) {
        useFlightStore.getState().updateCamera({
          lat: CesiumMath.toDegrees(cartographic.latitude),
          lng: CesiumMath.toDegrees(cartographic.longitude),
          altitude: cartographic.height,
          heading: CesiumMath.toDegrees(viewer.camera.heading),
          pitch: CesiumMath.toDegrees(viewer.camera.pitch),
        });
      }
    });

    // Set percentage changed threshold for camera change events
    viewer.camera.percentageChanged = 0.01;

    viewerRef.current = viewer;

    // Expose viewer globally for other components (flight controller etc.)
    (window as any).__cesiumViewer = viewer;

    return () => {
      viewer.destroy();
      viewerRef.current = null;
      (window as any).__cesiumViewer = undefined;
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full" />;
}
```

- [ ] **Step 2: Update App.tsx to render GlobeViewer**

```tsx
// src/App.tsx
import GlobeViewer from './components/globe/GlobeViewer';

export default function App() {
  return (
    <div className="w-full h-full relative">
      <GlobeViewer />
    </div>
  );
}
```

- [ ] **Step 3: Verify globe renders**

Create a `.env` file with a Cesium Ion token (get one free at https://ion.cesium.com/tokens):

```bash
# .env
VITE_CESIUM_ION_TOKEN=your_actual_token_here
```

Run: `npx vite`

Expected: Browser shows a 3D globe with terrain and satellite imagery. You can rotate, zoom, and tilt.

- [ ] **Step 4: Commit**

```bash
git add src/components/globe/GlobeViewer.tsx src/App.tsx
git commit -m "feat: add CesiumJS globe viewer with terrain and satellite imagery"
```

---

### Task 5: UI Shell — TopBar, Toolbar, Panel

**Files:**
- Create: `src/components/ui/TopBar.tsx`
- Create: `src/components/ui/Toolbar.tsx`
- Create: `src/components/ui/Panel.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create TopBar component**

```tsx
// src/components/ui/TopBar.tsx
import { useFlightStore } from '../../store/useFlightStore';

const modeBadges: Record<string, { label: string; color: string }> = {
  'free-explore': { label: 'EXPLORE', color: 'bg-slate-600/50 text-slate-300 border-slate-500/30' },
  autopilot: { label: 'AUTOPILOT', color: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  'free-flight': { label: 'FREE FLIGHT', color: 'bg-purple-500/20 text-purple-400 border-purple-500/30' },
};

export default function TopBar() {
  const mode = useFlightStore((s) => s.mode);
  const badge = modeBadges[mode];

  return (
    <div className="absolute top-0 left-0 right-0 z-20 px-5 py-3 flex justify-between items-center bg-gradient-to-b from-black/60 to-transparent pointer-events-none">
      <div className="flex items-center gap-3 pointer-events-auto">
        <span className="text-white font-bold text-base tracking-widest">NEOATLAS</span>
        <span className={`text-[11px] px-2.5 py-0.5 rounded border ${badge.color}`}>
          {badge.label}
        </span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create Panel wrapper component**

```tsx
// src/components/ui/Panel.tsx
import { X } from 'lucide-react';

interface PanelProps {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}

export default function Panel({ title, children, onClose }: PanelProps) {
  return (
    <div className="absolute top-14 left-14 bottom-4 w-80 z-10 bg-slate-900/90 backdrop-blur-lg rounded-xl border border-white/10 flex flex-col overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h2 className="text-white font-semibold text-sm">{title}</h2>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">{children}</div>
    </div>
  );
}
```

- [ ] **Step 3: Create Toolbar component**

```tsx
// src/components/ui/Toolbar.tsx
import { Search, Route, BookOpen, MapPin } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import type { PanelId } from '../../types';

const tools: { id: PanelId; icon: React.ReactNode; title: string }[] = [
  { id: 'search', icon: <Search size={18} />, title: 'Search' },
  { id: 'route-builder', icon: <Route size={18} />, title: 'Route Builder' },
  { id: 'curated-routes', icon: <BookOpen size={18} />, title: 'Curated Routes' },
  { id: 'poi-list', icon: <MapPin size={18} />, title: 'POI List' },
];

export default function Toolbar() {
  const activePanel = useUIStore((s) => s.activePanel);
  const togglePanel = useUIStore((s) => s.togglePanel);

  return (
    <div className="absolute top-14 left-3 z-20 flex flex-col gap-1.5">
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => togglePanel(tool.id)}
          title={tool.title}
          className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-colors ${
            activePanel === tool.id
              ? 'bg-blue-600/80 border-blue-500/50 text-white'
              : 'bg-slate-900/80 border-white/10 text-slate-400 hover:text-white hover:bg-slate-800/80'
          }`}
        >
          {tool.icon}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Update App.tsx to compose the UI shell**

```tsx
// src/App.tsx
import GlobeViewer from './components/globe/GlobeViewer';
import TopBar from './components/ui/TopBar';
import Toolbar from './components/ui/Toolbar';

export default function App() {
  return (
    <div className="w-full h-full relative">
      <GlobeViewer />
      <TopBar />
      <Toolbar />
    </div>
  );
}
```

- [ ] **Step 5: Verify UI shell renders over globe**

Run: `npx vite`

Expected: Globe renders with "NEOATLAS" + mode badge in top bar, 4 icon buttons on the left side. Clicking icons highlights them (toggles active state).

- [ ] **Step 6: Commit**

```bash
git add src/components/ui/ src/App.tsx
git commit -m "feat: add TopBar, Toolbar, and Panel UI shell components"
```

---

### Task 6: Geocoding Service

**Files:**
- Create: `src/services/geocoding.ts`
- Create: `src/services/__tests__/geocoding.test.ts`

- [ ] **Step 1: Write geocoding service tests**

```ts
// src/services/__tests__/geocoding.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { searchPlaces } from '../geocoding';

describe('searchPlaces', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed geocoding results', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [
        {
          display_name: 'San Francisco, California, USA',
          lat: '37.7749295',
          lon: '-122.4194155',
        },
        {
          display_name: 'San Francisco del Rincón, Mexico',
          lat: '21.0154',
          lon: '-101.8569',
        },
      ],
    } as Response);

    const results = await searchPlaces('San Francisco');

    expect(results).toHaveLength(2);
    expect(results[0]).toEqual({
      displayName: 'San Francisco, California, USA',
      lat: 37.7749295,
      lng: -122.4194155,
    });
  });

  it('returns empty array on network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('Network error'));
    const results = await searchPlaces('nowhere');
    expect(results).toEqual([]);
  });

  it('returns empty array on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 429,
    } as Response);
    const results = await searchPlaces('test');
    expect(results).toEqual([]);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/services/__tests__/geocoding.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement geocoding service**

```ts
// src/services/geocoding.ts
import type { GeocodingResult } from '../types';

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

export async function searchPlaces(query: string): Promise<GeocodingResult[]> {
  try {
    const params = new URLSearchParams({
      q: query,
      format: 'json',
      limit: '5',
    });
    const response = await fetch(`${NOMINATIM_URL}?${params}`, {
      headers: { 'User-Agent': 'NeoAtlas/1.0' },
    });
    if (!response.ok) return [];

    const data = await response.json();
    return data.map((item: any) => ({
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
    }));
  } catch {
    return [];
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/services/__tests__/geocoding.test.ts`

Expected: All 3 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/services/geocoding.ts src/services/__tests__/geocoding.test.ts
git commit -m "feat: add Nominatim geocoding service with tests"
```

---

### Task 7: SearchBar Component

**Files:**
- Create: `src/components/panels/SearchBar.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create SearchBar component**

```tsx
// src/components/panels/SearchBar.tsx
import { useState, useCallback } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';
import { searchPlaces } from '../../services/geocoding';
import { useUIStore } from '../../store/useUIStore';
import Panel from '../ui/Panel';
import type { GeocodingResult } from '../../types';
import { Cartesian3 } from 'cesium';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeocodingResult[]>([]);
  const [loading, setLoading] = useState(false);
  const setActivePanel = useUIStore((s) => s.setActivePanel);

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    const places = await searchPlaces(query.trim());
    setResults(places);
    setLoading(false);
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch();
  };

  const flyTo = (result: GeocodingResult) => {
    const viewer = (window as any).__cesiumViewer;
    if (!viewer) return;
    viewer.camera.flyTo({
      destination: Cartesian3.fromDegrees(result.lng, result.lat, 15000),
      duration: 2,
    });
  };

  return (
    <Panel title="Search Places" onClose={() => setActivePanel(null)}>
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search for a place..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3 py-2 transition-colors disabled:opacity-50"
        >
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
        </button>
      </div>
      <div className="flex flex-col gap-1">
        {results.map((r, i) => (
          <button
            key={i}
            onClick={() => flyTo(r)}
            className="flex items-start gap-2 p-2 rounded-lg text-left hover:bg-slate-800/80 transition-colors"
          >
            <MapPin size={14} className="text-blue-400 mt-0.5 shrink-0" />
            <span className="text-sm text-slate-300 leading-snug">{r.displayName}</span>
          </button>
        ))}
        {results.length === 0 && query && !loading && (
          <p className="text-sm text-slate-500 text-center py-4">No results found</p>
        )}
      </div>
    </Panel>
  );
}
```

- [ ] **Step 2: Update App.tsx to render SearchBar when panel is active**

```tsx
// src/App.tsx
import GlobeViewer from './components/globe/GlobeViewer';
import TopBar from './components/ui/TopBar';
import Toolbar from './components/ui/Toolbar';
import SearchBar from './components/panels/SearchBar';
import { useUIStore } from './store/useUIStore';

export default function App() {
  const activePanel = useUIStore((s) => s.activePanel);

  return (
    <div className="w-full h-full relative">
      <GlobeViewer />
      <TopBar />
      <Toolbar />
      {activePanel === 'search' && <SearchBar />}
    </div>
  );
}
```

- [ ] **Step 3: Verify search works**

Run: `npx vite`

Expected: Click the search icon in toolbar → panel slides open. Type "Yosemite" → Enter → results appear. Click a result → camera flies to that location on the globe.

- [ ] **Step 4: Run all tests**

Run: `npx vitest run`

Expected: All tests pass (20 store + 3 geocoding = 23 tests)

- [ ] **Step 5: Commit**

```bash
git add src/components/panels/SearchBar.tsx src/App.tsx
git commit -m "feat: add search panel with Nominatim geocoding and fly-to"
```

---

## Phase 2 — Routes & Flight

### Task 8: Geo Utilities

**Files:**
- Create: `src/utils/geo.ts`
- Create: `src/utils/__tests__/geo.test.ts`

- [ ] **Step 1: Write geo utility tests**

```ts
// src/utils/__tests__/geo.test.ts
import { describe, it, expect } from 'vitest';
import { bearing, distanceKm, formatCoords, cardinalDirection } from '../geo';

describe('bearing', () => {
  it('returns ~0° for due north', () => {
    const b = bearing(0, 0, 1, 0);
    expect(b).toBeCloseTo(0, 0);
  });

  it('returns ~90° for due east', () => {
    const b = bearing(0, 0, 0, 1);
    expect(b).toBeCloseTo(90, 0);
  });

  it('returns ~180° for due south', () => {
    const b = bearing(1, 0, 0, 0);
    expect(b).toBeCloseTo(180, 0);
  });
});

describe('distanceKm', () => {
  it('returns 0 for same point', () => {
    expect(distanceKm(37, -122, 37, -122)).toBeCloseTo(0);
  });

  it('returns roughly correct distance SF to LA', () => {
    const d = distanceKm(37.7749, -122.4194, 34.0522, -118.2437);
    expect(d).toBeGreaterThan(500);
    expect(d).toBeLessThan(600);
  });
});

describe('formatCoords', () => {
  it('formats positive lat/lng', () => {
    expect(formatCoords(37.7749, 122.4194)).toBe('37.7749° N, 122.4194° E');
  });

  it('formats negative lat/lng', () => {
    expect(formatCoords(-33.8688, -151.2093)).toBe('33.8688° S, 151.2093° W');
  });
});

describe('cardinalDirection', () => {
  it('returns N for 0°', () => {
    expect(cardinalDirection(0)).toBe('N');
  });
  it('returns E for 90°', () => {
    expect(cardinalDirection(90)).toBe('E');
  });
  it('returns SW for 225°', () => {
    expect(cardinalDirection(225)).toBe('SW');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/utils/__tests__/geo.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement geo utilities**

```ts
// src/utils/geo.ts
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;
const EARTH_RADIUS_KM = 6371;

export function bearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const φ1 = lat1 * DEG2RAD;
  const φ2 = lat2 * DEG2RAD;
  const Δλ = (lng2 - lng1) * DEG2RAD;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * RAD2DEG) + 360) % 360;
}

export function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const φ1 = lat1 * DEG2RAD;
  const φ2 = lat2 * DEG2RAD;
  const Δφ = (lat2 - lat1) * DEG2RAD;
  const Δλ = (lng2 - lng1) * DEG2RAD;

  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

const CARDINALS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;

export function cardinalDirection(heading: number): string {
  const normalized = ((heading % 360) + 360) % 360;
  const index = Math.round(normalized / 45) % 8;
  return CARDINALS[index];
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/utils/__tests__/geo.test.ts`

Expected: All 9 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/utils/geo.ts src/utils/__tests__/geo.test.ts
git commit -m "feat: add geo utilities for bearing, distance, coordinate formatting"
```

---

### Task 9: Interpolation Utilities

**Files:**
- Create: `src/utils/interpolation.ts`
- Create: `src/utils/__tests__/interpolation.test.ts`

- [ ] **Step 1: Write interpolation tests**

```ts
// src/utils/__tests__/interpolation.test.ts
import { describe, it, expect } from 'vitest';
import { lerp, clamp, smoothstep, lerpAngle } from '../interpolation';

describe('lerp', () => {
  it('returns start at t=0', () => {
    expect(lerp(10, 20, 0)).toBe(10);
  });
  it('returns end at t=1', () => {
    expect(lerp(10, 20, 1)).toBe(20);
  });
  it('returns midpoint at t=0.5', () => {
    expect(lerp(10, 20, 0.5)).toBe(15);
  });
});

describe('clamp', () => {
  it('clamps below min', () => {
    expect(clamp(-5, 0, 10)).toBe(0);
  });
  it('clamps above max', () => {
    expect(clamp(15, 0, 10)).toBe(10);
  });
  it('passes through in range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
});

describe('smoothstep', () => {
  it('returns 0 at t=0', () => {
    expect(smoothstep(0)).toBe(0);
  });
  it('returns 1 at t=1', () => {
    expect(smoothstep(1)).toBe(1);
  });
  it('returns 0.5 at t=0.5', () => {
    expect(smoothstep(0.5)).toBe(0.5);
  });
});

describe('lerpAngle', () => {
  it('interpolates normally for small angles', () => {
    expect(lerpAngle(10, 20, 0.5)).toBeCloseTo(15);
  });
  it('takes shortest path across 360/0 boundary', () => {
    const result = lerpAngle(350, 10, 0.5);
    expect(result).toBeCloseTo(0);
  });
  it('takes shortest path the other direction', () => {
    const result = lerpAngle(10, 350, 0.5);
    expect(result).toBeCloseTo(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/utils/__tests__/interpolation.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement interpolation utilities**

```ts
// src/utils/interpolation.ts
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

export function lerpAngle(a: number, b: number, t: number): number {
  let diff = ((b - a + 540) % 360) - 180;
  return ((a + diff * t) + 360) % 360;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/utils/__tests__/interpolation.test.ts`

Expected: All 9 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/utils/interpolation.ts src/utils/__tests__/interpolation.test.ts
git commit -m "feat: add interpolation utilities for lerp, clamp, smoothstep, angle lerp"
```

---

### Task 10: Routing Service (OSRM)

**Files:**
- Create: `src/services/routing.ts`
- Create: `src/services/__tests__/routing.test.ts`

- [ ] **Step 1: Write routing service tests**

```ts
// src/services/__tests__/routing.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { calculateRoute } from '../routing';

const mockOSRMResponse = {
  code: 'Ok',
  routes: [
    {
      geometry: 'mfp_I~s|pO??',
      distance: 123456.7,
      duration: 4567.8,
      legs: [],
    },
  ],
};

describe('calculateRoute', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns route with decoded geometry', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockOSRMResponse,
    } as Response);

    const route = await calculateRoute([
      { lat: 37.7749, lng: -122.4194 },
      { lat: 34.0522, lng: -118.2437 },
    ]);

    expect(route).not.toBeNull();
    expect(route!.distance).toBeCloseTo(123456.7);
    expect(route!.duration).toBeCloseTo(4567.8);
    expect(route!.geometry.length).toBeGreaterThan(0);
  });

  it('builds correct OSRM URL with waypoints', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockOSRMResponse,
    } as Response);

    await calculateRoute([
      { lat: 37.77, lng: -122.41 },
      { lat: 36.0, lng: -120.0 },
      { lat: 34.05, lng: -118.24 },
    ]);

    const url = fetchSpy.mock.calls[0][0] as string;
    expect(url).toContain('-122.41,37.77;-120,36;-118.24,34.05');
    expect(url).toContain('overview=full');
    expect(url).toContain('geometries=polyline');
  });

  it('returns null on API error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: false,
      status: 500,
    } as Response);

    const route = await calculateRoute([
      { lat: 37.77, lng: -122.41 },
      { lat: 34.05, lng: -118.24 },
    ]);

    expect(route).toBeNull();
  });

  it('returns null for fewer than 2 waypoints', async () => {
    const route = await calculateRoute([{ lat: 37.77, lng: -122.41 }]);
    expect(route).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/services/__tests__/routing.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement routing service**

```ts
// src/services/routing.ts
import polyline from '@mapbox/polyline';
import type { Coordinates } from '../types';

const OSRM_URL = 'https://router.project-osrm.org/route/v1/driving';

interface OSRMRoute {
  geometry: Coordinates[];
  distance: number;
  duration: number;
}

export async function calculateRoute(waypoints: Coordinates[]): Promise<OSRMRoute | null> {
  if (waypoints.length < 2) return null;

  try {
    const coords = waypoints.map((w) => `${w.lng},${w.lat}`).join(';');
    const url = `${OSRM_URL}/${coords}?overview=full&geometries=polyline`;

    const response = await fetch(url);
    if (!response.ok) return null;

    const data = await response.json();
    if (data.code !== 'Ok' || !data.routes?.length) return null;

    const route = data.routes[0];
    const decoded = polyline.decode(route.geometry);
    const geometry: Coordinates[] = decoded.map(([lat, lng]: [number, number]) => ({ lat, lng }));

    return {
      geometry,
      distance: route.distance,
      duration: route.duration,
    };
  } catch {
    return null;
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/services/__tests__/routing.test.ts`

Expected: All 4 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/services/routing.ts src/services/__tests__/routing.test.ts
git commit -m "feat: add OSRM routing service with polyline decoding"
```

---

### Task 11: Terrain Elevation Service

**Files:**
- Create: `src/services/terrain.ts`

- [ ] **Step 1: Implement terrain service**

This service queries Cesium's terrain provider for elevation at sampled route points. It depends on the Cesium viewer being initialized, so it cannot be unit tested in isolation — it will be integration tested through the flight system.

```ts
// src/services/terrain.ts
import {
  Cartographic,
  Math as CesiumMath,
  sampleTerrainMostDetailed,
} from 'cesium';
import type { Coordinates, RoutePoint } from '../types';

export async function sampleRouteElevations(
  geometry: Coordinates[],
  intervalMeters: number = 50
): Promise<RoutePoint[]> {
  const viewer = (window as any).__cesiumViewer;
  if (!viewer?.terrainProvider) {
    // Fallback: return points with 0 elevation
    return geometry.map((p) => ({ lat: p.lat, lng: p.lng, elevation: 0 }));
  }

  // Sample geometry at regular intervals using turf
  const { default: turfAlong } = await import('@turf/along');
  const { default: turfLength } = await import('@turf/length');
  const { lineString } = await import('@turf/helpers');

  const line = lineString(geometry.map((p) => [p.lng, p.lat]));
  const totalLength = turfLength(line, { units: 'meters' });
  const numSamples = Math.max(Math.floor(totalLength / intervalMeters), 2);

  const sampled: Coordinates[] = [];
  for (let i = 0; i <= numSamples; i++) {
    const dist = (i / numSamples) * totalLength;
    const point = turfAlong(line, dist, { units: 'meters' });
    const [lng, lat] = point.geometry.coordinates;
    sampled.push({ lat, lng });
  }

  // Query Cesium terrain for elevation at each point
  const cartographics = sampled.map((p) =>
    Cartographic.fromDegrees(p.lng, p.lat)
  );

  // Sample in batches to avoid overwhelming the terrain provider
  const batchSize = 100;
  const results: Cartographic[] = [];
  for (let i = 0; i < cartographics.length; i += batchSize) {
    const batch = cartographics.slice(i, i + batchSize);
    const elevated = await sampleTerrainMostDetailed(viewer.terrainProvider, batch);
    results.push(...elevated);
  }

  return results.map((c) => ({
    lat: CesiumMath.toDegrees(c.latitude),
    lng: CesiumMath.toDegrees(c.longitude),
    elevation: c.height || 0,
  }));
}
```

- [ ] **Step 2: Commit**

```bash
git add src/services/terrain.ts
git commit -m "feat: add terrain elevation sampling service"
```

---

### Task 12: RouteEntity — 3D Route Polyline

**Files:**
- Create: `src/components/globe/RouteEntity.tsx`

- [ ] **Step 1: Create RouteEntity component**

```tsx
// src/components/globe/RouteEntity.tsx
import { useMemo } from 'react';
import { Cartesian3, Color } from 'cesium';
import { useRouteStore } from '../../store/useRouteStore';

export default function RouteEntity() {
  const activeRoute = useRouteStore((s) => s.activeRoute);

  const positions = useMemo(() => {
    if (!activeRoute?.geometry.length) return null;
    return Cartesian3.fromDegreesArray(
      activeRoute.geometry.flatMap((p) => [p.lng, p.lat])
    );
  }, [activeRoute]);

  if (!positions) return null;

  // We render the polyline by directly adding an entity to the viewer
  // because Resium's Entity component rerenders poorly for large polylines.
  return <RoutePolyline positions={positions} />;
}

function RoutePolyline({ positions }: { positions: Cartesian3[] }) {
  const viewer = (window as any).__cesiumViewer;

  useMemo(() => {
    if (!viewer) return;

    // Remove existing route entity
    const existing = viewer.entities.getById('active-route');
    if (existing) viewer.entities.remove(existing);

    viewer.entities.add({
      id: 'active-route',
      polyline: {
        positions,
        width: 4,
        material: Color.fromCssColorString('#3b82f6'),
        clampToGround: true,
      },
    });

    return () => {
      const entity = viewer.entities.getById('active-route');
      if (entity) viewer.entities.remove(entity);
    };
  }, [viewer, positions]);

  return null;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/globe/RouteEntity.tsx
git commit -m "feat: add 3D route polyline entity on globe"
```

---

### Task 13: Route Builder Panel

**Files:**
- Create: `src/components/panels/RouteBuilder.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create RouteBuilder component**

```tsx
// src/components/panels/RouteBuilder.tsx
import { useState, useCallback } from 'react';
import { MapPin, Plus, Trash2, Play, Eye, Loader2 } from 'lucide-react';
import Panel from '../ui/Panel';
import { useUIStore } from '../../store/useUIStore';
import { useRouteStore } from '../../store/useRouteStore';
import { useFlightStore } from '../../store/useFlightStore';
import { searchPlaces } from '../../services/geocoding';
import { calculateRoute } from '../../services/routing';
import type { GeocodingResult, Waypoint, Coordinates } from '../../types';
import { Cartesian3 } from 'cesium';

export default function RouteBuilder() {
  const setActivePanel = useUIStore((s) => s.setActivePanel);
  const { waypoints, activeRoute, addWaypoint, removeWaypoint, setActiveRoute, clearRoute } =
    useRouteStore();
  const setMode = useFlightStore((s) => s.setMode);
  const setPlay = useFlightStore((s) => s.setPlay);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [calculating, setCalculating] = useState(false);
  const [addingFor, setAddingFor] = useState<'waypoint' | null>(null);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    const results = await searchPlaces(searchQuery.trim());
    setSearchResults(results);
    setSearching(false);
  }, [searchQuery]);

  const handleSelectPlace = (result: GeocodingResult) => {
    const wp: Waypoint = {
      id: `wp-${Date.now()}`,
      label: result.displayName.split(',')[0],
      coordinates: { lat: result.lat, lng: result.lng },
    };
    addWaypoint(wp);
    setSearchResults([]);
    setSearchQuery('');
    setAddingFor(null);
  };

  const handleCalculateRoute = useCallback(async () => {
    if (waypoints.length < 2) return;
    setCalculating(true);
    const coords: Coordinates[] = waypoints.map((w) => w.coordinates);
    const result = await calculateRoute(coords);
    if (result) {
      setActiveRoute({
        id: `route-${Date.now()}`,
        name: `${waypoints[0].label} → ${waypoints[waypoints.length - 1].label}`,
        waypoints,
        geometry: result.geometry,
        distance: result.distance,
        duration: result.duration,
      });
    }
    setCalculating(false);
  }, [waypoints, setActiveRoute]);

  const handlePreview = () => {
    const viewer = (window as any).__cesiumViewer;
    if (!viewer || !activeRoute?.geometry.length) return;
    const positions = Cartesian3.fromDegreesArray(
      activeRoute.geometry.flatMap((p) => [p.lng, p.lat])
    );
    viewer.camera.flyTo({
      destination: Cartesian3.fromDegreesArray(
        activeRoute.geometry.flatMap((p) => [p.lng, p.lat])
      ).reduce(
        (bounds, pos) => {
          // Fly to the midpoint of the route as a simple preview
          return pos;
        },
        positions[Math.floor(positions.length / 2)]
      ),
      duration: 2,
    });
  };

  const handleFly = () => {
    if (!activeRoute) return;
    setMode('autopilot');
    setPlay(true);
  };

  const formatDistance = (meters: number) => {
    const mi = meters / 1609.34;
    return mi > 100 ? `${Math.round(mi)} mi` : `${mi.toFixed(1)} mi`;
  };

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m}m`;
  };

  return (
    <Panel title="Route Builder" onClose={() => setActivePanel(null)}>
      {/* Waypoint list */}
      <div className="flex flex-col gap-2 mb-4">
        {waypoints.map((wp, i) => (
          <div key={wp.id} className="flex items-center gap-2">
            <div className="text-[10px] text-slate-500 uppercase w-16 shrink-0">
              {i === 0 ? 'Start' : i === waypoints.length - 1 && waypoints.length > 1 ? 'End' : `Stop ${i}`}
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg px-3 py-2 text-sm text-slate-300 border border-slate-700 truncate">
              {wp.label}
            </div>
            <button
              onClick={() => removeWaypoint(wp.id)}
              className="text-slate-500 hover:text-red-400 transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Add waypoint search */}
      {addingFor ? (
        <div className="mb-4">
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Search place..."
              autoFocus
              className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500"
            />
            <button
              onClick={handleSearch}
              disabled={searching}
              className="bg-blue-600 text-white rounded-lg px-2 disabled:opacity-50"
            >
              {searching ? <Loader2 size={14} className="animate-spin" /> : 'Go'}
            </button>
          </div>
          {searchResults.map((r, i) => (
            <button
              key={i}
              onClick={() => handleSelectPlace(r)}
              className="flex items-start gap-2 p-2 w-full rounded-lg text-left hover:bg-slate-800/80 transition-colors"
            >
              <MapPin size={12} className="text-blue-400 mt-0.5 shrink-0" />
              <span className="text-xs text-slate-300 leading-snug">{r.displayName}</span>
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setAddingFor('waypoint')}
          className="w-full flex items-center justify-center gap-1.5 py-2 text-sm text-slate-400 border border-dashed border-slate-700 rounded-lg hover:border-slate-500 hover:text-slate-300 transition-colors mb-4"
        >
          <Plus size={14} /> Add {waypoints.length === 0 ? 'Start Point' : 'Waypoint'}
        </button>
      )}

      {/* Calculate route */}
      {waypoints.length >= 2 && !activeRoute && (
        <button
          onClick={handleCalculateRoute}
          disabled={calculating}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-semibold transition-colors disabled:opacity-50 mb-4 flex items-center justify-center gap-2"
        >
          {calculating ? (
            <>
              <Loader2 size={14} className="animate-spin" /> Calculating...
            </>
          ) : (
            'Calculate Route'
          )}
        </button>
      )}

      {/* Route stats + actions */}
      {activeRoute && (
        <>
          <div className="flex gap-2 mb-3">
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Distance</div>
              <div className="text-sm text-white font-bold">
                {formatDistance(activeRoute.distance)}
              </div>
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Est. Drive</div>
              <div className="text-sm text-white font-bold">
                {formatDuration(activeRoute.duration)}
              </div>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            <button
              onClick={handleFly}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2.5 text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
            >
              <Play size={14} /> Fly Route
            </button>
            <button
              onClick={handlePreview}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg py-2.5 text-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <Eye size={14} /> Preview
            </button>
          </div>
          <button
            onClick={clearRoute}
            className="w-full text-sm text-slate-500 hover:text-slate-300 transition-colors py-1"
          >
            Clear Route
          </button>
        </>
      )}
    </Panel>
  );
}
```

- [ ] **Step 2: Update App.tsx with RouteBuilder and RouteEntity**

```tsx
// src/App.tsx
import GlobeViewer from './components/globe/GlobeViewer';
import RouteEntity from './components/globe/RouteEntity';
import TopBar from './components/ui/TopBar';
import Toolbar from './components/ui/Toolbar';
import SearchBar from './components/panels/SearchBar';
import RouteBuilder from './components/panels/RouteBuilder';
import { useUIStore } from './store/useUIStore';

export default function App() {
  const activePanel = useUIStore((s) => s.activePanel);

  return (
    <div className="w-full h-full relative">
      <GlobeViewer />
      <RouteEntity />
      <TopBar />
      <Toolbar />
      {activePanel === 'search' && <SearchBar />}
      {activePanel === 'route-builder' && <RouteBuilder />}
    </div>
  );
}
```

- [ ] **Step 3: Verify route builder works**

Run: `npx vite`

Expected: Click Route Builder icon → panel opens. Add "San Francisco", add "Los Angeles" → click "Calculate Route" → blue route polyline appears on globe. Distance and drive time shown. "Fly Route" button appears.

- [ ] **Step 4: Commit**

```bash
git add src/components/panels/RouteBuilder.tsx src/components/globe/RouteEntity.tsx src/App.tsx
git commit -m "feat: add route builder panel with OSRM routing and 3D route polyline"
```

---

### Task 14: Camera Path Generation

**Files:**
- Create: `src/flight/CameraPath.ts`
- Create: `src/flight/__tests__/CameraPath.test.ts`

- [ ] **Step 1: Write CameraPath tests**

```ts
// src/flight/__tests__/CameraPath.test.ts
import { describe, it, expect } from 'vitest';
import { buildCameraPath, sampleCameraPath } from '../CameraPath';
import type { RoutePoint } from '../../types';

const testPoints: RoutePoint[] = [
  { lat: 37.7749, lng: -122.4194, elevation: 10 },
  { lat: 37.0, lng: -122.0, elevation: 500 },
  { lat: 36.0, lng: -121.0, elevation: 1200 },
  { lat: 35.0, lng: -120.0, elevation: 200 },
  { lat: 34.0522, lng: -118.2437, elevation: 50 },
];

describe('buildCameraPath', () => {
  it('creates path with correct number of points', () => {
    const path = buildCameraPath(testPoints, 50);
    expect(path.points).toHaveLength(testPoints.length);
  });

  it('stores total distance', () => {
    const path = buildCameraPath(testPoints, 50);
    expect(path.totalDistance).toBeGreaterThan(0);
  });

  it('stores cumulative distances', () => {
    const path = buildCameraPath(testPoints, 50);
    expect(path.cumulativeDistances[0]).toBe(0);
    expect(path.cumulativeDistances[path.cumulativeDistances.length - 1]).toBeCloseTo(
      path.totalDistance
    );
  });

  it('computes headings between points', () => {
    const path = buildCameraPath(testPoints, 50);
    path.headings.forEach((h) => {
      expect(h).toBeGreaterThanOrEqual(0);
      expect(h).toBeLessThan(360);
    });
  });
});

describe('sampleCameraPath', () => {
  it('returns start point at t=0', () => {
    const path = buildCameraPath(testPoints, 50);
    const sample = sampleCameraPath(path, 0);
    expect(sample.lat).toBeCloseTo(testPoints[0].lat, 1);
    expect(sample.lng).toBeCloseTo(testPoints[0].lng, 1);
  });

  it('returns end point at t=1', () => {
    const path = buildCameraPath(testPoints, 50);
    const sample = sampleCameraPath(path, 1);
    expect(sample.lat).toBeCloseTo(testPoints[testPoints.length - 1].lat, 1);
    expect(sample.lng).toBeCloseTo(testPoints[testPoints.length - 1].lng, 1);
  });

  it('returns midpoint at t=0.5', () => {
    const path = buildCameraPath(testPoints, 50);
    const sample = sampleCameraPath(path, 0.5);
    expect(sample.lat).toBeLessThan(testPoints[0].lat);
    expect(sample.lat).toBeGreaterThan(testPoints[testPoints.length - 1].lat);
  });

  it('altitude includes offset', () => {
    const path = buildCameraPath(testPoints, 100);
    const sample = sampleCameraPath(path, 0);
    expect(sample.altitude).toBeCloseTo(testPoints[0].elevation + 100);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/flight/__tests__/CameraPath.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement CameraPath**

```ts
// src/flight/CameraPath.ts
import { bearing as geoBearing, distanceKm } from '../utils/geo';
import { lerp, lerpAngle, clamp } from '../utils/interpolation';
import type { RoutePoint, CameraState } from '../types';

export interface CameraPathData {
  points: RoutePoint[];
  headings: number[];
  cumulativeDistances: number[];
  totalDistance: number;
  altitudeOffset: number;
}

export function buildCameraPath(points: RoutePoint[], altitudeOffset: number): CameraPathData {
  const cumulativeDistances: number[] = [0];
  const headings: number[] = [];

  for (let i = 1; i < points.length; i++) {
    const d = distanceKm(points[i - 1].lat, points[i - 1].lng, points[i].lat, points[i].lng);
    cumulativeDistances.push(cumulativeDistances[i - 1] + d);
  }

  for (let i = 0; i < points.length; i++) {
    const next = i < points.length - 1 ? i + 1 : i;
    const prev = i > 0 ? i - 1 : i;
    headings.push(geoBearing(points[prev].lat, points[prev].lng, points[next].lat, points[next].lng));
  }

  return {
    points,
    headings,
    cumulativeDistances,
    totalDistance: cumulativeDistances[cumulativeDistances.length - 1],
    altitudeOffset,
  };
}

export function sampleCameraPath(path: CameraPathData, t: number): CameraState {
  const clamped = clamp(t, 0, 1);
  const targetDist = clamped * path.totalDistance;

  // Find the segment we're on
  let segIndex = 0;
  for (let i = 1; i < path.cumulativeDistances.length; i++) {
    if (path.cumulativeDistances[i] >= targetDist) {
      segIndex = i - 1;
      break;
    }
    segIndex = i - 1;
  }

  // Interpolate within the segment
  const segStart = path.cumulativeDistances[segIndex];
  const segEnd = path.cumulativeDistances[Math.min(segIndex + 1, path.points.length - 1)];
  const segLen = segEnd - segStart;
  const segT = segLen > 0 ? (targetDist - segStart) / segLen : 0;

  const p1 = path.points[segIndex];
  const p2 = path.points[Math.min(segIndex + 1, path.points.length - 1)];

  return {
    lat: lerp(p1.lat, p2.lat, segT),
    lng: lerp(p1.lng, p2.lng, segT),
    altitude: lerp(p1.elevation, p2.elevation, segT) + path.altitudeOffset,
    heading: lerpAngle(
      path.headings[segIndex],
      path.headings[Math.min(segIndex + 1, path.headings.length - 1)],
      segT
    ),
    pitch: -15,
  };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/flight/__tests__/CameraPath.test.ts`

Expected: All 8 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/flight/CameraPath.ts src/flight/__tests__/CameraPath.test.ts
git commit -m "feat: add camera path builder and sampler for route flythrough"
```

---

### Task 15: Flight Controller & Modes

**Files:**
- Create: `src/flight/FreeExploreMode.ts`
- Create: `src/flight/AutopilotMode.ts`
- Create: `src/flight/FreeFlyMode.ts`
- Create: `src/flight/FlightController.ts`

- [ ] **Step 1: Create FreeExploreMode**

```ts
// src/flight/FreeExploreMode.ts
import type { Viewer } from 'cesium';

export function enableFreeExplore(viewer: Viewer) {
  // Re-enable default Cesium camera controls
  const controller = viewer.scene.screenSpaceCameraController;
  controller.enableRotate = true;
  controller.enableTranslate = true;
  controller.enableZoom = true;
  controller.enableTilt = true;
  controller.enableLook = true;
}
```

- [ ] **Step 2: Create AutopilotMode**

```ts
// src/flight/AutopilotMode.ts
import { Cartesian3, Math as CesiumMath, HeadingPitchRoll } from 'cesium';
import type { Viewer } from 'cesium';
import { sampleCameraPath, type CameraPathData } from './CameraPath';
import { useFlightStore } from '../store/useFlightStore';

let animationFrameId: number | null = null;
let lastTimestamp: number | null = null;

export function startAutopilot(viewer: Viewer, cameraPath: CameraPathData) {
  stopAutopilot();

  // Disable default camera controls during autopilot
  const controller = viewer.scene.screenSpaceCameraController;
  controller.enableRotate = false;
  controller.enableTranslate = false;
  controller.enableZoom = false;
  controller.enableTilt = false;
  controller.enableLook = false;

  lastTimestamp = null;

  const baseSpeedKmPerSec = 0.0167; // ~60 km/h

  function tick(timestamp: number) {
    const state = useFlightStore.getState();

    if (!state.isPlaying) {
      animationFrameId = requestAnimationFrame(tick);
      return;
    }

    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
      animationFrameId = requestAnimationFrame(tick);
      return;
    }

    const deltaSeconds = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    // Advance progress based on speed
    const distanceThisFrame = baseSpeedKmPerSec * state.speed * deltaSeconds;
    const progressDelta = distanceThisFrame / cameraPath.totalDistance;
    const newProgress = Math.min(state.progress + progressDelta, 1);

    useFlightStore.getState().setProgress(newProgress);

    // Sample camera position
    const sample = sampleCameraPath(cameraPath, newProgress);

    viewer.camera.setView({
      destination: Cartesian3.fromDegrees(sample.lng, sample.lat, sample.altitude),
      orientation: new HeadingPitchRoll(
        CesiumMath.toRadians(sample.heading),
        CesiumMath.toRadians(sample.pitch),
        0
      ),
    });

    useFlightStore.getState().updateCamera(sample);

    if (newProgress >= 1) {
      useFlightStore.getState().setPlay(false);
      return;
    }

    animationFrameId = requestAnimationFrame(tick);
  }

  animationFrameId = requestAnimationFrame(tick);
}

export function stopAutopilot() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  lastTimestamp = null;
}
```

- [ ] **Step 3: Create FreeFlyMode**

```ts
// src/flight/FreeFlyMode.ts
import { Cartesian3, Math as CesiumMath, HeadingPitchRoll } from 'cesium';
import type { Viewer } from 'cesium';
import { useFlightStore } from '../store/useFlightStore';

const keys = new Set<string>();
let animationFrameId: number | null = null;
let onKeyDown: ((e: KeyboardEvent) => void) | null = null;
let onKeyUp: ((e: KeyboardEvent) => void) | null = null;
let onMouseMove: ((e: MouseEvent) => void) | null = null;

let yaw = 0; // heading in degrees
let pitchDeg = -15;

export function startFreeFly(viewer: Viewer) {
  stopFreeFly();

  const controller = viewer.scene.screenSpaceCameraController;
  controller.enableRotate = false;
  controller.enableTranslate = false;
  controller.enableZoom = false;
  controller.enableTilt = false;
  controller.enableLook = false;

  // Initialize from current camera
  yaw = CesiumMath.toDegrees(viewer.camera.heading);
  pitchDeg = CesiumMath.toDegrees(viewer.camera.pitch);

  onKeyDown = (e: KeyboardEvent) => keys.add(e.key.toLowerCase());
  onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase());
  onMouseMove = (e: MouseEvent) => {
    if (document.pointerLockElement === viewer.canvas) {
      yaw = (yaw + e.movementX * 0.15) % 360;
      pitchDeg = Math.max(-89, Math.min(10, pitchDeg + e.movementY * -0.15));
    }
  };

  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  document.addEventListener('mousemove', onMouseMove);

  // Request pointer lock on click
  const clickHandler = () => viewer.canvas.requestPointerLock();
  viewer.canvas.addEventListener('click', clickHandler);

  const moveSpeed = 50; // meters per frame at 60fps

  function tick() {
    const camera = viewer.camera;
    const heading = CesiumMath.toRadians(yaw);
    const speed = useFlightStore.getState().speed;

    const forward = speed * moveSpeed * ((keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0));
    const strafe = speed * moveSpeed * ((keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0));
    const vertical = speed * moveSpeed * ((keys.has('e') ? 1 : 0) - (keys.has('q') ? 1 : 0));

    if (forward !== 0) {
      camera.moveForward(forward);
    }
    if (strafe !== 0) {
      camera.moveRight(strafe);
    }
    if (vertical !== 0) {
      camera.moveUp(vertical);
    }

    camera.setView({
      orientation: new HeadingPitchRoll(heading, CesiumMath.toRadians(pitchDeg), 0),
    });

    // Update store with current position
    const carto = camera.positionCartographic;
    useFlightStore.getState().updateCamera({
      lat: CesiumMath.toDegrees(carto.latitude),
      lng: CesiumMath.toDegrees(carto.longitude),
      altitude: carto.height,
      heading: yaw,
      pitch: pitchDeg,
    });

    animationFrameId = requestAnimationFrame(tick);
  }

  animationFrameId = requestAnimationFrame(tick);

  return () => {
    viewer.canvas.removeEventListener('click', clickHandler);
  };
}

export function stopFreeFly() {
  if (animationFrameId !== null) {
    cancelAnimationFrame(animationFrameId);
    animationFrameId = null;
  }
  if (onKeyDown) document.removeEventListener('keydown', onKeyDown);
  if (onKeyUp) document.removeEventListener('keyup', onKeyUp);
  if (onMouseMove) document.removeEventListener('mousemove', onMouseMove);
  onKeyDown = null;
  onKeyUp = null;
  onMouseMove = null;
  keys.clear();
  if (document.pointerLockElement) document.exitPointerLock();
}
```

- [ ] **Step 4: Create FlightController**

```ts
// src/flight/FlightController.ts
import type { Viewer } from 'cesium';
import type { FlightMode } from '../types';
import type { CameraPathData } from './CameraPath';
import { enableFreeExplore } from './FreeExploreMode';
import { startAutopilot, stopAutopilot } from './AutopilotMode';
import { startFreeFly, stopFreeFly } from './FreeFlyMode';
import { useFlightStore } from '../store/useFlightStore';

let currentMode: FlightMode = 'free-explore';
let currentCameraPath: CameraPathData | null = null;
let keyHandler: ((e: KeyboardEvent) => void) | null = null;

export function initFlightController(viewer: Viewer) {
  // Global keyboard shortcuts for mode switching
  keyHandler = (e: KeyboardEvent) => {
    const state = useFlightStore.getState();

    if (e.key === 'Escape') {
      switchMode(viewer, 'free-explore');
      return;
    }

    if (state.mode === 'autopilot') {
      if (e.key === ' ') {
        e.preventDefault();
        state.togglePlay();
        return;
      }
      if (e.key === 'ArrowRight') {
        const speeds: (0.5 | 1 | 2 | 4)[] = [0.5, 1, 2, 4];
        const idx = speeds.indexOf(state.speed);
        if (idx < speeds.length - 1) state.setSpeed(speeds[idx + 1]);
        return;
      }
      if (e.key === 'ArrowLeft') {
        const speeds: (0.5 | 1 | 2 | 4)[] = [0.5, 1, 2, 4];
        const idx = speeds.indexOf(state.speed);
        if (idx > 0) state.setSpeed(speeds[idx - 1]);
        return;
      }
      // Break into free flight on WASD or F
      if (['w', 'a', 's', 'd', 'f'].includes(e.key.toLowerCase())) {
        switchMode(viewer, 'free-flight');
        return;
      }
    }

    if (state.mode === 'free-flight' && e.key.toLowerCase() === 'r') {
      // Re-engage autopilot
      if (currentCameraPath) {
        switchMode(viewer, 'autopilot');
      }
    }
  };

  document.addEventListener('keydown', keyHandler);
}

export function destroyFlightController() {
  if (keyHandler) {
    document.removeEventListener('keydown', keyHandler);
    keyHandler = null;
  }
  stopAutopilot();
  stopFreeFly();
}

export function switchMode(viewer: Viewer, mode: FlightMode) {
  // Tear down current mode
  if (currentMode === 'autopilot') stopAutopilot();
  if (currentMode === 'free-flight') stopFreeFly();

  currentMode = mode;
  useFlightStore.getState().setMode(mode);

  // Set up new mode
  switch (mode) {
    case 'free-explore':
      enableFreeExplore(viewer);
      useFlightStore.getState().setPlay(false);
      break;
    case 'autopilot':
      if (currentCameraPath) {
        startAutopilot(viewer, currentCameraPath);
      }
      break;
    case 'free-flight':
      startFreeFly(viewer);
      break;
  }
}

export function setCameraPath(path: CameraPathData | null) {
  currentCameraPath = path;
}

export function getCameraPath(): CameraPathData | null {
  return currentCameraPath;
}
```

- [ ] **Step 5: Commit**

```bash
git add src/flight/
git commit -m "feat: add flight controller with free explore, autopilot, and free flight modes"
```

---

### Task 16: Integrate Flight Controller with App

**Files:**
- Modify: `src/components/globe/GlobeViewer.tsx`
- Modify: `src/components/panels/RouteBuilder.tsx`

- [ ] **Step 1: Add flight controller init to GlobeViewer**

Add to the `useEffect` in `src/components/globe/GlobeViewer.tsx`, after the viewer is created and before the return cleanup:

```tsx
// Add these imports at the top of GlobeViewer.tsx
import { initFlightController, destroyFlightController } from '../../flight/FlightController';

// Inside the useEffect, after viewerRef.current = viewer:
initFlightController(viewer);

// Inside the cleanup return, before viewer.destroy():
destroyFlightController();
```

- [ ] **Step 2: Wire up "Fly Route" button in RouteBuilder**

Update the `handleFly` function in `src/components/panels/RouteBuilder.tsx`:

```tsx
// Add imports at the top of RouteBuilder.tsx
import { sampleRouteElevations } from '../../services/terrain';
import { buildCameraPath } from '../../flight/CameraPath';
import { setCameraPath, switchMode } from '../../flight/FlightController';

// Replace the handleFly function:
const handleFly = useCallback(async () => {
  if (!activeRoute) return;
  const viewer = (window as any).__cesiumViewer;
  if (!viewer) return;

  setCalculating(true);

  // Sample terrain elevations along route
  const routePoints = await sampleRouteElevations(activeRoute.geometry, 200);

  // Build camera path
  const cameraPath = buildCameraPath(routePoints, 50);
  setCameraPath(cameraPath);

  // Store route points for reference
  setActiveRoute({ ...activeRoute, routePoints });

  // Reset progress and start
  useFlightStore.getState().setProgress(0);
  switchMode(viewer, 'autopilot');
  useFlightStore.getState().setPlay(true);

  setCalculating(false);
  setActivePanel(null);
}, [activeRoute, setActiveRoute, setActivePanel]);
```

- [ ] **Step 3: Verify flight works end-to-end**

Run: `npx vite`

Expected:
1. Build a route (SF → LA).
2. Click "Fly Route" → camera smoothly flies along the road at ~50m above terrain.
3. Press Space to pause/resume.
4. Press left/right arrows to change speed.
5. Press W/A/S/D to break into free flight → camera detaches, WASD controls work.
6. Press R to re-engage autopilot.
7. Press Esc to return to free explore.

- [ ] **Step 4: Commit**

```bash
git add src/components/globe/GlobeViewer.tsx src/components/panels/RouteBuilder.tsx
git commit -m "feat: integrate flight controller with route builder for end-to-end flythrough"
```

---

### Task 17: Flight HUD

**Files:**
- Create: `src/components/hud/FlightHUD.tsx`
- Create: `src/components/hud/ProgressBar.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create ProgressBar component**

```tsx
// src/components/hud/ProgressBar.tsx
import { useFlightStore } from '../../store/useFlightStore';
import { useRouteStore } from '../../store/useRouteStore';

export default function ProgressBar() {
  const progress = useFlightStore((s) => s.progress);
  const activeRoute = useRouteStore((s) => s.activeRoute);

  if (!activeRoute) return null;

  const waypoints = activeRoute.waypoints;
  const startLabel = waypoints[0]?.label ?? 'Start';
  const endLabel = waypoints[waypoints.length - 1]?.label ?? 'End';
  const pct = Math.round(progress * 100);

  return (
    <div className="mb-2.5">
      <div className="flex justify-between text-[10px] text-slate-500 mb-1">
        <span>{startLabel}</span>
        <span>{pct}% complete</span>
        <span>{endLabel}</span>
      </div>
      <div className="bg-white/10 rounded h-1 relative">
        <div
          className="bg-gradient-to-r from-blue-600 to-blue-400 rounded h-full transition-all duration-100"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-blue-400 rounded-full shadow-[0_0_8px_rgba(96,165,250,0.5)] transition-all duration-100"
          style={{ left: `${pct}%`, transform: `translateX(-50%) translateY(-50%)` }}
        />
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create FlightHUD component**

```tsx
// src/components/hud/FlightHUD.tsx
import { Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { useFlightStore } from '../../store/useFlightStore';
import { formatCoords, cardinalDirection } from '../../utils/geo';
import ProgressBar from './ProgressBar';
import type { SpeedMultiplier } from '../../types';

export default function FlightHUD() {
  const mode = useFlightStore((s) => s.mode);
  const isPlaying = useFlightStore((s) => s.isPlaying);
  const speed = useFlightStore((s) => s.speed);
  const camera = useFlightStore((s) => s.camera);
  const togglePlay = useFlightStore((s) => s.togglePlay);
  const setSpeed = useFlightStore((s) => s.setSpeed);

  if (mode === 'free-explore') return null;

  const speeds: SpeedMultiplier[] = [0.5, 1, 2, 4];
  const nextSpeed = () => {
    const idx = speeds.indexOf(speed);
    if (idx < speeds.length - 1) setSpeed(speeds[idx + 1]);
  };
  const prevSpeed = () => {
    const idx = speeds.indexOf(speed);
    if (idx > 0) setSpeed(speeds[idx - 1]);
  };

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 px-5 pb-3 pt-8 bg-gradient-to-t from-black/70 to-transparent pointer-events-none">
      <div className="pointer-events-auto">
        <ProgressBar />

        <div className="flex justify-between items-center">
          <div className="flex gap-5">
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Speed</div>
              <div className="text-lg text-white font-bold">
                {Math.round(camera.altitude > 0 ? 60 * speed : 0)}{' '}
                <span className="text-[11px] text-slate-500">km/h</span>
              </div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Altitude</div>
              <div className="text-lg text-white font-bold">
                {Math.round(camera.altitude).toLocaleString()}{' '}
                <span className="text-[11px] text-slate-500">m</span>
              </div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Heading</div>
              <div className="text-lg text-white font-bold">
                {Math.round(camera.heading)}°{' '}
                <span className="text-[11px] text-slate-500">
                  {cardinalDirection(camera.heading)}
                </span>
              </div>
            </div>
            <div>
              <div className="text-[9px] text-slate-500 uppercase">Coordinates</div>
              <div className="text-sm text-white font-medium font-mono">
                {formatCoords(camera.lat, camera.lng)}
              </div>
            </div>
          </div>

          {mode === 'autopilot' && (
            <div className="flex items-center gap-2">
              <button onClick={prevSpeed} className="text-slate-500 hover:text-white transition-colors">
                <SkipBack size={16} />
              </button>
              <button
                onClick={togglePlay}
                className="bg-blue-600 rounded-full w-9 h-9 flex items-center justify-center hover:bg-blue-700 transition-colors"
              >
                {isPlaying ? <Pause size={14} className="text-white" /> : <Play size={14} className="text-white ml-0.5" />}
              </button>
              <button onClick={nextSpeed} className="text-slate-500 hover:text-white transition-colors">
                <SkipForward size={16} />
              </button>
              <span className="text-slate-400 text-xs ml-1">{speed}x</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Add FlightHUD to App.tsx**

```tsx
// src/App.tsx
import GlobeViewer from './components/globe/GlobeViewer';
import RouteEntity from './components/globe/RouteEntity';
import TopBar from './components/ui/TopBar';
import Toolbar from './components/ui/Toolbar';
import FlightHUD from './components/hud/FlightHUD';
import SearchBar from './components/panels/SearchBar';
import RouteBuilder from './components/panels/RouteBuilder';
import { useUIStore } from './store/useUIStore';

export default function App() {
  const activePanel = useUIStore((s) => s.activePanel);

  return (
    <div className="w-full h-full relative">
      <GlobeViewer />
      <RouteEntity />
      <TopBar />
      <Toolbar />
      <FlightHUD />
      {activePanel === 'search' && <SearchBar />}
      {activePanel === 'route-builder' && <RouteBuilder />}
    </div>
  );
}
```

- [ ] **Step 4: Verify HUD renders during flight**

Run: `npx vite`

Expected: During autopilot, bottom HUD shows speed, altitude, heading, coordinates, progress bar, and playback controls. Mode badge in top bar updates to "AUTOPILOT" (amber). Controls work: Space pauses, arrows change speed.

- [ ] **Step 5: Run all tests**

Run: `npx vitest run`

Expected: All tests pass

- [ ] **Step 6: Commit**

```bash
git add src/components/hud/ src/App.tsx
git commit -m "feat: add flight HUD with speed, altitude, heading, progress, and playback controls"
```

---

## Phase 3 — Discovery & Polish

### Task 18: POI Service (Overpass API)

**Files:**
- Create: `src/services/pois.ts`
- Create: `src/services/__tests__/pois.test.ts`

- [ ] **Step 1: Write POI service tests**

```ts
// src/services/__tests__/pois.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { discoverPOIs } from '../pois';

const mockOverpassResponse = {
  elements: [
    {
      type: 'node',
      id: 123,
      lat: 37.7459,
      lon: -119.5332,
      tags: {
        name: 'Yosemite National Park',
        tourism: 'attraction',
        'wikidata': 'Q180402',
      },
    },
    {
      type: 'node',
      id: 456,
      lat: 37.7275,
      lon: -119.6381,
      tags: {
        name: 'El Capitan',
        natural: 'peak',
      },
    },
  ],
};

describe('discoverPOIs', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns parsed POIs from Overpass response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => mockOverpassResponse,
    } as Response);

    const pois = await discoverPOIs([
      { lat: 37.7749, lng: -122.4194 },
      { lat: 37.7, lng: -119.5 },
    ]);

    expect(pois).toHaveLength(2);
    expect(pois[0].name).toBe('Yosemite National Park');
    expect(pois[0].category).toBe('tourism');
    expect(pois[0].wikidataId).toBe('Q180402');
    expect(pois[1].name).toBe('El Capitan');
    expect(pois[1].category).toBe('natural');
  });

  it('returns empty array on network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('fail'));
    const pois = await discoverPOIs([{ lat: 37, lng: -122 }]);
    expect(pois).toEqual([]);
  });

  it('filters out unnamed POIs', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        elements: [
          { type: 'node', id: 1, lat: 37, lon: -122, tags: { tourism: 'yes' } },
          { type: 'node', id: 2, lat: 37, lon: -122, tags: { name: 'Named', tourism: 'attraction' } },
        ],
      }),
    } as Response);

    const pois = await discoverPOIs([{ lat: 37, lng: -122 }]);
    expect(pois).toHaveLength(1);
    expect(pois[0].name).toBe('Named');
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/services/__tests__/pois.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement POI service**

```ts
// src/services/pois.ts
import type { Coordinates, POI } from '../types';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

export async function discoverPOIs(routeGeometry: Coordinates[], radiusMeters: number = 5000): Promise<POI[]> {
  try {
    // Sample points along route to query POIs (every ~50km to stay within API limits)
    const samplePoints = sampleEvery(routeGeometry, 50);

    const aroundClauses = samplePoints
      .map((p) => `(around:${radiusMeters},${p.lat},${p.lng})`)
      .join('');

    const query = `[out:json][timeout:30];(
      node["tourism"~"attraction|viewpoint|museum|artwork"]${aroundClauses};
      node["natural"~"peak|waterfall|volcano|glacier|cave_entrance"]${aroundClauses};
      node["historic"~"monument|castle|memorial|archaeological_site"]${aroundClauses};
      node["leisure"="nature_reserve"]${aroundClauses};
      node["boundary"="national_park"]${aroundClauses};
    );out body 50;`;

    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    if (!response.ok) return [];

    const data = await response.json();

    return data.elements
      .filter((el: any) => el.tags?.name)
      .map((el: any) => {
        const category = el.tags.tourism ? 'tourism'
          : el.tags.natural ? 'natural'
          : el.tags.historic ? 'historic'
          : 'other';

        return {
          id: `osm-${el.id}`,
          name: el.tags.name,
          lat: el.lat,
          lng: el.lon,
          category,
          tags: Object.entries(el.tags)
            .filter(([k]) => ['tourism', 'natural', 'historic', 'leisure', 'boundary'].includes(k))
            .map(([_, v]) => v as string),
          wikidataId: el.tags.wikidata || undefined,
        };
      });
  } catch {
    return [];
  }
}

function sampleEvery(points: Coordinates[], everyN: number): Coordinates[] {
  if (points.length <= everyN) return [points[0], points[points.length - 1]];
  const result: Coordinates[] = [];
  for (let i = 0; i < points.length; i += everyN) {
    result.push(points[i]);
  }
  if (result[result.length - 1] !== points[points.length - 1]) {
    result.push(points[points.length - 1]);
  }
  return result;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/services/__tests__/pois.test.ts`

Expected: All 3 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/services/pois.ts src/services/__tests__/pois.test.ts
git commit -m "feat: add Overpass API POI discovery service"
```

---

### Task 19: Wikidata Service

**Files:**
- Create: `src/services/wikidata.ts`
- Create: `src/services/__tests__/wikidata.test.ts`

- [ ] **Step 1: Write Wikidata service tests**

```ts
// src/services/__tests__/wikidata.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchWikidataDetails } from '../wikidata';

describe('fetchWikidataDetails', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('returns enriched POI data from Wikidata', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        entities: {
          Q180402: {
            labels: { en: { value: 'Yosemite National Park' } },
            descriptions: { en: { value: 'National park in California' } },
            claims: {
              P18: [{ mainsnak: { datavalue: { value: 'Yosemite_Valley.jpg' } } }],
              P910: [],
            },
            sitelinks: {
              enwiki: { title: 'Yosemite_National_Park' },
            },
          },
        },
      }),
    } as Response);

    const details = await fetchWikidataDetails('Q180402');

    expect(details).not.toBeNull();
    expect(details!.description).toBe('National park in California');
    expect(details!.thumbnail).toContain('Yosemite_Valley.jpg');
    expect(details!.wikipediaUrl).toContain('Yosemite_National_Park');
  });

  it('returns null on error', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValueOnce(new Error('fail'));
    const details = await fetchWikidataDetails('Q999999');
    expect(details).toBeNull();
  });

  it('returns null for unknown entity', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => ({ entities: {} }),
    } as Response);
    const details = await fetchWikidataDetails('Q999999');
    expect(details).toBeNull();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/services/__tests__/wikidata.test.ts`

Expected: FAIL — module not found

- [ ] **Step 3: Implement Wikidata service**

```ts
// src/services/wikidata.ts
const WIKIDATA_URL = 'https://www.wikidata.org/wiki/Special:EntityData';

interface WikidataDetails {
  description: string;
  thumbnail: string | null;
  wikipediaUrl: string | null;
}

export async function fetchWikidataDetails(wikidataId: string): Promise<WikidataDetails | null> {
  try {
    const response = await fetch(`${WIKIDATA_URL}/${wikidataId}.json`);
    if (!response.ok) return null;

    const data = await response.json();
    const entity = data.entities?.[wikidataId];
    if (!entity) return null;

    const description = entity.descriptions?.en?.value ?? '';

    // P18 = image property
    const imageFile = entity.claims?.P18?.[0]?.mainsnak?.datavalue?.value;
    const thumbnail = imageFile
      ? `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(imageFile)}?width=400`
      : null;

    const wikiTitle = entity.sitelinks?.enwiki?.title;
    const wikipediaUrl = wikiTitle
      ? `https://en.wikipedia.org/wiki/${encodeURIComponent(wikiTitle)}`
      : null;

    return { description, thumbnail, wikipediaUrl };
  } catch {
    return null;
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/services/__tests__/wikidata.test.ts`

Expected: All 3 tests PASS

- [ ] **Step 5: Commit**

```bash
git add src/services/wikidata.ts src/services/__tests__/wikidata.test.ts
git commit -m "feat: add Wikidata enrichment service for POI details and images"
```

---

### Task 20: POI Markers on Globe

**Files:**
- Create: `src/components/globe/POIMarker.tsx`
- Modify: `src/components/panels/RouteBuilder.tsx`

- [ ] **Step 1: Create POIMarker component**

```tsx
// src/components/globe/POIMarker.tsx
import { useEffect } from 'react';
import { Cartesian3, Color, VerticalOrigin, HorizontalOrigin, LabelStyle } from 'cesium';
import { useRouteStore } from '../../store/useRouteStore';

const categoryColors: Record<string, string> = {
  tourism: '#3b82f6',
  natural: '#22c55e',
  historic: '#f59e0b',
  other: '#a78bfa',
};

export default function POIMarkers() {
  const pois = useRouteStore((s) => s.pois);

  useEffect(() => {
    const viewer = (window as any).__cesiumViewer;
    if (!viewer) return;

    // Remove existing POI entities
    const toRemove = viewer.entities.values.filter((e: any) => e.id?.startsWith('poi-'));
    toRemove.forEach((e: any) => viewer.entities.remove(e));

    // Add new POI markers
    pois.forEach((poi) => {
      viewer.entities.add({
        id: `poi-${poi.id}`,
        position: Cartesian3.fromDegrees(poi.lng, poi.lat, 0),
        billboard: {
          image: createPOIPin(categoryColors[poi.category] ?? categoryColors.other),
          verticalOrigin: VerticalOrigin.BOTTOM,
          horizontalOrigin: HorizontalOrigin.CENTER,
          scale: 0.6,
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
        },
        label: {
          text: poi.name,
          font: '12px sans-serif',
          fillColor: Color.WHITE,
          outlineColor: Color.BLACK,
          outlineWidth: 2,
          style: LabelStyle.FILL_AND_OUTLINE,
          verticalOrigin: VerticalOrigin.BOTTOM,
          pixelOffset: { x: 0, y: -30 },
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: { near: 0, far: 50000 },
        },
      });
    });

    return () => {
      const remaining = viewer.entities.values.filter((e: any) => e.id?.startsWith('poi-'));
      remaining.forEach((e: any) => viewer.entities.remove(e));
    };
  }, [pois]);

  return null;
}

function createPOIPin(color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 44;
  const ctx = canvas.getContext('2d')!;

  // Pin shape
  ctx.beginPath();
  ctx.arc(16, 16, 12, Math.PI, 0);
  ctx.lineTo(16, 44);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner circle
  ctx.beginPath();
  ctx.arc(16, 16, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  return canvas;
}
```

- [ ] **Step 2: Add POI discovery to RouteBuilder after route calculation**

In `src/components/panels/RouteBuilder.tsx`, update the `handleCalculateRoute` function to also discover POIs:

```tsx
// Add import at top of RouteBuilder.tsx
import { discoverPOIs } from '../../services/pois';

// In handleCalculateRoute, after setActiveRoute(...):
    // Discover POIs along route
    discoverPOIs(result.geometry).then((pois) => {
      useRouteStore.getState().setPois(pois);
    });
```

- [ ] **Step 3: Add POIMarkers to App.tsx**

```tsx
// Add import in App.tsx
import POIMarkers from './components/globe/POIMarker';

// Add component inside the return, after <RouteEntity />:
<POIMarkers />
```

- [ ] **Step 4: Verify POI markers appear on globe**

Run: `npx vite`

Expected: After calculating a route, colored pin markers appear on the globe near points of interest along the route. Labels show on zoom-in.

- [ ] **Step 5: Commit**

```bash
git add src/components/globe/POIMarker.tsx src/components/panels/RouteBuilder.tsx src/App.tsx
git commit -m "feat: add POI markers on globe with Overpass API discovery"
```

---

### Task 21: POI HUD Callout

**Files:**
- Create: `src/components/hud/POICallout.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create POICallout component**

```tsx
// src/components/hud/POICallout.tsx
import { useMemo } from 'react';
import { MapPin } from 'lucide-react';
import { useFlightStore } from '../../store/useFlightStore';
import { useRouteStore } from '../../store/useRouteStore';
import { useUIStore } from '../../store/useUIStore';
import { distanceKm } from '../../utils/geo';
import type { POI } from '../../types';

const CALLOUT_RADIUS_KM = 3.2; // ~2 miles

export default function POICallout() {
  const mode = useFlightStore((s) => s.mode);
  const camera = useFlightStore((s) => s.camera);
  const pois = useRouteStore((s) => s.pois);
  const setSelectedPOI = useUIStore((s) => s.setSelectedPOI);

  const nearbyPOI: POI | null = useMemo(() => {
    if (mode === 'free-explore') return null;

    let closest: POI | null = null;
    let closestDist = CALLOUT_RADIUS_KM;

    for (const poi of pois) {
      const d = distanceKm(camera.lat, camera.lng, poi.lat, poi.lng);
      if (d < closestDist) {
        closest = poi;
        closestDist = d;
      }
    }
    return closest;
  }, [mode, camera.lat, camera.lng, pois]);

  if (!nearbyPOI) return null;

  const dist = distanceKm(camera.lat, camera.lng, nearbyPOI.lat, nearbyPOI.lng);
  const distStr = dist < 1 ? `${Math.round(dist * 1000)} m` : `${dist.toFixed(1)} mi`;

  return (
    <div className="absolute top-16 right-4 z-20 w-64 animate-in fade-in duration-300">
      <button
        onClick={() => setSelectedPOI(nearbyPOI.id)}
        className="w-full bg-slate-900/85 backdrop-blur-lg rounded-xl p-3.5 border border-blue-500/30 text-left hover:border-blue-500/50 transition-colors"
      >
        <div className="flex items-center gap-2 mb-1.5">
          <div className="bg-blue-600 rounded-full w-7 h-7 flex items-center justify-center shrink-0">
            <MapPin size={14} className="text-white" />
          </div>
          <div>
            <div className="text-white font-semibold text-sm leading-tight">{nearbyPOI.name}</div>
            <div className="text-slate-500 text-[10px]">
              {distStr} ahead &middot; {nearbyPOI.category}
            </div>
          </div>
        </div>
        {nearbyPOI.description && (
          <p className="text-slate-400 text-xs leading-snug line-clamp-2">
            {nearbyPOI.description}
          </p>
        )}
        <div className="mt-1.5 text-[10px] text-slate-600">Click or press E for details</div>
      </button>
    </div>
  );
}
```

- [ ] **Step 2: Add POICallout to App.tsx**

```tsx
// Add import in App.tsx
import POICallout from './components/hud/POICallout';

// Add component inside the return, after <FlightHUD />:
<POICallout />
```

- [ ] **Step 3: Verify callouts appear during flight**

Run: `npx vite`

Expected: During autopilot near a POI, a callout card appears in the top-right with the POI name, distance, and category. It fades when moving away.

- [ ] **Step 4: Commit**

```bash
git add src/components/hud/POICallout.tsx src/App.tsx
git commit -m "feat: add proximity-triggered POI callouts during flight"
```

---

### Task 22: POI Detail Panel

**Files:**
- Create: `src/components/panels/POIDetail.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create POIDetail component**

```tsx
// src/components/panels/POIDetail.tsx
import { useState, useEffect } from 'react';
import { X, ExternalLink, Loader2 } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';
import { useRouteStore } from '../../store/useRouteStore';
import { fetchWikidataDetails } from '../../services/wikidata';
import type { POI } from '../../types';

interface WikiDetails {
  description: string;
  thumbnail: string | null;
  wikipediaUrl: string | null;
}

export default function POIDetail() {
  const selectedPOIId = useUIStore((s) => s.selectedPOIId);
  const setSelectedPOI = useUIStore((s) => s.setSelectedPOI);
  const pois = useRouteStore((s) => s.pois);
  const [details, setDetails] = useState<WikiDetails | null>(null);
  const [loading, setLoading] = useState(false);

  const poi: POI | undefined = pois.find((p) => p.id === selectedPOIId);

  useEffect(() => {
    if (!poi?.wikidataId) {
      setDetails(null);
      return;
    }
    setLoading(true);
    fetchWikidataDetails(poi.wikidataId).then((d) => {
      setDetails(d);
      setLoading(false);
    });
  }, [poi?.wikidataId]);

  if (!poi) return null;

  return (
    <div className="absolute top-14 right-4 bottom-4 w-80 z-30 bg-slate-900/95 backdrop-blur-lg rounded-xl border border-white/10 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <h2 className="text-white font-semibold text-sm truncate">{poi.name}</h2>
        <button
          onClick={() => setSelectedPOI(null)}
          className="text-slate-400 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Thumbnail */}
        {details?.thumbnail && (
          <div className="w-full h-48 bg-slate-800">
            <img
              src={details.thumbnail}
              alt={poi.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}

        <div className="p-4">
          {/* Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {poi.tags.map((tag, i) => (
              <span
                key={i}
                className="bg-slate-800 text-slate-400 text-[10px] px-2 py-0.5 rounded"
              >
                {tag}
              </span>
            ))}
          </div>

          {/* Description */}
          {loading ? (
            <div className="flex items-center gap-2 text-slate-500 text-sm py-4">
              <Loader2 size={14} className="animate-spin" /> Loading details...
            </div>
          ) : details?.description ? (
            <p className="text-slate-300 text-sm leading-relaxed mb-4">{details.description}</p>
          ) : (
            <p className="text-slate-500 text-sm mb-4">No additional details available.</p>
          )}

          {/* Stats */}
          <div className="flex gap-2 mb-4">
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Latitude</div>
              <div className="text-xs text-white font-medium">{poi.lat.toFixed(4)}°</div>
            </div>
            <div className="flex-1 bg-slate-800 rounded-lg p-2 text-center">
              <div className="text-[10px] text-slate-500">Longitude</div>
              <div className="text-xs text-white font-medium">{poi.lng.toFixed(4)}°</div>
            </div>
          </div>

          {/* Wikipedia link */}
          {details?.wikipediaUrl && (
            <a
              href={details.wikipediaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 text-sm text-blue-400 hover:text-blue-300 transition-colors"
            >
              Wikipedia <ExternalLink size={12} />
            </a>
          )}

          <div className="mt-3 text-[10px] text-slate-600 text-center">
            Source: Wikidata + OpenStreetMap
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Add POIDetail to App.tsx**

```tsx
// Add import in App.tsx
import POIDetail from './components/panels/POIDetail';

// Add component inside the return, after the panel conditionals:
<POIDetail />
```

- [ ] **Step 3: Verify POI detail panel works**

Run: `npx vite`

Expected: Click a POI callout during flight or click a POI marker → detail panel slides in from right with name, image (if available), tags, description, coordinates, and Wikipedia link. Close button dismisses it.

- [ ] **Step 4: Commit**

```bash
git add src/components/panels/POIDetail.tsx src/App.tsx
git commit -m "feat: add POI detail panel with Wikidata enrichment"
```

---

### Task 23: Curated Routes

**Files:**
- Create: `public/data/curated-routes/route-66.json`
- Create: `public/data/curated-routes/pacific-coast.json`
- Create: `public/data/curated-routes/swiss-alpine.json`
- Create: `public/data/curated-routes/amalfi-coast.json`
- Create: `public/data/curated-routes/great-ocean-road.json`
- Create: `src/components/panels/CuratedRoutes.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create curated route JSON files**

```bash
mkdir -p public/data/curated-routes
```

```json
// public/data/curated-routes/route-66.json
{
  "id": "route-66",
  "name": "Route 66",
  "description": "The classic American road trip through the heartland, deserts, and into California.",
  "waypoints": [
    { "id": "r66-1", "label": "Chicago", "coordinates": { "lat": 41.8781, "lng": -87.6298 } },
    { "id": "r66-2", "label": "St. Louis", "coordinates": { "lat": 38.627, "lng": -90.1994 } },
    { "id": "r66-3", "label": "Oklahoma City", "coordinates": { "lat": 35.4676, "lng": -97.5164 } },
    { "id": "r66-4", "label": "Amarillo", "coordinates": { "lat": 35.222, "lng": -101.8313 } },
    { "id": "r66-5", "label": "Albuquerque", "coordinates": { "lat": 35.0844, "lng": -106.6504 } },
    { "id": "r66-6", "label": "Flagstaff", "coordinates": { "lat": 35.1983, "lng": -111.6513 } },
    { "id": "r66-7", "label": "Los Angeles", "coordinates": { "lat": 34.0522, "lng": -118.2437 } }
  ],
  "distance": "2,451 mi",
  "gradient": "linear-gradient(135deg, #f59e0b, #d97706)",
  "emoji": "🏜️"
}
```

```json
// public/data/curated-routes/pacific-coast.json
{
  "id": "pacific-coast",
  "name": "Pacific Coast Highway",
  "description": "Stunning coastal cliffs, Big Sur, and endless Pacific views.",
  "waypoints": [
    { "id": "pch-1", "label": "San Francisco", "coordinates": { "lat": 37.7749, "lng": -122.4194 } },
    { "id": "pch-2", "label": "Santa Cruz", "coordinates": { "lat": 36.9741, "lng": -122.0308 } },
    { "id": "pch-3", "label": "Big Sur", "coordinates": { "lat": 36.2704, "lng": -121.8081 } },
    { "id": "pch-4", "label": "San Luis Obispo", "coordinates": { "lat": 35.2828, "lng": -120.6596 } },
    { "id": "pch-5", "label": "Santa Barbara", "coordinates": { "lat": 34.4208, "lng": -119.6982 } },
    { "id": "pch-6", "label": "San Diego", "coordinates": { "lat": 32.7157, "lng": -117.1611 } }
  ],
  "distance": "612 mi",
  "gradient": "linear-gradient(135deg, #3b82f6, #1d4ed8)",
  "emoji": "🌊"
}
```

```json
// public/data/curated-routes/swiss-alpine.json
{
  "id": "swiss-alpine",
  "name": "Swiss Alpine Pass",
  "description": "Mountain passes, valleys, and dramatic elevation through the Alps.",
  "waypoints": [
    { "id": "sa-1", "label": "Zurich", "coordinates": { "lat": 47.3769, "lng": 8.5417 } },
    { "id": "sa-2", "label": "Lucerne", "coordinates": { "lat": 47.0502, "lng": 8.3093 } },
    { "id": "sa-3", "label": "Interlaken", "coordinates": { "lat": 46.6863, "lng": 7.8632 } },
    { "id": "sa-4", "label": "Brig", "coordinates": { "lat": 46.3146, "lng": 7.9879 } },
    { "id": "sa-5", "label": "Zermatt", "coordinates": { "lat": 46.0207, "lng": 7.7491 } }
  ],
  "distance": "186 mi",
  "gradient": "linear-gradient(135deg, #10b981, #059669)",
  "emoji": "🏔️"
}
```

```json
// public/data/curated-routes/amalfi-coast.json
{
  "id": "amalfi-coast",
  "name": "Amalfi Coast",
  "description": "Cliffside roads, Mediterranean sea, and colorful Italian coastal villages.",
  "waypoints": [
    { "id": "ac-1", "label": "Naples", "coordinates": { "lat": 40.8518, "lng": 14.2681 } },
    { "id": "ac-2", "label": "Sorrento", "coordinates": { "lat": 40.6263, "lng": 14.3758 } },
    { "id": "ac-3", "label": "Positano", "coordinates": { "lat": 40.6281, "lng": 14.485 } },
    { "id": "ac-4", "label": "Amalfi", "coordinates": { "lat": 40.6341, "lng": 14.6027 } },
    { "id": "ac-5", "label": "Salerno", "coordinates": { "lat": 40.6824, "lng": 14.7681 } }
  ],
  "distance": "78 mi",
  "gradient": "linear-gradient(135deg, #ec4899, #be185d)",
  "emoji": "🌸"
}
```

```json
// public/data/curated-routes/great-ocean-road.json
{
  "id": "great-ocean-road",
  "name": "Great Ocean Road",
  "description": "Australia's iconic coastal drive with the Twelve Apostles rock formations.",
  "waypoints": [
    { "id": "gor-1", "label": "Melbourne", "coordinates": { "lat": -37.8136, "lng": 144.9631 } },
    { "id": "gor-2", "label": "Torquay", "coordinates": { "lat": -38.3318, "lng": 144.3261 } },
    { "id": "gor-3", "label": "Apollo Bay", "coordinates": { "lat": -38.7594, "lng": 143.672 } },
    { "id": "gor-4", "label": "Twelve Apostles", "coordinates": { "lat": -38.6655, "lng": 143.1047 } },
    { "id": "gor-5", "label": "Warrnambool", "coordinates": { "lat": -38.3818, "lng": 142.4878 } }
  ],
  "distance": "151 mi",
  "gradient": "linear-gradient(135deg, #8b5cf6, #6d28d9)",
  "emoji": "🗻"
}
```

- [ ] **Step 2: Create CuratedRoutes panel**

```tsx
// src/components/panels/CuratedRoutes.tsx
import { useState, useEffect, useCallback } from 'react';
import { Play, Loader2 } from 'lucide-react';
import Panel from '../ui/Panel';
import { useUIStore } from '../../store/useUIStore';
import { useRouteStore } from '../../store/useRouteStore';
import { useFlightStore } from '../../store/useFlightStore';
import { calculateRoute } from '../../services/routing';
import { sampleRouteElevations } from '../../services/terrain';
import { discoverPOIs } from '../../services/pois';
import { buildCameraPath } from '../../flight/CameraPath';
import { setCameraPath, switchMode } from '../../flight/FlightController';
import type { CuratedRoute } from '../../types';

const routeFiles = [
  'route-66.json',
  'pacific-coast.json',
  'swiss-alpine.json',
  'amalfi-coast.json',
  'great-ocean-road.json',
];

export default function CuratedRoutes() {
  const setActivePanel = useUIStore((s) => s.setActivePanel);
  const { setActiveRoute, setPois, clearRoute } = useRouteStore();
  const [routes, setRoutes] = useState<CuratedRoute[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all(
      routeFiles.map((f) =>
        fetch(`/data/curated-routes/${f}`).then((r) => r.json())
      )
    ).then(setRoutes);
  }, []);

  const handleSelect = useCallback(
    async (curated: CuratedRoute) => {
      const viewer = (window as any).__cesiumViewer;
      if (!viewer) return;

      setLoadingId(curated.id);
      clearRoute();

      // Calculate route via OSRM
      const coords = curated.waypoints.map((w) => w.coordinates);
      const result = await calculateRoute(coords);

      if (result) {
        const route = {
          id: curated.id,
          name: curated.name,
          waypoints: curated.waypoints,
          geometry: result.geometry,
          distance: result.distance,
          duration: result.duration,
        };
        setActiveRoute(route);

        // Sample terrain and build camera path
        const routePoints = await sampleRouteElevations(result.geometry, 200);
        const cameraPath = buildCameraPath(routePoints, 50);
        setCameraPath(cameraPath);
        setActiveRoute({ ...route, routePoints });

        // Discover POIs
        discoverPOIs(result.geometry).then(setPois);

        // Start flying
        useFlightStore.getState().setProgress(0);
        switchMode(viewer, 'autopilot');
        useFlightStore.getState().setPlay(true);
        setActivePanel(null);
      }

      setLoadingId(null);
    },
    [setActiveRoute, setPois, clearRoute, setActivePanel]
  );

  return (
    <Panel title="Curated Routes" onClose={() => setActivePanel(null)}>
      <div className="flex flex-col gap-3">
        {routes.map((route) => (
          <div
            key={route.id}
            className="bg-slate-800/50 rounded-xl overflow-hidden border border-slate-700/50 hover:border-slate-600/50 transition-colors"
          >
            <div
              className="h-20 flex items-center justify-center text-3xl"
              style={{ background: route.gradient }}
            >
              {route.emoji}
            </div>
            <div className="p-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="text-white text-sm font-semibold">{route.name}</h3>
                <span className="text-slate-500 text-[11px]">{route.distance}</span>
              </div>
              <p className="text-slate-400 text-xs leading-relaxed mb-2.5">
                {route.description}
              </p>
              <button
                onClick={() => handleSelect(route)}
                disabled={loadingId !== null}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-lg py-2 text-xs font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {loadingId === route.id ? (
                  <>
                    <Loader2 size={12} className="animate-spin" /> Loading...
                  </>
                ) : (
                  <>
                    <Play size={12} /> Fly This Route
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
```

- [ ] **Step 3: Add CuratedRoutes to App.tsx**

```tsx
// Add import in App.tsx
import CuratedRoutes from './components/panels/CuratedRoutes';

// Add in the panel conditionals:
{activePanel === 'curated-routes' && <CuratedRoutes />}
```

- [ ] **Step 4: Verify curated routes work**

Run: `npx vite`

Expected: Click curated routes icon → panel shows 5 route cards with gradient headers and emojis. Click "Fly This Route" on any card → route is calculated, polyline appears, autopilot begins.

- [ ] **Step 5: Commit**

```bash
git add public/data/curated-routes/ src/components/panels/CuratedRoutes.tsx src/App.tsx
git commit -m "feat: add curated routes library with 5 iconic routes"
```

---

### Task 24: Compass & Minimap

**Files:**
- Create: `src/components/hud/Compass.tsx`
- Create: `src/components/hud/Minimap.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Create Compass component**

```tsx
// src/components/hud/Compass.tsx
import { useFlightStore } from '../../store/useFlightStore';

export default function Compass() {
  const heading = useFlightStore((s) => s.camera.heading);

  return (
    <div className="absolute top-16 right-4 z-10">
      <div className="bg-slate-900/70 backdrop-blur rounded-full w-11 h-11 flex items-center justify-center border border-white/10">
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ transform: `rotate(${-heading}deg)` }}
        >
          <span className="text-red-500 text-xs font-bold">N</span>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create Minimap component**

```tsx
// src/components/hud/Minimap.tsx
import { useEffect, useRef } from 'react';
import { useFlightStore } from '../../store/useFlightStore';
import { useRouteStore } from '../../store/useRouteStore';

export default function Minimap() {
  const mode = useFlightStore((s) => s.mode);
  const camera = useFlightStore((s) => s.camera);
  const activeRoute = useRouteStore((s) => s.activeRoute);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !activeRoute?.geometry.length) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Compute bounding box of route
    const lats = activeRoute.geometry.map((p) => p.lat);
    const lngs = activeRoute.geometry.map((p) => p.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const padding = 0.15;
    const latRange = (maxLat - minLat) * (1 + padding * 2) || 0.01;
    const lngRange = (maxLng - minLng) * (1 + padding * 2) || 0.01;
    const latOff = minLat - (maxLat - minLat) * padding;
    const lngOff = minLng - (maxLng - minLng) * padding;

    const toX = (lng: number) => ((lng - lngOff) / lngRange) * w;
    const toY = (lat: number) => h - ((lat - latOff) / latRange) * h;

    // Draw route line
    ctx.beginPath();
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    const step = Math.max(1, Math.floor(activeRoute.geometry.length / 200));
    for (let i = 0; i < activeRoute.geometry.length; i += step) {
      const p = activeRoute.geometry[i];
      const x = toX(p.lng);
      const y = toY(p.lat);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Draw current position
    const cx = toX(camera.lng);
    const cy = toY(camera.lat);
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#60a5fa';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [camera.lat, camera.lng, activeRoute]);

  if (mode === 'free-explore' || !activeRoute) return null;

  return (
    <div className="absolute bottom-24 right-4 z-10">
      <div className="w-32 h-24 bg-slate-900/85 backdrop-blur-lg rounded-lg border border-white/10 overflow-hidden">
        <canvas ref={canvasRef} width={128} height={96} />
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Add Compass and Minimap to App.tsx**

```tsx
// Add imports in App.tsx
import Compass from './components/hud/Compass';
import Minimap from './components/hud/Minimap';

// Add components inside the return:
<Compass />
<Minimap />
```

- [ ] **Step 4: Verify compass and minimap render**

Run: `npx vite`

Expected: Compass shows in top-right, rotates with camera. During flight, minimap shows in bottom-right with route drawn as blue line and current position as a glowing dot.

- [ ] **Step 5: Commit**

```bash
git add src/components/hud/Compass.tsx src/components/hud/Minimap.tsx src/App.tsx
git commit -m "feat: add compass widget and minimap with route visualization"
```

---

### Task 25: Route Persistence & Final Polish

**Files:**
- Create: `src/components/panels/LayerControls.tsx`
- Modify: `src/store/useRouteStore.ts`
- Modify: `src/App.tsx`

- [ ] **Step 1: Add localStorage persistence to route store**

```ts
// Replace src/store/useRouteStore.ts with:
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Waypoint, Route, POI } from '../types';

interface RouteState {
  waypoints: Waypoint[];
  activeRoute: Route | null;
  pois: POI[];
  savedRoutes: Route[];
  addWaypoint: (wp: Waypoint) => void;
  removeWaypoint: (id: string) => void;
  updateWaypoint: (id: string, wp: Partial<Waypoint>) => void;
  setActiveRoute: (route: Route | null) => void;
  setPois: (pois: POI[]) => void;
  clearRoute: () => void;
  saveCurrentRoute: () => void;
  deleteSavedRoute: (id: string) => void;
  loadSavedRoute: (route: Route) => void;
}

export const useRouteStore = create<RouteState>()(
  persist(
    (set, get) => ({
      waypoints: [],
      activeRoute: null,
      pois: [],
      savedRoutes: [],

      addWaypoint: (wp) => set((s) => ({ waypoints: [...s.waypoints, wp] })),

      removeWaypoint: (id) =>
        set((s) => ({ waypoints: s.waypoints.filter((w) => w.id !== id) })),

      updateWaypoint: (id, updates) =>
        set((s) => ({
          waypoints: s.waypoints.map((w) => (w.id === id ? { ...w, ...updates } : w)),
        })),

      setActiveRoute: (route) => set({ activeRoute: route }),

      setPois: (pois) => set({ pois }),

      clearRoute: () => set({ waypoints: [], activeRoute: null, pois: [] }),

      saveCurrentRoute: () => {
        const { activeRoute, savedRoutes } = get();
        if (!activeRoute) return;
        if (savedRoutes.some((r) => r.id === activeRoute.id)) return;
        set({ savedRoutes: [...savedRoutes, activeRoute] });
      },

      deleteSavedRoute: (id) =>
        set((s) => ({ savedRoutes: s.savedRoutes.filter((r) => r.id !== id) })),

      loadSavedRoute: (route) => set({ activeRoute: route, waypoints: route.waypoints }),
    }),
    {
      name: 'neoatlas-routes',
      partialize: (state) => ({ savedRoutes: state.savedRoutes }),
    }
  )
);
```

- [ ] **Step 2: Create LayerControls panel**

```tsx
// src/components/panels/LayerControls.tsx
import { useState } from 'react';
import Panel from '../ui/Panel';
import { useUIStore } from '../../store/useUIStore';

interface LayerToggle {
  id: string;
  label: string;
  description: string;
  defaultOn: boolean;
}

const layers: LayerToggle[] = [
  { id: 'terrain', label: 'Terrain', description: '3D elevation with world terrain', defaultOn: true },
  { id: 'imagery', label: 'Satellite Imagery', description: 'Aerial/satellite base layer', defaultOn: true },
  { id: 'route', label: 'Route Line', description: 'Show route polyline on globe', defaultOn: true },
  { id: 'pois', label: 'Points of Interest', description: 'POI markers along route', defaultOn: true },
  { id: 'labels', label: 'POI Labels', description: 'Show name labels on markers', defaultOn: true },
];

export default function LayerControls() {
  const setActivePanel = useUIStore((s) => s.setActivePanel);
  const [toggles, setToggles] = useState<Record<string, boolean>>(
    Object.fromEntries(layers.map((l) => [l.id, l.defaultOn]))
  );

  const handleToggle = (id: string) => {
    setToggles((prev) => ({ ...prev, [id]: !prev[id] }));

    const viewer = (window as any).__cesiumViewer;
    if (!viewer) return;

    // Apply visibility changes
    if (id === 'route') {
      const entity = viewer.entities.getById('active-route');
      if (entity) entity.show = !toggles[id];
    }
    if (id === 'pois' || id === 'labels') {
      viewer.entities.values
        .filter((e: any) => e.id?.startsWith('poi-'))
        .forEach((e: any) => {
          if (id === 'pois') e.show = !toggles[id];
          if (id === 'labels' && e.label) {
            e.label.show = !toggles[id];
          }
        });
    }
  };

  return (
    <Panel title="Layers" onClose={() => setActivePanel(null)}>
      <div className="flex flex-col gap-2">
        {layers.map((layer) => (
          <button
            key={layer.id}
            onClick={() => handleToggle(layer.id)}
            className={`flex items-center gap-3 p-3 rounded-lg text-left transition-colors ${
              toggles[layer.id] ? 'bg-blue-600/10 border border-blue-600/30' : 'bg-slate-800/50 border border-slate-700/50'
            }`}
          >
            <div
              className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${
                toggles[layer.id] ? 'bg-blue-600 border-blue-600' : 'border-slate-600'
              }`}
            >
              {toggles[layer.id] && (
                <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
            <div>
              <div className="text-sm text-white">{layer.label}</div>
              <div className="text-[11px] text-slate-500">{layer.description}</div>
            </div>
          </button>
        ))}
      </div>
    </Panel>
  );
}
```

- [ ] **Step 3: Update App.tsx with all panels**

```tsx
// src/App.tsx — final version
import GlobeViewer from './components/globe/GlobeViewer';
import RouteEntity from './components/globe/RouteEntity';
import POIMarkers from './components/globe/POIMarker';
import TopBar from './components/ui/TopBar';
import Toolbar from './components/ui/Toolbar';
import FlightHUD from './components/hud/FlightHUD';
import POICallout from './components/hud/POICallout';
import Compass from './components/hud/Compass';
import Minimap from './components/hud/Minimap';
import SearchBar from './components/panels/SearchBar';
import RouteBuilder from './components/panels/RouteBuilder';
import CuratedRoutes from './components/panels/CuratedRoutes';
import POIDetail from './components/panels/POIDetail';
import LayerControls from './components/panels/LayerControls';
import { useUIStore } from './store/useUIStore';

export default function App() {
  const activePanel = useUIStore((s) => s.activePanel);

  return (
    <div className="w-full h-full relative">
      <GlobeViewer />
      <RouteEntity />
      <POIMarkers />
      <TopBar />
      <Toolbar />
      <FlightHUD />
      <POICallout />
      <Compass />
      <Minimap />
      {activePanel === 'search' && <SearchBar />}
      {activePanel === 'route-builder' && <RouteBuilder />}
      {activePanel === 'curated-routes' && <CuratedRoutes />}
      {activePanel === 'poi-list' && <LayerControls />}
      <POIDetail />
    </div>
  );
}
```

- [ ] **Step 4: Update route store tests for new persistence API**

```ts
// src/store/__tests__/useRouteStore.test.ts — add these tests:

  it('saves current route', () => {
    const route = {
      id: 'r1',
      name: 'Test',
      waypoints: [],
      geometry: [],
      distance: 0,
      duration: 0,
    };
    useRouteStore.getState().setActiveRoute(route);
    useRouteStore.getState().saveCurrentRoute();
    expect(useRouteStore.getState().savedRoutes).toHaveLength(1);
    expect(useRouteStore.getState().savedRoutes[0].id).toBe('r1');
  });

  it('does not save duplicate routes', () => {
    const route = {
      id: 'r1',
      name: 'Test',
      waypoints: [],
      geometry: [],
      distance: 0,
      duration: 0,
    };
    useRouteStore.getState().setActiveRoute(route);
    useRouteStore.getState().saveCurrentRoute();
    useRouteStore.getState().saveCurrentRoute();
    expect(useRouteStore.getState().savedRoutes).toHaveLength(1);
  });

  it('deletes a saved route', () => {
    const route = {
      id: 'r1',
      name: 'Test',
      waypoints: [],
      geometry: [],
      distance: 0,
      duration: 0,
    };
    useRouteStore.getState().setActiveRoute(route);
    useRouteStore.getState().saveCurrentRoute();
    useRouteStore.getState().deleteSavedRoute('r1');
    expect(useRouteStore.getState().savedRoutes).toEqual([]);
  });
```

- [ ] **Step 5: Run all tests**

Run: `npx vitest run`

Expected: All tests pass

- [ ] **Step 6: Verify complete application**

Run: `npx vite`

Manual verification checklist:
1. Globe loads with terrain + satellite imagery
2. Search works — find places, fly to them
3. Route builder — add waypoints, calculate route, see polyline
4. Fly Route — autopilot follows route, HUD shows stats
5. Space pauses, arrows change speed, WASD enters free flight, R re-engages, Esc exits
6. POI markers appear along routes
7. POI callouts show during flight
8. POI detail panel opens with Wikidata info
9. Curated routes — select and fly iconic routes
10. Compass rotates, minimap shows position
11. Layer controls toggle visibility
12. Mode badge updates in top bar

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add route persistence, layer controls, and complete application polish"
```

---

## Final: CLAUDE.md

### Task 26: Create CLAUDE.md

**Files:**
- Create: `CLAUDE.md`

- [ ] **Step 1: Create CLAUDE.md**

```markdown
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
- `routing.ts` → OSRM (road routes)
- `geocoding.ts` → Nominatim (place search)
- `pois.ts` → Overpass API (POI discovery)
- `wikidata.ts` → Wikidata (POI enrichment)
- `terrain.ts` → Cesium terrain provider (elevation sampling)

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
```

- [ ] **Step 2: Commit**

```bash
git add CLAUDE.md
git commit -m "docs: add CLAUDE.md with project overview, commands, and architecture"
```
