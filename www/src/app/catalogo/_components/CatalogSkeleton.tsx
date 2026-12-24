import { PropertyGridSkeleton } from "@/components/property/PropertyCardSkeleton";

/**
 * Estado de carga del catálogo (mientras se leen los filtros de la URL).
 * Misma estructura que <CatalogClient>, para que no haya saltos.
 */
export function CatalogSkeleton() {
  return (
    <div className="grid min-h-screen grid-cols-[280px_1fr] pt-[72px] max-[900px]:grid-cols-1">
      <div aria-hidden="true" className="sticky top-[72px] h-[calc(100vh-72px)] border-r border-ivory-2 bg-white px-6 py-7 max-[900px]:hidden">
        <div className="border-b border-ivory-2 px-[22px] pt-6 pb-5">
          <span className="font-display text-[22px] font-medium text-ink">Filtros</span>
        </div>
        <div className="space-y-5 px-[22px] pt-6">
          {[60, 100, 80, 100, 70].map((w, i) => (
            <div key={i}>
              <div className="mb-3 h-[10px] w-[40%] bg-[#ebe7df]" />
              <div className="h-9 bg-ivory" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
      </div>
      <div className="min-w-0 px-10 py-9 max-[900px]:px-5 max-[900px]:py-6">
        <div className="mb-6 min-h-[50px]" aria-hidden="true">
          <div className="h-[26px] w-[200px] bg-[#ebe7df]" />
          <div className="mt-2 h-3 w-[140px] bg-[#ebe7df]" />
        </div>
        <PropertyGridSkeleton count={12} />
      </div>
    </div>
  );
}
