// Catálogo de propiedades — SEGURO PARA SERVIDOR (no usa window ni localStorage).
//
// Lee src/data/catalog.json (antes window.CATALOG_DATA) y ofrece búsqueda,
// filtros, orden y «propiedades afines». Todas las funciones que reciben
// `data` usan por defecto el catálogo base; en el cliente se les puede pasar
// la lista ya sincronizada con Asset (ver stores/catalog.ts).

import catalogJson from "@/data/catalog.json";
import type { Operation, Property } from "@/types/property";
import { matchesLocation } from "@/lib/sectores";
import { fuzzCoords, kmBetween } from "./geo";
import { typeNameToId } from "./format";
import { isGardenApt } from "./facts";
import { normalizeProperties } from "./normalize";
import { entryToApiItem, type ApiItem } from "./card";

let base: Property[] | null = null;

/** Todas las propiedades del catálogo base (memorizado). */
export function getAllProperties(): Property[] {
  if (!base) {
    base = normalizeProperties(catalogJson as unknown).map((p) => {
      // Defensa: el catálogo ya trae coordenadas aproximadas (geoRef). Si alguna
      // entrada llegara sin esa marca, se aproxima aquí: nunca se publica la exacta.
      if (!p.geoRef && p.lat != null && p.lng != null) {
        const g = fuzzCoords(p.id, p.lat, p.lng);
        return { ...p, lat: g.lat, lng: g.lng, geoRef: true };
      }
      return p;
    });
  }
  return base;
}

/** Ids de todas las propiedades (p. ej. para generateStaticParams). */
export function getAllPropertyIds(): number[] {
  return getAllProperties().map((p) => p.id);
}

/**
 * Busca por id de Asset, por el id antiguo de Convecta (enlaces ya
 * compartidos, favoritos guardados y buscadores siguen funcionando) o por
 * el código de Asset.
 */
export function findEntry(data: readonly Property[], id: number | string): Property | undefined {
  const k = String(id);
  return (
    data.find((e) => String(e.id) === k) ||
    data.find((e) => e.legacyId != null && String(e.legacyId) === k) ||
    data.find((e) => e.code && String(e.code).toLowerCase() === k.toLowerCase())
  );
}

/** Propiedad por id (o id antiguo / código). `undefined` si no existe. */
export function getPropertyById(id: number | string, data: readonly Property[] = getAllProperties()): Property | undefined {
  return findEntry(data, id);
}

/** Id válido para /propiedad/:id (códigos de Asset o ids antiguos de Convecta). */
export const isValidPropertyId = (id: unknown): boolean => /^[A-Za-z0-9_-]{1,40}$/.test(String(id));

// ── Operaciones y precios ───────────────────────────────────
/** Operaciones disponibles (`ops`, o la principal si no hay lista). */
export const opsOf = (e: Pick<Property, "op"> & { ops?: Operation[] }): Operation[] =>
  Array.isArray(e.ops) && e.ops.length ? e.ops : [e.op || "Venta"];

/** Precio de la propiedad en la operación pedida (UF; arriendo = UF/mes). */
export function priceFor(e: Pick<Property, "op" | "priceNum"> & Partial<Pick<Property, "ops" | "priceRentNum">>, op: Operation): number | null {
  const ops = opsOf(e);
  if (!ops.includes(op)) return null;
  if (op === "Arriendo" && ops.includes("Venta")) return e.priceRentNum || null;
  return e.priceNum || null;
}

/** Superficie principal (construida, o útil/total en departamentos). */
export const mainArea = (e: Pick<Property, "areaCons"> & { areas?: Property["areas"] }): number | null =>
  e.areaCons || (e.areas && (e.areas.util || e.areas.total)) || null;

