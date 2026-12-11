// Normaliza entradas de catálogo (catalog.json, caché local de Asset) a `Property`.
// Módulo puro (servidor y cliente).

import type { FactKey, Operation, Property, PropertyAgent, PropertyAreas, PropertyFacts } from "@/types/property";

export const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

const numOrNull = (v: unknown): number | null => (typeof v === "number" && isFinite(v) ? v : null);
const strOrNull = (v: unknown): string | null => (typeof v === "string" ? v : null);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x) : []);

const OPS: readonly Operation[] = ["Venta", "Arriendo"];
const isOp = (v: unknown): v is Operation => typeof v === "string" && (OPS as readonly string[]).includes(v);

function normAgent(v: unknown): PropertyAgent | null {
  if (!isRecord(v) || typeof v.name !== "string") return null;
  return {
    name: v.name,
    img: strOrNull(v.img),
    phone: strOrNull(v.phone),
    email: strOrNull(v.email),
    whatsapp: strOrNull(v.whatsapp),
  };
}

function normAreas(v: unknown, areaCons: number | null, areaTerr: number | null): PropertyAreas {
  if (!isRecord(v)) return { util: null, total: null, cons: areaCons, terr: areaTerr };
  return { util: numOrNull(v.util), total: numOrNull(v.total), cons: numOrNull(v.cons), terr: numOrNull(v.terr) };
}

function normFacts(v: unknown): PropertyFacts {
  const f = isRecord(v) ? v : {};
  return {
    parking: numOrNull(f.parking),
    storage: typeof f.storage === "boolean" ? f.storage : numOrNull(f.storage),
    privados: numOrNull(f.privados),
    floor: numOrNull(f.floor),
    orientation: strOrNull(f.orientation),
    gastosComunes: strOrNull(f.gastosComunes),
    year: numOrNull(f.year),
  };
}

/**
 * Convierte una entrada cruda (mismo formato que el antiguo catalog_data.js) en
 * `Property`, con valores por defecto donde falten. Devuelve null si no tiene
 * un id numérico válido.
 */
export function normalizeProperty(raw: unknown): Property | null {
  if (!isRecord(raw) || typeof raw.id !== "number" || !isFinite(raw.id)) return null;
  const op: Operation = isOp(raw.op) ? raw.op : "Venta";
  const opsRaw = Array.isArray(raw.ops) ? raw.ops.filter(isOp) : [];
  const areaCons = numOrNull(raw.areaCons),
    areaTerr = numOrNull(raw.areaTerr);
  const detalles: Record<string, string> = {};
  if (isRecord(raw.detalles)) {
    for (const [k, v] of Object.entries(raw.detalles)) if (v != null) detalles[k] = String(v);
  }
  const amenities = Array.isArray(raw.amenities)
    ? raw.amenities
        .map((a) => (isRecord(a) ? String(a.name ?? "") : typeof a === "string" ? a : ""))
        .filter(Boolean)
    : [];
  const p: Property = {
    id: raw.id,
    title: String(raw.title ?? ""),
    subtitle: String(raw.subtitle ?? ""),
    type: String(raw.type ?? "Propiedad"),
    op,
    ops: opsRaw.length ? opsRaw : [op],
    price: String(raw.price ?? ""),
    priceNum: numOrNull(raw.priceNum) ?? 0,
    currency: String(raw.currency ?? "UF"),
    curr: String(raw.curr ?? raw.currency ?? "UF"),
    priceCLP: String(raw.priceCLP ?? ""),
    beds: numOrNull(raw.beds),
    baths: numOrNull(raw.baths),
    areaCons,
    areaTerr,
    areas: normAreas(raw.areas, areaCons, areaTerr),
    facts: normFacts(raw.facts),
    fromText: strArr(raw.fromText) as FactKey[],
    video: strOrNull(raw.video),
    comuna: String(raw.comuna ?? ""),
    region: String(raw.region ?? ""),
    sector: String(raw.sector ?? ""),
    lat: numOrNull(raw.lat),
    lng: numOrNull(raw.lng),
    imgs: strArr(raw.imgs),
    agent: normAgent(raw.agent),
    amenities,
    detalles,
    desc: String(raw.desc ?? "no disponible"),
    tag: strOrNull(raw.tag),
  };
  // Opcionales: sólo se agregan si vienen.
  if (typeof raw.priceRent === "string") p.priceRent = raw.priceRent;
  if (typeof raw.priceRentNum === "number") p.priceRentNum = raw.priceRentNum;
  if (typeof raw.currencyRent === "string") p.currencyRent = raw.currencyRent;
  if (typeof raw.videoVertical === "boolean") p.videoVertical = raw.videoVertical;
  if (typeof raw.sectorId === "string" && raw.sectorId) p.sectorId = raw.sectorId;
  if (typeof raw.geoRef === "boolean") p.geoRef = raw.geoRef;
  if (typeof raw.code === "string") p.code = raw.code;
  if (typeof raw.legacyId === "number" || typeof raw.legacyId === "string") p.legacyId = raw.legacyId;
  if (typeof raw.headline === "string" || raw.headline === null) p.headline = raw.headline;
  if (typeof raw.updated === "string" || raw.updated === null) p.updated = raw.updated;
  if (raw.partial === true) p.partial = true;
  if (typeof raw.gardenApt === "boolean") p.gardenApt = raw.gardenApt;
  return p;
}

/** Normaliza una lista, descartando las entradas inválidas. */
export function normalizeProperties(list: unknown): Property[] {
  if (!Array.isArray(list)) return [];
  const out: Property[] = [];
  for (const raw of list) {
    const p = normalizeProperty(raw);
    if (p) out.push(p);
  }
  return out;
}
