"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ORIENTATIONS, PROPERTY_STATES, type FilterState } from "@/lib/properties/filters";
import { getFilterState, useFilters } from "@/stores/filters";
import {
  ADV_BATHROOMS,
  ADV_FEATURES,
  ADV_LIMITS,
  ADV_PARKING,
  ADV_STORAGE,
  advDefaults,
  countAdvanced,
  draftFromState,
  stateFromDraft,
  type AdvancedDraft,
  type NumRange,
} from "./advanced";
import { WindRose, XIcon } from "./icons";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";
const CLOSE_MS = 180;

/** Keyframes propias del modal (advOverlayOut / advModalOut / advFade del original). */
const KEYFRAMES = `@keyframes adv-overlay-out{from{opacity:1}to{opacity:0}}@keyframes adv-modal-out{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(.96)}}@keyframes adv-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){@keyframes adv-fade{from{opacity:0}to{opacity:1}}}`;

interface AdvancedFiltersModalProps {
  open: boolean;
  onClose: () => void;
  /**
   * Qué hacer con los filtros al aplicar. Por defecto se escriben en el store
   * de filtros (`useFilters`); el catálogo puede, además, navegar.
   */
  onApply?: (patch: Partial<FilterState>) => void;
}

/**
 * Modal "Filtros avanzados" (legacy/js/advanced-filters.js): superficie,
 * baños, estacionamientos, bodegas, estado, año, orientación y características.
 * Trabaja sobre un borrador y sólo cambia los filtros al pulsar "Aplicar".
 */
