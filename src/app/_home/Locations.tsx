"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { defaultFilters, filtersToHref } from "@/lib/properties/filters";
import { byComuna } from "@/lib/sectores";
import { routes } from "@/lib/site";
import { useHomeCatalog } from "./HomeCatalog";
import { useInView } from "./hooks";
import { LOCATIONS } from "./content";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

/** Enlace al catálogo con todas las operaciones de una comuna o un sector. */
const hrefFor = (patch: { comunas?: string[]; sectores?: string[] }) =>
  filtersToHref({ ...defaultFilters(), op: "", ...patch }, routes.catalogo);

/** "Propiedades por Ubicación" (legacy `Locations`): 4 comunas con conteo y sectores al pasar el mouse. */
export function Locations() {
  const [ref, inView] = useInView(0.1);
  const list = useHomeCatalog();
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    list.forEach((p) => {
      const k = String(p.comuna || "").toLowerCase();
      c[k] = (c[k] || 0) + 1;
    });
    return c;
  }, [list]);

  return (
    <section
      id="ubicaciones"
      aria-labelledby="ubicaciones-title"
      className="bg-coal px-16 pt-14 pb-32 max-[901px]:px-7 max-[901px]:pt-10 max-[901px]:pb-[72px] max-[601px]:px-5 max-[601px]:pt-8 max-[601px]:pb-14"
    >
      <div className="mx-auto max-w-site">
        <div ref={ref} className="mb-16">
          <h2
            id="ubicaciones-title"
            data-parallax-heading=""
            className={`font-display text-[clamp(36px,4vw,56px)] leading-[1.1] font-medium text-white transition-all delay-100 duration-[800ms] ${
              inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
            }`}
          >
            Propiedades por Ubicación
          </h2>
        </div>
        <div className="grid grid-cols-4 gap-[2px] max-[901px]:grid-cols-2 max-[601px]:grid-cols-1">
          {LOCATIONS.map((loc, i) => {
            const sectors = byComuna(loc.name).slice(0, 6);
            const n = counts[loc.name.toLowerCase()];
            return (
              <div
                key={loc.name}
                className="group relative h-[480px] cursor-pointer overflow-hidden transition-opacity duration-[800ms]"
                style={{ opacity: inView ? 1 : 0, transitionDelay: `${i * 0.1}s` }}
              >
                <Image
                  src={loc.img}
                  alt={`Propiedades en ${loc.name}, Santiago — The Living Co.`}
                  fill
                  sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 25vw"
                  quality={75}
                  data-parallax-img=""
                  className={`object-cover transition-transform duration-[800ms] ${EASE} group-hover:scale-[1.08] group-focus-within:scale-[1.08]`}
                />
                <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(14,13,11,0.75)_0%,rgba(14,13,11,0.1)_60%)] group-hover:bg-[rgba(14,13,11,0.55)] group-hover:bg-none group-focus-within:bg-[rgba(14,13,11,0.55)] group-focus-within:bg-none" />
                {/* Toda la tarjeta lleva al catálogo de la comuna. */}
                <Link
                  href={hrefFor({ comunas: [loc.name] })}
                  aria-label={`Ver propiedades en ${loc.name}`}
                  className="absolute inset-0 z-[1] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] p-7">
                  <h3 className="mb-2 font-display text-[26px] font-medium text-white">{loc.name}</h3>
                  <p
                    className={`mb-0 max-h-0 overflow-hidden font-sans text-[12.5px] leading-[1.5] text-white/70 transition-[max-height] duration-[400ms] ${EASE} group-focus-within:mb-3 group-focus-within:max-h-[4em] group-hover:mb-3 group-hover:max-h-[4em]`}
                  >
                    {loc.desc}
                  </p>
                  {sectors.length > 0 ? (
                    <div
                      className={`mb-0 flex max-h-0 flex-wrap gap-x-[10px] gap-y-1 overflow-hidden transition-[max-height] duration-[450ms] ${EASE} group-focus-within:mb-3 group-focus-within:max-h-[5.5em] group-hover:mb-3 group-hover:max-h-[5.5em]`}
                    >
                      {sectors.map((sc) => (
                        <Link
                          key={sc.id}
                          href={hrefFor({ sectores: [sc.id] })}
                          className="pointer-events-auto border-b border-[rgba(201,169,110,0.45)] font-sans text-[11.5px] leading-[1.5] text-white/82 hover:text-white focus-visible:outline-1 focus-visible:outline-gold"
                        >
                          {sc.name}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                  <span className="font-sans text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">
                    {n != null ? `${n} propiedades` : " "}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
