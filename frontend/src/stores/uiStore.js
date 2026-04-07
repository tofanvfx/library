import { create } from 'zustand';

const useUIStore = create((set) => ({
  sidebarOpen: false,
  mobilePanelOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
  openMobilePanel: () => set({ mobilePanelOpen: true }),
  closeMobilePanel: () => set({ mobilePanelOpen: false }),
}));

export default useUIStore;
