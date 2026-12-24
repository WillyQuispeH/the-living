// sectores.ts — Sectores (barrios) de las comunas del sector oriente.
// Fuente de ubicaciones: OpenStreetMap (barrios con nombre dentro de cada
// comuna), afinadas con las coordenadas reales de las propiedades del catálogo.
// Lo usan la portada, el catálogo, el mapa y la ficha de cada propiedad para
// que los sectores sean los mismos en todo el sitio (antes window.LivingSectores).
// Módulo puro: sirve en servidor y en cliente.

/** [nombre, lat, lng, alias que pueden aparecer en el aviso] */
export type SectorTuple = readonly [name: string, lat: number, lng: number, aliases: readonly string[]];

export const DATA = {
  Vitacura: [
    ["Lo Curro", -33.3694, -70.5582, ["via aurora", "via morada"]],
    ["Santa María de Manquehue", -33.374, -70.5707, ["santa maria manquehue", "santa maria de manquehue", "cerro santa maria"]],
    ["Jardín del Este", -33.3912, -70.5831, []],
    ["Tabancura", -33.3802, -70.5341, []],
    ["El Dorado", -33.3894, -70.553, []],
    ["Lo Castillo", -33.4004, -70.593, []],
    ["Alonso de Córdova", -33.3975, -70.5985, ["alonso de cordova", "alonso cordova"]],
    ["Parque Bicentenario", -33.4005, -70.604, ["parque bicentenario"]],
  ],
  "Las Condes": [
    ["El Golf", -33.4139, -70.5923, ["isidora goyenechea", "plaza peru", "sanhattan"]],
    ["Escuela Militar", -33.4135, -70.584, ["esc. militar", "escuela militar"]],
    ["Nueva Las Condes", -33.404, -70.574, ["parque araucano"]],
    ["Rotonda Atenas", -33.418, -70.5531, []],
    ["Colón Oriente", -33.4163, -70.5338, ["cristobal colon"]],
    ["Vital Apoquindo", -33.4255, -70.5334, []],
    ["Los Dominicos", -33.4077, -70.5424, []],
    ["Alto Las Condes", -33.3915, -70.546, []],
    ["Estoril", -33.3883, -70.5333, []],
    ["San Damián", -33.3811, -70.5221, ["valle alegre"]],
    ["San Carlos de Apoquindo", -33.4013, -70.5173, []],
    ["Quinchamalí", -33.3718, -70.4972, []],
  ],
  Providencia: [
    ["Pedro de Valdivia Norte", -33.4176, -70.617, []],
    ["Costanera", -33.418, -70.6045, ["costanera center"]],
    ["Barrio Suecia", -33.421, -70.6095, []],
    ["Los Leones", -33.4232, -70.6025, []],
    ["Barrio Lyon", -33.4281, -70.6075, ["ricardo lyon"]],
    ["Plaza Las Lilas", -33.4271, -70.5965, ["las lilas"]],
    ["Inés de Suárez", -33.438, -70.611, ["pocuro", "ines de suarez"]],
    ["Manuel Montt", -33.4372, -70.6185, []],
    ["El Aguilucho", -33.4446, -70.5987, []],
    ["Plaza Italia", -33.4371, -70.635, []],
  ],
  "Lo Barnechea": [
    ["La Dehesa", -33.3527, -70.5186, ["dehesa central", "el gabino", "la espuela", "robles"]],
    ["Lomas de La Dehesa", -33.3429, -70.5272, ["golf la dehesa", "golf lomas de la dehesa"]],
    ["Santa Blanca", -33.3639, -70.5326, ["jardines de la dehesa", "jardin la dehesa", "colegio newland"]],
    ["Los Trapenses", -33.3426, -70.5461, ["camino de la huerta"]],
    ["Golf de Manquehue", -33.3385, -70.5556, ["el golf de manquehue"]],
    ["Los Bravos", -33.3195, -70.5668, []],
    ["Manquehue Oriente", -33.3574, -70.545, []],
    ["El Tranque", -33.3618, -70.5424, []],
    ["Pueblo de Lo Barnechea", -33.3546, -70.5077, ["pueblito"]],
    ["El Huinganal", -33.3415, -70.5099, ["huinganal"]],
    ["Valle Escondido", -33.3473, -70.4904, []],
    ["El Arrayán", -33.3477, -70.4778, ["arrayan", "los refugios"]],
  ],
  Colina: [
    ["Piedra Roja", -33.2801, -70.6409, []],
    ["Hacienda Chicureo", -33.2858, -70.6414, ["hacienda de chicureo"]],
    ["Chicureo Oriente", -33.265, -70.628, []],
    ["Chicureo Poniente", -33.287, -70.69, []],
    ["Las Brisas de Chicureo", -33.2372, -70.6724, ["brisas de chicureo"]],
    ["Ayres de Chicureo", -33.2025, -70.6497, []],
    ["Lo Arcaya", -33.2437, -70.6856, ["los arcaya", "arcaya"]],
    ["La Reserva", -33.318, -70.6745, ["la reserva de chicureo", "reserva chicureo"]],
    ["Chamisero", -33.3218, -70.6476, []],
    ["Colina Centro", -33.2017, -70.6747, []],
  ],
} as const satisfies Record<string, readonly SectorTuple[]>;

/** Comunas con sectores definidos. */
export type SectorComuna = keyof typeof DATA;

