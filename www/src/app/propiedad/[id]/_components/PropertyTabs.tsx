"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type TabId = "desc" | "carac" | "ubic" | "exec";

const TABS: { id: TabId; label: string }[] = [
  { id: "desc", label: "Descripción" },
  { id: "carac", label: "Características" },
  { id: "ubic", label: "Ubicación" },
  { id: "exec", label: "Ejecutivo" },
];

/**
 * Pestañas de la ficha (TabsBar). Todos los paneles se renderizan (el texto
 * queda en el HTML para buscadores); sólo el activo se muestra.
 */
export function PropertyTabs({ panels }: { panels: Record<TabId, ReactNode> }) {
  const [active, setActive] = useState<TabId>("desc");
  const refs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === active);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const id = TABS[next].id;
    setActive(id);
    refs.current[id]?.focus();
  };

  return (
    <>
      <div
        role="tablist"
        aria-label="Información de la propiedad"
        onKeyDown={onKeyDown}
        className="scrollbar-none mb-9 flex overflow-x-auto border-b border-ivory-2"
      >
        {TABS.map((t) => {
          const on = active === t.id;
          return (
            <button
              key={t.id}
              ref={(el) => {
                refs.current[t.id] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(t.id)}
              className={`mr-8 border-b-2 px-1 py-3.5 text-[12.5px] font-semibold tracking-[0.14em] whitespace-nowrap uppercase transition-all duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold ${
                on ? "border-gold text-gold" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>
      {TABS.map((t) => (
        <div
          key={t.id}
          role="tabpanel"
          id={`panel-${t.id}`}
          aria-labelledby={`tab-${t.id}`}
          hidden={active !== t.id}
          tabIndex={0}
          className="focus-visible:outline-none"
        >
          {panels[t.id]}
        </div>
      ))}
    </>
  );
}
