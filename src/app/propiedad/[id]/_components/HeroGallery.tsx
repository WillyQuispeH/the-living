"use client";

import { useRef, useState, type MouseEvent, type TouchEvent } from "react";
import Image from "next/image";
import type { FavoriteProperty } from "@/types/property";
import type { PropertyVM } from "./view-model";
import { HEART_PATH, useFavoriteToggle } from "./useFavoriteToggle";

const EASE = "ease-[cubic-bezier(0.25,0.46,0.45,0.94)]";
const ARROW =
  "absolute top-1/2 z-[6] flex size-[42px] -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-[rgba(10,10,8,0.55)] pb-[3px] text-[24px] leading-none text-white opacity-92 backdrop-blur-[6px] transition-[background-color,color,border-color] duration-250 hover:border-gold hover:bg-gold hover:text-coal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold max-[760px]:size-9 max-[760px]:text-[20px]";
// Degradado sobre cada foto (.g-img-wrap::after).
const SHADE =
  "pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,0.18)_0%,transparent_25%,transparent_75%,rgba(0,0,0,0.25)_100%)]";
const IMG_CLS = `object-cover transition-transform duration-600 ${EASE} group-hover:scale-[1.04]`;
const COVER_BTN =
  "absolute inset-0 z-[1] cursor-zoom-in border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold";

