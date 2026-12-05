import { create } from "zustand";

interface SettingsState {
  preferredEncoder: string | null;
  setPreferredEncoder: (encoder: string | null) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  preferredEncoder: null,
  setPreferredEncoder: (preferredEncoder) => set({ preferredEncoder }),
}));
