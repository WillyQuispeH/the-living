"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { byComuna, get as getSector, search as searchSectors, type Sector } from "@/lib/sectores";
import { useFilters } from "@/stores/filters";
import { FIELD } from "./DualRange";

type Option = { kind: "comuna"; value: string } | { kind: "sector"; sector: Sector };

const OPTION =
  "block w-full px-3 py-[9px] text-left font-sans text-[12.5px] text-ink transition-colors duration-150 hover:bg-ivory";

/** Buscador de comuna o sector + chips + sectores de cada comuna (Sidebar del catálogo). */
export function LocationFilter({ comunas, labelledBy }: { comunas: readonly string[]; labelledBy: string }) {
  const selComunas = useFilters((s) => s.comunas);
  const selSectores = useFilters((s) => s.sectores);
  const toggle = useFilters((s) => s.toggle);
  const [input, setInput] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const listId = useId();

  const q = input.toLowerCase();
  const comunaSuggestions = comunas.filter((c) => c.toLowerCase().includes(q) && !selComunas.includes(c)).slice(0, 8);
  const sectorSuggestions = (input ? searchSectors(input, 8) : []).filter((s) => !selSectores.includes(s.id));
  const options: Option[] = [
    ...comunaSuggestions.map((value): Option => ({ kind: "comuna", value })),
    ...sectorSuggestions.map((sector): Option => ({ kind: "sector", sector })),
  ];
  const open = focused && !!input && options.length > 0;
  const sectorGroups = selComunas.map((c) => ({ comuna: c, list: byComuna(c) })).filter((g) => g.list.length);
  const selectedSectors = selSectores.map((id) => getSector(id)).filter((s): s is Sector => !!s);

  const pick = (o: Option) => {
    if (o.kind === "comuna") toggle("comunas", o.value);
    else toggle("sectores", o.sector.id);
    setInput("");
    setActiveIdx(-1);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => (i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      pick(options[activeIdx >= 0 && activeIdx < options.length ? activeIdx : 0]);
    } else if (e.key === "Escape") {
      setFocused(false);
    }
  };

  const optId = (i: number) => `${listId}-o${i}`;

  return (
    <>
      <div className="relative">
        <input
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            setActiveIdx(-1);
          }}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          onKeyDown={onKeyDown}
          placeholder="Buscar comuna o sector..."
          role="combobox"
          aria-labelledby={labelledBy}
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && activeIdx >= 0 ? optId(activeIdx) : undefined}
          className={`${FIELD} w-full px-3! py-[10px]! text-left!`}
        />
        {open && (
          <div
            id={listId}
            role="listbox"
            className="absolute inset-x-0 top-[calc(100%+4px)] z-20 max-h-[200px] overflow-y-auto border border-ivory-2 bg-white shadow-[0_6px_18px_rgba(0,0,0,0.08)]"
          >
            {options.map((o, i) => (
              <div
                key={o.kind === "comuna" ? "c-" + o.value : "s-" + o.sector.id}
                id={optId(i)}
                role="option"
                aria-selected={i === activeIdx}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(o);
                }}
                className={`${OPTION} cursor-pointer ${i === activeIdx ? "bg-ivory" : ""}`}
              >
                {o.kind === "comuna" ? (
                  o.value
                ) : (
                  <>
                    {o.sector.name} <span className="text-muted">· {o.sector.comuna}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {selComunas.length > 0 && (
        <div className="mt-[10px] flex flex-wrap gap-1.5">
          {selComunas.map((c) => (
            <span
              key={c}
              className="inline-flex items-center gap-1.5 rounded-[12px] bg-coal py-1 pr-2 pl-[10px] font-sans text-[12px] text-white"
            >
              {c}
              <button
                type="button"
                onClick={() => toggle("comunas", c)}
                aria-label={`Quitar comuna ${c}`}
                className="text-[14.5px] leading-none text-white/70 transition-colors hover:text-white focus-visible:outline-1 focus-visible:outline-gold"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {selectedSectors.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedSectors.map((sc) => (
            <span
              key={sc.id}
              className="inline-flex items-center gap-1.5 rounded-[12px] bg-gold py-1 pr-2 pl-[10px] font-sans text-[12px] text-coal"
            >
              {sc.name}
              <button
                type="button"
                onClick={() => toggle("sectores", sc.id)}
                aria-label={`Quitar sector ${sc.name}`}
                className="text-[14.5px] leading-none text-[rgba(14,13,11,0.6)] transition-colors hover:text-coal focus-visible:outline-1 focus-visible:outline-coal"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {sectorGroups.map((g) => (
        <div key={g.comuna} className="mt-3" role="group" aria-label={`Sectores de ${g.comuna}`}>
          <p className="mb-1.5 font-sans text-[10.5px] font-semibold tracking-[0.14em] text-muted uppercase">
            Sectores de {g.comuna}
          </p>
          <div className="flex flex-wrap gap-[5px]">
            {g.list.map((sc) => {
              const on = selSectores.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => toggle("sectores", sc.id)}
                  aria-pressed={on}
                  className={`cursor-pointer rounded-full border px-[9px] py-1 font-sans text-[11.5px] transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-gold ${
                    on ? "border-gold bg-[rgba(201,169,110,0.16)] text-ink" : "border-ivory-2 bg-white text-muted"
                  }`}
                >
                  {sc.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
