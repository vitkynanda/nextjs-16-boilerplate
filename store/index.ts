import { create } from "zustand";
import { persist } from "zustand/middleware";

// Simple store (tanpa persist)
export const useCounterStore = create<{
  count: number;
  increment: () => void;
  decrement: () => void;
}>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
}));

// Persisted store (dengan localStorage)
export const useThemeStore = create(
  persist<{
    theme: "light" | "dark";
    setTheme: (theme: "light" | "dark") => void;
  }>(
    (set) => ({
      theme: "light",
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: "theme-storage",
    }
  )
);
