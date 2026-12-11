"use client";

import { useEffect, useRef } from "react";

interface CursorAuraProps {
  /** id de la sección sobre la que se muestra el halo (el hero de Inicio). */
  targetId?: string;
}

/**
 * Halo dorado que sigue al puntero, visible sólo sobre el hero (legacy/index.html "cursor-aura").
 * z-index 1: queda bajo el contenido del hero. Desactivado en táctil, <900px y con movimiento reducido.
 */
export function CursorAura({ targetId = "inicio" }: CursorAuraProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const aura = ref.current;
    if (!aura) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (reduce || !fine) return;

    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let cx = tx;
    let cy = ty;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const hero = document.getElementById(targetId);
      let over = false;
      if (hero) {
        const r = hero.getBoundingClientRect();
        over = e.clientY >= r.top && e.clientY <= r.bottom;
      }
      aura.style.opacity = over ? "1" : "0";
    };
    const onLeave = () => {
      aura.style.opacity = "0";
    };
    const loop = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      aura.style.transform = `translate3d(${cx}px,${cy}px,0)`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [targetId]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[1] -mt-[230px] -ml-[230px] size-[460px] rounded-full bg-[radial-gradient(circle,rgba(201,169,110,0.06),rgba(201,169,110,0.025)_42%,transparent_70%)] opacity-0 mix-blend-screen transition-opacity duration-[600ms] ease-[ease] will-change-transform max-[901px]:hidden motion-reduce:hidden pointer-coarse:hidden"
    />
  );
}
