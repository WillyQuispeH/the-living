"use client";

import { create } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import type { FavoriteProperty } from "@/types/property";
import { useToast } from "./toast";

/** Misma clave que el sitio anterior: así se conservan los favoritos ya guardados. */
export const FAVORITES_KEY = "theliving_favoritos";

interface FavoritesState {
  items: FavoriteProperty[];
  has: (id: number) => boolean;
  add: (p: FavoriteProperty) => void;
  remove: (id: number) => void;
  /** Devuelve true si quedó guardada. Muestra un toast salvo `silent`. */
  toggle: (p: FavoriteProperty, opts?: { silent?: boolean }) => boolean;
  clear: () => void;
}

// El sitio anterior guardaba el arreglo "pelado" en localStorage; zustand/persist
// guarda { state, version }. Este adaptador lee y escribe el formato anterior.
const legacyArrayStorage: PersistStorage<Pick<FavoritesState, "items">> = {
  getItem: (name) => {
    try {
      const raw = localStorage.getItem(name);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) return { state: { items: parsed as FavoriteProperty[] }, version: 0 };
      if (parsed && typeof parsed === "object" && "state" in parsed) {
        return parsed as { state: { items: FavoriteProperty[] }; version: number };
      }
      return null;
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, JSON.stringify(value.state.items));
    } catch {
      /* cuota llena o modo privado */
    }
  },
  removeItem: (name) => localStorage.removeItem(name),
};

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      items: [],
      has: (id) => get().items.some((p) => p.id === id),
      add: (p) => {
        if (get().has(p.id)) return;
        set({ items: [...get().items, { ...p, fechaGuardado: new Date().toISOString() }] });
      },
      remove: (id) => set({ items: get().items.filter((p) => p.id !== id) }),
      toggle: (p, opts) => {
        const saved = !get().has(p.id);
        if (saved) get().add(p);
        else get().remove(p.id);
        if (!opts?.silent) {
          useToast
            .getState()
            .show(saved ? "Guardada en tus favoritos" : "Quitada de tus favoritos", saved ? "add" : "default");
        }
        return saved;
      },
      clear: () => set({ items: [] }),
    }),
    {
      name: FAVORITES_KEY,
      storage: legacyArrayStorage,
      partialize: (s) => ({ items: s.items }),
      // Se hidrata en el cliente (StoreHydrator) para evitar desajustes de SSR.
      skipHydration: true,
    },
  ),
);

/** Cantidad de favoritos, para badges. */
export const useFavoritesCount = () => useFavorites((s) => s.items.length);
/** ¿Está guardada esta propiedad? (suscripción reactiva) */
export const useIsFavorite = (id: number) => useFavorites((s) => s.items.some((p) => p.id === id));
