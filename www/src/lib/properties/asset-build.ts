// Asset (PortalFirma) → entrada de catálogo. Módulo puro; lo usa server.ts.
// Documentación de la API: https://api-asset.portalfirma.cl/v1/publico/docs

import type { FactKey, Operation, Property, PropertyAgent, PropertyAreas, PropertyFacts } from "@/types/property";
import { sectorOf } from "@/lib/sectores";
import { fuzzCoords, stripStreetNumbers } from "./geo";
import { areaVal, chileFloat, fmtCLP, fmtUF, fold, GENERIC_VIDEOS, phoneFmt, waDigits, youtubeId } from "./format";
import { extractFacts, normOrientation, type TextFacts } from "./facts";
import { idNum } from "./card";
import { isRecord } from "./normalize";

// ── Forma de los datos de Asset (sólo lo que lee el sitio) ──
export type AssetCharValue = string | number | boolean | null;

export interface AssetCharacteristic {
  id?: string;
  nombre?: string;
  valor?: AssetCharValue;
}

export interface AssetOperation {
  /** "venta" | "arriendo" | otras */
  operacion: string;
  precio?: number;
  /** "UF" | "CLP" | "USD" */
  moneda?: string;
}

export interface AssetContact {
  nombre?: string;
  telefono?: string;
  whatsapp?: string;
  email?: string;
}

/** Ficha de Asset (o ítem del listado, que trae un subconjunto). */
export interface AssetProperty {
  codigo: string;
  titulo?: string;
  /** "casa", "departamento", "terreno_construccion", … */
  tipo?: string;
  tipoNombre?: string;
  comuna?: string;
  region?: string;
  /** Dirección EXACTA: nunca se publica. */
  direccion?: string;
  /** Ubicación EXACTA: nunca se publica (ver fuzzCoords). */
  ubicacion?: { lat: number; lng: number };
  operaciones?: AssetOperation[];
  caracteristicas?: AssetCharacteristic[];
  descripcion?: string;
  superficieUtil?: number;
  superficieTotal?: number;
  dormitorios?: number;
  banos?: number;
  estacionamientos?: number;
  bodegas?: number;
  gastosComunes?: number;
  amoblado?: boolean;
  contacto?: AssetContact;
  fotos?: string[];
  portada?: string;
  destacada?: boolean;
  /** Fecha de última modificación (ISO). */
  actualizada?: string;
}

export interface AssetListPage {
  datos: AssetProperty[];
  paginas?: number;
  total?: number;
}

const asStr = (v: unknown): string | undefined =>
  typeof v === "string" ? v : typeof v === "number" && isFinite(v) ? String(v) : undefined;
const asNum = (v: unknown): number | undefined => (typeof v === "number" ? v : undefined);

/** JSON de Asset → AssetProperty (null si no trae código). Descarta campos con tipo inesperado. */
export function toAssetProperty(raw: unknown): AssetProperty | null {
  if (!isRecord(raw)) return null;
  const codigo = asStr(raw.codigo);
  if (codigo == null) return null;
  const p: AssetProperty = { codigo };
  const strKeys = ["titulo", "tipo", "tipoNombre", "comuna", "region", "direccion", "descripcion", "portada", "actualizada"] as const;
  for (const k of strKeys) {
    const v = asStr(raw[k]);
    if (v !== undefined) p[k] = v;
  }
  const numKeys = ["superficieUtil", "superficieTotal", "dormitorios", "banos", "estacionamientos", "bodegas", "gastosComunes"] as const;
  for (const k of numKeys) {
    const v = asNum(raw[k]);
    if (v !== undefined) p[k] = v;
  }
  if (raw.amoblado === true) p.amoblado = true;
  if (raw.destacada) p.destacada = true;
  if (isRecord(raw.ubicacion) && typeof raw.ubicacion.lat === "number" && typeof raw.ubicacion.lng === "number") {
    p.ubicacion = { lat: raw.ubicacion.lat, lng: raw.ubicacion.lng };
  }
  if (Array.isArray(raw.operaciones)) {
    p.operaciones = raw.operaciones.filter(isRecord).flatMap((o) => {
      const operacion = asStr(o.operacion);
      if (operacion == null) return [];
      const op: AssetOperation = { operacion };
      if (typeof o.precio === "number") op.precio = o.precio;
      const moneda = asStr(o.moneda);
      if (moneda) op.moneda = moneda;
      return [op];
    });
  }
  if (Array.isArray(raw.caracteristicas)) {
    p.caracteristicas = raw.caracteristicas.filter(isRecord).map((c) => {
      const out: AssetCharacteristic = {};
      const id = asStr(c.id),
        nombre = asStr(c.nombre);
      if (id !== undefined) out.id = id;
      if (nombre !== undefined) out.nombre = nombre;
      const v = c.valor;
      if (typeof v === "string" || typeof v === "number" || typeof v === "boolean" || v === null) out.valor = v;
      return out;
    });
  }
  if (isRecord(raw.contacto)) {
    const c: AssetContact = {};
    for (const k of ["nombre", "telefono", "whatsapp", "email"] as const) {
      const v = asStr(raw.contacto[k]);
      if (v !== undefined) c[k] = v;
    }
    p.contacto = c;
  }
  if (Array.isArray(raw.fotos)) p.fotos = raw.fotos.filter((f): f is string => typeof f === "string");
  return p;
}

