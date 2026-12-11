"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { HeartFilled } from "@/components/ui/Icons";
import { photoAlt } from "@/components/property/card-model";
import type { FavView } from "./fav-model";

// Colores propios de legacy/Favoritos.html: línea #e8e3da y gris #6b6963
// (algo distintos de ivory-2 / muted del resto del sitio).

interface FavCardProps {
  p: FavView;
  selected: boolean;
  /** No se puede agregar a la comparación (otra operación). */
  blocked: boolean;
  removing: boolean;
  onToggleSelect: (id: number) => void;
  onRemove: (id: number) => void;
}

/** Tarjeta de favorito (legacy/js/Favoritos.js FavCard). */
export function FavCard({ p, selected, blocked, removing, onToggleSelect, onRemove }: FavCardProps) {
  const [pop, setPop] = useState(false);

  return (
    <article
      className={`group relative flex flex-col overflow-hidden bg-white shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition-[transform,box-shadow,opacity] duration-300 ease-[cubic-bezier(0.65,0.05,0.36,1)] hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(0,0,0,0.14)] ${
        removing ? "pointer-events-none animate-[tl-card-out_0.4s_forwards]" : ""
      }`}
    >
      <div className="relative overflow-hidden bg-[#e8e3da] pt-[62%]">
        {p.image ? (
          <Image
            src={p.image}
            alt={photoAlt(p.title, p.op, p.comuna)}
            fill
            sizes="(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-[1.05]"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center font-display text-[15.5px] text-[#6b6963] italic">
            Sin imagen
          </div>
        )}
        <span
          className={`absolute top-3 left-3 z-[2] px-3 py-[5px] font-sans text-[11px] font-bold tracking-[0.14em] uppercase ${
            p.op === "Venta" ? "bg-coal text-gold" : "bg-gold text-coal"
          }`}
        >
          {p.op}
        </span>
        <button
          type="button"
          aria-label="Eliminar de favoritos"
          onClick={() => {
            setPop(true);
            onRemove(p.id);
          }}
          onAnimationEnd={() => setPop(false)}
          className={`absolute top-3 right-3 z-[3] flex size-9 items-center justify-center rounded-full bg-black/55 text-gold backdrop-blur-[8px] transition-[transform,background-color] duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
            pop ? "animate-fav-pop" : ""
          }`}
        >
          <HeartFilled size={18} />
        </button>
        <button
          type="button"
          onClick={() => onToggleSelect(p.id)}
          aria-pressed={selected}
          aria-disabled={blocked || undefined}
          title={blocked ? "Solo se compara venta con venta y arriendo con arriendo" : undefined}
          className={`absolute bottom-3 left-3 z-[3] flex items-center gap-2 bg-[rgba(20,20,18,0.78)] py-[7px] pr-3 pl-[9px] font-sans text-[11px] font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-[8px] transition-colors duration-200 hover:bg-[rgba(20,20,18,0.92)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
            blocked ? "cursor-not-allowed opacity-55" : "cursor-pointer"
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-flex size-[14px] items-center justify-center border-[1.5px] transition-[background-color,border-color] duration-200 ${
              selected ? "border-gold bg-gold" : blocked ? "border-white/35 bg-transparent" : "border-gold bg-transparent"
            }`}
          >
            {selected && (
              <svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="#141412" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 6.5l3 3 5-7" />
              </svg>
            )}
          </span>
          {selected ? "Seleccionada" : blocked ? "No comparable" : "Comparar"}
        </button>
      </div>

      <div className="flex flex-1 flex-col px-6 py-[22px]">
        <p className="mb-2 font-sans text-[12px] font-semibold tracking-[0.16em] text-gold uppercase">
          {p.tipo} · {p.comuna}
        </p>
        <h3 className="mb-1.5 line-clamp-2 font-display text-[22px] leading-[1.2] font-medium text-ink">
          <Link
            href={p.href}
            className="outline-none after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-gold"
          >
            {p.title}
          </Link>
        </h3>
        {p.subtitle && <p className="mb-[14px] font-sans text-[12.5px] text-[#6b6963]">{p.subtitle}</p>}
        <div className="mb-[14px] flex flex-wrap gap-[14px] font-sans text-[12.5px] font-medium text-[#6b6963] [&_strong]:font-semibold [&_strong]:text-ink">
          {p.beds != null && (
            <span>
              <strong>{p.beds}</strong> dorm
            </span>
          )}
          {p.baths != null && (
            <span>
              <strong>{p.baths}</strong> baños
            </span>
          )}
          {p.m2 != null && (
            <span>
              <strong>{p.m2}</strong> m²
            </span>
          )}
          {p.m2Terreno != null && (
            <span>
              <strong>{p.m2Terreno}</strong> m² ter.
            </span>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-[#e8e3da] pt-[14px]">
          <span className="font-display text-[22px] font-medium text-ink">{p.price}</span>
          <span
            aria-hidden="true"
            className="border-b border-transparent pb-px font-sans text-[12px] font-bold tracking-[0.14em] text-gold uppercase transition-[border-color] duration-200 group-hover:border-gold"
          >
            Ver →
          </span>
        </div>
      </div>
    </article>
  );
}
