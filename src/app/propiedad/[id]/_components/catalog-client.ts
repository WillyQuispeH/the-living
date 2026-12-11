"use client";

// Catálogo en el cliente para la ficha: carga el catálogo base (en un chunk
// aparte, ~1 MB) sólo después de hidratar y lo sincroniza con Asset a través
// del store compartido (stores/catalog).

import type { Property } from "@/types/property";
import { useCatalog } from "@/stores/catalog";

const loadCatalogModule = () => import("@/lib/properties/catalog");

/** Hidrata el store con el catálogo base si nadie lo hizo todavía. */
async function ensureBase(): Promise<void> {
  if (useCatalog.getState().base.length) return;
  const m = await loadCatalogModule();
  if (!useCatalog.getState().base.length) useCatalog.getState().hydrate(m.getAllProperties());
}

/**
 * Catálogo vigente: el base y, si responde a tiempo, mezclado con Asset.
 * Nunca falla. `waitMs` limita la espera de la sincronización (como el
 * `loadCatalogData` del sitio anterior); la sincronización sigue de fondo.
 */
export async function loadLiveCatalog(waitMs = 2500): Promise<Property[]> {
  try {
    await ensureBase();
    await Promise.race([useCatalog.getState().syncLive(), new Promise((r) => setTimeout(r, waitMs))]);
  } catch {
    /* se queda con lo que haya */
  }
  return useCatalog.getState().list;
}

export { loadCatalogModule };
