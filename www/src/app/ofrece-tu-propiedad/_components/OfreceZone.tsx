"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { OwnerForm } from "./OwnerForm";
import { EYEBROW, ZONE_SUB, ZONE_THEME, ZONE_TITLE, ZONE_VARS, type Operacion } from "./theme";

const OPTIONS: { value: Operacion; label: string; dot: string }[] = [
  {
    value: "Vender",
    label: "Quiero vender",
    dot: "bg-[#f7f5f1] shadow-[0_0_0_1px_rgba(20,20,18,0.3)]",
  },
  {
    value: "Arrendar",
    label: "Quiero arrendar",
    dot: "bg-[#050504] shadow-[0_0_0_1px_rgba(128,128,128,0.6)]",
  },
];

/**
 * Portada + formulario + proceso: todo cambia de tema según se elija vender o
 * arrendar. `children` (el proceso, componente de servidor) hereda las variables.
 */
export function OfreceZone({ children }: { children: ReactNode }) {
  const [op, setOp] = useState<Operacion>("Vender");
  const formRef = useRef<HTMLElement>(null);

  return (
    <div
      className={`${ZONE_VARS} ${ZONE_THEME[op]} bg-(--z-bg) text-(--z-fg) transition-[background-color,color] duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]`}
    >
      {/* PORTADA */}
      <section className="relative overflow-hidden bg-coal px-6 py-[150px] text-center text-white">
        <Image
          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920&q=80"
          alt=""
          fill
          preload
          sizes="100vw"
          className="object-cover brightness-[0.32]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(201,169,110,0.22),transparent_60%),linear-gradient(180deg,rgba(20,20,18,0.25),rgba(20,20,18,0.8))]"
        />
        <div className="relative z-1 mx-auto max-w-[1280px]">
          <p className={`${EYEBROW} text-gold`}>Evaluación gratuita</p>
          <h1 className={`${ZONE_TITLE} mb-3.5 text-[clamp(40px,5vw,64px)] text-white`}>
            Cuéntanos sobre tu propiedad
          </h1>
          <p className={`${ZONE_SUB} mx-auto max-w-[560px] text-white/82`}>
            Elige qué quieres hacer con tu propiedad y completa el formulario. Un ejecutivo te contactará en menos de 24
            horas.
          </p>
          <div className="mt-[34px] mb-10 flex justify-center max-[900px]:mb-7">
            <div
              role="group"
              aria-label="¿Vender o arrendar?"
              className="inline-flex gap-1.5 rounded-[40px] border border-gold/50 bg-coal/45 p-1.5 backdrop-blur-[8px] max-[900px]:w-full"
            >
              {OPTIONS.map((o) => {
                const on = op === o.value;
                const activeBg = o.value === "Vender" ? "bg-ivory text-coal" : "bg-gold text-coal";
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setOp(o.value)}
                    className={`inline-flex items-center gap-2.5 rounded-[30px] px-[30px] py-4 text-sm font-bold tracking-[0.08em] uppercase transition-[background-color,color] duration-[250ms] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold max-[900px]:flex-1 max-[900px]:justify-center max-[900px]:px-2.5 max-[900px]:py-[15px] max-[900px]:text-[12.5px] ${on ? activeBg : "text-white/80 hover:text-white"}`}
                  >
                    <span aria-hidden className={`size-3 rounded-full ${o.dot}`} />
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FORMULARIO */}
      <section
        ref={formRef}
        aria-label="Formulario de evaluación"
        className="bg-(--z-bg2) px-8 pb-24 transition-[background-color] duration-500 max-[900px]:px-6 max-[900px]:pb-[72px]"
      >
        <div className="mx-auto max-w-[1280px]">
          <OwnerForm op={op} anchorRef={formRef} />
        </div>
      </section>

      {children}
    </div>
  );
}
