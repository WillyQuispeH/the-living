"use client";

import { useEffect } from "react";

/**
 * Paralaje de la portada (legacy/index.html "FUTURISTIC FX ENGINE"):
 * - Los títulos de sección (`[data-parallax-heading]`) se desplazan hasta ±26px
 *   según su posición en pantalla, desde 850ms después de aparecer (para no
 *   pisar su animación de entrada).
 * - Las fotos (`[data-parallax-img]`) mueven su encuadre vertical ±8%.
 * Se actualiza por rAF al hacer scroll. Nada con movimiento reducido.
 * (El riel de scroll y el halo del cursor son ScrollRail y CursorAura.)
 */
export function HomeFx() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const active = new WeakSet<Element>();
    const registered = new WeakSet<Element>();
    const timers: ReturnType<typeof setTimeout>[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const el = e.target;
          timers.push(setTimeout(() => active.add(el), 850));
          io.unobserve(el);
        });
      },
      { threshold: 0.25 },
    );

    const collect = () => {
      document.querySelectorAll("[data-parallax-heading]").forEach((h) => {
        if (registered.has(h)) return;
        registered.add(h);
        io.observe(h);
      });
    };

    let ticking = false;
    const apply = () => {
      ticking = false;
      const vh = window.innerHeight;
      const cy = vh / 2;
      document.querySelectorAll<HTMLElement>("[data-parallax-heading]").forEach((el) => {
        if (!active.has(el)) return;
        const r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        const off = (r.top + r.height / 2 - cy) / vh;
        el.style.transform = `translateY(${(off * -26).toFixed(1)}px)`;
      });
      document.querySelectorAll<HTMLElement>("[data-parallax-img]").forEach((im) => {
        const r = im.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const off = (r.top + r.height / 2 - cy) / vh;
        im.style.objectPosition = `center ${(50 + off * 16).toFixed(1)}%`;
      });
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(apply);
    };

    collect();
    apply();
    [700, 1800, 3500].forEach((t) =>
      timers.push(
        setTimeout(() => {
          collect();
          apply();
        }, t),
      ),
    );
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return null;
}
