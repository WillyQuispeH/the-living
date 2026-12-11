"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { routes } from "@/lib/site";
import type { SimilarItem } from "./view-model";

const FALLBACK = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80";
const fmt = (n: number | null) => (n == null ? "" : Number(n).toLocaleString("es-CL"));
const comunaSlug = (c: string) => c.toLowerCase().replace(/\s+/g, "-");

/** Tarjeta oscura de propiedad afín (SimilarCard). */
function SimilarCard({ p, className = "" }: { p: SimilarItem; className?: string }) {
  const [src, setSrc] = useState(p.img || FALLBACK);
  const title = p.title || `${p.type || "Propiedad"} en ${p.comuna}`;
  return (
    <Link
      href={routes.propiedad(p.id)}
      className={`block bg-coal-2 text-white transition-transform duration-350 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${className}`}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-coal">
        <Image
          src={src}
          alt={`${p.title || p.comuna}${p.comuna && !(p.title || "").includes(p.comuna) ? ", " + p.comuna : ""} — propiedad similar, The Living Co.`}
          fill
          sizes="(max-width: 760px) 86vw, (max-width: 1100px) 50vw, 440px"
          className="object-cover"
          onError={() => setSrc(FALLBACK)}
        />
        <div className="absolute top-3 left-3 bg-coal px-2.5 py-[5px] text-[11px] font-bold tracking-[0.16em] text-gold uppercase">
          {p.op || "Venta"}
        </div>
      </div>
      <div className="p-5">
        <p className="mb-2 text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
          {p.type || "Propiedad"} · {p.comuna}
        </p>
        <h4 className="mb-3.5 min-h-[46px] font-display text-[20px] leading-[1.15] font-medium tracking-[-0.01em] text-white">
          {title}
        </h4>
        <div className="mb-3.5 flex flex-wrap gap-3.5 text-[12.5px] text-white/70">
          {p.beds != null && (
            <span>
              <span aria-hidden="true">🛏 </span>
              <span className="sr-only">Dormitorios: </span>
              {p.beds}
            </span>
          )}
          {p.baths != null && (
            <span>
              <span aria-hidden="true">🚿 </span>
              <span className="sr-only">Baños: </span>
              {p.baths}
            </span>
          )}
          {p.areaCons ? (
            <span>
              <span aria-hidden="true">📐 </span>
              {fmt(p.areaCons)} m²
            </span>
          ) : null}
          {p.areaTerr && /casa|parcela|sitio/i.test(p.type || "") ? (
            <span>
              <span aria-hidden="true">🌿 </span>
              <span className="sr-only">Terreno: </span>
              {fmt(p.areaTerr)} m²
            </span>
          ) : null}
        </div>
        {p.why.length > 0 && (
          <div className="mb-3.5 flex flex-wrap gap-1.5">
            {p.why.map((w) => (
              <span
                key={w}
                className="border border-gold/35 px-2 py-1 text-[11px] font-semibold tracking-[0.08em] text-gold uppercase"
              >
                {w}
              </span>
            ))}
          </div>
        )}
        <div className="flex items-baseline justify-between border-t border-gold/22 pt-3.5">
          <span className="font-display text-[22px] font-medium text-gold">{p.price}</span>
          <span aria-hidden="true" className="text-[12px] font-semibold tracking-[0.14em] text-white uppercase">
            Ver →
          </span>
        </div>
      </div>
    </Link>
  );
}

const SIDE_MAX = 8;

/**
 * «También podría interesarte» en la columna derecha: muestra sólo las
 * tarjetas que caben a la altura de la columna izquierda (SimilarSidebar).
 */
