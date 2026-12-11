// Estado de búsqueda/filtros del catálogo y su ida y vuelta con la URL.
// Módulo puro (servidor y cliente): la página /catalogo puede leer
// `searchParams` en el servidor con parseFilterParams, y el store
// stores/filters.ts lo usa en el cliente.
//
// Parámetros de URL (los MISMOS del sitio anterior, para que los enlaces
// ya compartidos sigan funcionando):
//   operacion  venta | arriendo | todas   (sin él: Venta, salvo que venga comuna → todas)
//   tipo       casa,departamento          (minúsculas, separados por coma)
//   comuna     lo-barnechea,vitacura      (minúsculas, espacios → guiones)
//   sector     la-dehesa,lo-curro         (ids de lib/sectores)
//   dorm       1,2,5                      (5 = 5+; filtra por el mínimo elegido)
//   banos      2,4                        (4 = 4+; ídem)
//   precioMin  precioMax                  (UF)
//   sup_util_min  sup_util_max            (m², superficie principal)
//   caract     piscina,departamento-con-jardín
//   vista      mapa                       (sin él: grilla)
// Escritos por el buscador de la portada (el catálogo anterior los ignoraba;
// aquí sí filtran, salvo `estado`, que no existe en los datos):
//   sup_tot_min  sup_tot_max  estac  bodegas  anio_min  anio_max  orientacion  estado
// Nuevos (no existían):
//   orden      precio-asc | recientes | area-desc | area-asc   (sin él: precio-desc)
//   q          texto libre
//   moneda     CLP | USD                  (sin él: UF; el catálogo sólo filtra precios en UF)

import type { Operation, Property } from "@/types/property";
import { COMUNAS as SECTOR_COMUNAS, BY_ID as SECTOR_BY_ID } from "@/lib/sectores";
import { COMUNA_REGION } from "./asset-build";
import { fold, typeNameToId } from "./format";
import { queryProperties, getAllProperties, type ListOptions } from "./catalog";

// ── Constantes (mismas del catálogo anterior) ───────────────
export const PRICE_MAX = 200000;
export const PRICE_MAX_RENT = 400;
/** Tope del deslizador de precio según la operación (UF; arriendo = UF/mes). */
export const priceCapFor = (op: FilterOp): number => (op === "Arriendo" ? PRICE_MAX_RENT : PRICE_MAX);
export const AREA_MAX = 2000;
/** Tope de superficie de terreno del buscador de la portada. */
export const AREA_TOTAL_MAX = 5000;
export const YEAR_MIN = 1950;
export const YEAR_MAX = 2026;
export const PER_PAGE_GRID = 12;
export const PER_PAGE_MAP = 60;

export const ALL_TYPES = ["Casa", "Departamento", "Parcela", "Sitio"] as const;
/** Tipos del buscador de la portada. */
export const HOME_TYPES = ["Casa", "Departamento", "Oficina", "Parcela", "Penthouse"] as const;
export const ALL_FEATURES = [
  "Departamento con jardín",
  "Piscina",
  "Quincho",
  "Terraza",
  "Jardín",
  "Estacionamiento",
  "Bodega",
  "Amoblado",
  "Mascotas OK",
] as const;
export const ORIENTATIONS = ["Norte", "Nororiente", "Oriente", "Suroriente", "Sur", "Surponiente", "Poniente", "Norponiente"] as const;
export const PROPERTY_STATES = ["Nueva", "En blanco", "En verde", "Usada", "Para remodelar"] as const;
/** Comunas destacadas en el buscador de la portada. */
export const COMUNAS_POP = ["Las Condes", "Vitacura", "Providencia", "Lo Barnechea", "Colina", "Ñuñoa", "Zapallar"] as const;
/** Rangos rápidos de precio (UF) de la portada. */
export const PRICE_PRESETS = [
  { label: "Hasta 5.000", min: 0, max: 5000 },
  { label: "5.000–15.000", min: 5000, max: 15000 },
  { label: "15.000–30.000", min: 15000, max: 30000 },
  { label: "+30.000", min: 30000, max: null },
] as const;

