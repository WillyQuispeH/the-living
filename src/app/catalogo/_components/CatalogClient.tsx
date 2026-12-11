"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Property } from "@/types/property";
import { applyFilters, PER_PAGE_GRID, PER_PAGE_MAP, defaultFilters } from "@/lib/properties/filters";
import { useCatalogList } from "@/stores/catalog";
import { useFilterState, useFilters } from "@/stores/filters";
import { PropertyCard } from "@/components/property/PropertyCard";
import { PROPS_GRID_CLASS, PROPS_LIST_CLASS } from "@/components/property/PropertyCardSkeleton";
import { activeChips, type ActiveChip } from "./chips";
import { CatalogMapView } from "./CatalogMapView";
import { CatalogSkeleton } from "./CatalogSkeleton";
import { FilterSidebar } from "./FilterSidebar";
import { Pagination } from "./Pagination";
import { ResultsBar, type CatalogLayout } from "./ResultsBar";
import { useCatalogUrlSync } from "./useCatalogUrlSync";

const SCROLL_KEY = "catalogScroll";
const DRAWER_QUERY = "(max-width: 900px)";

function subscribeDrawer(cb: () => void) {
  const mq = window.matchMedia(DRAWER_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}
/** ¿Pantalla ≤900px? (el panel de filtros pasa a ser un drawer). */
const useIsDrawer = () =>
  useSyncExternalStore(
    subscribeDrawer,
    () => window.matchMedia(DRAWER_QUERY).matches,
    () => false,
  );

const smooth = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";

/**
 * Catálogo (legacy/js/Catalogo.js App): filtros ↔ URL, lista sincronizada con
 * Asset, grilla / lista / mapa, orden, chips y paginación.
 */
export function CatalogClient({ properties }: { properties: Property[] }) {
  const ready = useCatalogUrlSync();
  const list = useCatalogList(properties);
  const filters = useFilterState();
  const [layout, setLayout] = useState<Exclude<CatalogLayout, "map">>("grid");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const drawer = useIsDrawer();
  const view: CatalogLayout = filters.view === "mapa" ? "map" : layout;

  const rows = useMemo(() => applyFilters(filters, list), [filters, list]);
  const comunas = useMemo(
    () => [...new Set(list.map((p) => p.comuna).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")),
    [list],
  );
  const chips = useMemo(() => activeChips(filters), [filters]);

  // Página: vuelve a 1 cuando cambian filtros, orden o vista.
  const pageKey = useMemo(() => JSON.stringify(filters) + "|" + view, [filters, view]);
  const [pageState, setPageState] = useState({ key: pageKey, page: 1 });
  const perPage = view === "map" ? PER_PAGE_MAP : PER_PAGE_GRID;
  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const page = pageState.key === pageKey ? Math.min(pageState.page, totalPages) : 1;
  const items = rows.slice((page - 1) * perPage, page * perPage);
  const from = items.length ? (page - 1) * perPage + 1 : 0;
  const to = (page - 1) * perPage + items.length;

  // Posición de scroll al volver desde una ficha (como el original, por sesión).
  useEffect(() => {
    if (!ready) return;
    try {
      const saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY) || "null") as { href: string; y: number } | null;
      if (saved && saved.href === location.pathname + location.search) window.scrollTo(0, saved.y);
    } catch {
      /* sessionStorage no disponible */
    }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        try {
          sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ href: location.pathname + location.search, y: window.scrollY }));
        } catch {
          /* cuota */
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, [ready]);

  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  const onLayout = (l: CatalogLayout) => {
    if (l === "map") useFilters.getState().setView("mapa");
    else {
      setLayout(l);
      useFilters.getState().setView("grid");
    }
  };
  const onRemoveChip = (c: ActiveChip) => useFilters.getState().set(c.patch(useFilters.getState()));
  const clearFilters = () => {
    const { view: v, sort } = useFilters.getState();
    useFilters.getState().set({ ...defaultFilters(), view: v, sort });
  };
  const onPage = (n: number) => {
    setPageState({ key: pageKey, page: n });
    window.scrollTo({ top: 0, behavior: smooth() });
  };

  if (!ready) return <CatalogSkeleton />;

  return (
    <>
      <h1 className="sr-only">Catálogo de propiedades</h1>
      <div
        aria-hidden="true"
        onClick={closeSidebar}
        className={`fixed inset-0 z-[1400] hidden bg-black/45 transition-opacity duration-[250ms] max-[900px]:block ${
          sidebarOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
      <div className="grid min-h-screen grid-cols-[280px_1fr] pt-[72px] max-[900px]:grid-cols-1">
        <FilterSidebar total={rows.length} comunas={comunas} open={sidebarOpen} drawer={drawer} onClose={closeSidebar} />
        <section aria-label="Resultados" className="min-w-0 px-10 py-9 max-[900px]:px-5 max-[900px]:py-6">
          <ResultsBar
            total={rows.length}
            from={from}
            to={to}
            chips={chips}
            onRemoveChip={onRemoveChip}
            sort={filters.sort}
            onSort={(s) => useFilters.getState().setSort(s)}
            layout={view}
            onLayout={onLayout}
          />
          {view === "map" ? (
            <CatalogMapView items={items} prefer={filters.op} sectores={filters.sectores} />
          ) : items.length === 0 ? (
            <div className="px-5 py-20 text-center text-muted">
              <p className="mb-3 font-display text-[28px] font-medium">No encontramos propiedades con esos filtros</p>
              <p className="mb-[18px] font-sans text-[13.5px]">Prueba ampliando los criterios de búsqueda.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="cursor-pointer border border-gold bg-transparent px-[22px] py-[10px] font-sans text-[12.5px] tracking-[0.14em] text-gold uppercase transition-colors hover:bg-gold hover:text-coal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className={view === "grid" ? PROPS_GRID_CLASS : PROPS_LIST_CLASS}>
              {items.map((p, i) => (
                <PropertyCard
                  key={p.id}
                  property={p}
                  prefer={filters.op}
                  variant={view}
                  priority={i < 3}
                  delay={Math.min(i, 8) * 0.04}
                />
              ))}
            </div>
          )}
          {view !== "map" && <Pagination page={page} total={totalPages} onChange={onPage} />}
        </section>
      </div>
      <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        aria-controls="catalog-filters"
        aria-expanded={sidebarOpen}
        className="fixed bottom-5 left-1/2 z-[1200] hidden -translate-x-1/2 items-center gap-2 rounded-[28px] bg-coal px-[22px] py-3 font-sans text-[12.5px] font-semibold tracking-[0.14em] text-gold uppercase shadow-[0_10px_30px_rgba(0,0,0,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold max-[900px]:flex"
      >
        <span aria-hidden="true">⊞</span> Filtrar
        {chips.length > 0 && (
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-[10px] bg-gold px-1.5 text-[12px] font-bold text-coal">
            <span className="sr-only">(</span>
            {chips.length}
            <span className="sr-only"> activos)</span>
          </span>
        )}
      </button>
    </>
  );
}
