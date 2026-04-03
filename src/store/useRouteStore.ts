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
