import type { PropertyCardVariant } from "./PropertyCard";

// Mismas animaciones del catálogo anterior (shimmer + pulso). React 19 deduplica
// y sube este <style> al <head> gracias a `href` + `precedence`.
const SKELETON_CSS =
  "@keyframes tl-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}" +
  "@keyframes tl-skel-pulse{0%,100%{opacity:1}50%{opacity:.75}}";

/** Marcador de carga de una tarjeta (legacy/js/Catalogo.js, estado `loading`). */
export function PropertyCardSkeleton({ variant = "grid" }: { variant?: PropertyCardVariant }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-[tl-skel-pulse_1.6s_ease-in-out_infinite] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)] ${
        variant === "list" ? "grid grid-cols-[minmax(260px,46%)_1fr] max-[600px]:grid-cols-1" : ""
      }`}
    >
      <style href="tl-skeleton" precedence="default">
        {SKELETON_CSS}
      </style>
      <div className="h-[220px] animate-[tl-shimmer_1.8s_linear_infinite] bg-[linear-gradient(90deg,#ebe7df,#f3efe7,#ebe7df)] bg-[length:200%_100%]" />
      <div className="p-5">
        <div className="mb-3 h-[10px] w-[40%] bg-[#ebe7df]" />
        <div className="mb-[14px] h-[18px] w-[85%] bg-[#ebe7df]" />
        <div className="h-3 w-[60%] bg-[#ebe7df]" />
      </div>
    </div>
  );
}

/** Grilla (o lista) de marcadores de carga. */
export function PropertyGridSkeleton({ count = 12, variant = "grid" }: { count?: number; variant?: PropertyCardVariant }) {
  return (
    <div role="status" aria-label="Cargando propiedades" className={variant === "list" ? PROPS_LIST_CLASS : PROPS_GRID_CLASS}>
      {Array.from({ length: count }, (_, i) => (
        <PropertyCardSkeleton key={i} variant={variant} />
      ))}
    </div>
  );
}

/** `.props-grid-view` del original: 3 columnas, 2 bajo 1200px, 1 bajo 600px. */
export const PROPS_GRID_CLASS = "grid grid-cols-3 gap-[22px] max-[1200px]:grid-cols-2 max-[600px]:grid-cols-1";
/** `.props-list-view` del original. */
export const PROPS_LIST_CLASS = "flex flex-col gap-4";
