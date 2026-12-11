// Chips de filtros activos (legacy/js/Catalogo.js App → activeChips), más los
// filtros del buscador de la portada que ahora sí se aplican.

import { AREA_MAX, AREA_TOTAL_MAX, priceCapFor, type FilterState } from "@/lib/properties/filters";
import { fmtNum } from "@/lib/properties/format";
import { get as getSector } from "@/lib/sectores";

export interface ActiveChip {
  key: string;
  label: string;
  /** Cambios que quitan este filtro. */
  patch: (f: FilterState) => Partial<FilterState>;
}

const without = <T>(list: readonly T[], v: T): T[] => list.filter((x) => x !== v);

export function activeChips(f: FilterState): ActiveChip[] {
  const chips: ActiveChip[] = [];
  if (f.op) chips.push({ key: "op", label: f.op, patch: () => ({ op: "" }) });
  f.types.forEach((t) => chips.push({ key: "type-" + t, label: t, patch: (s) => ({ types: without(s.types, t) }) }));
  f.comunas.forEach((c) => chips.push({ key: "c-" + c, label: c, patch: (s) => ({ comunas: without(s.comunas, c) }) }));
  f.sectores.forEach((id) => {
    const sc = getSector(id);
    if (sc) chips.push({ key: "s-" + id, label: sc.name, patch: (s) => ({ sectores: without(s.sectores, id) }) });
  });
  f.beds.forEach((b) => chips.push({ key: "b-" + b, label: b + " dorm.", patch: (s) => ({ beds: without(s.beds, b) }) }));
  f.baths.forEach((b) => chips.push({ key: "ba-" + b, label: b + " baños", patch: (s) => ({ baths: without(s.baths, b) }) }));
  f.features.forEach((x) =>
    chips.push({ key: "f-" + x, label: x, patch: (s) => ({ features: without(s.features, x) }) }),
  );
  const cap = priceCapFor(f.op);
  if (f.priceMin > 0 || (f.priceMax != null && f.priceMax < cap)) {
    const hi = Math.min(f.priceMax ?? cap, cap);
    chips.push({
      key: "price",
      label: `${f.currency} ${fmtNum(f.priceMin)} – ${fmtNum(hi)}`,
      patch: () => ({ priceMin: 0, priceMax: null }),
    });
  }
  if (f.areaMin > 0 || (f.areaMax != null && f.areaMax < AREA_MAX)) {
    chips.push({
      key: "area",
      label: `${fmtNum(f.areaMin)} – ${fmtNum(f.areaMax ?? AREA_MAX)} m²`,
      patch: () => ({ areaMin: 0, areaMax: null }),
    });
  }
  // ── Del buscador de la portada (el catálogo anterior no los mostraba porque no los aplicaba).
  if (f.areaTotalMin > 0 || f.areaTotalMax != null) {
    chips.push({
      key: "area-total",
      label: `Terreno ${fmtNum(f.areaTotalMin)} – ${fmtNum(f.areaTotalMax ?? AREA_TOTAL_MAX)} m²`,
      patch: () => ({ areaTotalMin: 0, areaTotalMax: null }),
    });
  }
  f.parking.forEach((n) =>
    chips.push({ key: "pk-" + n, label: `${n}+ estac.`, patch: (s) => ({ parking: without(s.parking, n) }) }),
  );
  f.storage.forEach((n) =>
    chips.push({ key: "st-" + n, label: `${n}+ bodega${n === 1 ? "" : "s"}`, patch: (s) => ({ storage: without(s.storage, n) }) }),
  );
  f.orientation.forEach((o) =>
    chips.push({ key: "or-" + o, label: `Orientación ${o}`, patch: (s) => ({ orientation: without(s.orientation, o) }) }),
  );
  f.states.forEach((x) => chips.push({ key: "es-" + x, label: x, patch: (s) => ({ states: without(s.states, x) }) }));
  if (f.yearMin != null || f.yearMax != null) {
    const label =
      f.yearMin != null && f.yearMax != null
        ? `Año ${f.yearMin} – ${f.yearMax}`
        : f.yearMin != null
          ? `Desde ${f.yearMin}`
          : `Hasta ${f.yearMax}`;
    chips.push({ key: "year", label, patch: () => ({ yearMin: null, yearMax: null }) });
  }
  if (f.q) chips.push({ key: "q", label: `“${f.q}”`, patch: () => ({ q: "" }) });
  return chips;
}
