"use client";

import type { RefObject } from "react";
import { PRICE_PRESETS } from "@/lib/properties/filters";
import { Chip } from "./primitives";
import { SearchPanel } from "./SearchPanel";

/** Tope del deslizador de precio del buscador (UF). En el máximo = "sin tope". */
export const HERO_PRICE_MAX = 100000;
const STEP = 500;

export const fmtUFNum = (n: number) => n.toLocaleString("es-CL");

/** Deslizador doble: dos <input type="range"> superpuestos, sólo los pulgares reciben el puntero. */
const RANGE =
  "absolute top-0 left-0 h-12 w-full cursor-pointer appearance-none bg-transparent outline-none pointer-events-none " +
  "[&::-webkit-slider-runnable-track]:h-0.5 [&::-webkit-slider-runnable-track]:bg-transparent " +
  "[&::-moz-range-track]:h-0.5 [&::-moz-range-track]:bg-transparent " +
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:-mt-2 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[1.5px] [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-gold [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_2px_8px_rgba(0,0,0,0.5)] [&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-200 [&::-webkit-slider-thumb]:ease-[cubic-bezier(0.16,1,0.3,1)] hover:[&::-webkit-slider-thumb]:scale-[1.15] " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[1.5px] [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-gold [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[0_2px_8px_rgba(0,0,0,0.5)] " +
  "focus-visible:[&::-webkit-slider-thumb]:shadow-[0_0_0_4px_rgba(212,175,122,0.25)] focus-visible:[&::-moz-range-thumb]:shadow-[0_0_0_4px_rgba(212,175,122,0.25)]";

interface PricePanelProps {
  anchorRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  /** UF. */
  min: number;
  /** UF; `HERO_PRICE_MAX` = sin tope. */
  max: number;
  onChange: (min: number, max: number) => void;
}

/** Panel "Rango de precio (UF)" del buscador (legacy `PrecioPanel`). */
export function PricePanel({ anchorRef, onClose, min, max, onChange }: PricePanelProps) {
  const pctMin = (min / HERO_PRICE_MAX) * 100;
  const pctMax = (max / HERO_PRICE_MAX) * 100;
  return (
    <SearchPanel wide anchorRef={anchorRef} onClose={onClose} label="Rango de precio">
      <div className="mb-[26px] font-sans text-[12px] font-semibold tracking-[0.2em] text-gold uppercase">
        Rango de precio (UF)
      </div>
      <div className="relative mb-[10px] h-12">
        <div className="absolute inset-x-0 top-[23px] h-px bg-white/12" />
        <div className="absolute top-[22px] h-0.5 bg-gold" style={{ left: `${pctMin}%`, right: `${100 - pctMax}%` }} />
        <input
          type="range"
          min={0}
          max={HERO_PRICE_MAX}
          step={STEP}
          value={min}
          onChange={(e) => onChange(Math.min(Number(e.target.value), max - STEP), max)}
          aria-label="Precio mínimo"
          aria-valuetext={`UF ${fmtUFNum(min)}`}
          className={RANGE}
        />
        <input
          type="range"
          min={0}
          max={HERO_PRICE_MAX}
          step={STEP}
          value={max}
          onChange={(e) => onChange(min, Math.max(Number(e.target.value), min + STEP))}
          aria-label="Precio máximo"
          aria-valuetext={`UF ${fmtUFNum(max)}${max >= HERO_PRICE_MAX ? " o más" : ""}`}
          className={RANGE}
        />
      </div>
      <div className="mb-6 flex justify-between font-sans text-[15.5px] font-normal tracking-[0.01em] text-white">
        <span>
          <span className="mb-1 block text-[11px] font-semibold tracking-[0.18em] text-white/62">MÍN</span>
          UF {fmtUFNum(min)}
        </span>
        <span className="text-right">
          <span className="mb-1 block text-[11px] font-semibold tracking-[0.18em] text-white/62">MÁX</span>
          UF {fmtUFNum(max)}
          {max >= HERO_PRICE_MAX ? "+" : ""}
        </span>
      </div>
      <div className="mb-3 font-sans text-[11px] font-semibold tracking-[0.2em] text-white/67 uppercase">Sugerencias</div>
      <div className="flex flex-wrap gap-[6px]">
        {PRICE_PRESETS.map((p) => {
          const pMax = p.max ?? HERO_PRICE_MAX;
          return (
            <Chip key={p.label} compact active={p.min === min && pMax === max} onClick={() => onChange(p.min, pMax)}>
              {p.label}
            </Chip>
          );
        })}
      </div>
    </SearchPanel>
  );
}