/** JSON de una página del listado → AssetListPage. */
export function toAssetListPage(raw: unknown): AssetListPage {
  if (!isRecord(raw)) return { datos: [] };
  const datos = Array.isArray(raw.datos) ? raw.datos.map(toAssetProperty).filter((p): p is AssetProperty => p != null) : [];
  return { datos, paginas: asNum(raw.paginas), total: asNum(raw.total) };
}

// ── Ids ─────────────────────────────────────────────────────
/**
 * Código de Asset → id del sitio. "CV-5989" (importadas de Convecta) → 5989, el mismo id del sitio
 * anterior: conserva enlaces, favoritos y el desplazamiento de las coordenadas. "PF-7010" (creadas
 * en Asset) → 7010; no chocan, porque las CV ya no crecen y terminan en 5989.
 */
export function idOf(codigo: unknown): number | string {
  const c = String(codigo == null ? "" : codigo).trim();
  const m = c.match(/^(?:(?:CV|PF)-)?(\d{1,12})$/i);
  return m ? Number(m[1]) : c;
}

/**
 * Id público numérico. Si el código de Asset tiene otro formato, se usa un número
 * negativo estable derivado del código (no choca con los ids reales, que son
 * positivos); el código original queda en `code` y findEntry también lo busca.
 */
export function publicIdOf(codigo: unknown): number {
  const id = idOf(codigo);
  return typeof id === "number" ? id : -(idNum(id) || 1);
}

// ── Regiones ────────────────────────────────────────────────
export const REGIONES: Record<string, readonly string[]> = {
  "Reg. Metropolitana": [
    "Lo Barnechea", "Vitacura", "Las Condes", "Colina", "Providencia", "Ñuñoa", "Curacaví", "Talagante", "Buín",
    "Calera de Tango", "Maipú", "Santiago", "La Reina", "Huechuraba", "Peñalolén", "Lampa", "Pirque",
    "San José de Maipo", "Padre Hurtado", "Peñaflor", "Isla de Maipo", "Paine", "Melipilla",
  ],
  "Reg. de Valparaíso": [
    "Viña del Mar", "Concón", "Santo Domingo", "Valparaíso", "Zapallar", "Papudo", "Puchuncaví", "Quintero",
    "Algarrobo", "El Quisco", "El Tabo", "Cartagena", "San Antonio", "Casablanca", "Quilpué", "Villa Alemana",
    "Limache", "Olmué",
  ],
  "Reg. de O'Higgins": [
    "Machalí", "Requínoa", "Rengo", "Chimbarongo", "Navidad", "Rancagua", "San Fernando", "Santa Cruz",
    "Pichilemu", "Las Cabras", "Peumo", "Mostazal",
  ],
  "Reg. de Los Lagos": ["Puerto Octay", "Puerto Varas", "Frutillar", "Llanquihue", "Osorno", "Puerto Montt"],
  "Reg. de Los Ríos": ["Panguipulli", "Valdivia", "Futrono", "Lago Ranco", "La Unión"],
};
export const COMUNA_REGION: Record<string, string> = {};
Object.keys(REGIONES).forEach((r) => REGIONES[r].forEach((c) => (COMUNA_REGION[c] = r)));

