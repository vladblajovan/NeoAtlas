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
