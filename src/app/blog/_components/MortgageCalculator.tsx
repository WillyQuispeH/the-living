"use client";

import { useState } from "react";
import { whatsappUrl } from "@/lib/site";

/** Valor de la UF en pesos usado por la calculadora del sitio anterior. */
const UF_CLP = 38500;
const ANNUAL_RATE = 0.045;
const YEARS = 25;

function monthlyPayment(price: number, downPct: number) {
  const amount = price * (1 - downPct / 100);
  if (amount <= 0) return 0;
  const r = ANNUAL_RATE / 12;
  const n = YEARS * 12;
  return (amount * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
}

const rangeClass =
  "h-0.5 flex-1 cursor-pointer appearance-none bg-coal/15 outline-none [&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-gold [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gold";

/** "Calculadora rápida" del sidebar de la Revista: dividendo a 25 años al 4,5 % anual. */
export function MortgageCalculator() {
  const [price, setPrice] = useState(8000);
  const [downPct, setDownPct] = useState(20);
  const payment = monthlyPayment(price, downPct);

  return (
    <>
      <div className="mb-[18px]">
        <label htmlFor="calc-precio" className="mb-2.5 block text-xs font-semibold tracking-[0.12em] text-coal/82 uppercase">
          Precio (UF)
        </label>
        <div className="flex items-center gap-2.5">
          <input
            id="calc-precio"
            type="range"
            min={2000}
            max={50000}
            step={500}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className={rangeClass}
          />
          <span className="min-w-[60px] text-right text-base font-bold text-gold">{price.toLocaleString("es-CL")}</span>
        </div>
      </div>
      <div className="mb-[18px]">
        <label htmlFor="calc-pie" className="mb-2.5 block text-xs font-semibold tracking-[0.12em] text-coal/82 uppercase">
          Pie ({downPct}%)
        </label>
        <div className="flex items-center gap-2.5">
          <input
            id="calc-pie"
            type="range"
            min={10}
            max={50}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
            className={rangeClass}
          />
          <span className="min-w-[60px] text-right text-base font-bold text-gold">{downPct}%</span>
        </div>
      </div>
      <div className="mt-6 border-l-2 border-gold bg-gold/6 p-[22px]" aria-live="polite">
        <div className="mb-2 text-[11.5px] font-bold tracking-[0.16em] text-gold uppercase">Dividendo estimado / mes</div>
        <div className="text-[26px] font-bold tracking-[-0.01em] text-coal">
          UF {payment.toFixed(1)}
          <span className="ml-1 text-sm text-gold">
            ≈ ${(payment * UF_CLP).toLocaleString("es-CL", { maximumFractionDigits: 0 })}
          </span>
        </div>
      </div>
      <div className="mt-[18px] text-right">
        <a
          href={whatsappUrl("Hola, quiero simular un crédito para una propiedad")}
          target="_blank"
          rel="noopener"
          className="inline-block border-b border-gold/30 pb-[3px] text-xs font-semibold tracking-[0.14em] text-gold uppercase transition-colors hover:border-gold"
        >
          Simular con un asesor →
        </a>
      </div>
    </>
  );
}
