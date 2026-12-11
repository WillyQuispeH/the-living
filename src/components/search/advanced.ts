// Filtros avanzados del buscador (legacy/js/advanced-filters.js).
//
// El modal trabaja sobre un borrador con la forma del sitio anterior
// (`AdvancedDraft`) y al aplicar lo vuelca al store de filtros
// (`FilterState`, ver lib/properties/filters.ts). Este módulo es puro.

import type { FilterState } from "@/lib/properties/filters";

export interface NumRange {
  min: number;
  max: number;
}

/** Borrador del modal (misma forma que `ADV_DEFAULTS` del sitio anterior). */
export interface AdvancedDraft {
  surfaceUseful: NumRange;
  surfaceTotal: NumRange;
  bathrooms: number[];
  parking: number[];
  storage: number[];
  propertyState: string[];
  constructionYear: NumRange;
  orientation: string[];
  features: string[];
}

/** Topes de los deslizadores del modal (iguales al original). */
export const ADV_LIMITS = {
  surfaceUseful: { min: 0, max: 1000, step: 10 },
  surfaceTotal: { min: 0, max: 5000, step: 50 },
  constructionYear: { min: 1950, max: 2026, step: 1 },
} as const;

export const ADV_DEFAULTS: Readonly<AdvancedDraft> = Object.freeze({
  surfaceUseful: { min: 0, max: ADV_LIMITS.surfaceUseful.max },
  surfaceTotal: { min: 0, max: ADV_LIMITS.surfaceTotal.max },
  bathrooms: [],
  parking: [],
  storage: [],
  propertyState: [],
  constructionYear: { min: ADV_LIMITS.constructionYear.min, max: ADV_LIMITS.constructionYear.max },
  orientation: [],
  features: [],
});

export const advDefaults = (): AdvancedDraft => ({
  ...ADV_DEFAULTS,
  surfaceUseful: { ...ADV_DEFAULTS.surfaceUseful },
  surfaceTotal: { ...ADV_DEFAULTS.surfaceTotal },
  constructionYear: { ...ADV_DEFAULTS.constructionYear },
  bathrooms: [],
  parking: [],
  storage: [],
  propertyState: [],
  orientation: [],
  features: [],
});

/** Características agrupadas, tal como las listaba el modal original. */
export const ADV_FEATURES: Readonly<Record<string, readonly string[]>> = {
  Categoría: ["Departamento con jardín"],
  "Exterior y áreas comunes": [
    "Piscina",
    "Quincho",
    "Jardín",
    "Terraza",
    "Balcón",
    "Roof garden",
    "Cancha de tenis",
    "Áreas verdes",
  ],
  "Vista y entorno": ["Vista cordillera", "Vista panorámica", "Vista al mar", "Frente a parque", "En condominio cerrado"],
  "Servicios y seguridad": [
    "Conserjería 24/7",
    "Seguridad",
    "Ascensor privado",
    "Sala de eventos",
    "Gimnasio",
    "Spa / Sauna",
    "Coworking",
  ],
  "Comodidades interiores": [
    "Calefacción central",
    "Aire acondicionado",
    "Walk-in closet",
    "Domótica",
    "Bodega de vinos",
    "Cocina amoblada",
  ],
  "Accesibilidad y ubicación": ["Cerca de colegios internacionales", "Cerca de Metro", "Acceso vehicular controlado"],
};

export const ADV_BATHROOMS = [1, 2, 3, 4, 5] as const;
export const ADV_PARKING = [0, 1, 2, 3, 4] as const;
export const ADV_STORAGE = [0, 1, 2] as const;

/** Baños del store ("1".."3", "4+", "5") → números del modal (5 = 5+). */
const bathToNum = (b: string): number => (b.endsWith("+") ? parseInt(b, 10) : Number(b));

/** Estado de filtros → borrador del modal. */
export function draftFromState(s: FilterState): AdvancedDraft {
  const L = ADV_LIMITS;
  return {
    surfaceUseful: { min: s.areaMin, max: s.areaMax == null ? L.surfaceUseful.max : Math.min(s.areaMax, L.surfaceUseful.max) },
    surfaceTotal: {
      min: s.areaTotalMin,
      max: s.areaTotalMax == null ? L.surfaceTotal.max : Math.min(s.areaTotalMax, L.surfaceTotal.max),
    },
    bathrooms: s.baths.map(bathToNum).filter((n) => Number.isFinite(n)),
    parking: [...s.parking],
    storage: [...s.storage],
    propertyState: [...s.states],
    constructionYear: { min: s.yearMin ?? L.constructionYear.min, max: s.yearMax ?? L.constructionYear.max },
    orientation: [...s.orientation],
    features: [...s.features],
  };
}