const REGION_FULL: Record<string, string> = {
  "Reg. Metropolitana": "Región Metropolitana",
  "Reg. de Valparaíso": "Región de Valparaíso",
  "Reg. de O'Higgins": "Región de O'Higgins",
  "Reg. de Los Lagos": "Región de Los Lagos",
  "Reg. de Los Ríos": "Región de Los Ríos",
};

/** Nombre de comuna tal como lo usa el sitio ("buin" → "Buín"), para filtros y mapa. */
export const COMUNA_CANON: Record<string, string> = {};
Object.keys(COMUNA_REGION).forEach((c) => (COMUNA_CANON[fold(c)] = c));

export function regionOf(comuna: string, region: unknown): string {
  if (COMUNA_REGION[comuna]) return COMUNA_REGION[comuna];
  const r = fold(region);
  if (!r || /metropolitana|santiago/.test(r)) return "Reg. Metropolitana";
  if (/valparaiso/.test(r)) return "Reg. de Valparaíso";
  if (/higgins|libertador/.test(r)) return "Reg. de O'Higgins";
  if (/los lagos/.test(r)) return "Reg. de Los Lagos";
  if (/los rios/.test(r)) return "Reg. de Los Ríos";
  return "Reg. de " + String(region).replace(/^regi[oó]n\s+(?:de\s+|del\s+)?/i, "").trim();
}
export const regionFull = (r: string): string => REGION_FULL[r] || String(r).replace(/^Reg\./, "Región");

// ── Tasas ───────────────────────────────────────────────────
export interface BuildContext {
  /** Valor de la UF en pesos. */
  uf?: number;
  /** Valor del dólar en pesos (por defecto 950). */
  usd?: number;
  /** Fotos de corredores por "nombre apellido" sin tildes (ver agentPhotos). */
  photos?: Record<string, string>;
}

/**
 * Tasa CLP/UF: la indicada (valor del día) si es razonable; si no, la mediana
 * de los pares (UF, $) del propio catálogo; si no hay, 40.850,06.
 */
export function ufRateFrom(base: readonly Pick<Property, "priceCLP" | "priceNum">[] | null | undefined, known?: number): number {
  if (known != null && known > 20000 && known < 80000) return known;
  const ratios: number[] = [];
  (base || []).forEach((e) => {
    if (String(e.priceCLP || "").trim().indexOf("$") === 0 && e.priceNum > 0) {
      const clp = chileFloat(e.priceCLP);
      if (clp) {
        const r = clp / e.priceNum;
        if (r > 20000 && r < 80000) ratios.push(r);
      }
    }
  });
  ratios.sort((a, b) => a - b);
  return ratios.length ? ratios[Math.floor(ratios.length / 2)] : 40850.06;
}

/** Precio de una operación de Asset → [UF, texto UF, texto en pesos/dólares]. El sitio trabaja en UF. */
function opPrice(o: AssetOperation | undefined, ctx: { uf: number; usd: number }): [number, string, string] {
  const v = o && typeof o.precio === "number" && o.precio > 0 ? o.precio : null;
  if (v == null) return [0, "Precio a consultar", ""];
  const cur = String(o?.moneda || "UF").toUpperCase();
  if (cur === "UF") return [v, fmtUF(v), fmtCLP(v * ctx.uf)];
  const clp = cur === "USD" ? v * ctx.usd : v;
  const uf = Math.round((clp / ctx.uf) * 10) / 10;
  return [uf, fmtUF(uf), cur === "USD" ? "USD " + Math.round(v).toLocaleString("es-CL") : fmtCLP(v)];
}

// "nombre + primer apellido" sin tildes: así se cruza el corredor de Asset
// con su foto y con su perfil en Ejecutivos.
export const personKey = (t: unknown): string => fold(t).split(" ").slice(0, 2).join(" ");

/** Fotos de corredores que ya están en el catálogo, por personKey. */
export function agentPhotos(base: readonly Pick<Property, "agent">[] | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  (base || []).forEach((e) => {
    if (e.agent && e.agent.name && e.agent.img) out[personKey(e.agent.name)] = e.agent.img;
  });
  return out;
}

