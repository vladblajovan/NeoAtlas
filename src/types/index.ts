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

export type SpeedMultiplier = 0.5 | 1 | 2 | 4 | 6 | 8 | 10 | 25 | 50 | 100;
