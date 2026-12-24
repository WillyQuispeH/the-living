"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Property } from "@/types/property";

const HomeCatalogContext = createContext<readonly Property[]>([]);

/**
 * Recibe el catálogo del servidor una sola vez y lo comparte con las secciones
 * de la portada (total del hero, conteos por comuna, destacadas).
 */
export function HomeCatalogProvider({ list, children }: { list: Property[]; children: ReactNode }) {
  return <HomeCatalogContext.Provider value={list}>{children}</HomeCatalogContext.Provider>;
}

export const useHomeCatalog = () => useContext(HomeCatalogContext);

/** "Más de N propiedades disponibles hoy". */
export function CatalogTotal() {
  const list = useHomeCatalog();
  return <span className="font-semibold">{list.length}</span>;
}