// ── Listado con filtros (antes ConvectaAPI.listProperties) ──
export interface ListOptions {
  page?: number;
  pageSize?: number;
  /** Texto libre: título, comuna, subtítulo, sector, id, titular. */
  search?: string;
  /** Contiene "price" → por precio; "surface" → por superficie; otro → por actualización. */
  orderBy?: string;
  orderDirection?: "asc" | "desc" | string;
  sale?: boolean;
  rent?: boolean;
  /** Un solo tipo, por id (ver PROPERTY_TYPES). */
  idType?: number;
  /** Varios tipos, por nombre. */
  types?: string[];
  comunas?: string[];
  /** Ids de sectores (ver lib/sectores). */
  sectores?: string[];
  areaMin?: number;
  areaMax?: number;
  bedrooms?: number;
  bathrooms?: number;
  gardenApt?: boolean;
  pool?: boolean;
  /** Los precios del catálogo están en UF: sólo se filtra si es 'UF' o no se indica. */
  priceCurrency?: "UF" | "CLP" | "USD";
  priceMin?: number;
  priceMax?: number;
}

/** Filtra y ordena (sin paginar). */
export function queryProperties(opts: ListOptions = {}, data: readonly Property[] = getAllProperties()): Property[] {
  let rows = data.slice();
  if (opts.sale === true) rows = rows.filter((e) => opsOf(e).includes("Venta"));
  if (opts.rent === true) rows = rows.filter((e) => opsOf(e).includes("Arriendo"));
  if (opts.idType) rows = rows.filter((e) => typeNameToId(e.type) === opts.idType);
  if (Array.isArray(opts.sectores) && opts.sectores.length) {
    // Comunas + sectores (barrios): ver sectores.matchesLocation.
    rows = rows.filter((e) => matchesLocation(e, opts.comunas, opts.sectores));
  } else if (Array.isArray(opts.comunas) && opts.comunas.length) {
    const cs = opts.comunas.map((c) => String(c).toLowerCase());
    rows = rows.filter((e) => cs.includes(String(e.comuna || "").toLowerCase()));
  }
  if (Array.isArray(opts.types) && opts.types.length) {
    const ts = opts.types.map((t) => String(t).toLowerCase());
    rows = rows.filter((e) => ts.includes(String(e.type || "").toLowerCase()));
  }
  if (opts.areaMin || opts.areaMax) {
    rows = rows.filter((e) => {
      const a = e.areaCons || e.areaTerr || 0;
      return (!opts.areaMin || a >= opts.areaMin) && (!opts.areaMax || a <= opts.areaMax);
    });
  }
  if (opts.search) {
    const q = String(opts.search).toLowerCase();
    rows = rows.filter(
      (e) =>
        String(e.title || "").toLowerCase().includes(q) ||
        String(e.comuna || "").toLowerCase().includes(q) ||
        String(e.subtitle || "").toLowerCase().includes(q) ||
        String(e.sector || "").toLowerCase().includes(q) ||
        String(e.id).toLowerCase().includes(q) ||
        String(e.headline || "").toLowerCase().includes(q),
    );
  }
  if (opts.bedrooms) {
    const min = opts.bedrooms;
    rows = rows.filter((e) => (e.beds || 0) >= min);
  }
  if (opts.bathrooms) {
    const min = opts.bathrooms;
    rows = rows.filter((e) => (e.baths || 0) >= min);
  }
  if (opts.gardenApt) rows = rows.filter(isGardenApt);
  if (opts.pool) rows = rows.filter((e) => Array.isArray(e.amenities) && e.amenities.some((a) => /piscina/i.test(a)));
  // Los precios locales están en UF; sólo filtramos ese caso.
  if (opts.priceCurrency === "UF" || opts.priceCurrency === undefined) {
    const { priceMin, priceMax } = opts;
    if (priceMin !== undefined) rows = rows.filter((e) => (e.priceNum || 0) >= priceMin);
    if (priceMax !== undefined) rows = rows.filter((e) => (e.priceNum || 0) <= priceMax);
  }

  const dir = String(opts.orderDirection || "").toLowerCase() === "asc" ? 1 : -1;
  const ob = String(opts.orderBy || "").toLowerCase();
  if (ob.includes("price")) rows.sort((a, b) => dir * ((a.priceNum || 0) - (b.priceNum || 0)));
  else if (ob.includes("surface"))
    // (El sitio anterior ordenaba por fecha también en este caso; ver README.)
    rows.sort((a, b) => dir * ((a.areaCons || a.areaTerr || 0) - (b.areaCons || b.areaTerr || 0)));
  else if (ob)
    rows.sort(
      (a, b) =>
        dir *
        (String(a.updated || "").localeCompare(String(b.updated || "")) ||
          String(a.id).localeCompare(String(b.id), "es", { numeric: true })),
    );
  return rows;
}

