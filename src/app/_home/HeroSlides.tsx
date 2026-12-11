"use client";

import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from "react";
import { CatalogTotal } from "./HomeCatalog";
import { HERO_SLIDES, HERO_SLIDE_MS } from "./content";

/**
 * Textos rotativos del hero + puntos de navegación (legacy `Hero`).
 * `children` es el buscador, que va bajo los textos.
 * Con movimiento reducido no rota sola (los puntos siguen funcionando).
 */
export function HeroSlides({ children }: { children: ReactNode }) {
  const [slide, setSlide] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval>>(undefined);

  const start = () => {
    clearInterval(timer.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    timer.current = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), HERO_SLIDE_MS);
  };

  const startOnMount = useEffectEvent(start);
  useEffect(() => {
    startOnMount();
    return () => clearInterval(timer.current);
  }, []);

  const goTo = (i: number) => {
    setSlide(i);
    start();
  };

  const cur = HERO_SLIDES[slide];

  return (
    <>
      <div className="relative z-[2] mx-auto flex h-full max-w-site flex-col justify-center px-[60px] max-[901px]:px-7 max-[601px]:px-5">
        <div key={slide} className="animate-fade-up">
          <p className="mb-5 font-sans text-[12.5px] font-medium tracking-[0.22em] text-gold uppercase max-[901px]:mb-[14px] max-[901px]:text-[12px]">
            Propiedades Exclusivas · Sector Oriente de Santiago
          </p>
          <h1 className="mb-5 font-sans text-[clamp(48px,6.5vw,92px)] leading-[1.02] font-medium tracking-[-0.025em] whitespace-pre-line text-white max-[901px]:text-[clamp(38px,9vw,56px)] max-[901px]:leading-[1.05]">
            {cur.title}
          </h1>
          <p className="mb-5 font-sans text-[15.5px] font-normal tracking-[0.14em] text-white/66 uppercase max-[901px]:mb-[14px] max-[901px]:text-[12.5px]">
            {cur.sub}
          </p>
          <p className="mb-10 flex items-center gap-[10px] font-sans text-[15.5px] font-normal tracking-[0.06em] text-[rgba(201,169,110,0.85)] max-[901px]:mb-6 max-[901px]:text-[12.5px]">
            <span className="inline-block size-[6px] rounded-full bg-gold shadow-[0_0_0_4px_rgba(201,169,110,0.18)]" />
            {/* Como en el original, cada trozo es un ítem flex separado por el gap. */}
            Más de
            <CatalogTotal />
            propiedades disponibles hoy
          </p>
        </div>
        {children}
      </div>
      <div className="absolute right-[60px] bottom-9 z-[2] flex items-center gap-[10px] max-[901px]:right-1/2 max-[901px]:bottom-4 max-[901px]:translate-x-1/2">
        {HERO_SLIDES.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`Ver portada ${i + 1} de ${HERO_SLIDES.length}`}
            aria-current={i === slide ? "true" : undefined}
            className={`h-[6px] cursor-pointer rounded-[3px] border-0 p-0 transition-all duration-[400ms] ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              i === slide ? "w-7 bg-gold" : "w-[6px] bg-white/35"
            }`}
          />
        ))}
      </div>
    </>
  );
}