/** Corazón grande sobre la galería (FavHeartLarge). */
function FavHeartLarge({ fav }: { fav: FavoriteProperty }) {
  const { saved, pop, toggle } = useFavoriteToggle(fav);
  return (
    <button
      type="button"
      onClick={(e: MouseEvent) => {
        e.stopPropagation();
        toggle();
      }}
      aria-label={saved ? "Eliminar de favoritos" : "Guardar en favoritos"}
      aria-pressed={saved}
      className={`absolute top-[18px] right-[18px] z-[5] inline-flex size-11 cursor-pointer items-center justify-center rounded-full border-0 bg-black/55 backdrop-blur-[10px] transition-[transform,color,background-color] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        saved ? "text-gold" : "text-white"
      } ${pop ? "scale-[1.3]" : "scale-100"}`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={saved ? 0 : 1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={HEART_PATH} />
      </svg>
    </button>
  );
}

/** Galería principal: foto grande con carrusel + dos laterales (HeroGallery). */
export function HeroGallery({
  p,
  fav,
  onOpen,
  onVideo,
}: {
  p: PropertyVM;
  fav: FavoriteProperty;
  onOpen: (i: number) => void;
  onVideo?: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const startX = useRef(0);
  const total = p.imgs.length;
  const side = p.imgs.slice(1, 3);

  const onStart = (e: TouchEvent) => {
    startX.current = e.touches[0].clientX;
  };
  const onEnd = (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - startX.current;
    if (Math.abs(dx) < 40) return;
    setIdx((i) => (dx < 0 ? (i + 1) % total : (i - 1 + total) % total));
  };
  const go = (e: MouseEvent, d: number) => {
    e.stopPropagation();
    setIdx((i) => (i + d + total) % total);
  };
  const where = p.comuna && !p.title.includes(p.comuna) ? ", " + p.comuna : "";

  const allPhotos = (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(0);
      }}
      className="absolute right-[18px] bottom-[18px] z-[5] inline-flex cursor-pointer items-center gap-2.5 border border-white/18 bg-coal/72 px-[18px] py-2.5 text-[12.5px] font-medium tracking-[0.12em] text-white uppercase backdrop-blur-[8px] transition-colors duration-200 hover:bg-coal/92 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
    >
      Ver todas las fotos ({total})
      <span aria-hidden="true" className="text-[15.5px] leading-none">
        ⊞
      </span>
    </button>
  );

  return (
    <section aria-label="Galería de fotos" className="relative">
      <div
        className={`relative grid h-[70vh] min-h-[520px] w-full animate-[fade-in_0.6s_cubic-bezier(0.25,0.46,0.45,0.94)_both] grid-rows-2 gap-[3px] bg-ivory-2 max-[760px]:h-[55vh] max-[760px]:min-h-[380px] max-[760px]:grid-cols-1 max-[760px]:grid-rows-1 ${
          side.length ? "grid-cols-[minmax(0,3fr)_minmax(0,2fr)]" : "grid-cols-1"
        }`}
      >
        {/* Principal */}
        <div
          className="group relative row-span-2 overflow-hidden max-[760px]:row-auto"
          onTouchStart={onStart}
          onTouchEnd={onEnd}
        >
          <Image
            key={idx}
            src={p.imgs[idx]}
            alt={`${p.title}${where} — foto ${idx + 1} de ${total} — The Living Co.`}
            fill
            priority={idx === 0}
            quality={85}
            sizes="(max-width: 760px) 100vw, 60vw"
            className={`${IMG_CLS} animate-[fade-in_.35s_ease]`}
          />
          <div className={SHADE} />
          <button type="button" className={COVER_BTN} onClick={() => onOpen(idx)}>
            <span className="sr-only">Ampliar foto {idx + 1}</span>
          </button>
          {total > 1 && (
            <>
              <button type="button" className={`${ARROW} left-3.5 max-[760px]:left-2.5`} onClick={(e) => go(e, -1)} aria-label="Foto anterior">
                ‹
              </button>
              <button type="button" className={`${ARROW} right-3.5 max-[760px]:right-2.5`} onClick={(e) => go(e, 1)} aria-label="Foto siguiente">
                ›
              </button>
            </>
          )}
          <div
            aria-live="polite"
            className="absolute top-3.5 right-[74px] z-[5] hidden rounded-[18px] bg-[rgba(10,10,8,0.7)] px-2.5 py-1.5 text-[12.5px] tracking-[0.08em] text-white backdrop-blur-[6px] max-[760px]:block"
          >
            {idx + 1} / {total}
          </div>
          <div aria-hidden="true" className="absolute bottom-4 left-1/2 z-[5] hidden -translate-x-1/2 gap-1.5 max-[760px]:flex">
            {p.imgs.slice(0, Math.min(total, 8)).map((_, i) => (
              <span
                key={i}
                className={`h-1.5 transition-all duration-300 ${i === idx ? "w-[22px] rounded-[3px] bg-gold" : "w-1.5 rounded-full bg-white/45"}`}
              />
            ))}
          </div>
          {!side.length && allPhotos}
        </div>

        {/* Laterales */}
        {side.map((src, k) => (
          <div
            key={src + k}
            className={`group relative overflow-hidden max-[760px]:hidden ${side.length === 1 ? "row-span-2" : ""}`}
          >
            <Image
              src={src}
              alt={`${p.title} — foto ${k + 2} de la galería`}
              fill
              sizes="40vw"
              className={IMG_CLS}
            />
            <div className={SHADE} />
            <button type="button" className={COVER_BTN} onClick={() => onOpen(k + 1)}>
              <span className="sr-only">Ampliar foto {k + 2}</span>
            </button>
            {k === side.length - 1 && allPhotos}
          </div>
        ))}

        <div className="absolute top-[18px] left-[18px] z-[5] rounded-[3px] bg-coal px-3.5 py-[7px] text-[12px] font-bold tracking-[0.18em] text-gold uppercase">
          {p.op}
        </div>
        {p.video && onVideo && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onVideo();
            }}
            className="absolute bottom-[18px] left-[18px] z-[6] inline-flex cursor-pointer items-center gap-3 rounded-[40px] bg-gold py-2.5 pr-5 pl-2.5 text-[12.5px] font-bold tracking-[0.14em] text-coal uppercase shadow-[0_8px_28px_rgba(0,0,0,0.35)] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(0,0,0,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white max-[760px]:top-[58px] max-[760px]:bottom-auto max-[760px]:left-3.5 max-[760px]:py-[7px] max-[760px]:pr-3.5 max-[760px]:pl-[7px] max-[760px]:text-[12px]"
          >
            <span className="inline-flex size-[30px] items-center justify-center rounded-full bg-coal pl-0.5 text-gold max-[760px]:size-6">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5.5v13l11-6.5z" />
              </svg>
            </span>
            Ver video recorrido
          </button>
        )}
        <FavHeartLarge fav={fav} />
      </div>
    </section>
  );
}
