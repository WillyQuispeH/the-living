import Link from "next/link";
import { routes } from "@/lib/site";

/** «No encontramos esta propiedad» (estado de error de la ficha del sitio anterior). */
export function PropertyNotFound() {
  return (
    <main className="mx-auto max-w-[720px] px-8 pt-40 pb-[120px] text-center">
      <p className="mb-4 text-[12px] font-bold tracking-[0.2em] text-gold uppercase">Código no disponible</p>
      <h1 className="mb-4 font-display text-[clamp(28px,4vw,44px)] leading-[1.15] font-medium text-ink">
        No encontramos esta propiedad
      </h1>
      <p className="mb-8 text-[15.5px] leading-[1.7] text-muted">
        Puede que ya no esté publicada o que el enlace sea antiguo. Revisa nuestro catálogo actualizado — tenemos más de
        190 propiedades disponibles.
      </p>
      <Link
        href={routes.catalogo}
        className="inline-block bg-gold px-7 py-3.5 text-[12.5px] font-semibold tracking-[0.14em] text-coal uppercase transition-colors duration-200 hover:bg-gold-light"
      >
        Ver el catálogo →
      </Link>
    </main>
  );
}

/** Esqueleto mientras se busca una ficha que sólo existe en vivo. */
export function PropertySkeleton() {
  const bar =
    "bg-[linear-gradient(90deg,#1a1a18,#222220,#1a1a18)] bg-[length:200%_100%] motion-safe:animate-[tl-shimmer_1.8s_linear_infinite]";
  return (
    <main aria-busy="true" aria-label="Cargando propiedad" className="mx-auto max-w-[1380px] px-8 pt-24 pb-[60px]">
      <style>{"@keyframes tl-shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}"}</style>
      <div className={`mb-6 h-[70px] ${bar}`} />
      <div className={`h-[60vh] min-h-[520px] ${bar}`} />
    </main>
  );
}
