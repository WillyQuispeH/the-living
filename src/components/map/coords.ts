// Coordenadas para el mapa (legacy/js/Catalogo.js: SANTIAGO_CENTER,
// COMUNA_COORDS, resolveCoords). Módulo puro.

export type LatLngTuple = [lat: number, lng: number];

export const SANTIAGO_CENTER: LatLngTuple = [-33.42, -70.58];

/** Centro aproximado de cada comuna, para propiedades sin coordenadas. */
export const COMUNA_COORDS: Readonly<Record<string, LatLngTuple>> = {
  "lo barnechea": [-33.352, -70.515],
  vitacura: [-33.39, -70.572],
  "las condes": [-33.409, -70.567],
  providencia: [-33.426, -70.617],
  ñuñoa: [-33.456, -70.597],
  nunoa: [-33.456, -70.597],
  colina: [-33.202, -70.674],
  huechuraba: [-33.367, -70.639],
  santiago: [-33.4489, -70.6693],
  "la reina": [-33.443, -70.537],
  peñalolén: [-33.488, -70.542],
  penalolen: [-33.488, -70.542],
  maipú: [-33.511, -70.758],
  maipu: [-33.511, -70.758],
  "calera de tango": [-33.636, -70.764],
  talagante: [-33.664, -70.928],
  buín: [-33.733, -70.742],
  buin: [-33.733, -70.742],
  curacaví: [-33.409, -71.14],
  curacavi: [-33.409, -71.14],
  machalí: [-34.181, -70.65],
  machali: [-34.181, -70.65],
  requínoa: [-34.279, -70.814],
  requinoa: [-34.279, -70.814],
  chimbarongo: [-34.71, -71.043],
  navidad: [-33.956, -71.834],
  "viña del mar": [-33.0245, -71.5518],
  "vina del mar": [-33.0245, -71.5518],
  concón: [-32.921, -71.517],
  concon: [-32.921, -71.517],
  "la cruz": [-32.825, -71.236],
  zapallar: [-32.553, -71.461],
  "santo domingo": [-33.639, -71.63],
  panguipulli: [-39.643, -72.334],
  futrono: [-40.131, -72.396],
  "puerto octay": [-40.97, -72.888],
};

/**
 * Coordenadas de una propiedad: las suyas (ya aproximadas por privacidad) o,
 * si no tiene, el centro de su comuna con un desplazamiento estable por id
 * para que no queden todas encima.
 */
export function resolveCoords(
  coords: { lat: number | null | undefined; lng: number | null | undefined } | null | undefined,
  comunaOrSubtitle: string | null | undefined,
  id: number | string,
): LatLngTuple | null {
  if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng) && coords.lat && coords.lng) {
    return [coords.lat, coords.lng];
  }
  const key = String(comunaOrSubtitle || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const base = COMUNA_COORDS[key];
  if (!base) return null;
  const n =
    Number(id) ||
    String(id || "")
      .split("")
      .reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 100003, 0);
  const jLat = (((n * 73) % 100) / 100 - 0.5) * 0.024;
  const jLng = (((n * 149) % 100) / 100 - 0.5) * 0.028;
  return [base[0] + jLat, base[1] + jLng];
}

/** ¿Está el punto dentro de la Región Metropolitana? (para encuadrar el mapa). */
export const inSantiagoRegion = (lat: number, lng: number): boolean => lat > -34.1 && lat < -33 && lng > -71.3 && lng < -70;

/** Rectángulo visible del mapa. */
export interface MapBounds {
  south: number;
  west: number;
  north: number;
  east: number;
}

export const boundsContain = (b: MapBounds, lat: number, lng: number): boolean =>
  lat >= b.south && lat <= b.north && lng >= b.west && lng <= b.east;
