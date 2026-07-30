"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Settings } from "@/types/invoice";
import { DEFAULT_SETTINGS } from "@/lib/defaults";

interface SettingsState {
  settings: Settings;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,
      updateSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),
      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    { name: "nota-settings" }
  )
);
