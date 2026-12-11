import type { ReactNode } from "react";
import { areaSpecs, fmtArea, type PropertyVM } from "./view-model";

function Spec({ icon, val, sub }: { icon: string; val: ReactNode; sub: string }) {
  return (
    <div className="flex items-baseline gap-2">
      <span aria-hidden="true" className="text-[18px]">
        {icon}
      </span>
      <span className="text-[14.5px] font-semibold text-ink">{val}</span>
      <span className="text-[12.5px] text-muted">{sub}</span>
    </div>
  );
}

/** Tipo · sector, título, datos rápidos y precio (PropertyHeader). */
export function PropertyHeader({ p }: { p: PropertyVM }) {
  return (
    <header className="mb-8">
      <p className="mb-3 text-[12px] font-bold tracking-[0.18em] text-gold uppercase">
        {p.type} · {p.barrio ? p.barrio.name + ", " : ""}
        {p.comuna}
      </p>
      <h1 className="mb-[18px] font-display text-[clamp(32px,4vw,48px)] leading-[1.05] font-medium tracking-[-0.01em] text-ink">
        {p.title}
      </h1>
      <div className="mb-6 flex flex-wrap gap-x-6 gap-y-3 pt-1.5">
        {p.beds != null && <Spec icon="🛏" val={p.beds} sub="Dorm." />}
        {p.baths != null && <Spec icon="🚿" val={p.baths} sub="Baños" />}
        {areaSpecs(p.areas, true).map((s) => (
          <Spec key={s.key} icon={s.key === "terr" ? "🌿" : "📐"} val={`${fmtArea(s.val)} m²`} sub={s.short} />
        ))}
        {p.facts?.parking != null && <Spec icon="🚗" val={p.facts.parking} sub="Estac." />}
      </div>
      <div className="border-b border-gold/22 pb-6">
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
          <span className="font-display text-[clamp(34px,4vw,44px)] font-medium tracking-[-0.01em] text-ink">
            {p.price}
          </span>
          {p.priceCLP ? <span className="text-[13.5px] tracking-[0.02em] text-muted">({p.priceCLP})</span> : null}
        </div>
        {p.priceRentAlt ? (
          <p className="mt-2 text-[13.5px] text-muted">
            También en arriendo: <strong className="font-semibold text-ink">{p.priceRentAlt}</strong>
          </p>
        ) : null}
      </div>
    </header>
  );
}