export function AdvancedFiltersModal({ open, onClose, onApply }: AdvancedFiltersModalProps) {
  const [closing, setClosing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  if (!open && !closing) return null;

  const handleClose = () => {
    if (closing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClose();
      return;
    }
    setClosing(true);
    timer.current = setTimeout(() => {
      setClosing(false);
      onClose();
    }, CLOSE_MS);
  };

  const apply = (patch: Partial<FilterState>) => {
    if (onApply) onApply(patch);
    else useFilters.getState().set(patch);
    handleClose();
  };

  return createPortal(<ModalBody closing={closing} onRequestClose={handleClose} onApply={apply} />, document.body);
}

function ModalBody({
  closing,
  onRequestClose,
  onApply,
}: {
  closing: boolean;
  onRequestClose: () => void;
  onApply: (patch: Partial<FilterState>) => void;
}) {
  // El borrador nace de los filtros vigentes cada vez que se abre el modal.
  const [draft, setDraft] = useState<AdvancedDraft>(() => draftFromState(getFilterState()));
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const onEscape = useEffectEvent(() => onRequestClose());

  // Escape, bloqueo del scroll de la página y manejo del foco.
  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onEscape();
    };
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, []);

  // Mantiene el foco dentro del diálogo.
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const els = dialogRef.current.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (!els.length) return;
    const first = els[0];
    const last = els[els.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const toggleArr = <K extends "bathrooms" | "parking" | "storage">(key: K, val: number) =>
    setDraft((d) => ({ ...d, [key]: d[key].includes(val) ? d[key].filter((x) => x !== val) : [...d[key], val] }));
  const toggleStr = <K extends "propertyState" | "orientation" | "features">(key: K, val: string) =>
    setDraft((d) => ({ ...d, [key]: d[key].includes(val) ? d[key].filter((x) => x !== val) : [...d[key], val] }));
  const setRange = (key: "surfaceUseful" | "surfaceTotal" | "constructionYear", v: NumRange) =>
    setDraft((d) => ({ ...d, [key]: v }));
  const isRange = (r: NumRange, min: number, max: number) => r.min === min && r.max === max;

  const draftCount = countAdvanced(draft);
  const L = ADV_LIMITS;

  return (
    <div
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onRequestClose();
      }}
      className={`fixed inset-0 z-[9000] flex items-center justify-center bg-black/70 p-[clamp(0px,4vw,32px)] backdrop-blur-[8px] ${
        closing
          ? `animate-[adv-overlay-out_180ms_cubic-bezier(0.16,1,0.3,1)_both]`
          : `animate-[fade-in_200ms_cubic-bezier(0.16,1,0.3,1)_both]`
      }`}
    >
      <style href="tl-advanced-filters-kf" precedence="default">
        {KEYFRAMES}
      </style>
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="advFiltersTitle"
        onKeyDown={onKeyDown}
        className={`flex h-auto max-h-[85vh] w-full max-w-[720px] flex-col rounded-[8px] border border-white/8 bg-[#0D0D0D] text-white shadow-[0_30px_80px_rgba(0,0,0,0.6)] max-[721px]:h-screen max-[721px]:max-h-screen max-[721px]:rounded-none ${
          closing
            ? "animate-[adv-modal-out_180ms_cubic-bezier(0.16,1,0.3,1)_both]"
            : "animate-[modal-in_250ms_cubic-bezier(0.16,1,0.3,1)_both]"
        }`}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-white/10 px-7 py-5">
          <h2 id="advFiltersTitle" className="m-0 font-display text-[22px] font-medium tracking-[0.005em]">
            Filtros avanzados
          </h2>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onRequestClose}
            aria-label="Cerrar"
            className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-white/82 transition-[background-color,color] duration-200 ${EASE} hover:bg-white/8 hover:text-white focus-visible:outline-1 focus-visible:outline-gold`}
          >
            <XIcon size={16} strokeWidth={1.5} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-7 pt-2 pb-7">
          <Section title="Superficie" delay={0}>
            <div>
              <MicroHeader>Superficie útil (m²)</MicroHeader>
              <RangeSlider
                label="Superficie útil"
                {...L.surfaceUseful}
                value={draft.surfaceUseful}
                onChange={(v) => setRange("surfaceUseful", v)}
                suffix="m²"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {(
                  [
                    ["Hasta 100", 0, 100],
                    ["100–200", 100, 200],
                    ["200–400", 200, 400],
                    ["+400", 400, 1000],
                  ] as const
                ).map(([label, min, max]) => (
                  <Pill
                    key={label}
                    active={isRange(draft.surfaceUseful, min, max)}
                    onClick={() => setRange("surfaceUseful", { min, max })}
                  >
                    {label}
                  </Pill>
                ))}
              </div>
            </div>
            <div className="mt-6">
              <MicroHeader>Superficie total (m²)</MicroHeader>
              <RangeSlider
                label="Superficie total"
                {...L.surfaceTotal}
                value={draft.surfaceTotal}
                onChange={(v) => setRange("surfaceTotal", v)}
                suffix="m²"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {(
                  [
                    ["Hasta 500", 0, 500],
                    ["500–1.000", 500, 1000],
                    ["1.000–2.500", 1000, 2500],
                    ["+2.500", 2500, 5000],
                  ] as const
                ).map(([label, min, max]) => (
                  <Pill
                    key={label}
                    active={isRange(draft.surfaceTotal, min, max)}
                    onClick={() => setRange("surfaceTotal", { min, max })}
                  >
                    {label}
                  </Pill>
                ))}
              </div>
            </div>
          </Section>

          <Section title="Baños y espacios" delay={30}>
            <MicroHeader>Baños</MicroHeader>
            <div className="flex flex-wrap gap-2">
              {ADV_BATHROOMS.map((n) => (
                <Pill key={n} active={draft.bathrooms.includes(n)} onClick={() => toggleArr("bathrooms", n)}>
                  {n === 5 ? "5+" : n}
                </Pill>
              ))}
            </div>
            <MicroHeader>Estacionamientos</MicroHeader>
            <div className="flex flex-wrap gap-2">
              {ADV_PARKING.map((n) => (
                <Pill key={n} active={draft.parking.includes(n)} onClick={() => toggleArr("parking", n)}>
                  {n === 4 ? "4+" : n}
                </Pill>
              ))}
            </div>
            <MicroHeader>Bodegas</MicroHeader>
            <div className="flex flex-wrap gap-2">
              {ADV_STORAGE.map((n) => (
                <Pill key={n} active={draft.storage.includes(n)} onClick={() => toggleArr("storage", n)}>
                  {n === 2 ? "2+" : n}
                </Pill>
              ))}
            </div>
          </Section>

          <Section title="Año y estado" delay={60}>
            <MicroHeader>Estado de la propiedad</MicroHeader>
            <div className="flex flex-wrap gap-2">
              {PROPERTY_STATES.map((s) => (
                <Pill key={s} active={draft.propertyState.includes(s)} onClick={() => toggleStr("propertyState", s)}>
                  {s}
                </Pill>
              ))}
            </div>
            <MicroHeader>Año de construcción</MicroHeader>
            <RangeSlider
              label="Año de construcción"
              {...L.constructionYear}
              value={draft.constructionYear}
              onChange={(v) => setRange("constructionYear", v)}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <Pill
                active={isRange(draft.constructionYear, 2021, 2026)}
                onClick={() => setRange("constructionYear", { min: 2021, max: 2026 })}
              >
                Solo nuevas (últimos 5 años)
              </Pill>
            </div>
          </Section>

          <Section title="Orientación" deco={<WindRose />} delay={90}>
            <div className="grid grid-cols-4 gap-2 max-[721px]:grid-cols-2">
              {ORIENTATIONS.map((o) => (
                <Pill key={o} active={draft.orientation.includes(o)} onClick={() => toggleStr("orientation", o)}>
                  {o}
                </Pill>
              ))}
            </div>
          </Section>

          <Section title="Características y amenities" delay={120}>
            {Object.entries(ADV_FEATURES).map(([group, items]) => (
              <div key={group}>
                <MicroHeader>{group}</MicroHeader>
                <div className="flex flex-wrap gap-2">
                  {items.map((f) => (
                    <Pill key={f} active={draft.features.includes(f)} onClick={() => toggleStr("features", f)}>
                      {f}
                    </Pill>
                  ))}
                </div>
              </div>
            ))}
          </Section>
        </div>

        <footer className="flex shrink-0 items-center justify-between gap-4 border-t border-white/10 px-7 py-4">
          <button
            type="button"
            onClick={() => setDraft(advDefaults())}
            className={`cursor-pointer border-0 border-b border-solid border-white/20 bg-transparent px-0 py-2 font-sans text-[13.5px] font-medium tracking-[0.04em] text-white/82 transition-[color,border-color] duration-200 ${EASE} hover:border-gold hover:text-white focus-visible:outline-1 focus-visible:outline-gold`}
          >
            Limpiar todo
          </button>
          <button
            type="button"
            onClick={() => onApply(stateFromDraft(draft))}
            className={`inline-flex cursor-pointer items-center gap-[10px] rounded-[4px] border-0 bg-gold px-7 py-[14px] font-sans text-[13.5px] font-semibold tracking-[0.18em] text-[#0A0A0A] uppercase transition-[filter,letter-spacing] duration-[220ms] ${EASE} hover:tracking-[0.2em] hover:brightness-[1.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold`}
          >
            Aplicar filtros
            {draftCount > 0 ? <span> ({draftCount})</span> : null}
          </button>
        </footer>
      </div>
    </div>
  );
}

