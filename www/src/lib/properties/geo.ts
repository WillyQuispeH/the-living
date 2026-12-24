// Privacidad de ubicación. Módulo puro (servidor y cliente).
//
// Nunca se publica la ubicación exacta: cada propiedad se desplaza entre
// 300 y 500 m en una dirección fija (derivada de su código, para que no
// cambie entre visitas ni se pueda promediar) y se redondea a 4 decimales.

export interface MaybeCoords {
  lat: number | null;
  lng: number | null;
}

export function fuzzCoords(id: number | string, lat: unknown, lng: unknown): MaybeCoords {
  if (typeof lat !== "number" || typeof lng !== "number" || !isFinite(lat) || !isFinite(lng)) {
    return { lat: null, lng: null };
  }
  let h = 2166136261;
  const str = "tl-geo|" + String(id);
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  const r1 = (h & 0xffff) / 0xffff,
    r2 = (h >>> 16) / 0xffff;
  const ang = r1 * 2 * Math.PI,
    dist = 300 + r2 * 200;
  const dLat = (dist * Math.cos(ang)) / 111320;
  const dLng = (dist * Math.sin(ang)) / (111320 * Math.cos((lat * Math.PI) / 180));
  const r4 = (v: number) => Math.round(v * 1e4) / 1e4;
  return { lat: r4(lat + dLat), lng: r4(lng + dLng) };
}

// Quita la numeración de calles escritas en textos ("Vía Aurora 300–600",
// "Av. José Rabat 9380" → "Vía Aurora", "Av. José Rabat").
// Se crea una RegExp nueva en cada llamada: con la bandera `g` compartida,
// `lastIndex` podría filtrarse entre llamadas si alguien usara .test/.exec.
const STREET_NUM_SRC =
  /\b((?:av(?:enida)?\.?|calle|pasaje|psje\.?|camino|v[ií]a)\s+[A-ZÁÉÍÓÚÑa-záéíóúñ]+(?:\s+(?:de|del|la|las|los|[A-ZÁÉÍÓÚÑa-záéíóúñ]+)){0,3})\s+(?:n[°º.]?\s*|#\s*)?\d{2,5}(?:\s*[–-]\s*\d{2,5})?\b(?!\s*(?:m\b|mts|m2|m²|uf\b|metros|%))/
    .source;

export function stripStreetNumbers(t: string): string;
export function stripStreetNumbers(t: null): null;
export function stripStreetNumbers(t: undefined): undefined;
export function stripStreetNumbers(t: unknown): string | null | undefined;
export function stripStreetNumbers(t: unknown): string | null | undefined {
  if (t === null) return null;
  if (t === undefined) return undefined;
  return String(t).replace(new RegExp(STREET_NUM_SRC, "gi"), "$1");
}

/** Distancia en km entre dos puntos (haversine); null si falta alguna coordenada. */
export function kmBetween(
  a: { lat?: number | null; lng?: number | null },
  b: { lat?: number | null; lng?: number | null },
): number | null {
  if (a.lat == null || a.lng == null || b.lat == null || b.lng == null) return null;
  const R = 6371,
    r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r,
    dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
