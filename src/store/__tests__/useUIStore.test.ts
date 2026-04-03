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
