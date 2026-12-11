// asset-api.ts — Sincronización EN VIVO con Asset (PortalFirma). SÓLO CLIENTE.
//
// Usa fetch + localStorage: importarlo únicamente desde componentes o stores
// "use client" (p. ej. stores/catalog.ts). Todas las funciones comprueban
// `typeof window` y, en el servidor, devuelven el catálogo base sin tocar la red.
//
// Documentación: https://api-asset.portalfirma.cl/v1/publico/docs
// En cada visita se consulta el listado de Asset directamente desde el
// navegador con la llave PÚBLICA (pk_live_…, env NEXT_PUBLIC_ASSET_PUBLIC_KEY),
// que está hecha para ir en la web: Asset sólo la acepta desde los dominios
// autorizados en Configuración › Integraciones › Sitio web. La llave SECRETA
// (sk_live_…) nunca llega al navegador.
// Propiedades nuevas o modificadas en Asset se descargan; las retiradas se
// ocultan. Si Asset no responde, se usa el catálogo base tal cual.

import type { Property } from "@/types/property";
import { findEntry, isValidPropertyId } from "./catalog";
import { normalizeProperty, isRecord } from "./normalize";
import {
  agentPhotos,
  buildEntry,
  idOf,
  publicIdOf,
  toAssetListPage,
  toAssetProperty,
  ufRateFrom,
  type AssetProperty,
  type BuildContext,
} from "./asset-build";

export const ASSET_BASE = "https://api-asset.portalfirma.cl/v1/publico";
/** Igual que ASSET_BASE (nombre del sitio anterior). */
export const BASE_URL = ASSET_BASE;
/** Re-consultar el listado cada 10 min. */
export const LIVE_TTL = 10 * 60 * 1000;
/** Caché local de la sincronización con Asset (v2: coordenadas aproximadas). */
export const LIVE_LS = "tl_asset_v2";
/** Caché antigua con coordenadas EXACTAS: se borra siempre. */
export const LIVE_LS_OLD = "tl_asset_v1";
/** Fichas nuevas o cambiadas máx. por visita. */
export const LIVE_MAX_NEW = 25;
/** Valor del dólar en pesos para convertir precios en USD (el sitio anterior usaba 950 si no tenía otro). */
export const DEFAULT_USD = 950;

const isBrowser = () => typeof window !== "undefined";

// Caché antigua con coordenadas exactas: se elimina apenas se carga el módulo.
if (isBrowser()) {
  try {
    localStorage.removeItem(LIVE_LS_OLD);
  } catch {
    /* modo privado */
  }
}

/** Llave pública de Asset (vacía = sin sincronización en vivo). */
export function assetKey(): string {
  return process.env.NEXT_PUBLIC_ASSET_PUBLIC_KEY || "";
}

async function assetGet(path: string): Promise<unknown> {
  const key = assetKey();
  if (!key) throw new Error("ASSET_SIN_LLAVE");
  // La llave pública puede ir en la dirección (?key=): así el navegador no
  // necesita una consulta previa CORS por cada llamada.
  const url = ASSET_BASE + path + (path.indexOf("?") >= 0 ? "&" : "?") + "key=" + encodeURIComponent(key);
  const res = await fetch(url);
  if (!res.ok) throw new Error("ASSET_" + res.status);
  return res.json() as Promise<unknown>;
}

/**
 * Listado resumido de todas las propiedades publicadas (máx. 40 páginas de 50).
 * `complete=false` si alguna página falló: en ese caso no se ocultan
 * propiedades del catálogo local, sólo se agregan o actualizan.
 */
export async function fetchLiveList(): Promise<{ items: AssetProperty[]; complete: boolean }> {
  const page = async (p: number) => toAssetListPage(await assetGet("/propiedades?porPagina=50&orden=recientes&pagina=" + p));
  const first = await page(1);
  const items = first.datos;
  if (!items.length) return { items: [], complete: false };
  const total = Math.min(first.paginas || 1, 40);
  let complete = true;
  const rest: Promise<AssetProperty[]>[] = [];
  for (let p = 2; p <= total; p++)
    rest.push(
      page(p)
        .then((d) => d.datos)
        .catch(() => {
          complete = false;
          return [];
        }),
    );
  const seen: Record<string, 1> = {};
  items.forEach((it) => (seen[it.codigo] = 1));
  (await Promise.all(rest)).forEach((list) =>
    list.forEach((it) => {
      if (!seen[it.codigo]) {
        seen[it.codigo] = 1;
        items.push(it);
      }
    }),
  );
  if (typeof first.total === "number" && items.length < first.total) complete = false;
  return { items, complete };
}

