"use client";

// Estado de búsqueda/filtros compartido por el buscador de la portada, los
// filtros avanzados y la página /catalogo. La forma del estado, los valores
// por defecto y la ida y vuelta con la URL están en lib/properties/filters.ts
// (seguro para servidor); aquí sólo viven el store y sus acciones.

import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";
import {
  defaultFilters,
  filtersToHref,
  filtersToParams,
  parseFilterParams,
  type CatalogView,
  type FilterOp,
  type FilterState,
  type ParamsInput,
  type PriceCurrency,
  type SortKey,
} from "@/lib/properties/filters";

/** Claves del estado que son listas de texto (se pueden alternar con `toggle`). */
export type FilterListKey = {
  [K in keyof FilterState]: FilterState[K] extends string[] ? K : never;
}[keyof FilterState];
/** Claves del estado que son listas de números. */
export type FilterNumListKey = {
  [K in keyof FilterState]: FilterState[K] extends number[] ? K : never;
}[keyof FilterState];

interface FiltersActions {
  /** Cambia varios campos a la vez. */
  set: (patch: Partial<FilterState>) => void;
  setOp: (op: FilterOp) => void;
  setTypes: (types: string[]) => void;
  setComunas: (comunas: string[]) => void;
  setSectores: (ids: string[]) => void;
  setPrice: (min: number, max: number | null, currency?: PriceCurrency) => void;
  setArea: (min: number, max: number | null) => void;
  setAreaTotal: (min: number, max: number | null) => void;
  setYears: (min: number | null, max: number | null) => void;
  setSort: (sort: SortKey) => void;
  setView: (view: CatalogView) => void;
  setQuery: (q: string) => void;
  /** Agrega o quita un valor de una lista de texto (tipos, comunas, sectores, dormitorios, baños, características…). */
  toggle: (key: FilterListKey, value: string) => void;
  /** Agrega o quita un valor de una lista numérica (estacionamientos, bodegas). */
  toggleNum: (key: FilterNumListKey, value: number) => void;
  /** Vuelve a los valores por defecto; conserva la vista (grilla/mapa) salvo `all`. */
  reset: (opts?: { all?: boolean }) => void;
  /** Carga el estado desde la URL (?operacion=venta&comuna=vitacura&vista=mapa…). */
  fromParams: (input: ParamsInput) => void;
  /** Estado → URLSearchParams (sólo lo que difiere del defecto). */
  toParams: () => URLSearchParams;
  /** Enlace al catálogo (u otra ruta) con estos filtros. */
  toHref: (path?: string) => string;
}

export type FiltersStore = FilterState & FiltersActions;

/** Sólo los datos del estado (sin acciones), p. ej. para applyFilters. */
export const pickFilterState = (s: FiltersStore): FilterState => {
  const d = defaultFilters();
  const out = { ...d };
  (Object.keys(d) as (keyof FilterState)[]).forEach(<K extends keyof FilterState>(k: K) => {
    out[k] = s[k];
  });
  return out;
};

export const useFilters = create<FiltersStore>()((set, get) => ({
  ...defaultFilters(),
  set: (patch) => set(patch),
  setOp: (op) => set({ op }),
  setTypes: (types) => set({ types }),
  setComunas: (comunas) => set({ comunas }),
  setSectores: (sectores) => set({ sectores }),
  setPrice: (priceMin, priceMax, currency) => set(currency ? { priceMin, priceMax, currency } : { priceMin, priceMax }),
  setArea: (areaMin, areaMax) => set({ areaMin, areaMax }),
  setAreaTotal: (areaTotalMin, areaTotalMax) => set({ areaTotalMin, areaTotalMax }),
  setYears: (yearMin, yearMax) => set({ yearMin, yearMax }),
  setSort: (sort) => set({ sort }),
  setView: (view) => set({ view }),
  setQuery: (q) => set({ q }),
  toggle: (key, value) => {
    const cur = get()[key];
    set({ [key]: cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value] } as Pick<FilterState, typeof key>);
  },
  toggleNum: (key, value) => {
    const cur = get()[key];
    set({ [key]: cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value] } as Pick<FilterState, typeof key>);
  },
  reset: (opts) => set({ ...defaultFilters(), ...(opts?.all ? {} : { view: get().view }) }),
  fromParams: (input) => set(parseFilterParams(input)),
  toParams: () => filtersToParams(pickFilterState(get())),
  toHref: (path) => filtersToHref(pickFilterState(get()), path),
}));

/** Estado de filtros actual (sin acciones) fuera de React. */
export const getFilterState = (): FilterState => pickFilterState(useFilters.getState());

/** Estado de filtros (sin acciones) como hook; usa comparación superficial para no re-renderizar de más. */
export const useFilterState = (): FilterState => useFilters(useShallow(pickFilterState));