function Section({
  title,
  deco,
  delay,
  children,
}: {
  title: string;
  deco?: ReactNode;
  delay: number;
  children: ReactNode;
}) {
  return (
    <section
      className="animate-[adv-fade_360ms_cubic-bezier(0.16,1,0.3,1)_both] border-b border-white/5 py-7"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mb-[18px] flex items-center justify-between">
        <h3 className="m-0 font-display text-[18px] font-medium tracking-[0.01em] text-white">{title}</h3>
        {deco}
      </div>
      {children}
    </section>
  );
}

function MicroHeader({ children }: { children: ReactNode }) {
  return (
    <div className="mt-4 mb-[10px] font-sans text-[11px] font-semibold tracking-[0.2em] text-gold uppercase">{children}</div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`inline-flex cursor-pointer items-center gap-2 rounded-full border border-solid px-[14px] py-[9px] font-sans text-[13.5px] font-medium tracking-[0.02em] transition-[background-color,color,border-color] duration-150 ${EASE} focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold ${
        active ? "border-gold bg-gold text-[#0A0A0A]" : "border-white/15 bg-transparent text-white/85 hover:border-white/40"
      }`}
    >
      <span>{children}</span>
    </button>
  );
}

interface RangeSliderProps {
  label: string;
  min: number;
  max: number;
  step: number;
  value: NumRange;
  onChange: (v: NumRange) => void;
  suffix?: string;
}