/** Ficha completa de una propiedad (null si no responde). */
export async function fetchLiveEntry(codigo: string): Promise<AssetProperty | null> {
  try {
    return toAssetProperty(await assetGet("/propiedades/" + encodeURIComponent(codigo)));
  } catch {
    return null;
  }
}

// ── Caché local ─────────────────────────────────────────────
interface LiveCache {
  t: number;
  ids: number[];
  entries: Record<string, Property>;
  complete: boolean;
}

function readCache(): LiveCache | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(LIVE_LS) || "null");
    if (!isRecord(raw) || !Array.isArray(raw.ids) || typeof raw.t !== "number") return null;
    // Sólo ids numéricos (la caché del sitio anterior podía tener códigos con letras).
    if (!raw.ids.every((id) => typeof id === "number")) return null;
    const entries: Record<string, Property> = {};
    if (isRecord(raw.entries)) {
      for (const [k, v] of Object.entries(raw.entries)) {
        const p = normalizeProperty(v);
        if (p && String(p.id) === k) entries[k] = p;
      }
    }
    return { t: raw.t, ids: raw.ids as number[], entries, complete: raw.complete !== false };
  } catch {
    return null;
  }
}

function writeCache(c: LiveCache) {
  try {
    localStorage.setItem(LIVE_LS, JSON.stringify(c));
  } catch {
    /* cuota llena o modo privado */
  }
}

/** Borra la caché de la sincronización (p. ej. para depurar). */
export function clearLiveCache() {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(LIVE_LS);
  } catch {
    /* nada */
  }
}

function whenIdle(fn: () => void) {
  const run = () => {
    if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(fn, { timeout: 4000 });
    else setTimeout(fn, 1500);
  };
  if (document.readyState === "complete") run();
  else window.addEventListener("load", run, { once: true });
}

export interface LiveMergeOptions {
  /** Fuerza la consulta a Asset aunque haya caché (lo usa el refresco en segundo plano). */
  background?: boolean;
  /**
   * Se llama con la lista nueva cuando termina un refresco en segundo plano
   * (caché vencida). El sitio anterior sólo la guardaba para la próxima vista.
   */
  onRefresh?: (list: Property[]) => void;
  /** Valor de la UF del día, si se conoce. */
  uf?: number;
  /** Valor del dólar, si se conoce. */
  usd?: number;
}

/**
 * Mezcla el catálogo base con lo publicado en Asset (o con la caché local, si
 * es reciente). Nunca falla: ante cualquier error devuelve `base`.
 */
