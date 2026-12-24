"use client";

import { useEffect, useRef } from "react";

/**
 * Riel de progreso de scroll a la derecha (legacy/index.html "scroll-rail"):
 * relleno + orbe dorado + porcentaje visible mientras se desplaza.
 * Se actualiza por rAF directamente en el DOM (sin renders de React). Oculto <900px.
 */
export function ScrollRail() {
  const fillRef = useRef<HTMLDivElement>(null);
  const orbRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ticking = false;
    let idle: ReturnType<typeof setTimeout> | undefined;

    const update = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      const travel = (window.innerHeight - 12) * p;
      if (fillRef.current) fillRef.current.style.transform = `scaleY(${p})`;
      if (orbRef.current) orbRef.current.style.transform = `translateY(${travel}px)`;
      if (pctRef.current) {
        pctRef.current.style.transform = `translateY(${travel}px)`;
        pctRef.current.textContent = `${Math.round(p * 100)}%`;
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
      pctRef.current?.setAttribute("data-scrolling", "");
      clearTimeout(idle);
      idle = setTimeout(() => pctRef.current?.removeAttribute("data-scrolling"), 900);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
    // El alto de la página cambia al cargar imágenes/secciones: re-sincronizar.
    const ro = new ResizeObserver(() => update());
    ro.observe(document.body);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
      ro.disconnect();
      clearTimeout(idle);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed top-0 right-6 z-[900] h-screen w-[2px] max-[901px]:hidden">
      <div className="absolute inset-0 bg-gold/10" />
      <div
        ref={fillRef}
        className="absolute inset-0 origin-top scale-y-0 bg-[linear-gradient(to_bottom,rgba(201,169,110,0)_0%,var(--color-gold)_45%,rgba(201,169,110,0.2)_100%)]"
      />
      <div
        ref={pctRef}
        className="absolute top-0 -left-[34px] font-sans text-[10px] font-semibold tracking-[0.14em] whitespace-nowrap text-gold opacity-0 transition-opacity duration-300 data-scrolling:opacity-70 motion-reduce:transition-none"
      >
        0%
      </div>
      <div
        ref={orbRef}
        className="absolute top-0 left-1/2 -mt-[2px] -ml-[4.5px] size-[9px] rounded-full bg-gold shadow-[0_0_0_4px_rgba(201,169,110,0.16),0_0_16px_4px_rgba(201,169,110,0.6)] will-change-transform"
      />
    </div>
  );
}
