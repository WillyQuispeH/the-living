"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { findEntry, listProperties, mapApiToCard, type ListOptions, type PropertyCard } from "@/lib/properties";
import { routes } from "@/lib/site";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import type { FavoriteProperty, Property } from "@/types/property";
import { useHomeCatalog } from "./HomeCatalog";
import { useInView } from "./hooks";
import { canOptimize } from "./images";
import { FEATURED_FALLBACK_IMG, FEATURED_FILTERS, type FeaturedFilter } from "./content";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

const OPTS: Record<FeaturedFilter, ListOptions> = {
  Todas: {},
  Venta: { sale: true },
  Arriendo: { rent: true },
  Casa: { idType: 1 },
  Departamento: { idType: 2 },
};

/** Lo que se guarda en favoritos desde la tarjeta (sin descripción ni galería completa). */
function favoriteOf(card: PropertyCard, entry: Property | undefined): FavoriteProperty {
  return {
    id: card.id,
    title: card.title,
    subtitle: card.subtitle,
    type: card.type,
    op: card.op === "Arriendo" ? "Arriendo" : "Venta",
    price: card.priceFmt,
    priceNum: card.priceNum,
    beds: card.bedrooms,
    baths: card.bathrooms,
    areaCons: card.buildedSurface,
    areaTerr: card.totalSurface,
    comuna: entry?.comuna ?? card.subtitle,
    imgs: card.image ? [card.image] : [],
  };
}

/**
 * "Propiedades Destacadas" (legacy `Properties`): 6 propiedades del catálogo
 * (sincronizado en vivo) con filtros rápidos. La portada original usaba una
 * grilla de 2 columnas (ajuste "grid: 2" activo por defecto).
 */