export interface ListResult<T> {
  items: T[];
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
}

/** Filtra, ordena y pagina; devuelve `Property`. */
export function pageProperties(opts: ListOptions = {}, data: readonly Property[] = getAllProperties()): ListResult<Property> {
  const page = opts.page || 1;
  const pageSize = opts.pageSize || 12;
  const rows = queryProperties(opts, data);
  const totalRecords = rows.length;
  return {
    items: rows.slice((page - 1) * pageSize, page * pageSize),
    totalRecords,
    totalPages: Math.max(1, Math.ceil(totalRecords / pageSize)),
    pageNumber: page,
    pageSize,
  };
}

/** Compatibilidad con ConvectaAPI.listProperties: igual que pageProperties pero con items de API. */
export function listProperties(opts: ListOptions = {}, data: readonly Property[] = getAllProperties()): ListResult<ApiItem> & { demo: true } {
  const r = pageProperties(opts, data);
  return { ...r, items: r.items.map(entryToApiItem), demo: true };
}

// ── Facetas para filtros ────────────────────────────────────
/** Valores distintos de un campo con su cantidad, de mayor a menor. */
function countBy(data: readonly Property[], key: (p: Property) => string): { value: string; count: number }[] {
  const m = new Map<string, number>();
  data.forEach((p) => {
    const v = key(p);
    if (v) m.set(v, (m.get(v) || 0) + 1);
  });
  return [...m.entries()].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count || a.value.localeCompare(b.value, "es"));
}
/** Comunas presentes en el catálogo, con cantidad. */
export const getComunas = (data: readonly Property[] = getAllProperties()) => countBy(data, (p) => p.comuna);
/** Tipos presentes en el catálogo, con cantidad. */
export const getTypes = (data: readonly Property[] = getAllProperties()) => countBy(data, (p) => String(p.type));

/** Rango de precios (UF) de una operación. */
export function priceRange(op: Operation, data: readonly Property[] = getAllProperties()): { min: number; max: number } | null {
  const ps = data.map((e) => priceFor(e, op)).filter((v): v is number => v != null && v > 0);
  return ps.length ? { min: Math.min(...ps), max: Math.max(...ps) } : null;
}

// ── Propiedades afines ("También podría interesarte") ──
// Para cualquier propiedad, busca en el catálogo las más parecidas a la que
// se está viendo. Reglas fijas: misma operación (venta con venta, arriendo
// con arriendo) y mismo tipo (casa con casas, departamento con departamentos).
// Dentro de eso, cada candidata recibe un puntaje de 0 a 1 por cercanía de
// precio (lo que más pesa), superficie, ubicación y dormitorios. El rango de
// precio parte estrecho y sólo se abre si hay muy pocas opciones; nunca se
// ofrece algo de un cuarto o menos (ni 4 veces o más) del precio de la actual.
const TYPE_GROUP: Record<string, string> = {
  casa: "casa",
  departamento: "depto",
  depto: "depto",
  oficina: "comercial",
  "local comercial": "comercial",
  bodega: "comercial",
  sitio: "suelo",
  terreno: "suelo",
  parcela: "suelo",
};
export const typeGroup = (t: unknown): string => TYPE_GROUP[String(t || "").toLowerCase()] || String(t || "").toLowerCase();

// Parecido entre dos cifras según su proporción: 1 si son iguales, ~0,6 si una
// es 25% mayor (con tol=0,3), cae rápido a medida que se alejan.
const ratioSim = (a: number | null | undefined, b: number | null | undefined, tol: number): number | null =>
  a != null && b != null && a > 0 && b > 0 ? Math.exp(-(Math.log(a / b) ** 2) / (2 * tol * tol)) : null;

/** Referencia para buscar afines: una entrada del catálogo o un objeto con lo mínimo. */
export type SimilarRef = Pick<Property, "type" | "op" | "priceNum"> &
  Partial<Pick<Property, "id" | "ops" | "priceRentNum" | "areaCons" | "areaTerr" | "areas" | "comuna" | "region" | "lat" | "lng" | "beds">>;

