"use client";

import { useId, useState, type ReactNode } from "react";

interface FooterColumnProps {
  title: string;
  children: ReactNode;
  className?: string;
}

/**
 * Columna del footer. En móvil (≤760px) es un acordeón con "+"/"−"
 * (legacy/mobile-shell.js); en pantallas mayores siempre está abierta.
 */
export function FooterColumn({ title, children, className = "" }: FooterColumnProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`max-[761px]:border-b max-[761px]:border-gold/10 ${className}`}>
      {/* Escritorio: título estático. */}
      <div className="mb-6 text-[12.5px] font-bold tracking-[0.22em] text-gold uppercase max-[761px]:hidden">
        {title}
      </div>
      {/* Móvil: botón del acordeón. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className="hidden w-full items-center justify-between border-0 bg-transparent py-[18px] text-left font-sans text-[12.5px] font-bold tracking-[0.22em] text-gold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold max-[761px]:flex"
      >
        {title}
        <span aria-hidden="true" className="text-[22px] leading-none font-light">
          {open ? "−" : "+"}
        </span>
      </button>
      <div
        id={id}
        className={`max-[761px]:overflow-hidden max-[761px]:transition-[max-height,padding,visibility] max-[761px]:duration-300 max-[761px]:ease-in-out ${
          open ? "max-[761px]:max-h-[400px] max-[761px]:pb-[18px]" : "max-[761px]:invisible max-[761px]:max-h-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
