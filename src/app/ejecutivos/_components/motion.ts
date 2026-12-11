"use client";

import { useEffect, type CSSProperties, type RefObject } from "react";

// Animaciones de entrada del perfil (clases .reveal / .wipe / .glow de legacy/Ejecutivos.html).
// El hook marca con `data-in` los elementos `[data-reveal]` cuando entran en pantalla.

/** Sube 30px y aparece. */
export const REVEAL =
  "opacity-0 translate-y-[30px] transition-[opacity,translate] duration-[850ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] delay-(--rd) data-in:opacity-100 data-in:translate-y-0 motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none";

/** Barrido de izquierda a derecha para los títulos de sección. */
export const WIPE =
  "[clip-path:inset(0_100%_0_0)] transition-[clip-path] duration-[1050ms] ease-[cubic-bezier(0.25,0.46,0.45,0.94)] delay-(--rd) data-in:[clip-path:inset(0_0_0_0)] motion-reduce:[clip-path:none] motion-reduce:transition-none";

/** Tarjeta que aparece (REVEAL) y brilla en dorado al pasar el mouse. */
export const REVEAL_GLOW =
  "opacity-0 translate-y-[30px] [transition:opacity_.85s_cubic-bezier(0.25,0.46,0.45,0.94)_var(--rd,0s),translate_.85s_cubic-bezier(0.25,0.46,0.45,0.94)_var(--rd,0s),transform_.3s_cubic-bezier(0.25,0.46,0.45,0.94),box-shadow_.4s_cubic-bezier(0.25,0.46,0.45,0.94),border-color_.4s_cubic-bezier(0.25,0.46,0.45,0.94)] data-in:opacity-100 data-in:translate-y-0 hover:border-gold hover:shadow-[0_0_0_1px_rgba(201,169,110,0.25),0_20px_54px_-14px_rgba(201,169,110,0.5)] motion-reduce:opacity-100 motion-reduce:translate-y-0 motion-reduce:transition-none";

/** Retardo escalonado (`--rd`) para REVEAL / WIPE. */
export const delay = (s: number): CSSProperties => ({ "--rd": `${s}s` }) as CSSProperties;

/**
 * Revela `[data-reveal]` dentro de `root` al entrar en pantalla. Con movimiento
 * reducido (o sin IntersectionObserver) los muestra de inmediato; a los 4 s los
 * muestra todos por si el observador no llegara a dispararse.
 */
export function useReveal(root: RefObject<HTMLElement | null>, dep: unknown) {
  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const els = Array.from(host.querySelectorAll<HTMLElement>("[data-reveal]:not([data-in])"));
    const mark = (el: HTMLElement) => el.setAttribute("data-in", "");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(mark);
      return;
    }
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            mark(e.target as HTMLElement);
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const inView = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return r.bottom > 0 && r.top < window.innerHeight * 0.92;
    };
    const raf = requestAnimationFrame(() =>
      els.forEach((el) => {
        if (inView(el)) {
          mark(el);
          io.unobserve(el);
        }
      }),
    );
    const guard = window.setTimeout(() => els.forEach(mark), 4000);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(guard);
    };
  }, [root, dep]);
}
