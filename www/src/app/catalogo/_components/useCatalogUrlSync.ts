"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { create } from "zustand";
import { filtersToHref } from "@/lib/properties/filters";
import { pickFilterState, useFilters } from "@/stores/filters";

/** ¿Ya se cargaron los filtros desde la URL actual? (se reinicia al salir del catálogo) */
const useUrlSyncState = create<{ ready: boolean }>()(() => ({ ready: false }));

const normalize = (search: string) => new URLSearchParams(search).toString();

/**
 * URL ↔ store de filtros.
 * - URL → store: al entrar y cada vez que cambia la URL desde fuera (atrás/adelante,
 *   un enlace del menú…), con las mismas reglas del catálogo anterior
 *   (`?comuna=vitacura&vista=mapa`, `precioMax`, `caract`…).
 * - store → URL: cada cambio de filtros reemplaza la URL con
 *   `history.replaceState` (sin recargar, sin saltar el scroll y sin nueva
 *   entrada en el historial), así el enlace siempre se puede compartir.
 * Devuelve `true` cuando el store ya refleja la URL.
 */
export function useCatalogUrlSync(): boolean {
  const search = useSearchParams().toString();
  // Última query escrita por nosotros: al volver por useSearchParams no se relee.
  const written = useRef<string | null>(null);

  useEffect(() => {
    if (search !== written.current) {
      written.current = search;
      useFilters.getState().fromParams(search);
    }
    useUrlSyncState.setState({ ready: true });
  }, [search]);

  useEffect(() => {
    const unsubscribe = useFilters.subscribe((state) => {
      const { pathname, search: current, hash } = window.location;
      const href = filtersToHref(pickFilterState(state), pathname);
      const next = normalize(href.includes("?") ? href.slice(href.indexOf("?")) : "");
      if (next === normalize(current)) return;
      written.current = next;
      window.history.replaceState(null, "", href + hash);
    });
    return () => {
      unsubscribe();
      useUrlSyncState.setState({ ready: false });
    };
  }, []);

  return useUrlSyncState((s) => s.ready);
}
