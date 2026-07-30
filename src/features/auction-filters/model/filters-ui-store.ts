import { create } from "zustand";

interface FiltersUiState {
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

/** Purely local UI state (mobile filters drawer visibility) — not synced to the URL. */
export const useFiltersUiStore = create<FiltersUiState>((set) => ({
  isDrawerOpen: false,
  openDrawer: () => set({ isDrawerOpen: true }),
  closeDrawer: () => set({ isDrawerOpen: false }),
}));
