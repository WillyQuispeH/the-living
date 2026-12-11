"use client";

import { useRef, useState, type Dispatch, type SetStateAction } from "react";
import { budgetRange, STEPS, ufFmt, ZONAS, type Prefs, type StepOption } from "./match-data";

const OPTION =
  "flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-[1.5px] px-[22px] py-[18px] text-left transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** Cuestionario de 6 pasos (Quiz). */
export function Quiz({
  prefs,
  setPrefs,
  onFinish,
  onExit,
}: {
  prefs: Prefs;
  setPrefs: Dispatch<SetStateAction<Prefs>>;
  onFinish: () => void;
  onExit: () => void;
}) {
  const [i, setI] = useState(0);
  const advancingRef = useRef(false);
  const step = STEPS[i];
  const total = STEPS.length;
  const last = i === total - 1;

  const next = () => (last ? onFinish() : setI(i + 1));
  const back = () => (i > 0 ? setI(i - 1) : onExit());

  const pickSingle = (v: StepOption["value"]) => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    setPrefs((p) => ({ ...p, [step.id]: v }));
    setTimeout(() => {
      advancingRef.current = false;
      next();
    }, 260);
  };

  const toggleArr = (key: "tipos" | "zonas" | "prioridad", v: string, max?: number) =>
    setPrefs((p) => {
      const cur = p[key];
      const nextArr = cur.includes(v) ? cur.filter((x) => x !== v) : max && cur.length >= max ? [...cur.slice(1), v] : [...cur, v];
      return { ...p, [key]: nextArr };
    });

  const { min: bMin, max: bMax, step: bStep } = budgetRange(prefs.op);
  const isRent = prefs.op === "Arriendo";

  return (
    <section className="relative flex min-h-screen flex-col px-5 pt-24 pb-10">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(100%_70%_at_50%_0%,rgba(201,169,110,0.10),transparent_55%),var(--color-coal)]"
      />
      <div className="relative mx-auto flex w-full max-w-[680px] flex-1 flex-col">
        <div className="mb-12 flex items-center gap-3.5">
          <button
            type="button"
            onClick={back}
            aria-label="Atrás"
            className="cursor-pointer p-1 text-[22px] leading-none text-ivory/60 hover:text-ivory focus-visible:outline-2 focus-visible:outline-gold"
          >
            ‹
          </button>
          <div
            role="progressbar"
            aria-label="Progreso del cuestionario"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={i + 1}
            className="h-[3px] flex-1 overflow-hidden rounded-[3px] bg-ivory/12"
          >
            <div
              className="h-full rounded-[3px] bg-gold transition-[width] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ width: `${((i + 1) / total) * 100}%` }}
            />
          </div>
          <span className="min-w-[38px] text-right text-[12.5px] tracking-[0.1em] text-ivory/50">
            {i + 1}/{total}
          </span>
        </div>

        <fieldset key={i} className="flex-1 animate-fade-up">
          <legend className="contents">
            <h2 className="mb-3 text-[clamp(25px,4.4vw,38px)] leading-[1.18] font-bold tracking-[-0.02em] text-ivory">
              {step.q}
            </h2>
          </legend>
          <p className="mb-[38px] text-[14.5px] leading-[1.5] text-ivory/65">{step.sub}</p>

          {(step.kind === "single" || step.kind === "multi") && (
            <div
              className={`grid gap-3.5 ${step.options.length > 3 ? "grid-cols-[repeat(auto-fit,minmax(150px,1fr))]" : "grid-cols-1"}`}
            >
              {step.options.map((opt) => {
                const selected =
                  step.kind === "single"
                    ? prefs[step.id] === opt.value
                    : (prefs[step.id] as string[]).includes(String(opt.value));
                return (
                  <button
                    key={String(opt.value)}
                    type="button"
                    role={step.kind === "single" ? "radio" : "checkbox"}
                    aria-checked={selected}
                    onClick={() =>
                      step.kind === "single" ? pickSingle(opt.value) : toggleArr(step.id, String(opt.value), step.max)
                    }
                    className={`${OPTION} ${selected ? "border-gold bg-gold/16" : "border-ivory/12 bg-ivory/5 hover:bg-ivory/9"}`}
                  >
                    <span>
                      <span
                        className={`block text-[17.5px] font-semibold tracking-[-0.01em] ${selected ? "text-gold-light" : "text-ivory"}`}
                      >
                        {opt.label}
                      </span>
                      {opt.hint && <span className="mt-1 block text-[14px] text-ivory/55">{opt.hint}</span>}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`size-[22px] shrink-0 transition-all duration-200 ${step.kind === "single" ? "rounded-full" : "rounded"} ${
                        selected ? "border-[6px] border-gold" : "border-[1.5px] border-ivory/30"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}

          {step.kind === "zonas" && (
            <div className="flex flex-wrap gap-3">
              {ZONAS.map((z) => {
                const selected = prefs.zonas.includes(z.key);
                return (
                  <button
                    key={z.key}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => toggleArr("zonas", z.key)}
                    className={`cursor-pointer rounded-[40px] border px-[22px] py-[13px] text-[15px] font-semibold tracking-[-0.01em] transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                      selected ? "border-gold bg-gold text-coal" : "border-ivory/15 bg-ivory/5 text-ivory/85 hover:bg-ivory/9"
                    }`}
                  >
                    {selected ? "✓ " : ""}
                    {z.label}
                  </button>
                );
              })}
            </div>
          )}

          {step.kind === "budget" && (
            <div className="mt-2.5">
              <div className="mb-[34px] text-center">
                <output
                  htmlFor="match-budget"
                  className="text-[clamp(38px,8vw,60px)] leading-none font-bold tracking-[-0.02em] text-gold-light"
                >
                  {ufFmt(prefs.budget)}
                </output>
                <span className="mt-2.5 block text-[14px] font-medium tracking-[0.06em] text-ivory/55">
                  {isRent ? "por mes" : "precio máximo"} {prefs.budget >= bMax ? "· o más" : ""}
                </span>
              </div>
              <input
                id="match-budget"
                type="range"
                aria-label="Presupuesto máximo"
                aria-valuetext={`${ufFmt(prefs.budget)}${isRent ? " por mes" : ""}`}
                min={bMin}
                max={bMax}
                step={bStep}
                value={Math.min(prefs.budget, bMax)}
                onChange={(e) => {
                  const budget = Number(e.target.value);
                  setPrefs((p) => ({ ...p, budget }));
                }}
                className="h-1 w-full cursor-pointer accent-gold"
              />
              <div className="mt-3 flex justify-between text-[12.5px] text-ivory/40">
                <span>{ufFmt(bMin)}</span>
                <span>{ufFmt(bMax)}+</span>
              </div>
            </div>
          )}
        </fieldset>

        <div className="mt-9 flex items-center justify-between pt-5">
          <button
            type="button"
            onClick={back}
            className="cursor-pointer text-[12.5px] tracking-[0.14em] text-ivory/50 uppercase hover:text-ivory focus-visible:outline-2 focus-visible:outline-gold"
          >
            {i === 0 ? "Cancelar" : "Atrás"}
          </button>
          {step.kind === "single" ? (
            <span className="text-[12px] tracking-[0.1em] text-ivory/35 uppercase">Elige una opción</span>
          ) : (
            <button
              type="button"
              onClick={next}
              className="cursor-pointer rounded-[2px] bg-gold px-10 py-[15px] text-[13.5px] font-semibold tracking-[0.14em] text-coal uppercase transition-all duration-200 hover:bg-gold-light focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              {last ? "Ver mis matches →" : "Continuar →"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
