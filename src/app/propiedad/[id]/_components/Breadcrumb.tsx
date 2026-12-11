"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { routes } from "@/lib/site";
import type { PropertyVM } from "./view-model";

// (Igual que comunaSlug de lib/properties/filters, que arrastra el catálogo completo.)
const comunaSlug = (c: string) => c.toLowerCase().replace(/\s+/g, "-");

const SEP = "text-ivory-2";

/** Miga de pan + «Volver al catálogo» (vuelve atrás si hay historial). */
export function Breadcrumb({ p }: { p: PropertyVM }) {
  const router = useRouter();
  return (
    <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-8 pt-[90px] pb-[18px] max-[760px]:px-[18px] max-[760px]:pt-20">
      <nav aria-label="Miga de pan">
        <ol className="m-0 flex list-none flex-wrap items-center gap-2.5 p-0 text-[12px] tracking-[0.1em] text-muted uppercase max-[520px]:gap-1.5 max-[520px]:text-[11px]">
          <li>
            <Link href={routes.home} className="transition-colors duration-200 hover:text-gold">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true" className={SEP}>
            →
          </li>
          <li>
            <Link href={routes.catalogo} className="transition-colors duration-200 hover:text-gold">
              Catálogo
            </Link>
          </li>
          <li aria-hidden="true" className={SEP}>
            →
          </li>
          {p.comuna && (
            <>
              <li className="max-[520px]:hidden">
                <Link
                  href={`${routes.catalogo}?comuna=${encodeURIComponent(comunaSlug(p.comuna))}&operacion=todas`}
                  className="transition-colors duration-200 hover:text-gold"
                >
                  {p.comuna}
                </Link>
              </li>
              <li aria-hidden="true" className={`${SEP} max-[520px]:hidden`}>
                →
              </li>
            </>
          )}
          {p.barrio && (
            <>
              <li className="max-[520px]:hidden">
                <Link
                  href={`${routes.catalogo}?sector=${encodeURIComponent(p.barrio.id)}&operacion=todas`}
                  className="transition-colors duration-200 hover:text-gold"
                >
                  {p.barrio.name}
                </Link>
              </li>
              <li aria-hidden="true" className={`${SEP} max-[520px]:hidden`}>
                →
              </li>
            </>
          )}
          <li aria-current="page" className="font-semibold text-ink">
            {p.title}
          </li>
        </ol>
      </nav>
      <Link
        href={routes.catalogo}
        onClick={(e) => {
          if (window.history.length > 1) {
            e.preventDefault();
            router.back();
          }
        }}
        className="border-b border-transparent py-1 text-[12px] font-semibold tracking-[0.14em] text-gold uppercase transition-colors duration-200 hover:border-gold"
      >
        ← Volver al catálogo
      </Link>
    </div>
  );
}