export interface SimilarResult {
  entry: Property;
  op: Operation;
  /** 0..1 */
  score: number;
  /** Motivos en español ("Precio similar", "Misma comuna", …). */
  why: string[];
}

function scoreSimilar(ref: SimilarRef, e: Property, op: Operation): { score: number; why: string[] } {
  const why: string[] = [];
  const parts: [number, number][] = []; // [peso, parecido 0..1]
  const pRef = priceFor(ref, op),
    pE = priceFor(e, op);
  const sp = ratioSim(pE, pRef, 0.25);
  parts.push([0.4, sp ?? 0.3]);
  if (sp != null && sp > 0.75) why.push("Precio similar");
  const aRef = mainArea({ areaCons: ref.areaCons ?? null, areas: ref.areas }),
    aE = mainArea(e);
  const sa = ratioSim(aE, aRef, 0.3);
  parts.push([0.2, sa ?? 0.5]);
  if (sa != null && sa > 0.7) why.push("Superficie parecida");
  if (typeGroup(ref.type) === "casa" || typeGroup(ref.type) === "suelo") {
    const st = ratioSim(e.areaTerr, ref.areaTerr, 0.6);
    parts.push([0.08, st ?? 0.5]);
  }
  let sl: number;
  const km = kmBetween(ref, e);
  if (ref.comuna && e.comuna === ref.comuna) sl = 1;
  else if (km != null) sl = Math.exp(-km / 10);
  else sl = ref.region && e.region === ref.region ? 0.35 : 0.1;
  parts.push([0.22, sl]);
  if (sl === 1) why.push("Misma comuna");
  else if (km != null && km < 6) why.push("Sector cercano");
  if (ref.beds != null && e.beds != null) {
    const sb = Math.max(0, 1 - Math.abs(ref.beds - e.beds) / 3);
    parts.push([0.1, sb]);
    if (ref.beds === e.beds) why.push(e.beds + " dormitorios");
  }
  const w = parts.reduce((s, x) => s + x[0], 0);
  return { score: parts.reduce((s, x) => s + x[0] * x[1], 0) / w, why };
}

/** Las `n` (8) propiedades más parecidas a `ref` dentro de `data`. */
export function rankSimilar(ref: SimilarRef, data: readonly Property[] = getAllProperties(), n = 8): SimilarResult[] {
  const op: Operation = ref.op || (opsOf(ref).includes("Venta") ? "Venta" : "Arriendo");
  const pRef = priceFor(ref, op) || ref.priceNum;
  const group = typeGroup(ref.type);
  const pool = data.filter((e) => String(e.id) !== String(ref.id) && priceFor(e, op) != null);
  const sameType = pool.filter((e) => typeGroup(e.type) === group);
  const inBand = (e: Property, lo: number, hi: number) => {
    if (!pRef) return true;
    const r = (priceFor(e, op) ?? 0) / pRef;
    return r >= lo && r <= hi;
  };
  const tiers: [number, number][] = [
    [0.6, 1.67],
    [0.4, 2.5],
    [0.25, 4],
  ];
  let picked: Property[] = [];
  for (const [lo, hi] of tiers) {
    picked = sameType.filter((e) => inBand(e, lo, hi));
    if (picked.length >= 4) break;
  }
  return picked
    .map((e) => ({ entry: e, op, ...scoreSimilar(ref, e, op) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, n || 8);
}

/**
 * Afines de la propiedad `id`. Si no está en `data` se usa `refOverride`; si
 * `refOverride.op` viene, manda la operación (p. ej. la sección que se mira).
 */
export function similarProperties(
  id: number | string,
  n = 8,
  refOverride?: SimilarRef & { op?: Operation },
  data: readonly Property[] = getAllProperties(),
): SimilarResult[] {
  const found = findEntry(data, id);
  const ref: SimilarRef | undefined = found ?? refOverride;
  if (!ref) return [];
  // (El sitio anterior modificaba la entrada del catálogo; aquí se copia.)
  const r = refOverride?.op ? { ...ref, op: refOverride.op } : ref;
  return rankSimilar(r, data, n);
}
