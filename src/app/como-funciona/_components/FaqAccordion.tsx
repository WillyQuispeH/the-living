"use client";

import { useState } from "react";
import { FAQS } from "./content";
import { BuyerIcon, OwnerIcon, PlusIcon } from "./icons";

/** Comisiones de venta y arriendo (respuesta a "¿Cuánto cobran de comisión?"). */
function ComisionInfo() {
  return (
    <div>
      <p className="mb-3.5">Solo se paga si la operación se cierra con éxito. Si no se concreta, no pagas nada.</p>
      <div className="grid grid-cols-2 gap-3 max-[520px]:grid-cols-1">
        {[
          {
            tag: "Venta",
            value: "2% + IVA",
            what: "del precio total de venta",
            who: "Lo paga el vendedor y también el comprador (2% + IVA cada uno).",
          },
          {
            tag: "Arriendo",
            value: "50% + IVA",
            what: "de un mes de arriendo",
            who: "Lo paga el propietario y también el arrendatario (50% + IVA cada uno).",
          },
        ].map((c) => (
          <div
            key={c.tag}
            className="flex flex-col gap-[3px] border border-t-[3px] border-coal/8 border-t-gold bg-white px-[18px] py-4"
          >
            <span className="text-[10.5px] font-bold tracking-[0.2em] text-gold uppercase">{c.tag}</span>
            <b className="text-[26px] leading-[1.15] font-bold text-coal">{c.value}</b>
            <span className="text-sm font-medium text-coal">{c.what}</span>
            <small className="mt-1.5 text-[13px] leading-normal text-muted">{c.who}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

const CATEGORY_ICON = { buyers: <BuyerIcon />, owners: <OwnerIcon /> } as const;

/** Dos columnas de preguntas frecuentes; solo una respuesta abierta a la vez. */
export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="mx-auto mt-16 grid max-w-[1180px] grid-cols-2 gap-7 max-[900px]:grid-cols-1">
      {FAQS.map((cat) => (
        <div
          key={cat.id}
          className="border-t-[3px] border-gold bg-ivory px-[34px] pt-8 pb-[18px] shadow-[0_24px_60px_rgba(0,0,0,0.3)] max-[700px]:px-5 max-[700px]:pt-6 max-[700px]:pb-2.5"
        >
          <p className="mb-6 flex items-center gap-2.5 border-b border-gold/35 pb-3.5 text-[13px] font-semibold tracking-[0.16em] text-gold uppercase">
            {CATEGORY_ICON[cat.id]}
            {cat.title}
          </p>
          {cat.items.map((item, i) => {
            const id = `${cat.id}-${i}`;
            const open = openId === id;
            return (
              <div
                key={id}
                className={`relative border-b border-coal/10 transition-[padding] duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
                  open ? "pl-3.5 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-gold" : ""
                }`}
              >
                <h3>
                  <button
                    type="button"
                    id={`faq-q-${id}`}
                    aria-expanded={open}
                    aria-controls={`faq-a-${id}`}
                    onClick={() => setOpenId(open ? null : id)}
                    className={`flex w-full items-start justify-between gap-4 py-5 pr-10 text-left text-base leading-[1.45] font-medium transition-colors duration-200 ${
                      open ? "text-gold" : "text-coal"
                    }`}
                  >
                    <span>{item.q}</span>
                    <span
                      className={`mt-0.5 size-[18px] shrink-0 transition-[transform,color] duration-300 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
                        open ? "rotate-45 text-gold" : "text-coal/40"
                      }`}
                    >
                      <PlusIcon />
                    </span>
                  </button>
                </h3>
                <div
                  id={`faq-a-${id}`}
                  role="region"
                  aria-labelledby={`faq-q-${id}`}
                  inert={!open}
                  className={`overflow-hidden transition-[max-height] duration-400 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
                    open ? "max-h-[900px]" : "max-h-0"
                  }`}
                >
                  <div className="max-w-[560px] pb-[22px] text-[15.5px] leading-[1.75] text-pretty text-ink">
                    {item.comision ? <ComisionInfo /> : item.a}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