// Características de Asset que el sitio guarda como dato clave.
interface CharFacts {
  orientation?: string;
  year?: number;
  floor?: number;
  privados?: number;
  parking?: number | null;
  storage?: number | true | null;
}
function charFacts(chars: readonly AssetCharacteristic[]): CharFacts {
  const f: CharFacts = {};
  const num = (v: AssetCharValue): number | null =>
    typeof v === "number" ? v : /^\s*\d+([.,]\d+)?\s*$/.test(String(v)) ? Number(String(v).replace(",", ".")) : null;
  chars.forEach((c) => {
    const k = fold((c.id || "") + " " + (c.nombre || ""));
    const v = c.valor;
    if (v == null || v === false || v === "") return;
    const n = num(v);
    if (/orientaci/.test(k) && typeof v === "string") f.orientation = normOrientation(v) || v;
    else if (/\banio\b|\bano\b|construcci/.test(k) && n != null && n >= 1900) f.year = n;
    else if (/^piso\b|\bpiso\b(?! tipo)/.test(k) && !/tipo|n.? de pisos|pisos/.test(k) && n != null) f.floor = n;
    else if (/privad/.test(k) && n != null) f.privados = n;
    else if (/estacionamiento/.test(k) && !/visita/.test(k)) f.parking = n != null ? n : v === true ? 1 : null;
    else if (/bodega/.test(k)) f.storage = n != null ? n : v === true ? true : null;
  });
  return f;
}

