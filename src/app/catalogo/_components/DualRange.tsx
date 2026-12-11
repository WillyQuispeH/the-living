"use client";

interface DualRangeProps {
  min: number;
  max: number;
  lo: number;
  hi: number;
  onChange: (lo: number, hi: number) => void;
  fmt: (v: number) => string;
  /** Nombre del rango para lectores de pantalla ("Precio", "Superficie"). */
  label: string;
  step?: number;
}

// Pulgares del deslizador doble (.range-wrap del original).
const THUMB =
  "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:-mt-2 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-gold [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_2px_6px_rgba(0,0,0,0.15)] " +
  "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-gold [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[0_2px_6px_rgba(0,0,0,0.15)] " +
  "[&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:h-[3px] [&::-moz-range-track]:bg-transparent " +
  "focus-visible:outline-none focus-visible:[&::-webkit-slider-thumb]:outline-2 focus-visible:[&::-webkit-slider-thumb]:outline-offset-2 focus-visible:[&::-webkit-slider-thumb]:outline-coal focus-visible:[&::-moz-range-thumb]:outline-2 focus-visible:[&::-moz-range-thumb]:outline-offset-2 focus-visible:[&::-moz-range-thumb]:outline-coal";
const RANGE = `pointer-events-none absolute top-0 left-0 m-0 h-[34px] w-full appearance-none bg-transparent ${THUMB}`;

/** Caja de texto de los filtros (rangeInputStyle del original). */
export const FIELD =
  "min-w-0 flex-1 rounded-[2px] border border-ivory-2 bg-ivory px-[10px] py-[7px] text-center font-sans text-[12.5px] text-ink outline-none transition-colors focus-visible:border-gold";

const digits = (s: string) => Number(s.replace(/\D/g, "")) || 0;

/** Deslizador doble + cajas editables (legacy/js/Catalogo.js DualRange). */
export function DualRange({ min, max, lo, hi, onChange, fmt, label, step = 1 }: DualRangeProps) {
  const span = max - min || 1;
  const lp = ((lo - min) / span) * 100;
  const hp = ((hi - min) / span) * 100;
  return (
    <div>
      <div className="relative mt-1 h-[34px]">
        <div className="absolute inset-x-0 top-[15px] h-[3px] rounded-[2px] bg-ivory-2" />
        <div
          className="pointer-events-none absolute top-[15px] h-[3px] rounded-[2px] bg-gold"
          style={{ left: `${lp}%`, right: `${100 - hp}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={lo}
          aria-label={`${label} mínimo`}
          aria-valuetext={fmt(lo)}
          onChange={(e) => onChange(Math.min(+e.target.value, hi - 1), hi)}
          className={RANGE}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={hi}
          aria-label={`${label} máximo`}
          aria-valuetext={fmt(hi)}
          onChange={(e) => onChange(lo, Math.max(+e.target.value, lo + 1))}
          className={RANGE}
        />
      </div>
      <div className="mt-2 flex gap-2">
        <input
          type="text"
          inputMode="numeric"
          value={fmt(lo)}
          aria-label={`${label} mínimo`}
          onChange={(e) => onChange(Math.min(digits(e.target.value), hi - 1), hi)}
          className={FIELD}
        />
        <input
          type="text"
          inputMode="numeric"
          value={fmt(hi)}
          aria-label={`${label} máximo`}
          onChange={(e) => onChange(lo, Math.max(digits(e.target.value), lo + 1))}
          className={FIELD}
        />
      </div>
    </div>
  );
}
