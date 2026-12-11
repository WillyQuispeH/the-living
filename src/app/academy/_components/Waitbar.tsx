"use client";

import { useEffect, useState } from "react";

/**
 * Barra fija "Primera tanda: solo 10 cupos": aparece al bajar y se oculta cuando ya hay
 * un botón para postular a la vista (lista previa, "Tu camino") o en el formulario.
 */
export function Waitbar({ formId, launchId, nextId }: { formId: string; launchId: string; nextId: string }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const inView = (id: string, bottomRatio = 1) => {
      const el = document.getElementById(id);
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.top < window.innerHeight * bottomRatio && r.bottom > 0;
    };
    const update = () => {
      const covered = inView(formId, 0.85) || inView(launchId) || inView(nextId);
      setOn(window.scrollY > window.innerHeight * 0.6 && !covered);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [formId, launchId, nextId]);

  return (
    <div
      role="region"
      aria-label="Lista previa"
      aria-hidden={!on}
      inert={!on}
      className={`fixed bottom-[18px] left-1/2 z-[950] flex max-w-[calc(100%-24px)] items-center gap-[18px] border border-gold/35 bg-coal/94 py-2.5 pr-2.5 pl-5 shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-[12px] transition-transform duration-450 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] max-[520px]:right-3 max-[520px]:bottom-3 max-[520px]:left-3 max-[520px]:max-w-none max-[520px]:justify-between max-[520px]:gap-2.5 max-[520px]:pl-3.5 ${
        on
          ? "-translate-x-1/2 translate-y-0 max-[520px]:translate-x-0"
          : "-translate-x-1/2 translate-y-[140%] max-[520px]:translate-x-0"
      }`}
    >
      <p className="flex items-center gap-2.5 text-xs whitespace-nowrap text-white/85">
        <span className="size-2 shrink-0 animate-[academy-pulse_1.6s_infinite] rounded-full bg-gold" />
        Primera tanda: solo 10 cupos{" "}
        <small className="text-[11px] text-white/50 max-[520px]:hidden">· Lista previa abierta</small>
      </p>
      <a
        href={`#${formId}`}
        className="inline-flex items-center justify-center bg-gold px-[18px] py-3 text-[10px] font-bold tracking-[0.18em] text-coal uppercase transition-transform duration-200 hover:-translate-y-0.5"
      >
        Postular
      </a>
    </div>
  );
}
