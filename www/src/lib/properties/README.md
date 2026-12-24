# Capa de datos de propiedades

Port de `legacy/convecta-api.js`, `legacy/sectores.js` y `legacy/property-data.js`.

- **Sólo servidor**: `getCatalog()` de `@/lib/properties/server`. Punto único de lectura de las propiedades.
- **Servidor y cliente** (puro, sin datos): todo lo que exporta `@/lib/properties` (index.ts) y `@/lib/sectores`.
- **Store (cliente)**: `@/stores/filters`.

## De dónde salen los datos

1. Con `ASSET_SECRET_KEY`, el servidor lee el listado de Asset cada 5 minutos y pide la ficha completa sólo de lo nuevo o modificado.
2. Si Asset falla, se mantiene la última lista buena; si no hay ninguna, `src/data/catalog.json`.
3. Sin llave, o si Asset no tiene propiedades publicadas, también se usa `catalog.json`. Con una o más publicadas, se muestran **sólo** las de Asset.

Las propiedades sin fotos en Asset no se muestran, ni en listados ni con su enlace directo.

Las páginas usan `revalidate = 300`: un cambio en Asset tarda como máximo unos 10 minutos en verse. El navegador nunca llama a Asset; Match pide la lista a `/api/catalogo`. La llave secreta no debe llegar a un componente de cliente (`server-only` lo impide).

Tipos en `@/types/property` (`Property`, `PropertyFacts`, `FactKey`, `Broker`…). `Property.id` es siempre `number`.

## Patrón recomendado

```tsx
// app/catalogo/page.tsx (servidor)
import { getCatalog } from "@/lib/properties/server";
export const revalidate = 300;
export default async function Page() {
  return <CatalogClient properties={await getCatalog()} />;
}

// CatalogClient.tsx ("use client")
const filters = useFilterState();
const rows = useMemo(() => applyFilters(filters, properties), [filters, properties]);
```

Para que el store parta desde la URL: `useEffect(() => useFilters.getState().set(initialFilters), [initialFilters])` (o `fromParams(location.search)`). Al cambiar filtros, `router.replace(useFilters.getState().toHref())` mantiene la URL compartible.

## `@/lib/properties` (seguro para servidor)

### catalog.ts
| Export | Para qué |
|---|---|
| `findEntry(data, id)` | Igual, sobre una lista dada. |
| `isValidPropertyId(id)` | Valida el segmento `/propiedad/:id` (`^[A-Za-z0-9_-]{1,40}$`). |
| `queryProperties(opts, data)` | Filtra y ordena (opciones `ListOptions`, iguales al antiguo `listProperties`). |
| `pageProperties(opts, data)` | Igual + paginación → `{ items: Property[], totalRecords, totalPages, pageNumber, pageSize }`. |
| `listProperties(opts, data)` | Compatibilidad: igual que `pageProperties` pero `items` son `ApiItem` (para `mapApiToCard`). |
| `rankSimilar(ref, data, n=8)` | «También podría interesarte»: `[{ entry, op, score, why }]`. |
| `similarProperties(data, id, n=8, refOverride?)` | Afines de una propiedad por id. |
| `opsOf(e)`, `priceFor(e, op)`, `mainArea(e)`, `typeGroup(type)` | Operaciones, precio en UF por operación, superficie principal, grupo de tipo. |
| `getComunas(data)`, `getTypes(data)`, `priceRange(op, data)` | Facetas para armar filtros. |

### filters.ts (estado de búsqueda ↔ URL)
| Export | Para qué |
|---|---|
| `FilterState`, `defaultFilters()`, `DEFAULT_FILTERS` | Forma y valores por defecto del estado de filtros. |
| `parseFilterParams(input)` | URL (`URLSearchParams`, query string o el `searchParams` ya resuelto de Next) → `FilterState`. |
| `filtersToParams(state)` / `filtersToHref(state, path="/catalogo")` | `FilterState` → URL (sólo lo que difiere del defecto). |
| `toListOptions(state)` | `FilterState` → `ListOptions` (misma lógica del catálogo anterior). |
| `applyFilters(state, data)` | Filtra + ordena con todo el estado (incluye filtros avanzados de la portada). |
| `cardPrefer(state)` | `'sale' \| 'rent' \| null` para `mapApiToCard`. |
| `countActiveFilters(state)` | Para el badge "Filtros (n)". |
| Constantes | `PRICE_MAX`, `PRICE_MAX_RENT`, `priceCapFor(op)`, `AREA_MAX`, `AREA_TOTAL_MAX`, `YEAR_MIN/MAX`, `PER_PAGE_GRID` (12), `PER_PAGE_MAP` (60), `ALL_TYPES`, `HOME_TYPES`, `ALL_FEATURES`, `ORIENTATIONS`, `PROPERTY_STATES`, `COMUNAS_POP`, `PRICE_PRESETS`, `SORT_OPTIONS`, `DEFAULT_SORT`. |
| `featureSlug`, `comunaSlug`, `comunaFromSlug`, `typeFromParam` | Conversión de valores de la URL. |

