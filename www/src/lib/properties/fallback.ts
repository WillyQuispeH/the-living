// Catálogo de respaldo (src/data/catalog.json). SÓLO SERVIDOR: pesa ~1 MB.
// Se usa cuando Asset no responde o todavía no tiene propiedades (ver server.ts).
import "server-only";
import catalogJson from "@/data/catalog.json";
import type { Property } from "@/types/property";
import { fuzzCoords } from "./geo";
import { normalizeProperties } from "./normalize";

let base: Property[] | null = null;

export function getFallbackCatalog(): Property[] {
  base ??= normalizeProperties(catalogJson as unknown).map((p) => {
    // Defensa: el archivo ya trae coordenadas aproximadas (geoRef). Si alguna
    // entrada llegara sin esa marca, se aproxima aquí: nunca se publica la exacta.
    if (p.geoRef || p.lat == null || p.lng == null) return p;
    const g = fuzzCoords(p.id, p.lat, p.lng);
    return { ...p, lat: g.lat, lng: g.lng, geoRef: true };
  });
  return base;
}
