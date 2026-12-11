"use client";

// Catálogo de propiedades en el cliente.
//
// Las páginas (componentes de servidor) leen el catálogo con
// getAllProperties()/getPropertyById() de "@/lib/properties" y lo pasan como
// props. En el cliente, `useCatalogList(initial)` hidrata este store con esa
// lista y lanza la sincronización en vivo con Asset (liveMerge); mientras
// tanto devuelve la lista recibida, así el HTML del servidor y el primer
// render del cliente coinciden.

import { useEffect } from "react";
import { create } from "zustand";
import type { Property } from "@/types/property";
import { findEntry } from "@/lib/properties/catalog";
import { liveMerge } from "@/lib/properties/asset-api";

interface CatalogState {
  /** Lista vigente (base o ya mezclada con Asset). */
  list: Property[];
  /** Catálogo base recibido del servidor. */
  base: Property[];
  /** true cuando `list` ya pasó por la sincronización con Asset. */
  live: boolean;
  syncing: boolean;
  /** Carga la lista del servidor. No pisa una lista ya sincronizada. */
  hydrate: (list: Property[]) => void;
  /** Mezcla con Asset (o la caché local) y actualiza la lista. Nunca falla. */
  syncLive: () => Promise<void>;
  /** Reemplaza una propiedad (p. ej. tras traer la ficha completa de una `partial`). */
  upsert: (p: Property) => void;
}

let syncPromise: Promise<void> | null = null;

export const useCatalog = create<CatalogState>()((set, get) => ({
  list: [],
  base: [],
  live: false,
  syncing: false,
  hydrate: (list) => {
    const s = get();
    if (s.live || s.syncing) {
      if (!s.base.length) set({ base: list });
      return;
    }
    if (s.base === list) return;
    set({ base: list, list });
  },
  syncLive: () => {
    if (get().live) return Promise.resolve();
    if (syncPromise) return syncPromise;
    set({ syncing: true });
    syncPromise = liveMerge(get().base, {
      // Si la caché estaba vencida, el refresco en segundo plano llega después.
      onRefresh: (list) => set({ list, live: true }),
    })
      .then((list) => set({ list, live: true, syncing: false }))
      .catch(() => set({ syncing: false }))
      .finally(() => {
        syncPromise = null;
      });
    return syncPromise;
  },
  upsert: (p) =>
    set((s) => {
      const i = s.list.findIndex((e) => e.id === p.id);
      if (i < 0) return { list: [...s.list, p] };
      const list = s.list.slice();
      list[i] = p;
      return { list };
    }),
}));

/**
 * Lista del catálogo para componentes cliente. Recibe la lista que mandó el
 * servidor, hidrata el store y sincroniza con Asset (salvo `live: false`).
 */
export function useCatalogList(initial: Property[], opts?: { live?: boolean }): Property[] {
  const live = opts?.live !== false;
  useEffect(() => {
    useCatalog.getState().hydrate(initial);
    if (live) void useCatalog.getState().syncLive();
  }, [initial, live]);
  const list = useCatalog((s) => s.list);
  const hydrated = useCatalog((s) => s.list.length > 0);
  return hydrated ? list : initial;
}

/**
 * Propiedad por id (o id antiguo / código de Asset) dentro de la lista del
 * store. `undefined` mientras no esté o si no existe.
 */
export const useCatalogProperty = (id: number | string | null | undefined): Property | undefined =>
  useCatalog((s) => (id == null ? undefined : findEntry(s.list, id)));