export const SORT_OPTIONS = [
  { k: "precio-desc", label: "Precio: Mayor a menor" },
  { k: "precio-asc", label: "Precio: Menor a mayor" },
  { k: "recientes", label: "Más recientes" },
  { k: "area-desc", label: "Más m²" },
  { k: "area-asc", label: "Menos m²" },
] as const;
export type SortKey = (typeof SORT_OPTIONS)[number]["k"];
export const DEFAULT_SORT: SortKey = "precio-desc";

/** "" = todas las operaciones. */
export type FilterOp = Operation | "";
export type CatalogView = "grid" | "mapa";
export type PriceCurrency = "UF" | "CLP" | "USD";

export interface FilterState {
  op: FilterOp;
  /** Nombres de tipo ("Casa", "Departamento"…). */
  types: string[];
  /** Nombres de comuna ("Lo Barnechea"…). */
  comunas: string[];
  /** Ids de sector (lib/sectores). */
  sectores: string[];
  priceMin: number;
  /** null = sin tope. */
  priceMax: number | null;
  currency: PriceCurrency;
  /** "1".."4", "5+" */
  beds: string[];
  /** "1".."3", "4+" */
  baths: string[];
  /** Superficie principal (m²). */
  areaMin: number;
  areaMax: number | null;
  /** Superficie de terreno (m²). */
  areaTotalMin: number;
  areaTotalMax: number | null;
  /** Estacionamientos (números; el mayor vale "o más"). */
  parking: number[];
  /** Bodegas (números). */
  storage: number[];
  orientation: string[];
  /** Estado de la propiedad (sin datos en el catálogo: no filtra). */
  states: string[];
  yearMin: number | null;
  yearMax: number | null;
  /** Características (ALL_FEATURES). */
  features: string[];
  /** Texto libre. */
  q: string;
  sort: SortKey;
  view: CatalogView;
}

export const DEFAULT_FILTERS: Readonly<FilterState> = Object.freeze({
  op: "Venta",
  types: [],
  comunas: [],
  sectores: [],
  priceMin: 0,
  priceMax: null,
  currency: "UF",
  beds: [],
  baths: [],
  areaMin: 0,
  areaMax: null,
  areaTotalMin: 0,
  areaTotalMax: null,
  parking: [],
  storage: [],
  orientation: [],
  states: [],
  yearMin: null,
  yearMax: null,
  features: [],
  q: "",
  sort: DEFAULT_SORT,
  view: "grid",
} satisfies FilterState);

/** Copia nueva del estado por defecto (arreglos incluidos). */
export const defaultFilters = (): FilterState => ({
  ...DEFAULT_FILTERS,
  types: [],
  comunas: [],
  sectores: [],
  beds: [],
  baths: [],
  parking: [],
  storage: [],
  orientation: [],
  states: [],
  features: [],
});