export async function liveMerge(base: Property[], opts: LiveMergeOptions = {}): Promise<Property[]> {
  if (!isBrowser()) return base;
  try {
    if (!assetKey()) return base;
    const cache = readCache();
    const entries: Record<string, Property> = cache?.entries || {};
    let ids: number[];
    let complete = true;
    const stale = !(cache && Date.now() - cache.t < LIVE_TTL);
    if (cache && !opts.background) {
      // Hay una sincronización previa: se usa de inmediato (sin esperar la red)
      // y, si ya venció, se refresca en segundo plano para la próxima vista.
      ids = cache.ids;
      complete = cache.complete;
      if (stale)
        whenIdle(() => {
          void liveMerge(base, { ...opts, background: true }).then((list) => opts.onRefresh?.(list));
        });
    } else {
      const live = await fetchLiveList();
      if (!live.items.length) return base;
      complete = live.complete;
      ids = live.items.map((it) => publicIdOf(it.codigo));
      const byId: Record<string, Property> = {};
      base.forEach((e) => (byId[e.id] = e));
      // Fichas nuevas o modificadas en Asset desde que se generó el catálogo
      // (o que sólo se conocen por el resumen del listado: `partial`).
      const changed = live.items.filter((it) => {
        const id = publicIdOf(it.codigo);
        const known = entries[id] || byId[id];
        return !known || known.partial || (it.actualizada && known.updated !== it.actualizada);
      });
      if (changed.length) {
        const ctx: BuildContext = { uf: ufRateFrom(base, opts.uf), usd: opts.usd || DEFAULT_USD, photos: agentPhotos(base) };
        const need = changed.slice(0, LIVE_MAX_NEW);
        const fetched = await Promise.all(need.map((it) => fetchLiveEntry(it.codigo)));
        changed.forEach((it, i) => {
          const id = publicIdOf(it.codigo);
          const prev = entries[id] || byId[id];
          const p = i < need.length ? fetched[i] : null;
          // Sin ficha (no respondió, o pasó el máximo por visita): se arma con el
          // resumen del listado y queda `partial`; la ficha completa se pide al
          // abrirla (getProperty) o en la próxima sincronización.
          try {
            const e = buildEntry(p && p.codigo ? p : it, ctx, prev);
            if (!(p && p.codigo)) e.partial = true;
            entries[id] = e;
          } catch {
            /* ficha con datos inesperados: se ignora */
          }
        });
      }
      // Sólo se guardan en caché las que siguen publicadas.
      Object.keys(entries).forEach((k) => {
        if (!ids.some((id) => String(id) === k)) delete entries[k];
      });
      writeCache({ t: Date.now(), ids, entries, complete });
    }
    const byId: Record<string, Property> = {};
    base.forEach((e) => (byId[e.id] = e));
    const out: Property[] = [];
    ids.forEach((id) => {
      const e = entries[id] || byId[id];
      if (e) out.push(e);
    });
    if (!complete || out.length < Math.min(base.length / 2, 5)) {
      // Listado incompleto: sólo agregar o actualizar, sin ocultar las locales.
      const inOut: Record<string, 1> = {};
      out.forEach((e) => (inOut[e.id] = 1));
      base.forEach((e) => {
        if (!inOut[e.id]) out.push(e);
      });
    }
    const nNew = out.filter((e) => entries[e.id]).length;
    console.info(
      "[Asset] Catálogo sincronizado con Asset: " +
        out.length +
        " propiedades" +
        (nNew ? " (" + nNew + " nuevas o actualizadas en vivo)" : "") +
        ".",
    );
    return out.length ? out : base;
  } catch (e) {
    console.info("[Asset] Asset no disponible (" + (e instanceof Error ? e.message : String(e)) + ") — se usa el catálogo base.");
    return base;
  }
}

/**
 * Catálogo mezclado con Asset, memorizado por sesión. En la primera visita
 * (sin caché) se espera el feed en vivo sólo `waitMs` (2,5 s); si tarda, se
 * devuelve el catálogo base y la sincronización termina de fondo.
 */
let mergedPromise: Promise<Property[]> | null = null;
export function loadCatalogData(base: Property[], waitMs = 2500, opts: LiveMergeOptions = {}): Promise<Property[]> {
  if (!isBrowser()) return Promise.resolve(base);
  if (!mergedPromise) {
    mergedPromise = Promise.race([
      liveMerge(base, opts),
      new Promise<Property[]>((res) => setTimeout(() => res(base), waitMs)),
    ]).catch(() => base);
  }
  return mergedPromise;
}

/**
 * Ficha de una propiedad dentro de `data` (por id, id antiguo o código). Si
 * sólo se conocía el resumen del listado (`partial`), trae la ficha completa
 * de Asset. Lanza Error('API_ERROR_400') si el id no es válido y
 * Error('API_ERROR_404') si no existe.
 */
export async function getProperty(id: number | string, data: Property[], ctx?: BuildContext): Promise<Property> {
  // Ids de Asset (código) o antiguos de Convecta (número): validar antes de usar.
  if (!isValidPropertyId(id)) throw new Error("API_ERROR_400");
  let entry = findEntry(data, id);
  if (!entry) throw new Error("API_ERROR_404");
  if (entry.partial && entry.code && isBrowser()) {
    // Sólo se conocía el resumen del listado: se trae la ficha completa.
    const p = await fetchLiveEntry(entry.code);
    if (p && p.codigo) {
      try {
        const full = buildEntry(
          p,
          { uf: ctx?.uf ?? ufRateFrom(data), usd: ctx?.usd ?? DEFAULT_USD, photos: ctx?.photos ?? agentPhotos(data) },
          entry,
        );
        delete full.partial;
        entry = full;
      } catch {
        /* se queda con el resumen */
      }
    }
  }
  return entry;
}

// Para scripts de sincronización completa (relectura del catálogo).
export const _sync = { fetchLiveList, fetchLiveEntry, buildEntry, ufRateFrom, agentPhotos, idOf, publicIdOf, ASSET_BASE };
