// Adaptadores de vista: entrada de catálogo → «item de API» (forma de la API
// antigua de Convecta) → tarjeta. Las páginas nuevas pueden trabajar directo
// con `Property`; esto se conserva para portar sin cambios las vistas que
// usaban mapApiToCard. Módulo puro (servidor y cliente).

import type { Property, PropertyAgent, PropertyAreas, PropertyFacts, FactKey } from "@/types/property";
import { sectorOf } from "@/lib/sectores";
import { formatPrice, PROPERTY_TYPES, typeNameToId } from "./format";

// Fotos de demostración para entradas sin imágenes.
export const IMG_POOL = {
  casa: [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
    "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80",
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80",
    "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&q=80",
    "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80",
    "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80",
  ],
  depto: [
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80",
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=80",
    "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=1200&q=80",
    "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=1200&q=80",
    "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80",
  ],
  otro: [
    "https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80",
    "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1200&q=80",
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&q=80",
  ],
} as const;

/** Número estable a partir de un id (los códigos de Asset pueden tener letras). */
export function idNum(id: unknown): number {
  if (typeof id === "number") return id;
  let h = 0;
  String(id || "")
    .split("")
    .forEach((ch) => {
      h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    });
  return h;
}

function poolFor(typeName: unknown): readonly string[] {
  const t = String(typeName || "").toLowerCase();
  if (t === "casa" || t === "parcela") return IMG_POOL.casa;
  if (t === "departamento") return IMG_POOL.depto;
  return IMG_POOL.otro;
}

/** Foto n-ésima de la entrada, o una de demostración estable si no tiene. */
export function demoImage(entry: Pick<Property, "id" | "type"> & { imgs?: string[] }, offset = 0): string {
  if (entry.imgs && entry.imgs.length) return entry.imgs[offset % entry.imgs.length];
  const pool = poolFor(entry.type);
  return pool[(idNum(entry.id) + offset) % pool.length];
}

export interface ApiCharacteristics {
  bedrooms: number | null;
  bathrooms: number | null;
  buildedSurface: number | null;
  totalSurface: number | null;
  parkings: number | null;
  warehouses: number | null;
  pool: boolean;
  bbq: boolean;
  garden: boolean;
  terrace: boolean;
  alarm: boolean;
  concierge: boolean;
  heating: boolean;
  airConditioning: boolean;
}

/** Item con la forma de la API antigua de Convecta (+ campos `_` del sitio). */
export interface ApiItem {
  idProperty: number;
  idType: number;
  sale: boolean;
  rent: boolean;
  featured: boolean;
  priceSale: number;
  priceRent: number;
  idCurrencySale: number;
  idCurrencyRent: number;
  boroughName: string;
  _barrio: { id: string; name: string } | null;
  cityName: string;
  regionName: string;
  street: string;
  number: string;
  firstImageUrl: string;
  images: { url: string }[];
  observations: string;
  characteristics: ApiCharacteristics;
  coordinatesLat: number | null;
  coordinatesLong: number | null;
  _typeName: string;
  _sector: string;
  _priceCLP: string;
  _amenities: string[];
  _detalles: Record<string, string> | null;
  _agent: PropertyAgent | null;
  _areas: PropertyAreas;
  _facts: PropertyFacts | null;
  _fromText: FactKey[];
  _video: string | null;
  _videoVertical: boolean;
}

/** Entrada de catálogo → item de API (para mapApiToCard y vistas antiguas). */
export function entryToApiItem(entry: Property): ApiItem {
  const subtitleParts = String(entry.subtitle || "").split(",");
  const regionName = (entry.region || subtitleParts[1] || "").trim();
  // `ops` admite Venta y Arriendo simultáneos; `op` es el primario.
  const ops = Array.isArray(entry.ops) && entry.ops.length ? entry.ops : [entry.op];
  const isSale = ops.includes("Venta");
  const isRent = ops.includes("Arriendo");
  const amenNames = Array.isArray(entry.amenities) ? entry.amenities.map((a) => String(a)) : [];
  const hasAmen = (re: RegExp) => amenNames.some((n) => re.test(n));
  const chr: ApiCharacteristics = {
    bedrooms: entry.beds ?? null,
    bathrooms: entry.baths ?? null,
    buildedSurface: entry.areaCons ?? null,
    totalSurface: entry.areaTerr ?? null,
    parkings: entry.facts?.parking ?? null,
    warehouses: entry.facts && typeof entry.facts.storage === "number" ? entry.facts.storage : null,
    pool: hasAmen(/piscina/i),
    bbq: hasAmen(/quincho|barbecue|parrilla/i),
    garden: hasAmen(/jard[ií]n/i),
    terrace: hasAmen(/terraza/i),
    alarm: hasAmen(/alarma/i),
    concierge: hasAmen(/conserje/i),
    heating: hasAmen(/calefacci[oó]n/i) || /calefacci[oó]n/i.test(String((entry.detalles || {})["Tipo Calefacción"] || "")),
    airConditioning: hasAmen(/aire acondicionado|a\/c/i),
  };
  // Imágenes reales si existen; si no, pool de demostración.
  const realImgs = Array.isArray(entry.imgs) ? entry.imgs.filter(Boolean) : [];
  const images = realImgs.length ? realImgs.map((u) => ({ url: u })) : [0, 1, 2, 3].map((i) => ({ url: demoImage(entry, i) }));
  const curId = entry.currency === "CLP" ? 1 : 2;
  const rentCur: Record<string, number> = { UF: 2, CLP: 1, USD: 3 };
  const s = sectorOf(entry);
  return {
    idProperty: entry.id,
    idType: typeNameToId(entry.type) || 1,
    sale: isSale,
    rent: isRent,
    featured: !!entry.tag,
    priceSale: isSale ? entry.priceNum : 0,
    priceRent: isRent ? (isSale ? entry.priceRentNum || 0 : entry.priceNum) : 0,
    idCurrencySale: curId,
    idCurrencyRent: isSale && isRent ? rentCur[entry.currencyRent ?? ""] || 2 : curId,
    boroughName: entry.comuna || subtitleParts[0].trim(),
    _barrio: s ? { id: s.id, name: s.name } : null,
    cityName: entry.comuna || "",
    regionName,
    street: entry.sector || "",
    number: "",
    firstImageUrl: images[0].url,
    images,
    observations: entry.desc && entry.desc !== "no disponible" ? entry.desc : "",
    characteristics: chr,
    coordinatesLat: entry.lat ?? null,
    coordinatesLong: entry.lng ?? null,
    _typeName: entry.type || "",
    _sector: entry.sector || "",
    _priceCLP: entry.priceCLP || "",
    _amenities: amenNames,
    _detalles: entry.detalles || null,
    _agent: entry.agent || null,
    _areas: entry.areas || { util: null, total: null, cons: entry.areaCons ?? null, terr: entry.areaTerr ?? null },
    _facts: entry.facts || null,
    _fromText: entry.fromText || [],
    _video: entry.video || null,
    _videoVertical: entry.video ? entry.videoVertical !== false : false, // por defecto vertical (Shorts)
  };
}

