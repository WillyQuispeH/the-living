import { Fragment, type ReactNode } from "react";

interface PropertySpecsProps {
  beds: number | null;
  baths: number | null;
  areaCons: number | null;
  areaTerr: number | null;
  className?: string;
}

/** Fila de datos de la tarjeta del catálogo: 🛏 4 · 🚿 3 · 📐 280 m² · 🌿 900 m². */
export function PropertySpecs({ beds, baths, areaCons, areaTerr, className = "" }: PropertySpecsProps) {
  const items: { icon: string; value: ReactNode; label: string }[] = [];
  if (beds != null) items.push({ icon: "🛏", value: beds, label: beds === 1 ? "dormitorio" : "dormitorios" });
  if (baths != null) items.push({ icon: "🚿", value: baths, label: baths === 1 ? "baño" : "baños" });
  // El original usaba `&&`: 0 m² no se muestra.
  if (areaCons) items.push({ icon: "📐", value: <>{areaCons} m²</>, label: "construidos" });
  if (areaTerr) items.push({ icon: "🌿", value: <>{areaTerr} m²</>, label: "de terreno" });
  if (!items.length) return null;

  return (
    <div className={`flex flex-wrap items-center gap-[10px] font-sans text-[12.5px] text-muted ${className}`}>
      {items.map((it, i) => (
        <Fragment key={it.icon}>
          {i > 0 && (
            <span aria-hidden="true" className="opacity-30">
              ·
            </span>
          )}
          <span className="inline-flex items-center gap-[5px]">
            <span aria-hidden="true" className="text-[14.5px]">
              {it.icon}
            </span>
            {it.value}
            <span className="sr-only"> {it.label}</span>
          </span>
        </Fragment>
      ))}
    </div>
  );
}
