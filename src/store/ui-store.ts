import { create } from "zustand";

type UIStore = {
  sidebarOpen: boolean;
  assistantOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  setAssistantOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  toggleAssistant: () => void;
};

export const useUIStore = create<UIStore>((set) => ({
  sidebarOpen: true,
  assistantOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setAssistantOpen: (open) => set({ assistantOpen: open }),
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleAssistant: () => set((s) => ({ assistantOpen: !s.assistantOpen })),
}));
