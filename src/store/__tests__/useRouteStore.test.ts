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
