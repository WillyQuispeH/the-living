"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { ALL_FEATURES, ALL_TYPES, AREA_MAX, defaultFilters, priceCapFor, type FilterOp } from "@/lib/properties/filters";
import { fmtNum } from "@/lib/properties/format";
import { useFilters } from "@/stores/filters";
import { DualRange } from "./DualRange";
import { LocationFilter } from "./LocationFilter";

const OPS: { label: string; value: FilterOp }[] = [
  { label: "Todas", value: "" },
  { label: "Venta", value: "Venta" },
  { label: "Arriendo", value: "Arriendo" },
];
const BEDS = ["Cualquiera", "1", "2", "3", "4", "5+"] as const;
const BATHS = ["Cualquiera", "1", "2", "3", "4+"] as const;

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

function Group({ label, children }: { label: string; children: (labelId: string) => ReactNode }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={id}>
      <div className="mt-[22px] mb-[10px] flex items-baseline justify-between">
        <p id={id} className="font-sans text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
          {label}
        </p>
      </div>
      {children(id)}
    </div>
  );
}

/** Píldora redonda (dormitorios, baños). */
function Pill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`cursor-pointer rounded-full border px-3 py-[7px] font-sans text-[12.5px] font-medium tracking-[0.04em] whitespace-nowrap transition-all duration-200 ${FOCUS} ${
        active ? "border-gold bg-gold text-coal" : "border-ivory-2 bg-white text-ink"
      }`}
    >
      {label}
    </button>
  );
}

/** Opción cuadrada (tipo de propiedad). */
function Chip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`cursor-pointer rounded-[3px] border px-3 py-[10px] text-center font-sans text-[12.5px] font-medium transition-all duration-200 ${FOCUS} ${
        active ? "border-gold bg-[rgba(201,169,110,0.10)] text-coal" : "border-ivory-2 bg-white text-ink"
      }`}
    >
      {label}
    </button>
  );
}

interface FilterSidebarProps {
  /** Cantidad de resultados (botón "Ver N propiedades"). */
  total: number;
  /** Comunas para sugerir (las del catálogo). */
  comunas: readonly string[];
  /** Drawer abierto (sólo ≤900px). */
  open: boolean;
  /** true si la pantalla es ≤900px (el panel es un drawer). */
  drawer: boolean;
  onClose: () => void;
}