/** Radio con que se dibuja cada sector en el mapa (m). */
export const RADIUS: Record<SectorComuna, number> = {
  Providencia: 420,
  Vitacura: 650,
  "Las Condes": 650,
  "Lo Barnechea": 750,
  Colina: 1400,
};
/** Distancia máxima (m) para asignar una propiedad al sector más cercano cuando el aviso no lo nombra. */
export const MAX_DIST: Record<SectorComuna, number> = {
  Providencia: 1500,
  Vitacura: 2500,
  "Las Condes": 2500,
  "Lo Barnechea": 3500,
  Colina: 6000,
};

export interface Sector {
  /** slug del nombre, p. ej. "lo-curro" */
  id: string;
  name: string;
  comuna: SectorComuna;
  lat: number;
  lng: number;
  /** Radio para dibujarlo en el mapa (m). */
  radius: number;
  /** Nombre y alias normalizados (ver norm). */
  terms: string[];
}

/** Minúsculas, sin tildes y con espacios simples. */
export const norm = (s: unknown): string =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** "Santa María de Manquehue" → "santa-maria-de-manquehue" */
export const slug = (s: unknown): string =>
  norm(s)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const COMUNAS = Object.keys(DATA) as SectorComuna[];

export const LIST: Sector[] = COMUNAS.flatMap((comuna) =>
  (DATA[comuna] as readonly SectorTuple[]).map(([name, lat, lng, aliases]) => ({
    id: slug(name),
    name,
    comuna,
    lat,
    lng,
    radius: RADIUS[comuna],
    terms: [norm(name)].concat((aliases || []).map(norm)),
  })),
);

export const BY_ID: Record<string, Sector> = Object.fromEntries(LIST.map((s) => [s.id, s]));

/** Sector por id (o null). */
export const get = (id: string | null | undefined): Sector | null => (id && BY_ID[id]) || null;

/** Sectores de una comuna (comparación sin tildes ni mayúsculas). */
export function byComuna(comuna: unknown): Sector[] {
  const c = norm(comuna);
  return LIST.filter((s) => norm(s.comuna) === c);
}

/** Distancia en metros entre dos puntos (haversine). */
export function distM(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000,
    toR = Math.PI / 180;
  const dLat = (lat2 - lat1) * toR,
    dLng = (lng2 - lng1) * toR;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * toR) * Math.cos(lat2 * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Lo mínimo que necesita sectorOf de una propiedad. */
export interface SectorInput {
  id?: number | string | null;
  comuna?: string | null;
  sector?: string | null;
  title?: string | null;
  lat?: number | string | null;
  lng?: number | string | null;
  sectorId?: string | null;
}

// Sector de una propiedad: primero lo que dice el aviso (campo sector y
// título), después el sector más cercano dentro de su misma comuna.
// Si el aviso ya trae un sector propio (campo `sectorId`), ése manda.
const cache = new Map<string, Sector | null>();
export function sectorOf(e: SectorInput | null | undefined): Sector | null {
  if (!e) return null;
  if (e.sectorId && BY_ID[e.sectorId]) return BY_ID[e.sectorId];
  const key = e.id != null ? String(e.id) + "|" + (e.comuna || "") : null;
  if (key && cache.has(key)) return cache.get(key) ?? null;
  const cands = byComuna(e.comuna);
  let found: Sector | null = null;
  if (cands.length) {
    const text = " " + norm((e.sector || "") + " " + (e.title || "")) + " ";
    let best = 0;
    cands.forEach((s) =>
      s.terms.forEach((t) => {
        if (t.length > best && text.includes(t)) {
          best = t.length;
          found = s;
        }
      }),
    );
    const lat = Number(e.lat),
      lng = Number(e.lng);
    if (!found && isFinite(lat) && isFinite(lng) && lat && lng) {
      let bestD = Infinity;
      cands.forEach((s) => {
        const d = distM(lat, lng, s.lat, s.lng);
        if (d < bestD) {
          bestD = d;
          found = s;
        }
      });
      if (bestD > MAX_DIST[cands[0].comuna]) found = null;
    }
  }
  if (key) cache.set(key, found);
  return found;
}

/** Búsqueda por texto: sectores cuyo nombre (o alias) contiene la consulta. */
export function search(q: unknown, limit?: number): Sector[] {
  const n = norm(q);
  if (!n) return [];
  return LIST.filter((s) => s.terms.some((t) => t.includes(n)) || norm(s.comuna).includes(n))
    .sort((a, b) => (norm(a.name).startsWith(n) ? 0 : 1) - (norm(b.name).startsWith(n) ? 0 : 1))
    .slice(0, limit || 8);
}

/**
 * ¿Cumple la propiedad el filtro de ubicación? Una comuna elegida sin
 * sectores suyos marcados vale completa; si se marcaron sectores de esa
 * comuna, sólo valen esos sectores.
 */
export function matchesLocation(
  e: SectorInput,
  comunas: readonly string[] | null | undefined,
  sectorIds: readonly string[] | null | undefined,
): boolean {
  const cs = (comunas || []).map(norm);
  const ss = (sectorIds || []).filter((id) => BY_ID[id]);
  if (!cs.length && !ss.length) return true;
  const ec = norm(e.comuna);
  const sec = ss.length ? sectorOf(e) : null;
  if (sec && ss.includes(sec.id)) return true;
  if (cs.includes(ec)) return !ss.some((id) => norm(BY_ID[id].comuna) === ec);
  return false;
}

/** Equivalente al antiguo window.LivingSectores (por si se prefiere el objeto). */
export const LivingSectores = { DATA, LIST, BY_ID, COMUNAS, byComuna, get, sectorOf, search, matchesLocation, slug, norm, distM };