Parámetros de URL (iguales al sitio anterior): `operacion` (venta\|arriendo\|todas; sin él = Venta, o todas si viene `comuna`), `tipo`, `comuna` (minúsculas-con-guiones), `sector` (ids), `dorm` (5 = 5+), `banos` (4 = 4+), `precioMin`, `precioMax` (UF), `sup_util_min`, `sup_util_max`, `caract`, `vista=mapa`. De la portada: `sup_tot_min`, `sup_tot_max`, `estac`, `bodegas`, `anio_min`, `anio_max`, `orientacion`, `estado`. Nuevos: `orden`, `q`, `moneda`.

### geo.ts — privacidad (crítico)
| Export | Para qué |
|---|---|
| `fuzzCoords(id, lat, lng)` | Desplaza 300–500 m en dirección fija por id y redondea a 4 decimales. **Nunca publicar coordenadas exactas.** |
| `stripStreetNumbers(text)` | Quita numeración de calles en textos ("Av. José Rabat 9380" → "Av. José Rabat"). |
| `kmBetween(a, b)` | Distancia en km (null si falta coordenada). |

### format.ts
`formatPrice(value, currency)`, `fmtUF`, `fmtCLP`, `fmtNum`, `fmtArea` (m²), `chileFloat`, `chileNum`, `areaVal`, `phoneFmt`, `waDigits`, `youtubeId`, `GENERIC_VIDEOS`, `fold`, `CURRENCIES`, `PROPERTY_TYPES`, `TYPE_NAME_TO_ID`, `typeNameToId`, `typeIdToName`.

### facts.ts
`extractFacts(desc, type)` (datos del texto del aviso), `isGardenApt(e)` («Departamento con jardín»), `normOrientation`, `textNum`, `stripListNumbers`.

### card.ts (vistas portadas tal cual)
`entryToApiItem(p) → ApiItem`, `mapApiToCard(item, { prefer }) → PropertyCard`, `demoImage(entry, offset)`, `IMG_POOL`, `idNum`.

### asset-build.ts (Asset → Property, puro)
`buildEntry(assetProperty, ctx?, prev?)`, `toAssetProperty(json)`, `toAssetListPage(json)`, `idOf`, `publicIdOf`, `ufRateFrom(base, known?)`, `agentPhotos`, `personKey`, `regionOf`, `regionFull`, `REGIONES`, `COMUNA_REGION`, `COMUNA_CANON`, tipos `AssetProperty`, `AssetListPage`, …

### normalize.ts
`normalizeProperty(raw)`, `normalizeProperties(list)`, `isRecord`.

## `@/lib/sectores` (servidor y cliente)
`DATA`, `LIST`, `BY_ID`, `COMUNAS`, `RADIUS`, `MAX_DIST`, `get(id)`, `byComuna(comuna)`, `sectorOf(entry)`, `search(q, limit=8)`, `matchesLocation(entry, comunas, sectorIds)`, `distM(...)`, `norm`, `slug`, objeto `LivingSectores`.

## `@/data/brokers`
`BROKERS`, `brokerFor(id)`, `FEATURED_PROPERTY`, `MAP_PINS`, `PROPERTY_DATA`.

## Stores (cliente)
- `@/stores/filters`: `useFilters` (estado `FilterState` + `set`, `setOp`, `setTypes`, `setComunas`, `setSectores`, `setPrice`, `setArea`, `setAreaTotal`, `setYears`, `setSort`, `setView`, `setQuery`, `toggle(key, value)`, `toggleNum(key, value)`, `reset({ all? })`, `fromParams(input)`, `toParams()`, `toHref(path?)`), `useFilterState()`, `getFilterState()`, `pickFilterState(s)`.

## Diferencias con el sitio anterior
- Ordenar por superficie (`area-desc`/`area-asc`) ahora ordena por m²; antes ordenaba por fecha/id por error.
- Los filtros `sup_tot_*`, `estac`, `bodegas`, `anio_*` y `orientacion` del buscador de la portada ahora sí filtran (`applyFilters`); antes el catálogo los ignoraba. `estado` sigue sin efecto (no hay datos).
- `similarProperties` ya no modifica la entrada del catálogo al aplicar `refOverride.op`.
- Ids: `CV-5989` (importada de Convecta) → `5989`, el mismo del sitio anterior; `PF-7010` → `7010`. Cualquier otro formato usa un número negativo estable (`publicIdOf`). El código original queda en `code`.