// ── Utilidades de texto ─────────────────────────────────────
/** Normalización usada en `caract`: minúsculas, espacios → guiones, sin "/". */
export const featureSlug = (f: string): string => f.toLowerCase().replace(/\s+/g, "-").replace(/\//g, "");
/** "Lo Barnechea" → "lo-barnechea" */
export const comunaSlug = (c: string): string => c.toLowerCase().replace(/\s+/g, "-");

const KNOWN_COMUNAS: Record<string, string> = {};
[...Object.keys(COMUNA_REGION), ...SECTOR_COMUNAS].forEach((c) => (KNOWN_COMUNAS[fold(c)] = c));

/** "lo-barnechea" → "Lo Barnechea" (con tildes si la comuna es conocida). */
export function comunaFromSlug(s: string): string {
  const known = KNOWN_COMUNAS[fold(s.replace(/-/g, " "))];
  if (known) return known;
  return s
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const KNOWN_TYPES: Record<string, string> = {};
[...ALL_TYPES, ...HOME_TYPES, "Oficina", "Local Comercial", "Terreno", "Bodega", "Estacionamiento", "Agrícola", "Industrial"].forEach(
  (t) => (KNOWN_TYPES[t.toLowerCase()] = t),
);
/** "departamento" → "Departamento" */
export function typeFromParam(s: string): string {
  return KNOWN_TYPES[s.toLowerCase()] || s.charAt(0).toUpperCase() + s.slice(1);
}

// ── URL → estado ────────────────────────────────────────────
/** Lo que entrega Next en `searchParams` (ya resuelto), un URLSearchParams o un query string. */
export type ParamsInput = URLSearchParams | string | Record<string, string | string[] | undefined> | null | undefined;

function toSearchParams(input: ParamsInput): URLSearchParams {
  if (!input) return new URLSearchParams();
  if (typeof input === "string" || input instanceof URLSearchParams) return new URLSearchParams(input);
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(input)) {
    if (Array.isArray(v)) v.forEach((x) => sp.append(k, x));
    else if (v != null) sp.set(k, v);
  }
  return sp;
}

const list = (v: string | null): string[] =>
  (v || "")
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
const numList = (v: string | null): number[] =>
  list(v)
    .map(Number)
    .filter((n) => isFinite(n));
const numOr = <T>(v: string | null, fallback: T): number | T => {
  if (v == null || v === "") return fallback;
  const n = Number(v);
  return isFinite(n) ? n : fallback;
};
const isSort = (v: string | null): v is SortKey => SORT_OPTIONS.some((o) => o.k === v);

/** Lee el estado de filtros desde la URL (mismas reglas que el catálogo anterior). */
export function parseFilterParams(input: ParamsInput): FilterState {
  const q = toSearchParams(input);
  const f = defaultFilters();
  if (q.has("operacion")) {
    const v = (q.get("operacion") || "").toLowerCase();
    f.op = v === "arriendo" ? "Arriendo" : v === "todas" ? "" : "Venta";
  } else if (q.has("comuna")) {
    f.op = "";
  }
  if (q.has("tipo")) f.types = list(q.get("tipo")).map(typeFromParam);
  if (q.has("sector")) f.sectores = list(q.get("sector"));
  if (q.has("comuna")) f.comunas = list(q.get("comuna")).map(comunaFromSlug);
  if (q.has("dorm")) f.beds = list(q.get("dorm")).map((v) => (Number(v) >= 5 ? "5+" : v));
  if (q.has("banos")) f.baths = list(q.get("banos")).map((v) => (Number(v) >= 4 ? "4+" : v));
  if (q.has("precioMin")) f.priceMin = Number(q.get("precioMin")) || 0;
  if (q.has("precioMax")) f.priceMax = Number(q.get("precioMax")) || null;
  if (q.has("sup_util_min")) f.areaMin = Number(q.get("sup_util_min")) || 0;
  if (q.has("sup_util_max")) {
    const v = Math.min(Number(q.get("sup_util_max")) || AREA_MAX, AREA_MAX);
    f.areaMax = v >= AREA_MAX ? null : v;
  }
  if (q.has("caract")) {
    const wanted = list(q.get("caract"));
    f.features = ALL_FEATURES.filter((x) => wanted.includes(featureSlug(x)));
  }
  // Parámetros extra del buscador de la portada.
  f.areaTotalMin = numOr(q.get("sup_tot_min"), 0);
  f.areaTotalMax = numOr(q.get("sup_tot_max"), null);
  f.parking = numList(q.get("estac"));
  f.storage = numList(q.get("bodegas"));
  f.orientation = list(q.get("orientacion")).map((o) => ORIENTATIONS.find((x) => x.toLowerCase() === o.toLowerCase()) || o);
  f.states = list(q.get("estado")).map(
    (s) => PROPERTY_STATES.find((x) => featureSlug(x) === s.toLowerCase()) || s.replace(/-/g, " "),
  );
  f.yearMin = numOr(q.get("anio_min"), null);
  f.yearMax = numOr(q.get("anio_max"), null);
  // Nuevos.
  const orden = q.get("orden");
  if (isSort(orden)) f.sort = orden;
  f.q = (q.get("q") || "").trim();
  const moneda = (q.get("moneda") || "").toUpperCase();
  if (moneda === "CLP" || moneda === "USD") f.currency = moneda;
  f.view = q.get("vista") === "mapa" ? "mapa" : "grid";
  return f;
}

// ── estado → URL ────────────────────────────────────────────
/** Serializa sólo lo que difiere del estado por defecto. */
export function filtersToParams(f: FilterState): URLSearchParams {
  const p = new URLSearchParams();
  // Sin `operacion`, el catálogo entiende Venta (o todas, si hay comuna): se
  // escribe siempre que no sea lo que se deduciría.
  const implied: FilterOp = f.comunas.length ? "" : "Venta";
  if (f.op !== implied) p.set("operacion", f.op === "Arriendo" ? "arriendo" : f.op === "Venta" ? "venta" : "todas");
  if (f.types.length) p.set("tipo", f.types.join(",").toLowerCase());
  if (f.sectores.length) p.set("sector", f.sectores.join(","));
  if (f.comunas.length) p.set("comuna", f.comunas.map(comunaSlug).join(","));
  if (f.beds.length) p.set("dorm", f.beds.map((b) => (b === "5+" ? "5" : b)).join(","));
  if (f.baths.length) p.set("banos", f.baths.map((b) => (b === "4+" ? "4" : b)).join(","));
  if (f.priceMin > 0) p.set("precioMin", String(f.priceMin));
  if (f.priceMax != null) p.set("precioMax", String(f.priceMax));
  if (f.areaMin > 0) p.set("sup_util_min", String(f.areaMin));
  if (f.areaMax != null && f.areaMax < AREA_MAX) p.set("sup_util_max", String(f.areaMax));
  if (f.areaTotalMin > 0) p.set("sup_tot_min", String(f.areaTotalMin));
  if (f.areaTotalMax != null) p.set("sup_tot_max", String(f.areaTotalMax));
  if (f.parking.length) p.set("estac", f.parking.join(","));
  if (f.storage.length) p.set("bodegas", f.storage.join(","));
  if (f.states.length) p.set("estado", f.states.map(featureSlug).join(","));
  if (f.yearMin != null) p.set("anio_min", String(f.yearMin));
  if (f.yearMax != null) p.set("anio_max", String(f.yearMax));
  if (f.orientation.length) p.set("orientacion", f.orientation.map((o) => o.toLowerCase()).join(","));
  if (f.features.length) p.set("caract", f.features.map(featureSlug).join(","));
  if (f.sort !== DEFAULT_SORT) p.set("orden", f.sort);
  if (f.q) p.set("q", f.q);
  if (f.currency !== "UF") p.set("moneda", f.currency);
  if (f.view === "mapa") p.set("vista", "mapa");
  return p;
}

/** Enlace al catálogo con estos filtros (p. ej. botón "Buscar" de la portada). */
export function filtersToHref(f: FilterState, path = "/catalogo"): string {
  const s = filtersToParams(f).toString();
  return s ? path + "?" + s : path;
}

// ── estado → consulta ───────────────────────────────────────
const minOf = (vals: string[], plusVal: string, plusNum: number): number | undefined => {
  const ns = vals.map((b) => (b === plusVal ? plusNum : parseInt(b, 10))).filter((n) => !isNaN(n));
  return ns.length ? Math.min(...ns) || undefined : undefined;
};

/** Estado de filtros → opciones de queryProperties (misma lógica que el catálogo anterior). */
export function toListOptions(f: FilterState): ListOptions {
  const orderMap: Record<SortKey, { orderBy: string; orderDirection: "asc" | "desc" }> = {
    "precio-desc": { orderBy: "priceSale", orderDirection: "desc" },
    "precio-asc": { orderBy: "priceSale", orderDirection: "asc" },
    recientes: { orderBy: "startDate", orderDirection: "desc" },
    "area-desc": { orderBy: "totalSurface", orderDirection: "desc" },
    "area-asc": { orderBy: "totalSurface", orderDirection: "asc" },
  };
  const o = orderMap[f.sort] || orderMap[DEFAULT_SORT];
  const opts: ListOptions = { orderBy: o.orderBy, orderDirection: o.orderDirection };
  if (f.op === "Venta") opts.sale = true;
  else if (f.op === "Arriendo") {
    opts.rent = true;
    if (opts.orderBy === "priceSale") opts.orderBy = "priceRent";
  }
  if (f.types.length === 1) {
    const tid = typeNameToId(f.types[0]);
    if (tid) opts.idType = tid;
  }
  const minBed = minOf(f.beds, "5+", 5);
  if (minBed) opts.bedrooms = minBed;
  const minBath = minOf(f.baths, "4+", 4);
  if (minBath) opts.bathrooms = minBath;
  if (f.features.includes("Piscina")) opts.pool = true;
  if (f.features.includes("Departamento con jardín")) opts.gardenApt = true;
  if (f.comunas.length) opts.comunas = f.comunas;
  const sectores = f.sectores.filter((id) => SECTOR_BY_ID[id]);
  if (sectores.length) opts.sectores = sectores;
  if (f.types.length > 1) opts.types = f.types;
  if (f.areaMin > 0) opts.areaMin = f.areaMin;
  if (f.areaMax != null && f.areaMax < AREA_MAX) opts.areaMax = f.areaMax;
  const priceCap = priceCapFor(f.op);
  if (f.priceMin > 0 || (f.priceMax != null && f.priceMax < priceCap)) {
    opts.priceCurrency = f.currency;
    if (f.priceMin > 0) opts.priceMin = f.priceMin;
    if (f.priceMax != null && f.priceMax < priceCap) opts.priceMax = Math.min(f.priceMax, priceCap);
  }
  if (f.q) opts.search = f.q;
  return opts;
}

/** Filtros del buscador de la portada que el catálogo anterior no aplicaba. */
function matchesAdvanced(e: Property, f: FilterState): boolean {
  if (f.areaTotalMin > 0 || f.areaTotalMax != null) {
    const a = e.areaTerr || e.areas?.total || 0;
    if (f.areaTotalMin > 0 && a < f.areaTotalMin) return false;
    if (f.areaTotalMax != null && f.areaTotalMax < AREA_TOTAL_MAX && a > f.areaTotalMax) return false;
  }
  const atLeast = (vals: number[], have: number) => {
    const min = vals.length ? Math.min(...vals) : 0;
    return have >= min;
  };
  if (f.parking.length && !atLeast(f.parking, e.facts.parking || 0)) return false;
  if (f.storage.length) {
    const s = e.facts.storage;
    if (!atLeast(f.storage, typeof s === "number" ? s : s === true ? 1 : 0)) return false;
  }
  if (f.orientation.length) {
    const o = fold(e.facts.orientation).replace(/[\s-]/g, "");
    if (!o || !f.orientation.some((x) => fold(x).replace(/[\s-]/g, "") === o)) return false;
  }
  if ((f.yearMin != null && f.yearMin > YEAR_MIN) || (f.yearMax != null && f.yearMax < YEAR_MAX)) {
    const y = e.facts.year;
    if (y == null) return false;
    if (f.yearMin != null && y < f.yearMin) return false;
    if (f.yearMax != null && y > f.yearMax) return false;
  }
  return true;
}

/** Aplica todos los filtros y el orden (sin paginar). */
export function applyFilters(f: FilterState, data: readonly Property[] = getAllProperties()): Property[] {
  return queryProperties(toListOptions(f), data).filter((e) => matchesAdvanced(e, f));
}

/** Operación preferida para mostrar precio en tarjetas (ver mapApiToCard / priceFor). */
export const cardPrefer = (f: Pick<FilterState, "op">): "sale" | "rent" | null =>
  f.op === "Arriendo" ? "rent" : f.op === "Venta" ? "sale" : null;

/** Cantidad de filtros activos (para el badge del botón "Filtros"). No cuenta op, orden ni vista. */
export function countActiveFilters(f: FilterState): number {
  let n = 0;
  if (f.types.length) n++;
  if (f.comunas.length || f.sectores.length) n++;
  if (f.beds.length) n++;
  if (f.baths.length) n++;
  if (f.priceMin > 0 || f.priceMax != null) n++;
  if (f.areaMin > 0 || f.areaMax != null) n++;
  if (f.areaTotalMin > 0 || f.areaTotalMax != null) n++;
  n += f.parking.length + f.storage.length + f.orientation.length + f.states.length + f.features.length;
  if (f.yearMin != null || f.yearMax != null) n++;
  if (f.q) n++;
  return n;
}
