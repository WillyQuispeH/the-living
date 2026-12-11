"use client";

import { useEffect, useState } from "react";
import type { Property } from "@/types/property";
import { getProperty } from "@/lib/properties/asset-api";
import { loadCatalogModule, loadLiveCatalog } from "./catalog-client";
import { PropertyDetail } from "./PropertyDetail";
import { PropertyNotFound, PropertySkeleton } from "./PropertyNotFound";
import { similarRef, toSimilarItems, type SimilarItem } from "./view-model";

type State = { status: "loading" } | { status: "missing" } | { status: "ok"; entry: Property; similar: SimilarItem[] };

/**
 * Id que no está en el catálogo base (p. ej. una publicación nueva de Asset
 * posterior al build): se busca en el navegador, igual que hacía el sitio
 * anterior con cualquier id. Si tampoco está en vivo → «No encontramos esta propiedad».
 */
export function LiveLookup({ id }: { id: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await loadLiveCatalog(8000);
        const entry = await getProperty(id, list);
        if (cancelled) return;
        const m = await loadCatalogModule();
        const similar = toSimilarItems(m.similarProperties(entry.id, 10, similarRef(entry), list));
        if (cancelled) return;
        document.title = `${entry.title} — ${entry.price} · The Living Co.`;
        setState({ status: "ok", entry, similar });
      } catch {
        if (cancelled) return;
        document.title = "Propiedad no encontrada · The Living Co.";
        setState({ status: "missing" });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (state.status === "loading") return <PropertySkeleton />;
  if (state.status === "missing") return <PropertyNotFound />;
  return <PropertyDetail initial={state.entry} similar={state.similar} />;
}