// Asset → nombre de tipo del sitio.
const TYPE_NAMES: Record<string, string> = {
  casa: "Casa",
  departamento: "Departamento",
  oficina: "Oficina",
  sitio: "Sitio",
  local_comercial: "Local Comercial",
  industrial: "Industrial",
  agricola: "Agrícola",
  parcela: "Parcela",
  estacionamiento: "Estacionamiento",
  terreno_construccion: "Terreno",
  bodega: "Bodega",
};
/** Quita del texto el número de la dirección exacta ("Wisconsin 1010" → "Wisconsin"), tenga o no «calle» o «av.». */
function stripExactAddress(text: string, direccion: string | undefined): string {
  const m = String(direccion || "").match(/([^\s,]+)\s*(?:#|n[°º.]|nro\.?)?\s*(\d{2,5})\b/i);
  if (!m) return text;
  const street = m[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.replace(new RegExp(`(${street})\\s*(?:#|n[°º.]|nro\\.?)?\\s*${m[2]}\\b`, "gi"), "$1");
}

// Tipos donde Asset entrega «superficieUtil» = construida y «superficieTotal» = terreno.
const LAND_TYPES = ["casa", "parcela", "sitio", "terreno_construccion", "agricola", "industrial"];

/**
 * Ficha de Asset (o un ítem del listado, si la ficha no respondió) → entrada
 * de catálogo (mismo formato que catalog.json). `prev`: la misma propiedad en
 * el catálogo anterior (conserva video, foto del corredor, etc.).
 *
 * PRIVACIDAD: la dirección y la ubicación exactas sólo se usan para calcular
 * el sector; se publican la comuna, el barrio y coordenadas aproximadas.
 */
export function buildEntry(p: AssetProperty, ctxIn?: BuildContext, prev?: Property | null): Property {
  const ctx = { uf: ctxIn?.uf || ufRateFrom([]), usd: ctxIn?.usd || 950, photos: ctxIn?.photos || {} };
  prev = prev || null;
  const tipo = String(p.tipo || "").toLowerCase();
  const type = TYPE_NAMES[tipo] || p.tipoNombre || "Propiedad";
  const comunaRaw = String(p.comuna || "").trim();
  const comuna = COMUNA_CANON[fold(comunaRaw)] || comunaRaw;
  const region = regionOf(comuna, p.region);
  const opsArr = (p.operaciones || []).filter((o) => o && /^(venta|arriendo)$/i.test(o.operacion));
  const opOf = (name: string) => opsArr.find((o) => o.operacion.toLowerCase() === name);
  const ops: Operation[] = [];
  if (opOf("arriendo")) ops.push("Arriendo");
  if (opOf("venta")) ops.push("Venta");
  if (!ops.length) ops.push("Venta");
  const isSale = ops.includes("Venta");
  const primary: Operation = isSale ? "Venta" : "Arriendo";
  const conv = opPrice(opOf(primary.toLowerCase()), ctx);

  const chars = Array.isArray(p.caracteristicas) ? p.caracteristicas : [];
  const desc = stripExactAddress(String(p.descripcion || "").replace(/\r/g, "").trim(), p.direccion);
  // Campos estructurados de Asset primero; lo que falte se completa desde la descripción.
  const tx: TextFacts = extractFacts(desc, type);
  const cf = charFacts(chars);
  const fromText: FactKey[] = [];
  function pick<K extends keyof TextFacts>(k: K, ...vals: (TextFacts[K] | number | string | boolean | null | undefined)[]) {
    for (const v of vals) if (v != null && v !== "") return v;
    const t = tx[k];
    if (t != null) {
      fromText.push(k);
      return t;
    }
    return null;
  }
  const numPick = <K extends keyof TextFacts>(k: K, ...vals: (number | null | undefined)[]): number | null => {
    const v = pick(k, ...vals);
    return typeof v === "number" ? v : null;
  };
  const strPick = <K extends keyof TextFacts>(k: K, ...vals: (string | null | undefined)[]): string | null => {
    const v = pick(k, ...vals);
    return typeof v === "string" ? v : null;
  };
  const pos = (v: unknown): number | null => (typeof v === "number" && v > 0 ? v : null);
  // Superficies: Asset publica dos cifras. En casas, parcelas y sitios son
  // construida / terreno; en departamentos y oficinas, útil / total.
  const land = LAND_TYPES.includes(tipo);
  const u = areaVal(pos(p.superficieUtil)),
    t = areaVal(pos(p.superficieTotal));
  const hasArea = u != null || t != null;
  const areaPick = (k: "areaUtil" | "areaTotal" | "areaCons" | "areaTerr", v: number | null) => (hasArea ? (v ?? null) : numPick(k, v));
  const areas: PropertyAreas = land
    ? { util: null, total: null, cons: areaPick("areaCons", u), terr: areaPick("areaTerr", t) }
    : { util: areaPick("areaUtil", u), total: areaPick("areaTotal", t), cons: null, terr: null };
  if (!hasArea && !land && areas.util == null && areas.total == null) {
    // Sin cifras en Asset: lo que diga el texto (incluye "construidos"/"terreno").
    areas.cons = numPick("areaCons", null);
    areas.terr = numPick("areaTerr", null);
  }
  const amenities: string[] = [];
  chars.forEach((c) => {
    if (c && c.valor === true && c.nombre && !amenities.includes(c.nombre)) amenities.push(c.nombre);
  });
  if (p.amoblado === true && !amenities.some((a) => /^amoblad/i.test(a))) amenities.unshift("Amoblado");
  const detalles: Record<string, string> = {};
  chars.forEach((c) => {
    if (c && c.nombre && c.valor != null && c.valor !== "" && typeof c.valor !== "boolean") detalles[c.nombre] = String(c.valor);
  });
  const hasBodega = amenities.some((a) => /^bodega/i.test(a));
  const storagePicked = pick("storage", pos(p.bodegas), cf.storage);
  const facts: PropertyFacts = {
    parking: numPick("parking", pos(p.estacionamientos), cf.parking),
    storage:
      typeof storagePicked === "number" || typeof storagePicked === "boolean" ? storagePicked : hasBodega ? true : null,
    privados: cf.privados ?? null,
    floor: land ? null : numPick("floor", cf.floor),
    orientation: strPick("orientation", cf.orientation),
    gastosComunes: strPick(
      "gastosComunes",
      pos(p.gastosComunes) ? "$" + Math.round(p.gastosComunes ?? 0).toLocaleString("es-CL") : null,
    ),
    year: numPick("year", cf.year),
  };
  const beds = numPick("beds", typeof p.dormitorios === "number" ? p.dormitorios : null);
  const baths = numPick("baths", typeof p.banos === "number" ? p.banos : null);

  // Video: enlace de YouTube en la descripción o en las características; si
  // Asset no trae ninguno, se conserva el recorrido que ya tenía la ficha.
  let video = youtubeId(desc) || chars.map((c) => youtubeId(c && c.valor)).find(Boolean) || null;
  if (video && GENERIC_VIDEOS.includes(video)) video = null;
  let videoVertical: boolean | undefined;
  if (!video && prev && prev.video) {
    video = prev.video;
    videoVertical = prev.videoVertical;
  } else if (video && prev && prev.video === video) videoVertical = prev.videoVertical;

  const c = p.contacto || null;
  const agent: PropertyAgent | null =
    c && c.nombre
      ? {
          // En Asset los corredores se llaman "Nombre Apellido Living".
          name: c.nombre.trim().replace(/\s+Living$/i, ""),
          img:
            ctx.photos[personKey(c.nombre)] ||
            (prev && prev.agent && personKey(prev.agent.name) === personKey(c.nombre) ? prev.agent.img : null) ||
            null,
          phone: phoneFmt(c.telefono || c.whatsapp),
          email: c.email || null,
          whatsapp: waDigits(c.whatsapp || c.telefono),
        }
      : prev
        ? prev.agent
        : null;

  const imgs =
    Array.isArray(p.fotos) && p.fotos.length
      ? p.fotos.filter(Boolean)
      : prev && prev.imgs && prev.imgs.length
        ? prev.imgs
        : p.portada
          ? [p.portada]
          : [];
  // Sector: la calle sin numeración (Asset entrega la dirección exacta, que no se publica).
  const street = String(p.direccion || "")
    .split(",")[0]
    .replace(/\s*(?:#|n[°º.]|\bnro\.?\b)?\s*\d[\d\s./-]*$/i, "")
    .trim();
  const round = (v: number | null | undefined) => (v == null ? null : Math.round(v));
  // Ubicación: el sector se calcula con la posición exacta y luego ésta se
  // reemplaza por una aproximada (ver fuzzCoords). La exacta no se guarda.
  // La calle (aunque venga sin número) tampoco se publica: sólo el barrio.
  const exact = p.ubicacion && typeof p.ubicacion.lat === "number" && typeof p.ubicacion.lng === "number" ? p.ubicacion : null;
  const rawId = idOf(p.codigo);
  const sc = sectorOf({
    id: "exact|" + rawId,
    comuna,
    sector: street,
    title: p.titulo || "",
    lat: exact ? exact.lat : null,
    lng: exact ? exact.lng : null,
  });
  const geo = exact ? fuzzCoords(rawId, exact.lat, exact.lng) : null;
  const sectorId = (sc ? sc.id : null) || (prev ? prev.sectorId : null) || null;

  const entry: Property = {
    id: publicIdOf(p.codigo),
    code: String(p.codigo || ""),
    title: type + (comuna ? " en " + comuna : ""),
    headline: stripStreetNumbers(stripExactAddress(p.titulo || "", p.direccion)) || null, // título del aviso en Asset
    subtitle: (comuna ? comuna + ", " : "") + regionFull(region),
    type,
    op: primary,
    ops,
    price: primary === "Venta" || !conv[0] ? conv[1] : conv[1] + " / mes",
    priceNum: conv[0],
    currency: "UF",
    curr: "UF",
    priceCLP: conv[2],
    beds,
    baths,
    // areaCons / areaTerr: superficie principal y de terreno que usan las
    // tarjetas, filtros y Match. En departamentos la principal es la útil.
    areaCons: round(areas.cons ?? areas.util ?? (areas.terr == null ? areas.total : null)),
    areaTerr: round(areas.terr),
    areas,
    facts,
    fromText,
    video: video || null, // id de YouTube del recorrido (null = aún sin video)
    comuna,
    region,
    sector: (sc && sc.name) || (prev ? prev.sector : "") || "",
    lat: geo ? geo.lat : prev ? prev.lat : null,
    lng: geo ? geo.lng : prev ? prev.lng : null,
    geoRef: true, // coordenadas ya aproximadas (no exactas)
    imgs,
    agent,
    amenities,
    detalles,
    desc: stripStreetNumbers(desc) || (prev && prev.desc) || "no disponible",
    tag: p.destacada ? "Destacada" : null,
    updated: p.actualizada || null,
  };
  if (videoVertical !== undefined) entry.videoVertical = videoVertical;
  if (sectorId) entry.sectorId = sectorId;
  if (prev && prev.legacyId != null) entry.legacyId = prev.legacyId;
  if (isSale && opOf("arriendo")) {
    const rconv = opPrice(opOf("arriendo"), ctx);
    entry.priceRent = rconv[0] ? rconv[1] + " / mes" : rconv[1];
    entry.priceRentNum = rconv[0];
    entry.currencyRent = "UF";
  }
  return entry;
}
