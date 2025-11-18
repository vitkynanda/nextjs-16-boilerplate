import { create } from "zustand";

export type DrawerType = "authDrawer" | "userDrawer";

interface DrawerStore {
  type: DrawerType | null;
  data: any;
  isOpen: boolean;
  onOpen: (type: DrawerType, data?: any) => void;
  onClose: () => void;
}

export const useDrawer = create<DrawerStore>((set) => ({
  type: null,
  data: {},
  isOpen: false,
  onOpen: (type, data = {}) => set({ isOpen: true, type, data }),
  onClose: () => set({ type: null, isOpen: false }),
}));
