import { create } from "zustand";

interface TimelineState {
  playheadMs: number;
  zoom: number;
  selectedClipId: string | null;
  setPlayheadMs: (ms: number) => void;
  setZoom: (zoom: number) => void;
  setSelectedClipId: (id: string | null) => void;
}

export const useTimelineStore = create<TimelineState>((set) => ({
  playheadMs: 0,
  zoom: 1,
  selectedClipId: null,
  setPlayheadMs: (playheadMs) => set({ playheadMs }),
  setZoom: (zoom) => set({ zoom }),
  setSelectedClipId: (selectedClipId) => set({ selectedClipId }),
}));