/** Borrador del modal → campos del store (los topes vuelven a "sin límite"). */
export function stateFromDraft(d: AdvancedDraft): Partial<FilterState> {
  const L = ADV_LIMITS;
  return {
    areaMin: d.surfaceUseful.min,
    areaMax: d.surfaceUseful.max >= L.surfaceUseful.max ? null : d.surfaceUseful.max,
    areaTotalMin: d.surfaceTotal.min,
    areaTotalMax: d.surfaceTotal.max >= L.surfaceTotal.max ? null : d.surfaceTotal.max,
    baths: d.bathrooms.map(String),
    parking: [...d.parking],
    storage: [...d.storage],
    states: [...d.propertyState],
    yearMin: d.constructionYear.min > L.constructionYear.min ? d.constructionYear.min : null,
    yearMax: d.constructionYear.max < L.constructionYear.max ? d.constructionYear.max : null,
    orientation: [...d.orientation],
    features: [...d.features],
  };
}

/** Cantidad de filtros avanzados activos (badge "Filtros avanzados (n)"). */
export function countAdvanced(d: AdvancedDraft): number {
  const L = ADV_LIMITS;
  let n = 0;
  if (d.surfaceUseful.min > 0 || d.surfaceUseful.max < L.surfaceUseful.max) n++;
  if (d.surfaceTotal.min > 0 || d.surfaceTotal.max < L.surfaceTotal.max) n++;
  n += d.bathrooms.length + d.parking.length + d.storage.length + d.propertyState.length;
  if (d.constructionYear.min > L.constructionYear.min || d.constructionYear.max < L.constructionYear.max) n++;
  n += d.orientation.length + d.features.length;
  return n;
}

export interface AdvancedChip {
  key: string;
  label: string;
  /** Cambio del store que quita este filtro. */
  remove: Partial<FilterState>;
}

const plural = (n: number, word: string) => `${word}${n !== 1 ? "s" : ""}`;
const sortNum = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);

/** Chips de "Filtros activos" para los filtros avanzados (advancedActiveChips del original). */
export function advancedChips(s: FilterState): AdvancedChip[] {
  const d = draftFromState(s);
  const L = ADV_LIMITS;
  const chips: AdvancedChip[] = [];
  if (d.surfaceUseful.min > 0 || d.surfaceUseful.max < L.surfaceUseful.max) {
    const open = d.surfaceUseful.max >= L.surfaceUseful.max;
    chips.push({
      key: "su",
      label: open ? `${d.surfaceUseful.min}+ m² útil` : `${d.surfaceUseful.min}–${d.surfaceUseful.max} m² útil`,
      remove: { areaMin: 0, areaMax: null },
    });
  }
  if (d.surfaceTotal.min > 0 || d.surfaceTotal.max < L.surfaceTotal.max) {
    const open = d.surfaceTotal.max >= L.surfaceTotal.max;
    chips.push({
      key: "st",
      label: open ? `${d.surfaceTotal.min}+ m² total` : `${d.surfaceTotal.min}–${d.surfaceTotal.max} m² total`,
      remove: { areaTotalMin: 0, areaTotalMax: null },
    });
  }
  sortNum(d.bathrooms).forEach((n) =>
    chips.push({
      key: "ba" + n,
      label: `${n === 5 ? "5+" : n} ${plural(n, "baño")}`,
      remove: { baths: s.baths.filter((b) => bathToNum(b) !== n) },
    }),
  );
  sortNum(d.parking).forEach((n) =>
    chips.push({ key: "pk" + n, label: `${n === 4 ? "4+" : n} estac.`, remove: { parking: s.parking.filter((x) => x !== n) } }),
  );
  sortNum(d.storage).forEach((n) =>
    chips.push({
      key: "bd" + n,
      label: `${n === 2 ? "2+" : n} ${plural(n, "bodega")}`,
      remove: { storage: s.storage.filter((x) => x !== n) },
    }),
  );
  d.propertyState.forEach((st) =>
    chips.push({ key: "es" + st, label: st, remove: { states: s.states.filter((x) => x !== st) } }),
  );
  if (d.constructionYear.min > L.constructionYear.min || d.constructionYear.max < L.constructionYear.max) {
    chips.push({
      key: "yr",
      label: `${d.constructionYear.min}–${d.constructionYear.max}`,
      remove: { yearMin: null, yearMax: null },
    });
  }
  d.orientation.forEach((o) =>
    chips.push({ key: "or" + o, label: o, remove: { orientation: s.orientation.filter((x) => x !== o) } }),
  );
  d.features.forEach((f) =>
    chips.push({ key: "ft" + f, label: f, remove: { features: s.features.filter((x) => x !== f) } }),
  );
  return chips;
}
