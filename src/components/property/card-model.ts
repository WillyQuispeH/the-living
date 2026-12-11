// Modelo de vista de las tarjetas de propiedad (legacy/js/Catalogo.js:
// mapApiToCard → toLegacy). Módulo puro: sirve en servidor y en cliente.

import type { FavoriteProperty, Operation, Property } from "@/types/property";
import { entryToApiItem, mapApiToCard } from "@/lib/properties/card";
import { routes } from "@/lib/site";

export interface PropertyCardModel {
  id: number;
  href: string;
  /** Operación mostrada (la preferida si la propiedad tiene ambas). */
  op: Operation | "—";
  type: string;
  /** "Casa en Vitacura" */
  title: string;
  /** "Sector · Comuna" (dirección sin numeración + comuna). */
  subtitle: string;
  comuna: string;
  /** Barrio de lib/sectores, si se conoce. */
  sector: string | null;
  /** "Casa · Lo Curro, Vitacura" (línea dorada sobre el título). */
  metaLine: string;
  /** Precio formateado ("UF 13.990", "UF 85 / mes"). */
  price: string;
  priceNum: number;
  beds: number | null;
  baths: number | null;
  areaCons: number | null;
  areaTerr: number | null;
  /** Fotos (reales o de demostración estable). */
  images: string[];
  image: string | null;
  desc: string | null;
  /** Texto alternativo de la foto principal. */
  alt: string;
}

/** Operación → `prefer` de mapApiToCard. */
export const preferOf = (op: Operation | "" | null | undefined): "sale" | "rent" | null =>
  op === "Arriendo" ? "rent" : op === "Venta" ? "sale" : null;

/** Texto alternativo de las fotos, igual que el sitio anterior. */
export function photoAlt(title: string, op: string | null | undefined, comuna: string | null | undefined): string {
  const where = comuna && !title.includes(comuna) ? ", " + comuna : "";
  return `${title} en ${(op && op !== "—" ? op : "venta").toLowerCase()}${where} — The Living Co.`;
}

/** Property → modelo de tarjeta. `prefer` elige el precio de la operación filtrada. */
export function toCardModel(p: Property, prefer?: Operation | "" | null): PropertyCardModel {
  const item = entryToApiItem(p);
  // mapApiToCard sólo devuelve null si no recibe item.
  const m = mapApiToCard(item, { prefer: preferOf(prefer) })!;
  const images = item.images.map((i) => i.url).filter(Boolean);
  const title = m.title || `${m.type} en ${m.subtitle}`;
  const comuna = m.subtitle;
  return {
    id: m.id,
    href: routes.propiedad(m.id),
    op: m.op,
    type: m.type,
    title,
    subtitle: (m.address ? m.address + " · " : "") + (m.subtitle || ""),
    comuna,
    sector: m.sector,
    metaLine: m.type + " · " + (m.sector ? m.sector + ", " + comuna : comuna),
    price: m.priceFmt,
    priceNum: m.priceNum,
    beds: m.bedrooms,
    baths: m.bathrooms,
    areaCons: m.buildedSurface,
    areaTerr: m.totalSurface,
    images,
    image: images[0] ?? null,
    desc: item.observations && item.observations !== "no disponible" ? item.observations : null,
    alt: photoAlt(title, m.op, comuna),
  };
}

/**
 * Lo que se guarda en favoritos (localStorage) al marcar el corazón de una
 * tarjeta: un resumen liviano, no la ficha completa (la página de favoritos
 * vuelve a leer la ficha del catálogo cuando la encuentra).
 */
export function toFavorite(p: Property, m: PropertyCardModel = toCardModel(p)): FavoriteProperty {
  return {
    id: p.id,
    title: m.title,
    subtitle: m.subtitle,
    type: p.type,
    op: m.op === "—" ? p.op : m.op,
    ops: p.ops,
    price: m.price,
    priceNum: m.priceNum,
    currency: p.currency,
    comuna: p.comuna,
    sector: m.sector ?? p.sector,
    beds: p.beds,
    baths: p.baths,
    areaCons: p.areaCons,
    areaTerr: p.areaTerr,
    imgs: m.image ? [m.image] : [],
  };
}
