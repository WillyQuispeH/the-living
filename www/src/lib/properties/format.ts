// Formatos y tablas de equivalencia de la capa de propiedades.
// Módulo puro (servidor y cliente).

// ── Monedas y tipos (ids de la API antigua de Convecta) ──────
export const CURRENCIES = { 1: "CLP", 2: "UF", 3: "USD" } as const;
export type CurrencyId = keyof typeof CURRENCIES;
export type CurrencyCode = (typeof CURRENCIES)[CurrencyId];

export const PROPERTY_TYPES = {
  1: "Casa",
  2: "Departamento",
  3: "Oficina",
  4: "Local Comercial",
  5: "Terreno",
  6: "Parcela",
  7: "Bodega",
  8: "Estacionamiento",
} as const;
export type PropertyTypeId = keyof typeof PROPERTY_TYPES;

/** Nombre de tipo (minúsculas) → id. Incluye los alias que usan los datos reales. */
export const TYPE_NAME_TO_ID: Readonly<Record<string, number>> = {
  ...Object.fromEntries(Object.entries(PROPERTY_TYPES).map(([id, name]) => [name.toLowerCase(), Number(id)])),
  sitio: 5,
  depto: 2,
};

/** Id de tipo a partir del nombre ("Casa" → 1); 0 si no se conoce. */
export function typeNameToId(name: unknown): number {
  return TYPE_NAME_TO_ID[String(name || "").toLowerCase()] || 0;
}

/** Nombre del tipo según su id de Convecta (o undefined). */
export function typeIdToName(id: number): string | undefined {
  return (PROPERTY_TYPES as Record<number, string>)[id];
}

// ── Precios ──────────────────────────────────────────────────
/**
 * Precio con su moneda (id numérico de Convecta o código). 0, null o negativo →
 * "Precio a consultar".
 */
export function formatPrice(value: number | null | undefined, currencyCode?: number | string | null): string {
  if (value == null || value <= 0) return "Precio a consultar";
  const code =
    typeof currencyCode === "number"
      ? (CURRENCIES as Record<number, string>)[currencyCode] || "CLP"
      : String(currencyCode || "CLP").toUpperCase();
  const n = Number(value);
  if (code === "CLP") return "$" + Math.round(n).toLocaleString("es-CL");
  if (code === "UF") return "UF " + n.toLocaleString("es-CL", { maximumFractionDigits: 2 });
  if (code === "USD") return "USD " + Math.round(n).toLocaleString("es-CL");
  return code + " " + n.toLocaleString("es-CL");
}

/** "UF 13.990" · "UF 13.990,50" (los decimales sólo si hay centésimos). */
export function fmtUF(v: number | null | undefined): string {
  const x = v || 0;
  const ent = Math.floor(x);
  let s = ent.toLocaleString("es-CL");
  const dec = Math.round((x - ent) * 100);
  if (dec >= 1) s += "," + String(dec).padStart(2, "0");
  return "UF " + s;
}

/** "$ 579.454.887" (con espacio, como en el catálogo). */
export const fmtCLP = (v: number): string => "$ " + Math.round(v).toLocaleString("es-CL");

/** Número con separador de miles chileno; "" si es null. */
export const fmtNum = (n: number | null | undefined): string => (n == null ? "" : Number(n).toLocaleString("es-CL"));

/** Superficie: "1.250 m²"; null si no hay dato. */
export const fmtArea = (m2: number | null | undefined): string | null =>
  m2 == null || !(m2 > 0) ? null : Number(m2).toLocaleString("es-CL", { maximumFractionDigits: 2 }) + " m²";

// ── Números escritos a la chilena ────────────────────────────
/** "$ 1.234.567,8" → 1234567.8 (ignora todo lo que no sea dígito, punto o coma). */
export function chileFloat(s: unknown): number | null {
  const t = String(s || "").replace(/[^\d.,]/g, "");
  if (!t) return null;
  const v = parseFloat(t.replace(/\./g, "").replace(",", "."));
  return isNaN(v) ? null : v;
}
export function chileNum(s: unknown): number | null {
  const v = chileFloat(s);
  return v == null ? null : Math.round(v);
}

/** Superficie razonable (m²), con 2 decimales como máximo; si no, null. */
export function areaVal(v: number | null | undefined): number | null {
  return v != null && v >= 5 && v <= 5000000 ? Math.round(v * 100) / 100 : null;
}

// ── Contacto ────────────────────────────────────────────────
/** "56912345678" / "912345678" → "+56 9 1234 5678"; otro formato se devuelve tal cual. */
export function phoneFmt(t: unknown): string | null {
  const d = String(t || "").replace(/\D/g, "");
  const m = d.match(/^(?:56)?(9\d{8})$/);
  return m ? "+56 9 " + m[1].slice(1, 5) + " " + m[1].slice(5) : t ? String(t).trim() : null;
}
/** Dígitos para WhatsApp (agrega 56 a los celulares de 9 dígitos). */
export function waDigits(t: unknown): string | null {
  const d = String(t || "").replace(/\D/g, "");
  if (!d) return null;
  return /^9\d{8}$/.test(d) ? "56" + d : d;
}

// ── Video de YouTube de la ficha ────────────────────────────
// Asset no tiene un campo de video: se busca un enlace de YouTube en la
// descripción o en las características. Los videos genéricos de la marca no
// cuentan como recorrido de la propiedad.
/** "SOMOS THE LIVING", "Video The Living Co." */
export const GENERIC_VIDEOS: readonly string[] = ["d2XcG-yjxOQ", "jpk4-7u7xZ0"];

/** Id de 11 caracteres de un enlace de YouTube (watch, embed, shorts, live, youtu.be) o null. */
export function youtubeId(s: unknown): string | null {
  const m = String(s || "").match(
    /(?:youtube(?:-nocookie)?\.com\/(?:embed\/|shorts\/|live\/|watch\?(?:[^"'\s<>]*?&)?v=)|youtu\.be\/)([\w-]{11})/i,
  );
  return m ? m[1] : null;
}

/** Minúsculas, sin tildes y con espacios simples (igual que sectores.norm). */
export const fold = (s: unknown): string =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
