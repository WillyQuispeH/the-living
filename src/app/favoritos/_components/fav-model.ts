// Favoritos guardados → modelo de vista. Los favoritos pueden venir en dos
// formatos: el del sitio anterior (claves en español: titulo, precioFmt,
// operacion, imagen…) o el nuevo (resumen de `Property`, ver
// components/property/card-model.ts toFavorite). Si la propiedad sigue en el
// catálogo, se completa con su ficha.

import type { FavoriteProperty, Operation, Property } from "@/types/property";
import { routes } from "@/lib/site";

/** Claves que guardaba legacy/favorites.js (Catalogo.js toggleFav). */
export interface LegacyFavoriteFields {
  titulo?: string;
  subtitulo?: string;
  precio?: number | null;
  precioFmt?: string;
  operacion?: string;
  tipo?: string;
  dormitorios?: number | null;
  banos?: number | null;
  m2?: number | null;
  m2Terreno?: number | null;
  imagen?: string;
  caracteristicas?: string[];
  url?: string;
}

export type StoredFavorite = FavoriteProperty & LegacyFavoriteFields;

export interface FavView {
  id: number;
  href: string;
  /** Operación mostrada en la etiqueta. */
  op: Operation;
  /** Operaciones disponibles (para comparar venta con venta, arriendo con arriendo). */
  ops: Operation[];
  title: string;
  subtitle: string;
  tipo: string;
  comuna: string;
  image: string | null;
  beds: number | null;
  baths: number | null;
  m2: number | null;
  m2Terreno: number | null;
  price: string;
  priceNum: number | null;
  amenities: string[];
  /** Ficha del catálogo, si todavía existe. */
  entry: Property | undefined;
  /** Lo guardado tal cual. */
  stored: StoredFavorite;
}

const normOp = (o: unknown): Operation => (/arriendo/i.test(String(o ?? "")) ? "Arriendo" : "Venta");
const first = <T>(...vals: (T | null | undefined)[]): T | null => {
  for (const v of vals) if (v != null && v !== "") return v;
  return null;
};

export function toFavView(f: StoredFavorite, e: Property | undefined): FavView {
  const op = normOp(first<string>(f.operacion, f.op, e?.op));
  const ops = e?.ops?.length ? e.ops.map(normOp) : [op];
  const precio = first<number>(f.precio, f.priceNum);
  const price =
    first<string>(f.precioFmt, f.price, e?.price) ?? (precio != null ? "UF " + precio.toLocaleString("es-CL") : "");
  return {
    id: f.id,
    href: routes.propiedad(f.id),
    op,
    ops,
    title: first<string>(f.titulo, f.title, e?.title) ?? "Propiedad",
    subtitle: first<string>(f.subtitulo, f.subtitle, e?.subtitle) ?? "",
    tipo: first<string>(f.tipo, f.type, e?.type) ?? "",
    comuna: first<string>(f.comuna, e?.comuna) ?? "",
    image: first<string>(f.imagen, f.img, f.imgs?.[0], e?.imgs?.[0]),
    beds: first<number>(f.dormitorios, f.beds, e?.beds),
    baths: first<number>(f.banos, f.baths, e?.baths),
    m2: first<number>(f.m2, f.areaCons, e?.areaCons),
    m2Terreno: first<number>(f.m2Terreno, f.areaTerr, e?.areaTerr),
    price,
    priceNum: precio ?? e?.priceNum ?? null,
    amenities: e?.amenities?.length ? e.amenities : (f.caracteristicas ?? f.amenities ?? []),
    entry: e,
    stored: f,
  };
}

/** Operación común a todas (Venta primero), o null si no comparten ninguna. */
export function commonOp(list: readonly Pick<FavView, "ops">[]): Operation | null {
  if (!list.length) return null;
  return (["Venta", "Arriendo"] as const).find((o) => list.every((p) => p.ops.includes(o))) ?? null;
}