export function SimilarSidebar({
  items,
  leftRef,
  onFit,
}: {
  items: SimilarItem[];
  leftRef: RefObject<HTMLDivElement | null>;
  onFit: (n: number) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0);
  const [clip, setClip] = useState(0);
  const list = items.slice(0, SIDE_MAX);

  useLayoutEffect(() => {
    const left = leftRef.current,
      box = listRef.current;
    if (!left || !box) return;
    let raf = 0;
    const measure = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const limit = left.getBoundingClientRect().bottom;
        const top = box.getBoundingClientRect().top;
        let n = 0,
          bottom = top;
        for (const card of Array.from(box.children)) {
          const r = card.getBoundingClientRect();
          if (r.top + r.height * 0.6 > limit) break;
          n++;
          bottom = r.bottom;
        }
        setFit(n);
        setClip(Math.max(0, Math.ceil(bottom - top)));
        onFit(n);
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(left);
    ro.observe(box);
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [list.length, leftRef, onFit]);

  if (!list.length) return null;
  return (
    <section
      aria-label="Propiedades que podrían interesarte"
      aria-hidden={fit ? undefined : true}
      inert={!fit}
      className={fit ? "mt-9" : "m-0 h-0 overflow-hidden"}
    >
      <p className="mb-1.5 text-[11px] font-bold tracking-[0.2em] text-gold uppercase">Selección afín</p>
      <h3 className="mb-[18px] font-display text-[26px] leading-[1.1] font-medium text-ink">También podría interesarte</h3>
      <div ref={listRef} className="grid grid-cols-[minmax(0,1fr)] gap-[22px] overflow-hidden" style={{ maxHeight: clip }}>
        {list.map((p, i) => (
          <div key={p.id} className={i < fit ? undefined : "invisible"} inert={i >= fit}>
            <SimilarCard p={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Carrusel oscuro de afines bajo la ficha (SimilarCarousel). */
export function SimilarCarousel({
  type,
  comuna,
  items: all,
  sideCount,
}: {
  type: string;
  comuna: string;
  items: SimilarItem[];
  sideCount: number;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  // Primero las que no caben en la columna; después las que ya se ven ahí.
  const items = [...all.slice(sideCount), ...all.slice(0, sideCount)];
  if (!items.length) return null;

  const scroll = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.firstElementChild;
    const step = card instanceof HTMLElement ? card.offsetWidth + 22 : 320;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * step, behavior: smooth ? "smooth" : "auto" });
  };
  const navBtn =
    "size-[46px] cursor-pointer border border-gold/40 text-[18px] text-gold transition-colors duration-200 hover:bg-gold/14 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

  return (
    <section aria-labelledby="similar-title" className="mt-10 bg-coal pt-20 pb-24 text-white max-[760px]:pt-14 max-[760px]:pb-20">
      <div className="mx-auto max-w-[1380px] px-8 max-[760px]:px-[18px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2.5 text-[12px] font-bold tracking-[0.2em] text-gold uppercase">Selección afín</p>
            <h2
              id="similar-title"
              className="mb-2 font-display text-[clamp(30px,3.5vw,44px)] leading-[1.1] font-medium tracking-[-0.01em] text-white"
            >
              También podría interesarte
            </h2>
            <p className="text-[13.5px] text-white/82">
              {type === "Casa" ? "Casas" : type === "Departamento" ? "Departamentos" : "Propiedades"} afines en precio,
              superficie y ubicación
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => scroll(-1)} aria-label="Anteriores" className={navBtn}>
              ‹
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label="Siguientes" className={navBtn}>
              ›
            </button>
          </div>
        </div>
        <div
          ref={trackRef}
          className="scrollbar-none flex snap-x snap-mandatory gap-[22px] overflow-x-auto scroll-smooth px-1 pt-2 pb-6"
        >
          {items.map((p) => (
            <SimilarCard
              key={p.id}
              p={p}
              className="min-w-0 flex-[0_0_calc((100%-44px)/3)] snap-start max-[1100px]:flex-[0_0_calc((100%-22px)/2)] max-[760px]:flex-[0_0_86%]"
            />
          ))}
        </div>
        <div className="mt-7 text-center">
          <Link
            href={comuna ? `${routes.catalogo}?comuna=${encodeURIComponent(comunaSlug(comuna))}&operacion=todas` : routes.catalogo}
            className="inline-block border border-gold px-8 py-3.5 text-[12px] font-bold tracking-[0.18em] text-gold uppercase transition-[background-color,color] duration-250 hover:bg-gold hover:text-coal"
          >
            {comuna ? `Ver más propiedades en ${comuna} →` : "Ver todo el catálogo →"}
          </Link>
        </div>
      </div>
    </section>
  );
}