export function FeaturedProperties() {
  const [ref, inView] = useInView(0.05);
  const [filter, setFilter] = useState<FeaturedFilter>("Todas");
  const list = useHomeCatalog();

  const items = useMemo(
    () =>
      listProperties({ page: 1, pageSize: 6, ...OPTS[filter] }, list)
        .items.map((it) => mapApiToCard(it))
        .filter((c): c is PropertyCard => c != null),
    [filter, list],
  );

  return (
    <section
      id="propiedades"
      aria-labelledby="propiedades-title"
      className="bg-[#1a1a18] px-16 py-32 max-[901px]:px-7 max-[901px]:py-[72px] max-[601px]:px-5 max-[601px]:py-14"
    >
      <div className="mx-auto max-w-site">
        <div ref={ref} className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className={`transition-all duration-[800ms] ${inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"}`}>
            <p className="mb-3 font-sans text-[12px] font-semibold tracking-[0.18em] text-gold uppercase">Catálogo Exclusivo</p>
            <h2
              id="propiedades-title"
              data-parallax-heading=""
              className="font-display text-[clamp(36px,4vw,56px)] leading-[1.1] font-medium text-[#e8e5df]"
            >
              Propiedades Destacadas
            </h2>
          </div>
          <Link
            href={routes.catalogo}
            className={`border-b border-[#e8e5df] pb-0.5 font-sans text-[12px] font-semibold tracking-[0.14em] text-[#e8e5df] uppercase transition-opacity delay-300 duration-[800ms] focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-gold ${
              inView ? "opacity-100" : "opacity-0"
            }`}
          >
            Ver todo el catálogo →
          </Link>
        </div>

        <div role="group" aria-label="Filtrar propiedades destacadas" className="mb-10 flex flex-wrap gap-1">
          {FEATURED_FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`cursor-pointer border border-solid px-[18px] py-2 font-sans text-[12px] font-medium tracking-[0.1em] uppercase transition-all duration-[250ms] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                filter === f ? "border-coal bg-coal text-white" : "border-[#232320] bg-transparent text-[#9a9890] hover:text-[#e8e5df]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {items.length === 0 ? (
          <div className="px-5 py-[60px] text-center text-[#9a9890]">
            <p className="mb-3 font-display text-[22px] font-medium text-[#e8e5df]">No encontramos propiedades con esos filtros</p>
            <button
              type="button"
              onClick={() => setFilter("Todas")}
              className="mt-2 cursor-pointer border border-solid border-gold bg-transparent px-[22px] py-[10px] font-sans text-[12.5px] tracking-[0.14em] text-gold uppercase focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Limpiar filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 max-[601px]:grid-cols-1">
            {items.map((card, i) => (
              <div
                key={card.id}
                className={`transition-all duration-[700ms] ${inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}`}
                style={{ transitionDelay: `${i * 0.1}s` }}
              >
                <FeaturedCard card={card} favorite={favoriteOf(card, findEntry(list, card.id))} />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function FeaturedCard({ card, favorite }: { card: PropertyCard; favorite: FavoriteProperty }) {
  const [failed, setFailed] = useState(false);
  const src = !card.image || failed ? FEATURED_FALLBACK_IMG : card.image;
  const area = card.buildedSurface
    ? `${card.buildedSurface}${card.totalSurface ? " / " + card.totalSurface : ""} m²`
    : null;
  const attrs = [
    card.bedrooms != null ? `${card.bedrooms} Dorm.` : null,
    card.bathrooms != null ? `${card.bathrooms} Baños` : null,
    area,
  ].filter((a): a is string => !!a);
  const tag = card.featured ? "Destacada" : null;

  return (
    <article
      className={`group relative overflow-hidden bg-white shadow-soft transition-[box-shadow,transform] duration-500 ${EASE} hover:-translate-y-1.5 hover:shadow-lift`}
    >
      <Link
        href={routes.propiedad(card.id)}
        className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
      >
        <div className="relative h-[300px] overflow-hidden">
          <Image
            src={src}
            alt={`${card.title} — propiedad de The Living Co.`}
            fill
            sizes="(max-width: 600px) 100vw, (max-width: 1440px) 50vw, 700px"
            quality={75}
            unoptimized={!canOptimize(src)}
            onError={() => setFailed(true)}
            data-parallax-img=""
            className={`object-cover transition-transform duration-[800ms] ${EASE} group-hover:scale-[1.04]`}
          />
          <div className="absolute inset-0 bg-transparent transition-[background-color] duration-[400ms] group-hover:bg-[rgba(14,13,11,0.25)]" />
          {tag ? (
            <div className="absolute top-4 left-4 bg-gold px-[10px] py-[5px] font-sans text-[11px] font-bold tracking-[0.14em] text-coal uppercase">
              {tag}
            </div>
          ) : null}
          <div className="absolute top-4 right-4 bg-[rgba(20,20,18,0.75)] px-[10px] py-[5px] font-sans text-[11px] font-medium tracking-[0.1em] text-white uppercase">
            {card.op}
          </div>
        </div>
        <div className="px-5 pt-4 pb-[18px]">
          <p className="mb-[5px] font-sans text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">{card.type}</p>
          <h3 className="mb-[3px] font-display text-[19px] leading-[1.2] font-medium text-[#1a1a18]">{card.title}</h3>
          <p className="mb-[9px] font-sans text-[12.5px] tracking-[0.03em] text-[#5a5a56]">{card.subtitle}</p>
          <div className="mb-[10px] flex flex-wrap gap-[18px]">
            {attrs.map((a) => (
              <span key={a} className="font-sans text-[12px] tracking-[0.05em] text-[#5a5a56]">
                {a}
              </span>
            ))}
          </div>
          <div className="flex items-baseline justify-between border-t border-[#e8e5df] pt-[11px]">
            <span className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#1a1a18]">{card.priceFmt}</span>
            <span className="border-b border-gold pb-0.5 font-sans text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">
              Ver Detalles →
            </span>
          </div>
        </div>
      </Link>
      {/* Favoritos: fuera del enlace (un botón no puede ir dentro de un <a>). */}
      <FavoriteButton property={favorite} revealOnHover className="absolute top-[252px] right-3 z-[2]" />
    </article>
  );
}
