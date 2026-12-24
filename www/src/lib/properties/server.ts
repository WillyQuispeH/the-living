// Catálogo de propiedades. SÓLO SERVIDOR: punto único de lectura.
//  - Con ASSET_SECRET_KEY: lo publicado en Asset, renovado cada 5 minutos.
//  - Si Asset falla: la última lista buena; si no hay ninguna, el respaldo (catalog.json).
//  - Sin llave, o sin propiedades publicadas en Asset: el respaldo.
// Las páginas usan `revalidate = 300`: entre ambos, un cambio tarda como máximo unos 10 minutos.
// Documentación de la API: https://api-asset.portalfirma.cl/v1/publico/docs
import "server-only";
import type { Property } from "@/types/property";
import { agentPhotos, buildEntry, publicIdOf, toAssetListPage, toAssetProperty, ufRateFrom, type AssetProperty } from "./asset-build";
import { findEntry } from "./catalog";
import { getFallbackCatalog } from "./fallback";

const API = "https://api-asset.portalfirma.cl/v1/publico";
const TTL_MS = 5 * 60_000;
/** Tras un error se reintenta antes. */
const RETRY_MS = 60_000;
const PAGE_SIZE = 50;
/** Fichas en paralelo (Asset admite 600 consultas por minuto). */
const CONCURRENCY = 6;

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** JSON de Asset, o `null` si responde 404. Ante un 429 espera lo que pida Asset y reintenta una vez. */
async function assetGet(path: string, retry = true): Promise<unknown> {
  const res = await fetch(API + path, {
    headers: { "X-Api-Key": process.env.ASSET_SECRET_KEY ?? "" },
    signal: AbortSignal.timeout(15_000),
    next: { revalidate: 300 },
  });
  if (res.status === 429 && retry) {
    await sleep(Math.min(Number(res.headers.get("retry-after")) || 5, 30) * 1000);
    return assetGet(path, false);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Asset respondió ${res.status} en ${path}`);
  return res.json();
}

async function fetchList(): Promise<AssetProperty[]> {
  const page = async (n: number) =>
    toAssetListPage(await assetGet(`/propiedades?porPagina=${PAGE_SIZE}&orden=recientes&pagina=${n}`));
  const first = await page(1);
  if (first.total === undefined) throw new Error("Asset devolvió un listado con un formato inesperado");
  const byCode = new Map(first.datos.map((p) => [p.codigo, p]));
  for (let n = 2; n <= (first.paginas ?? 1); n++) (await page(n)).datos.forEach((p) => byCode.set(p.codigo, p));
  // Una lista a medias ocultaría propiedades vigentes: mejor conservar la anterior.
  if (byCode.size < first.total) throw new Error(`Listado de Asset incompleto (${byCode.size} de ${first.total})`);
  return [...byCode.values()];
}

/** Fichas completas ya leídas: sólo se vuelven a pedir cuando cambia `actualizada`. */
let details = new Map<string, { version: string | undefined; entry: Property }>();

async function loadFromAsset(): Promise<Property[]> {
  const list = await fetchList();
  if (!list.length) return [];

  const base = getFallbackCatalog();
  const ctx = { uf: ufRateFrom(base), photos: agentPhotos(base) };
  const next: typeof details = new Map();
  const out: (Property | null)[] = new Array(list.length).fill(null);
  let failed = 0;

  const queue = list.entries();
  const worker = async () => {
    for (const [i, item] of queue) {
      const known = details.get(item.codigo);
      if (known && item.actualizada && known.version === item.actualizada) {
        next.set(item.codigo, known);
        out[i] = known.entry;
        continue;
      }
      const prev = known?.entry ?? findEntry(base, publicIdOf(item.codigo));
      try {
        const raw = await assetGet(`/propiedades/${encodeURIComponent(item.codigo)}`);
        if (raw === null) continue; // Retirada entre el listado y la ficha.
        const full = toAssetProperty(raw);
        if (!full) throw new Error("ficha con un formato inesperado");
        const entry = buildEntry(full, ctx, prev);
        next.set(item.codigo, { version: full.actualizada, entry });
        out[i] = entry;
      } catch (err) {
        // Sin ficha: la versión anterior o el resumen del listado, hasta la próxima lectura.
        if (!failed++) console.error(`[catalogo] No se pudo leer la ficha ${item.codigo}:`, err);
        if (known) next.set(item.codigo, known);
        out[i] = known?.entry ?? { ...buildEntry(item, ctx, prev), partial: true };
      }
    }
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  details = next;
  const published = out.filter((p): p is Property => p !== null);
  // Sin fotos no se muestran (el sitio les pondría fotos de stock). Aparecen solas al subirlas en Asset.
  const entries = published.filter((p) => p.imgs.length > 0);
  const notes = [
    published.length > entries.length && `${published.length - entries.length} ocultas por no tener fotos`,
    failed && `${failed} fichas con error`,
  ].filter(Boolean);
  console.info(`[catalogo] ${entries.length} propiedades desde Asset${notes.length ? ` (${notes.join(", ")})` : ""}.`);
  return entries;
}

let current: { list: Property[]; expires: number; live: boolean } | null = null;
let loading: Promise<Property[]> | null = null;

async function refresh(): Promise<Property[]> {
  let list: Property[] = [];
  let ttl = TTL_MS;
  let live = false;
  try {
    list = await loadFromAsset();
    live = list.length > 0;
    if (!live) console.warn("[catalogo] Asset no tiene propiedades publicadas: se usa el respaldo.");
  } catch (err) {
    ttl = RETRY_MS;
    if (current?.live) ({ list, live } = current);
    console.error(`[catalogo] Asset no disponible: se usa ${live ? "la última lista buena" : "el respaldo"}.`, err);
  }
  if (!live) list = getFallbackCatalog();
  current = { list, live, expires: Date.now() + ttl };
  return list;
}

/** Propiedades vigentes. Nunca falla. */
export async function getCatalog(): Promise<Property[]> {
  if (!process.env.ASSET_SECRET_KEY) return getFallbackCatalog();
  if (current && Date.now() < current.expires) return current.list;
  loading ??= refresh().finally(() => {
    loading = null;
  });
  return loading;
}
