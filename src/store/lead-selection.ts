import { create } from "zustand";

type LeadSelectionState = {
  selectedIds: Record<string, boolean>;
  toggle: (id: string) => void;
  setMany: (ids: string[], selected: boolean) => void;
  clear: () => void;
};

export const useLeadSelection = create<LeadSelectionState>((set) => ({
  selectedIds: {},
  toggle: (id) =>
    set((s) => {
      const next = { ...s.selectedIds };
      if (next[id]) delete next[id];
      else next[id] = true;
      return { selectedIds: next };
    }),
  setMany: (ids, selected) =>
    set((s) => {
      const next = { ...s.selectedIds };
      for (const id of ids) {
        if (selected) next[id] = true;
        else delete next[id];
      }
      return { selectedIds: next };
    }),
  clear: () => set({ selectedIds: {} }),
}));

export function useSelectedLeadIds(): string[] {
  const selectedIds = useLeadSelection((s) => s.selectedIds);
  return Object.keys(selectedIds).filter((k) => selectedIds[k]);
}
