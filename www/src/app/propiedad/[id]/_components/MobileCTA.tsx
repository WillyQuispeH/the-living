"use client";

import { useEffect, useState } from "react";
import { PostularBtn } from "./ContactSidebar";
import { waLink, type PropertyVM } from "./view-model";

/** Barra fija inferior en móvil (≤760px) tras 300px de scroll (MobileCTA). */
export function MobileCTA({ p }: { p: PropertyVM }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const h = () => setShow(window.scrollY > 300);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  // Deja espacio al final de la página para que la barra no tape el pie.
  useEffect(() => {
    document.body.classList.toggle("max-[760px]:pb-[72px]", show);
    return () => document.body.classList.remove("max-[760px]:pb-[72px]");
  }, [show]);

  return (
    <div
      aria-hidden={show ? undefined : true}
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-[1000] hidden items-center justify-between gap-3 bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] ${
        show ? "max-[760px]:flex max-[760px]:animate-sheet-in" : ""
      }`}
    >
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-muted uppercase">Desde</p>
        <p className="truncate font-display text-[20px] leading-none font-medium text-ink">{p.price}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        {p.isRent && <PostularBtn compact />}
        <a
          href={waLink(p.broker.whatsapp, `Hola, me interesa la propiedad "${p.title}" (${p.price})`)}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-whatsapp px-4 py-[11px] text-[12.5px] font-semibold tracking-[0.08em] text-white uppercase"
        >
          WhatsApp
        </a>
        <a
          href="#sidebar"
          className="bg-coal px-4 py-[11px] text-[12.5px] font-semibold tracking-[0.08em] text-gold uppercase"
        >
          Contactar
        </a>
      </div>
    </div>
  );
}