export interface PropertyCard {
  id: number;
  type: string;
  op: "Venta" | "Arriendo" | "—";
  featured: boolean;
  image: string;
  title: string;
  code: string;
  subtitle: string;
  sector: string | null;
  sectorId: string | null;
  address: string;
  priceFmt: string;
  priceNum: number;
  bedrooms: number | null;
  bathrooms: number | null;
  buildedSurface: number | null;
  totalSurface: number | null;
  parkings: number | null;
  warehouses: number | null;
  pool: boolean;
  coords: { lat: number; lng: number } | null;
  raw: ApiItem;
}

/**
 * Item de API → modelo de tarjeta. `ctx.prefer` ('sale' | 'rent') indica la
 * sección activa del listado: una propiedad en venta Y arriendo muestra el
 * precio y la etiqueta de la operación por la que el usuario está filtrando.
 */
export function mapApiToCard(item: ApiItem | null | undefined, ctx?: { prefer?: "sale" | "rent" | null }): PropertyCard | null {
  if (!item) return null;
  const c: Partial<ApiCharacteristics> = item.characteristics || {};
  const isSale = !!item.sale;
  const isRent = !!item.rent;
  const prefer = ctx?.prefer;
  let op: PropertyCard["op"] = isSale ? "Venta" : isRent ? "Arriendo" : "—";

  // Precio: el de la operación activa si corresponde.
  let priceValue = 0,
    currencyId = item.idCurrencySale || item.idCurrencyRent;
  if (prefer === "rent" && isRent && item.priceRent > 0) {
    op = "Arriendo";
    priceValue = item.priceRent;
    currencyId = item.idCurrencyRent;
  } else if (prefer === "sale" && isSale && item.priceSale > 0) {
    op = "Venta";
    priceValue = item.priceSale;
    currencyId = item.idCurrencySale;
  } else if (isSale && item.priceSale > 0) {
    priceValue = item.priceSale;
    currencyId = item.idCurrencySale;
  } else if (isRent && item.priceRent > 0) {
    priceValue = item.priceRent;
    currencyId = item.idCurrencyRent;
  } else if (item.priceSale > 0) {
    priceValue = item.priceSale;
    currencyId = item.idCurrencySale;
  } else if (item.priceRent > 0) {
    priceValue = item.priceRent;
    currencyId = item.idCurrencyRent;
  }

  const addressParts: string[] = [];
  if (item.street) addressParts.push(item.street);
  if (item.number) addressParts.push(item.number);
  const address = addressParts.join(" ").trim();
  const typeName = item._typeName || (PROPERTY_TYPES as Record<number, string>)[item.idType] || "Propiedad";
  const borough = item.boroughName || item.cityName || "";

  return {
    id: item.idProperty,
    type: typeName,
    op,
    featured: !!item.featured,
    image: item.firstImageUrl || "",
    title: borough ? typeName + " en " + borough : typeName + " COD " + item.idProperty,
    code: "COD " + (item.idProperty || ""),
    subtitle: borough,
    sector: item._barrio?.name || null,
    sectorId: item._barrio?.id || null,
    address,
    priceFmt: formatPrice(priceValue, currencyId) + (op === "Arriendo" && priceValue > 0 ? " / mes" : ""),
    priceNum: priceValue,
    bedrooms: c.bedrooms ?? null,
    bathrooms: c.bathrooms ?? null,
    buildedSurface: c.buildedSurface ?? null,
    totalSurface: c.totalSurface ?? null,
    parkings: c.parkings ?? null,
    warehouses: c.warehouses ?? null,
    pool: !!c.pool,
    coords: item.coordinatesLat && item.coordinatesLong ? { lat: item.coordinatesLat, lng: item.coordinatesLong } : null,
    raw: item,
  };
}
