"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { SORT_OPTIONS, type SortKey } from "@/lib/properties/filters";
import { MapIcon } from "@/components/ui/Icons";
import type { ActiveChip } from "./chips";

export type CatalogLayout = "grid" | "list" | "map";

interface ResultsBarProps {
  total: number;
  from: number;
  to: number;
  chips: ActiveChip[];
  onRemoveChip: (chip: ActiveChip) => void;
  sort: SortKey;
  onSort: (sort: SortKey) => void;
  layout: CatalogLayout;
  onLayout: (layout: CatalogLayout) => void;
}

function SortMenu({ sort, onSort }: { sort: SortKey; onSort: (s: SortKey) => void }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const label = SORT_OPTIONS.find((s) => s.k === sort)?.label;

  // Cerrar con clic afuera o Esc; al abrir, foco en la opción activa.
  useEffect(() => {
    if (!open) return;
    const idx = Math.max(
      0,
      SORT_OPTIONS.findIndex((o) => o.k === sort),
    );
    itemsRef.current[idx]?.focus();
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, sort]);

  const onMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = itemsRef.current.filter((x): x is HTMLButtonElement => !!x);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const n = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[n]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={btnRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex cursor-pointer items-center gap-[10px] border border-ivory-2 bg-white px-[14px] py-[9px] font-sans text-[12.5px] text-ink transition-[border-color] duration-200 hover:border-coal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <span className="text-[12px] tracking-[0.1em] text-muted uppercase">Ordenar</span>
        {label}
        <span aria-hidden="true" className="text-[11px] text-muted">
          ▾
        </span>
      </button>
      {open && (
        <div
          role="menu"
          aria-label="Ordenar por"
          onKeyDown={onMenuKey}
          className="absolute top-[calc(100%+6px)] right-0 z-50 min-w-[220px] animate-[fade-in_0.15s_both] border border-ivory-2 bg-white shadow-[0_8px_28px_rgba(0,0,0,0.10)]"
        >
          {SORT_OPTIONS.map((o, i) => (
            <button
              key={o.k}
              ref={(el) => {
                itemsRef.current[i] = el;
              }}
              type="button"
              role="menuitemradio"
              aria-checked={sort === o.k}
              onClick={() => {
                onSort(o.k);
                setOpen(false);
                btnRef.current?.focus();
              }}
              className={`block w-full px-[14px] py-[10px] text-left font-sans text-[12.5px] transition-colors duration-150 outline-none hover:bg-ivory focus-visible:bg-ivory ${
                sort === o.k ? "font-semibold text-gold" : "text-ink"
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function ViewButton({
  active,
  label,
  onClick,
  children,
  divider,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
  divider?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={`flex size-9 items-center justify-center transition-all duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold ${
        active ? "bg-coal text-gold" : "bg-white text-muted"
      } ${divider ? "border-l border-ivory-2" : ""}`}
    >
      {children}
    </button>
  );
}

/** Encabezado de resultados: total, chips activos, orden y vista (legacy ResultsBar). */
export function ResultsBar({ total, from, to, chips, onRemoveChip, sort, onSort, layout, onLayout }: ResultsBarProps) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
      <div className="min-w-[220px] shrink-0">
        <p className="font-display text-[26px] leading-[1.1] font-medium whitespace-nowrap text-ink" aria-live="polite">
          {total} propiedades
        </p>
        <p className="mt-1 font-sans text-[12.5px] tracking-[0.02em] whitespace-nowrap text-muted">
          Mostrando {from}–{to} de {total}
        </p>
      </div>

      <ul className="flex min-w-0 flex-1 flex-wrap justify-center gap-1.5" aria-label="Filtros activos">
        {chips.map((c) => (
          <li
            key={c.key}
            className="inline-flex items-center gap-1.5 rounded-[14px] bg-coal py-[5px] pr-[10px] pl-3 font-sans text-[12px] tracking-[0.04em] text-white"
          >
            {c.label}
            <button
              type="button"
              onClick={() => onRemoveChip(c)}
              aria-label={`Quitar filtro ${c.label}`}
              className="flex size-[14px] items-center justify-center p-0 text-[15.5px] leading-none text-white/82 transition-colors duration-150 hover:text-white focus-visible:outline-1 focus-visible:outline-gold"
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <div className="flex items-center gap-3">
        <SortMenu sort={sort} onSort={onSort} />
        <div className="flex overflow-hidden rounded-[2px] border border-ivory-2" role="group" aria-label="Vista">
          <ViewButton active={layout === "grid"} label="Vista grilla" onClick={() => onLayout("grid")}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <rect x="0" y="0" width="6" height="6" />
              <rect x="8" y="0" width="6" height="6" />
              <rect x="0" y="8" width="6" height="6" />
              <rect x="8" y="8" width="6" height="6" />
            </svg>
          </ViewButton>
          <ViewButton active={layout === "list"} label="Vista lista" onClick={() => onLayout("list")}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              <rect x="0" y="1" width="14" height="2" />
              <rect x="0" y="6" width="14" height="2" />
              <rect x="0" y="11" width="14" height="2" />
            </svg>
          </ViewButton>
          <ViewButton active={layout === "map"} label="Vista mapa" onClick={() => onLayout("map")} divider>
            <MapIcon size={15} />
          </ViewButton>
        </div>
      </div>
    </div>
  );
}
