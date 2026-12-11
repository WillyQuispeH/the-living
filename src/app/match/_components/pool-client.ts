"use client";

import { useCatalog } from "@/stores/catalog";
import { mapApiToCard } from "@/lib/properties/card";
import { typeNameToId } from "@/lib/properties/format";
import type { ListOptions } from "@/lib/properties/catalog";
import { toMatchProp, type MatchProp, type Prefs } from "./match-data";

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Propiedades candidatas (loadPool): hasta 100 de la operación elegida (y del
 * tipo, si eligió uno solo), del catálogo sincronizado con Asset cuando
 * responde a tiempo. null si no se pudo cargar.
 */
export async function loadPool(prefs: Prefs): Promise<MatchProp[] | null> {
  const work = (async () => {
    // El catálogo (~1 MB) se carga sólo al terminar el cuestionario.
    const m = await import("@/lib/properties/catalog");
    const store = useCatalog.getState();
    if (!store.base.length) store.hydrate(m.getAllProperties());
    await Promise.race([useCatalog.getState().syncLive(), sleep(2500)]);
    const rent = prefs.op === "Arriendo";
    const opts: ListOptions = { page: 1, pageSize: 100, ...(rent ? { rent: true } : { sale: true }) };
    if (prefs.tipos.length === 1) {
      const tid = typeNameToId(prefs.tipos[0]);
      if (tid) opts.idType = tid;
    }
    const data = m.listProperties(opts, useCatalog.getState().list);
    const mapped = data.items
      .map((it) => mapApiToCard(it, { prefer: rent ? "rent" : "sale" }))
      .map((c) => (c ? toMatchProp(c) : null))
      .filter((x): x is MatchProp => x != null);
    return mapped.length ? mapped : null;
  })();
  try {
    return await Promise.race([work, sleep(6000).then(() => null)]);
  } catch {
    return null;
  }
}