/** Deslizador doble con arrastre (puntero) y teclado, más campos numéricos MÍN/MÁX. */
function RangeSlider({ label, min, max, step, value, onChange, suffix }: RangeSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState<"min" | "max" | null>(null);
  const lo = value.min;
  const hi = value.max;
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const snap = (v: number) => Math.round(v / step) * step;

  const setLo = (v: number) => onChange({ min: Math.max(min, Math.min(snap(v), hi - step)), max: hi });
  const setHi = (v: number) => onChange({ min: lo, max: Math.min(max, Math.max(snap(v), lo + step)) });

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    if (drag === "min") setLo(raw);
    else setHi(raw);
  };

  const onKey = (which: "min" | "max") => (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const cur = which === "min" ? lo : hi;
    const big = step * 10;
    const next: Record<string, number> = {
      ArrowLeft: cur - step,
      ArrowDown: cur - step,
      ArrowRight: cur + step,
      ArrowUp: cur + step,
      PageDown: cur - big,
      PageUp: cur + big,
      Home: which === "min" ? min : lo + step,
      End: which === "min" ? hi - step : max,
    };
    if (!(e.key in next)) return;
    e.preventDefault();
    if (which === "min") setLo(next[e.key]);
    else setHi(next[e.key]);
  };

  const handle = (which: "min" | "max") => {
    const active = drag === which;
    return (
      <div
        role="slider"
        tabIndex={0}
        aria-label={`${label}: ${which === "min" ? "mínimo" : "máximo"}`}
        aria-valuemin={which === "min" ? min : lo + step}
        aria-valuemax={which === "min" ? hi - step : max}
        aria-valuenow={which === "min" ? lo : hi}
        aria-valuetext={`${which === "min" ? lo : hi}${suffix ? " " + suffix : ""}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          setDrag(which);
        }}
        onPointerMove={onPointerMove}
        onPointerUp={() => setDrag(null)}
        onPointerCancel={() => setDrag(null)}
        onKeyDown={onKey(which)}
        className={`absolute top-1/2 z-[2] size-[18px] -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none rounded-full border-2 border-solid border-[#0A0A0A] bg-gold transition-[box-shadow,transform] duration-[180ms] ${EASE} focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold ${
          active ? "shadow-[0_0_0_6px_rgba(212,175,122,0.18)]" : "shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
        }`}
        style={{ left: `${pct(which === "min" ? lo : hi)}%` }}
      />
    );
  };

  return (
    <div className="px-2 pt-5 pb-2">
      <div ref={trackRef} className="relative h-1 cursor-pointer rounded-[2px] bg-white/12">
        <div
          className="absolute inset-y-0 rounded-[2px] bg-gold"
          style={{ left: `${pct(lo)}%`, width: `${pct(hi) - pct(lo)}%` }}
        />
        {handle("min")}
        {handle("max")}
      </div>
      <div className="mt-[14px] flex justify-between gap-3">
        <NumInput key={`lo-${lo}`} label="MÍN" value={lo} min={min} max={hi - step} onCommit={(v) => onChange({ min: v, max: hi })} suffix={suffix} />
        <NumInput key={`hi-${hi}`} label="MÁX" value={hi} min={lo + step} max={max} onCommit={(v) => onChange({ min: lo, max: v })} suffix={suffix} />
      </div>
    </div>
  );
}

/** Campo numérico que se confirma al salir o con Enter (se re-monta cuando cambia `value`). */
function NumInput({
  label,
  value,
  min,
  max,
  onCommit,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onCommit: (v: number) => void;
  suffix?: string;
}) {
  const [local, setLocal] = useState(String(value));
  const commit = () => {
    let v = parseInt(local, 10);
    if (isNaN(v)) v = value;
    v = Math.max(min, Math.min(max, v));
    setLocal(String(v));
    if (v !== value) onCommit(v);
  };
  return (
    <label className="flex flex-1 flex-col gap-1">
      <span className="text-[11px] font-semibold tracking-[0.18em] text-white/67 uppercase">{label}</span>
      <span className="inline-flex items-baseline gap-1 rounded-[4px] border border-white/10 bg-white/4 px-3 py-2 focus-within:border-gold/60">
        <input
          type="number"
          inputMode="numeric"
          value={local}
          onChange={(e) => setLocal(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
          }}
          className="w-full min-w-0 border-0 bg-transparent p-0 font-sans text-[15.5px] font-medium text-white outline-none"
        />
        {suffix ? <span className="font-sans text-[12.5px] text-white/62">{suffix}</span> : null}
      </span>
    </label>
  );
}
