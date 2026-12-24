import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import type { Operation, Property } from "@/types/property";
import { FavoriteButton } from "@/components/ui/FavoriteButton";
import { toCardModel, toFavorite, type PropertyCardModel } from "./card-model";
import { PropertySpecs } from "./PropertySpecs";

export type PropertyCardVariant = "grid" | "list";

export interface PropertyCardProps {
  property: Property;
  /** Operación que se está filtrando: una propiedad en venta y arriendo muestra ese precio y etiqueta. */
  prefer?: Operation | "" | null;
  /** `grid` (tarjeta vertical, por defecto) o `list` (horizontal, con descripción). */
  variant?: PropertyCardVariant;
  /** Carga la foto con prioridad (primeras tarjetas visibles). */
  priority?: boolean;
  /** `sizes` de la foto; por defecto, el de la grilla de 3/2/1 columnas del catálogo. */
  sizes?: string;
  /** Nivel del título (h3 por defecto). */
  headingLevel?: "h2" | "h3" | "h4";
  /** Retardo de la animación de entrada (s), para escalonar una grilla. */
  delay?: number;
  className?: string;
}

const EASE = "ease-[cubic-bezier(0.25,0.46,0.45,0.94)]";

/** Etiqueta de operación sobre la foto (Venta = carbón/dorado, Arriendo = dorado/carbón). */
export function OpBadge({ op, className = "" }: { op: string; className?: string }) {
  return (
    <span
      className={`absolute top-3 left-3 z-[2] rounded-[3px] px-3 py-[5px] font-sans text-[11px] font-bold tracking-[0.14em] uppercase ${
        op === "Venta" ? "bg-coal text-gold" : "bg-gold text-coal"
      } ${className}`}
    >
      {op}
    </span>
  );
}

function Photo({ m, priority, sizes, hoverScale }: { m: PropertyCardModel; priority?: boolean; sizes: string; hoverScale: string }) {
  if (!m.image) {
    return (
      <div className="absolute inset-0 flex items-center justify-center font-display text-[15.5px] text-muted italic">
        Sin imagen
      </div>
    );
  }
  return (
    <Image
      src={m.image}
      alt={m.alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover transition-transform duration-400 ease-in-out ${hoverScale}`}
    />
  );
}

/**
 * Tarjeta de propiedad del catálogo (legacy/js/Catalogo.js PropCard).
 * Toda la tarjeta enlaza a la ficha (enlace "estirado" sobre el título, así
 * el corazón de favoritos sigue siendo un botón independiente).
 */
export function PropertyCard({
  property,
  prefer,
  variant = "grid",
  priority = false,
  sizes,
  headingLevel: H = "h3",
  delay,
  className = "",
}: PropertyCardProps) {
  const m = toCardModel(property, prefer);
  const fav = toFavorite(property, m);
  const style: CSSProperties | undefined = delay ? { animationDelay: `${delay}s` } : undefined;
  const titleLink = (
    <Link
      href={m.href}
      className="outline-none after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-gold"
    >
      {m.title}
    </Link>
  );
  const heart = (
    <FavoriteButton
      property={fav}
      revealOnHover
      className="absolute top-3 right-3 z-[2] [@media(hover:none)]:opacity-100"
    />
  );
  const cta = (
    <span
      aria-hidden="true"
      className="border-b border-transparent pb-px font-sans text-[12px] font-bold tracking-[0.14em] text-gold uppercase transition-[border-color] duration-200 group-hover:border-gold"
    >
      Ver →
    </span>
  );

  if (variant === "list") {
    return (
      <article
        style={style}
        className={`group relative grid grid-cols-[minmax(260px,46%)_1fr] overflow-hidden bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition-[box-shadow,transform] duration-[250ms] ${EASE} hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.14)] max-[600px]:grid-cols-1 ${className}`}
      >
        <div className="relative h-[220px] overflow-hidden bg-ivory-2">
          <Photo
            m={m}
            priority={priority}
            sizes={sizes ?? "(max-width: 600px) 100vw, 46vw"}
            hoverScale="group-hover:scale-[1.06]"
          />
          <OpBadge op={m.op} />
          {heart}
        </div>
        <div className="flex min-w-0 flex-col justify-between px-[22px] py-[18px]">
          <div>
            <p className="mb-2 font-sans text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">{m.metaLine}</p>
            <H className="mb-1.5 line-clamp-2 font-display text-[22px] leading-[1.2] font-medium text-ink">{titleLink}</H>
            <p className="mb-[14px] font-sans text-[12.5px] text-muted">{m.subtitle}</p>
            <PropertySpecs beds={m.beds} baths={m.baths} areaCons={m.areaCons} areaTerr={m.areaTerr} />
            {m.desc && (
              <p className="mt-3 line-clamp-2 font-sans text-[13.5px] leading-[1.6] text-muted">{m.desc}</p>
            )}
          </div>
          <div className="mt-[14px] flex items-center justify-between border-t border-ivory-2 pt-[14px]">
            <span className="font-display text-[22px] font-medium text-ink">{m.price}</span>
            {cta}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      style={style}
      className={`group relative flex animate-[fade-up_0.5s_both] flex-col overflow-hidden bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition-[box-shadow,transform] duration-[250ms] ${EASE} hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(0,0,0,0.15)] ${className}`}
    >
      <div className="relative overflow-hidden bg-ivory-2 pt-[76%]">
        <Photo
          m={m}
          priority={priority}
          sizes={sizes ?? "(max-width: 600px) 100vw, (max-width: 1200px) 50vw, 33vw"}
          hoverScale="group-hover:scale-[1.06]"
        />
        <OpBadge op={m.op} />
        {heart}
      </div>
      <div className="flex flex-1 flex-col px-4 pt-[13px] pb-[15px]">
        <p className="mb-[5px] truncate font-sans text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
          {m.metaLine}
        </p>
        <H className="mb-[5px] line-clamp-2 font-display text-[19px] leading-[1.2] font-medium text-ink">{titleLink}</H>
        <PropertySpecs beds={m.beds} baths={m.baths} areaCons={m.areaCons} areaTerr={m.areaTerr} className="mb-[10px]" />
        <div className="mt-auto flex items-baseline justify-between border-t border-ivory-2 pt-[10px]">
          <span className="font-display text-[20px] font-medium text-ink">{m.price}</span>
          {cta}
        </div>
      </div>
    </article>
  );
}