/** Panel de filtros (legacy/js/Catalogo.js Sidebar): columna fija en escritorio, drawer en móvil. */
export function FilterSidebar({ total, comunas, open, drawer, onClose }: FilterSidebarProps) {
  const op = useFilters((s) => s.op);
  const types = useFilters((s) => s.types);
  const priceMin = useFilters((s) => s.priceMin);
  const priceMax = useFilters((s) => s.priceMax);
  const currency = useFilters((s) => s.currency);
  const beds = useFilters((s) => s.beds);
  const baths = useFilters((s) => s.baths);
  const areaMin = useFilters((s) => s.areaMin);
  const areaMax = useFilters((s) => s.areaMax);
  const features = useFilters((s) => s.features);
  const { set, toggle } = useFilters.getState();
  const closeRef = useRef<HTMLButtonElement>(null);

  const cap = priceCapFor(op);
  const hidden = drawer && !open;

  // Drawer: foco al abrir y Esc para cerrar.
  useEffect(() => {
    if (!drawer || !open) return;
    closeRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawer, open, onClose]);

  const clearAll = () => {
    const { view, sort } = useFilters.getState();
    set({ ...defaultFilters(), view, sort });
  };

  return (
    <aside
      id="catalog-filters"
      aria-label="Filtros"
      aria-modal={drawer && open ? true : undefined}
      role={drawer ? "dialog" : undefined}
      inert={hidden}
      className={`flex flex-col overflow-y-auto border-r border-ivory-2 bg-white px-6 py-7 sticky top-[72px] h-[calc(100vh-72px)] max-[900px]:fixed max-[900px]:top-0 max-[900px]:left-0 max-[900px]:z-[1500] max-[900px]:h-screen max-[900px]:w-[320px] max-[900px]:max-w-[88vw] max-[900px]:transition-transform max-[900px]:duration-300 max-[900px]:ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
        open ? "max-[900px]:translate-x-0" : "max-[900px]:-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between border-b border-ivory-2 px-[22px] pt-6 pb-5">
        <h2 className="font-display text-[22px] font-medium text-ink">Filtros</h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Cerrar filtros"
          className={`hidden size-8 items-center justify-center text-[22px] text-muted max-[900px]:flex ${FOCUS}`}
        >
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-[22px] pt-1 pb-5">
        <Group label="Operación">
          {() => (
            <div className="flex flex-wrap gap-1.5">
              {OPS.map(({ label, value }) => {
                const active = op === value;
                return (
                  <button
                    key={label}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      if (op !== value) set({ op: value, priceMin: 0, priceMax: null });
                    }}
                    className={`flex-[1_1_auto] cursor-pointer rounded-full border px-3 py-[10px] font-sans text-[13.5px] font-semibold tracking-[0.01em] normal-case transition-all duration-200 ${FOCUS} ${
                      active ? "border-gold bg-gold text-coal" : "border-ivory-2 bg-white text-muted"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </Group>

        <Group label="Tipo de Propiedad">
          {() => (
            <div className="grid grid-cols-2 gap-2">
              {ALL_TYPES.map((t) => (
                <Chip key={t} label={t} active={types.includes(t)} onClick={() => toggle("types", t)} />
              ))}
            </div>
          )}
        </Group>

        <Group label={`Rango de Precio (${currency})`}>
          {() => (
            <DualRange
              label="Precio"
              min={0}
              max={cap}
              lo={Math.min(priceMin, cap)}
              hi={Math.min(priceMax ?? cap, cap)}
              onChange={(lo, hi) => set({ priceMin: lo, priceMax: hi >= cap ? null : hi })}
              fmt={(v) => `${currency} ${fmtNum(v)}`}
            />
          )}
        </Group>

        <Group label="Dormitorios">
          {() => (
            <div className="flex flex-wrap gap-1.5">
              {BEDS.map((v) => (
                <Pill
                  key={v}
                  label={v}
                  active={v === "Cualquiera" ? beds.length === 0 : beds.includes(v)}
                  onClick={() => (v === "Cualquiera" ? set({ beds: [] }) : toggle("beds", v))}
                />
              ))}
            </div>
          )}
        </Group>

        <Group label="Baños">
          {() => (
            <div className="flex flex-wrap gap-1.5">
              {BATHS.map((v) => (
                <Pill
                  key={v}
                  label={v}
                  active={v === "Cualquiera" ? baths.length === 0 : baths.includes(v)}
                  onClick={() => (v === "Cualquiera" ? set({ baths: [] }) : toggle("baths", v))}
                />
              ))}
            </div>
          )}
        </Group>

        <Group label="Superficie (m²)">
          {() => (
            <DualRange
              label="Superficie"
              min={0}
              max={AREA_MAX}
              lo={Math.min(areaMin, AREA_MAX)}
              hi={Math.min(areaMax ?? AREA_MAX, AREA_MAX)}
              onChange={(lo, hi) => set({ areaMin: lo, areaMax: hi >= AREA_MAX ? null : hi })}
              fmt={(v) => `${fmtNum(v)} m²`}
            />
          )}
        </Group>

        <Group label="Comuna">{(id) => <LocationFilter comunas={comunas} labelledBy={id} />}</Group>

        <Group label="Características">
          {() => (
            <div className="grid grid-cols-2 gap-1.5">
              {ALL_FEATURES.map((f) => {
                const active = features.includes(f);
                return (
                  <label
                    key={f}
                    className={`flex cursor-pointer items-center gap-2 py-1 font-sans text-[12.5px] ${
                      f === "Departamento con jardín" ? "col-span-full" : ""
                    } ${active ? "text-ink" : "text-muted"}`}
                  >
                    <input type="checkbox" checked={active} onChange={() => toggle("features", f)} className="peer sr-only" />
                    <span
                      aria-hidden="true"
                      className={`inline-flex size-4 shrink-0 items-center justify-center border text-[12.5px] font-bold text-coal transition-all duration-150 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${
                        active ? "border-gold bg-gold" : "border-ivory-2 bg-white"
                      }`}
                    >
                      {active ? "✓" : ""}
                    </span>
                    {f}
                  </label>
                );
              })}
            </div>
          )}
        </Group>
      </div>

      <div className="border-t border-ivory-2 bg-white px-[22px] pt-4 pb-5">
        <button
          type="button"
          onClick={onClose}
          className={`w-full cursor-pointer rounded-[2px] bg-coal p-[13px] font-sans text-[12.5px] font-bold tracking-[0.14em] text-white uppercase transition-colors duration-200 hover:bg-gold ${FOCUS}`}
        >
          Ver {total} propiedades
        </button>
        <button
          type="button"
          onClick={clearAll}
          className={`mx-auto mt-3 block cursor-pointer font-sans text-[12px] tracking-[0.12em] text-muted uppercase underline ${FOCUS}`}
        >
          Limpiar filtros
        </button>
      </div>
    </aside>
  );
}
