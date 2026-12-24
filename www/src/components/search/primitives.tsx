// Piezas del buscador (legacy/js/index.js: Chip, ActiveChip, PanelLabel, PanelClear, ClearX).
// Sin estado: se usan desde componentes cliente.
import type { MouseEvent, ReactNode } from "react";
import { Close } from "@/components/ui/Icons";
import { XIcon } from "./icons";

/** Dorado de los controles del buscador (rgba(212,175,122,…) en el original). */
export const SEARCH_GOLD = "rgba(212,175,122,0.95)";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";

export function PanelLabel({ children }: { children: ReactNode }) {
  return (
    <div className="mb-[14px] font-sans text-[12px] font-semibold tracking-[0.2em] text-gold uppercase">{children}</div>
  );
}

export function PanelClear({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`mt-4 cursor-pointer border-0 border-b border-solid border-white/15 bg-transparent p-0 pb-px font-sans text-[12.5px] tracking-[0.02em] text-white/72 transition-[color,border-color] duration-[220ms] ${EASE} hover:border-gold hover:text-white focus-visible:outline-1 focus-visible:outline-gold`}
    >
      {children}
    </button>
  );
}

interface ChipProps {
  children: ReactNode;
  active: boolean;
  onClick: () => void;
  /** Tamaño de las sugerencias de precio (algo más compacto). */
  compact?: boolean;
}

/** Píldora seleccionable de los paneles. */
export function Chip({ children, active, onClick, compact = false }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`cursor-pointer rounded-full border border-solid font-sans font-medium tracking-[0.02em] transition-all duration-[220ms] ${EASE} focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        compact ? "px-[14px] py-2 text-[12.5px]" : "px-4 py-[9px] text-[13.5px]"
      } ${
        active
          ? "border-[rgba(212,175,122,0.95)] bg-[rgba(212,175,122,0.95)] text-coal"
          : "border-white/14 bg-transparent text-white/85 hover:border-[rgba(212,175,122,0.5)] hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

/** Chip de "Filtros activos" con botón para quitarlo. */
export function ActiveChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-[rgba(212,175,122,0.28)] bg-[rgba(212,175,122,0.10)] py-[6px] pr-[6px] pl-[14px] font-sans text-[12.5px] font-medium tracking-[0.04em] text-gold">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Quitar ${label}`}
        className={`inline-flex size-5 cursor-pointer items-center justify-center rounded-full border-0 bg-white/6 text-gold transition-[background-color] duration-[220ms] ${EASE} hover:bg-white/12 focus-visible:outline-1 focus-visible:outline-gold`}
      >
        <Close size={10} />
      </button>
    </span>
  );
}

/**
 * "×" pequeño para limpiar la selección de un campo. En el original era un
 * <button> anidado dentro del botón del campo (HTML inválido); aquí es un
 * botón hermano que el campo posiciona encima de un hueco reservado.
 */
export function ClearX({ onClick, label = "Limpiar selección", className = "" }: {
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      onMouseDown={(e) => e.stopPropagation()}
      className={`inline-flex size-[22px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-white/72 transition-all duration-[180ms] ${EASE} hover:bg-white/8 hover:text-white focus-visible:outline-1 focus-visible:outline-gold ${className}`}
    >
      <XIcon size={11} />
    </button>
  );
}
