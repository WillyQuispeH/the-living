"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/** Estado de interfaz compartido entre header, drawer móvil y banners. */
interface UiState {
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
}

export const useUi = create<UiState>()((set) => ({
  drawerOpen: false,
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),
}));

/** Consentimiento de cookies: misma clave que el sitio anterior ("accepted" | "rejected"). */
export const COOKIES_KEY = "theliving_cookies_accepted";

interface CookieState {
  choice: string | null;
  setChoice: (v: "accepted" | "rejected") => void;
}

export const useCookieConsent = create<CookieState>()(
  persist(
    (set) => ({
      choice: null,
      setChoice: (choice) => set({ choice }),
    }),
    {
      name: COOKIES_KEY,
      // El sitio anterior guardaba el string directo.
      storage: createJSONStorage(() => ({
        getItem: (n) => {
          const v = localStorage.getItem(n);
          if (v == null) return null;
          try {
            const parsed = JSON.parse(v);
            if (parsed && typeof parsed === "object" && "state" in parsed) return v;
          } catch {
            /* string pelado */
          }
          return JSON.stringify({ state: { choice: v }, version: 0 });
        },
        setItem: (n, v) => {
          const parsed = JSON.parse(v) as { state: { choice: string | null } };
          if (parsed.state.choice) localStorage.setItem(n, parsed.state.choice);
        },
        removeItem: (n) => localStorage.removeItem(n),
      })),
      skipHydration: true,
    },
  ),
);
