"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { routes } from "@/lib/site";
import { COMUNAS_POP, HOME_TYPES, filtersToHref } from "@/lib/properties/filters";
import { byComuna, get as getSector, search as searchSectors } from "@/lib/sectores";
import { getFilterState, useFilterState, useFilters } from "@/stores/filters";
import { Bed, Chevron, Pin, Search as SearchIcon, Tag } from "@/components/ui/Icons";
import { AdvancedFiltersModal } from "./AdvancedFiltersModal";
import { advancedChips, countAdvanced, draftFromState } from "./advanced";
import { FoldedMapIcon, HouseIcon, SlidersIcon } from "./icons";
import { HERO_PRICE_MAX, PricePanel, fmtUFNum } from "./PricePanel";
import { ActiveChip, Chip, ClearX, PanelClear, PanelLabel } from "./primitives";
import { SearchPanel } from "./SearchPanel";

const EASE = "ease-[cubic-bezier(0.16,1,0.3,1)]";
const DORMS = [1, 2, 3, 4, 5] as const;

type PanelKey = "tipo" | "comuna" | "dorms" | "precio";

interface SearchBarProps {
  /** Ruta a la que lleva "Buscar" (con los filtros en la URL). */
  path?: string;
  /** Vuelve los filtros a cero al montar (la portada siempre partía vacía). */
  resetOnMount?: boolean;
  /** Navegación al buscar; por defecto `router.push(href)`. */
  onNavigate?: (href: string) => void;
  className?: string;
}

const bedToNum = (b: string) => (b === "5+" ? 5 : Number(b));
const numToBed = (n: number) => (n === 5 ? "5+" : String(n));

/**
 * Buscador del hero (legacy `SearchBar`): Comprar/Arrendar, Tipo, Ubicación
 * (comunas + sectores), Dormitorios, Precio, filtros avanzados y chips de
 * filtros activos. Lee y escribe el store `useFilters`; "Buscar" navega a
 * `/catalogo?…` con la misma serialización de la URL que lee el catálogo.
 */
export function SearchBar({ path = routes.catalogo, resetOnMount = false, onNavigate, className = "" }: SearchBarProps) {
  const router = useRouter();
  const { op, types, comunas, sectores, beds, priceMin, priceMax } = useFilters(
    useShallow((s) => ({
      op: s.op,
      types: s.types,
      comunas: s.comunas,
      sectores: s.sectores,
      beds: s.beds,
      priceMin: s.priceMin,
      priceMax: s.priceMax,
    })),
  );
  const filterState = useFilterState();
  const actions = useFilters(
    useShallow((s) => ({
      set: s.set,
      setOp: s.setOp,
      setTypes: s.setTypes,
      setPrice: s.setPrice,
      toggle: s.toggle,
      reset: s.reset,
    })),
  );

  const [openPanel, setOpenPanel] = useState<PanelKey | null>(null);
  const [comunaQuery, setComunaQuery] = useState("");
  const [advOpen, setAdvOpen] = useState(false);

  const tipoRef = useRef<HTMLDivElement>(null);
  const comunaRef = useRef<HTMLDivElement>(null);
  const dormsRef = useRef<HTMLDivElement>(null);
  const precioRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (resetOnMount) useFilters.getState().reset({ all: true });
  }, [resetOnMount]);

  const closePanel = () => setOpenPanel(null);
  const togglePanel = (k: PanelKey) => setOpenPanel((cur) => (cur === k ? null : k));

  // ── Valores derivados ──
  const dorms = beds.map(bedToNum).filter((n) => Number.isFinite(n));
  const pMax = priceMax == null ? HERO_PRICE_MAX : Math.min(priceMax, HERO_PRICE_MAX);
  const priceActive = priceMin > 0 || pMax < HERO_PRICE_MAX;
  const sectorObjs = sectores.map((id) => getSector(id)).filter((s) => s != null);
  const locNames = [...sectorObjs.map((s) => s.name), ...comunas];
  const advChips = advancedChips(filterState);
  const advCount = countAdvanced(draftFromState(filterState));
  const activeCount =
    (types.length ? 1 : 0) + (locNames.length ? 1 : 0) + (dorms.length ? 1 : 0) + (priceActive ? 1 : 0) + advChips.length;

  const tiposLabel = !types.length ? "Cualquier tipo" : types.length === 1 ? types[0] : `${types[0]} +${types.length - 1}`;
  const comunasLabel = !locNames.length
    ? "Cualquier comuna"
    : locNames.length === 1
      ? locNames[0]
      : locNames.length >= 3
        ? `${locNames.length} ubicaciones`
        : `${locNames[0]} +${locNames.length - 1}`;
  const dormsLabel = (() => {
    if (!dorms.length) return "Cualquiera";
    if (dorms.length === 1) return dorms[0] === 5 ? "5+ dormitorios" : `${dorms[0]} dormitorio${dorms[0] > 1 ? "s" : ""}`;
    return (
      [...dorms]
        .sort((a, b) => a - b)
        .map((d) => (d === 5 ? "5+" : d))
        .join(", ") + " dorm."
    );
  })();
  const priceLabel = priceActive
    ? `UF ${fmtUFNum(priceMin)} – ${pMax >= HERO_PRICE_MAX ? "+" : ""}${fmtUFNum(pMax)}`
    : "Cualquier rango";

  const filteredComunas = COMUNAS_POP.filter((c) => c.toLowerCase().includes(comunaQuery.toLowerCase()));
  const sectorMatches = comunaQuery ? searchSectors(comunaQuery, 10) : [];
  const sectorGroups = comunas.map((c) => ({ comuna: c, list: byComuna(c) })).filter((g) => g.list.length);

  // ── Acciones ──
  const clearLocation = () => {
    actions.set({ comunas: [], sectores: [] });
    setComunaQuery("");
  };
  const clearPrice = () => actions.setPrice(0, null);
  const setPriceRange = (min: number, max: number) => actions.setPrice(min, max >= HERO_PRICE_MAX ? null : max);
  const clearAll = () => {
    const keepOp = useFilters.getState().op;
    actions.reset();
    actions.setOp(keepOp);
    setComunaQuery("");
  };
  const go = (href: string) => (onNavigate ? onNavigate(href) : router.push(href));
  const onSearch = () => go(filtersToHref(getFilterState(), path));
  const onViewMap = () => go(filtersToHref({ ...getFilterState(), view: "mapa" }, path));

  const isRent = op === "Arriendo";

  return (
    <div className={`relative w-full max-w-[980px] ${className}`}>
      {/* Operación + "Ver mapa" */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div
          role="radiogroup"
          aria-label="Operación"
          className="relative isolate inline-flex rounded-full border border-white/10 bg-white/4 p-1"
        >
          <span
            aria-hidden="true"
            className={`absolute top-1 bottom-1 z-0 w-[calc(50%-4px)] rounded-full bg-[rgba(212,175,122,0.95)] transition-[left] duration-[320ms] ${EASE} ${
              isRent ? "left-1/2" : "left-1"
            }`}
          />
          {(
            [
              ["Comprar", "Venta"],
              ["Arrendar", "Arriendo"],
            ] as const
          ).map(([label, value]) => {
            const active = value === "Arriendo" ? isRent : !isRent;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => actions.setOp(value)}
                className={`relative z-[1] min-w-[120px] cursor-pointer rounded-full border-0 bg-transparent px-7 py-[9px] font-sans text-[12.5px] font-semibold tracking-[0.18em] uppercase transition-[color] duration-[220ms] ${EASE} focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-gold ${
                  active ? "text-coal" : "text-white/65"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onViewMap}
          aria-label="Ver propiedades en el mapa"
          className={`inline-flex cursor-pointer items-center gap-[10px] rounded-full border border-[rgba(212,175,122,0.45)] bg-white/4 px-7 py-[13px] font-sans text-[12.5px] font-semibold tracking-[0.18em] text-gold uppercase transition-[background-color,color,border-color] duration-[220ms] ${EASE} hover:border-[rgba(212,175,122,0.95)] hover:bg-[rgba(212,175,122,0.95)] hover:text-coal focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-gold`}
        >
          <FoldedMapIcon size={13} />
          <span>Ver mapa</span>
        </button>
      </div>

      {/* Barra de campos */}
      <div className="rounded-[2px] border border-white/10 bg-[rgba(12,11,13,0.78)] p-0 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.55),0_0_0_1px_rgba(212,175,122,0.04)] backdrop-blur-[24px] backdrop-saturate-[1.4]">
        <div className="flex items-stretch max-[901px]:flex-col">
          <Field
            fieldRef={tipoRef}
            open={openPanel === "tipo"}
            onToggle={() => togglePanel("tipo")}
            haspopup="listbox"
            ariaLabel="Tipo de propiedad"
            icon={<HouseIcon size={17} />}
            title="Tipo"
            value={tiposLabel}
            valueKey={types.join(",") || "empty"}
            filled={types.length > 0}
            onClear={() => actions.setTypes([])}
          >
            {openPanel === "tipo" ? (
              <SearchPanel anchorRef={tipoRef} onClose={closePanel} label="Tipo de propiedad">
                <PanelLabel>Selecciona uno o varios</PanelLabel>
                <div className="flex flex-wrap gap-2">
                  {HOME_TYPES.map((t) => (
                    <Chip key={t} active={types.includes(t)} onClick={() => actions.toggle("types", t)}>
                      {t}
                    </Chip>
                  ))}
                </div>
                {types.length > 0 ? <PanelClear onClick={() => actions.setTypes([])}>Limpiar selección</PanelClear> : null}
              </SearchPanel>
            ) : null}
          </Field>

          <Field
            fieldRef={comunaRef}
            open={openPanel === "comuna"}
            onToggle={() => togglePanel("comuna")}
            haspopup="listbox"
            ariaLabel="Ubicación"
            icon={<Pin size={17} strokeWidth={1.4} />}
            title="Ubicación"
            value={comunasLabel}
            valueKey={locNames.join(",") || "empty"}
            filled={locNames.length > 0}
            onClear={clearLocation}
          >
            {openPanel === "comuna" ? (
              <SearchPanel wide anchorRef={comunaRef} onClose={closePanel} label="Ubicación">
                <input
                  autoFocus
                  value={comunaQuery}
                  onChange={(e) => setComunaQuery(e.target.value)}
                  placeholder="Buscar comuna o sector…"
                  aria-label="Buscar comuna o sector"
                  className="mb-[18px] w-full border-0 border-b border-solid border-white/12 bg-transparent px-0 py-[10px] font-sans text-[14.5px] tracking-[0.01em] text-white outline-none placeholder:text-white/45 focus:border-gold"
                />
                <PanelLabel>Comunas populares</PanelLabel>
                <div className="flex flex-wrap gap-2">
                  {filteredComunas.map((c) => (
                    <Chip key={c} active={comunas.includes(c)} onClick={() => actions.toggle("comunas", c)}>
                      {c}
                    </Chip>
                  ))}
                  {filteredComunas.length === 0 && sectorMatches.length === 0 ? (
                    <span className="py-2 font-sans text-[13.5px] text-white/62">Sin coincidencias</span>
                  ) : null}
                </div>
                {sectorMatches.length > 0 ? (
                  <>
                    <div className="h-4" />
                    <PanelLabel>Sectores</PanelLabel>
                    <div className="flex flex-wrap gap-2">
                      {sectorMatches.map((sc) => (
                        <Chip key={sc.id} active={sectores.includes(sc.id)} onClick={() => actions.toggle("sectores", sc.id)}>
                          {sc.name} <span className="opacity-60">· {sc.comuna}</span>
                        </Chip>
                      ))}
                    </div>
                  </>
                ) : null}
                {!comunaQuery
                  ? sectorGroups.map((g) => (
                      <div key={g.comuna} className="mt-4">
                        <PanelLabel>Sectores de {g.comuna}</PanelLabel>
                        <div className="flex flex-wrap gap-2">
                          {g.list.map((sc) => (
                            <Chip
                              key={sc.id}
                              active={sectores.includes(sc.id)}
                              onClick={() => actions.toggle("sectores", sc.id)}
                            >
                              {sc.name}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    ))
                  : null}
                {locNames.length > 0 ? (
                  <PanelClear onClick={clearLocation}>Limpiar ubicación ({locNames.length})</PanelClear>
                ) : null}
              </SearchPanel>
            ) : null}
          </Field>

          <Field
            fieldRef={dormsRef}
            open={openPanel === "dorms"}
            onToggle={() => togglePanel("dorms")}
            haspopup="listbox"
            ariaLabel="Dormitorios"
            icon={<Bed size={17} strokeWidth={1.4} />}
            title="Dormitorios"
            value={dormsLabel}
            valueKey={beds.join(",") || "empty"}
            filled={dorms.length > 0}
            onClear={() => actions.set({ beds: [] })}
          >
            {openPanel === "dorms" ? (
              <SearchPanel anchorRef={dormsRef} onClose={closePanel} label="Dormitorios">
                <PanelLabel>Mínimo de dormitorios</PanelLabel>
                <div className="flex gap-2">
                  {DORMS.map((d) => {
                    const active = dorms.includes(d);
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => actions.toggle("beds", numToBed(d))}
                        aria-pressed={active}
                        className={`h-11 flex-1 cursor-pointer rounded-[2px] border border-solid p-0 font-sans text-[14.5px] font-medium transition-all duration-[220ms] ${EASE} focus-visible:outline-1 focus-visible:outline-gold ${
                          active
                            ? "border-[rgba(212,175,122,0.95)] bg-[rgba(212,175,122,0.95)] text-coal"
                            : "border-white/14 bg-transparent text-white/85 hover:border-[rgba(212,175,122,0.5)] hover:text-white"
                        }`}
                      >
                        {d === 5 ? "5+" : d}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-[14px] font-sans text-[12.5px] leading-[1.5] tracking-[0.02em] text-white/67">
                  Selecciona varios para incluir todas esas opciones en tu búsqueda.
                </p>
                {dorms.length > 0 ? <PanelClear onClick={() => actions.set({ beds: [] })}>Limpiar dormitorios</PanelClear> : null}
              </SearchPanel>
            ) : null}
          </Field>

          <Field
            fieldRef={precioRef}
            last
            open={openPanel === "precio"}
            onToggle={() => togglePanel("precio")}
            haspopup="dialog"
            ariaLabel="Rango de precio"
            icon={<Tag size={17} strokeWidth={1.4} />}
            title="Precio"
            value={priceLabel}
            valueKey={`${priceMin}-${pMax}`}
            filled={priceActive}
            onClear={clearPrice}
          >
            {openPanel === "precio" ? (
              <PricePanel anchorRef={precioRef} onClose={closePanel} min={priceMin} max={pMax} onChange={setPriceRange} />
            ) : null}
          </Field>

          <button
            type="button"
            onClick={onSearch}
            aria-label="Buscar propiedades"
            className={`relative flex h-16 w-[220px] shrink-0 cursor-pointer items-center justify-center gap-3 overflow-hidden border-0 border-l border-solid border-white/6 bg-[linear-gradient(180deg,#DBB783_0%,#C9A06A_55%,#B5894F_100%)] px-6 font-sans text-[12.5px] font-semibold tracking-[0.22em] text-[#15130f] uppercase transition-[filter,letter-spacing] duration-[240ms] ${EASE} hover:tracking-[0.24em] hover:brightness-[1.06] focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-gold max-[901px]:h-[60px] max-[901px]:w-full max-[901px]:border-t max-[901px]:border-l-0`}
          >
            <SearchIcon size={14} />
            <span>Buscar</span>
          </button>
        </div>
      </div>

      {/* Filtros avanzados */}
      <div className="mt-[14px] flex justify-end">
        <button
          type="button"
          onClick={() => setAdvOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={advOpen}
          className={`group relative inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent px-0 py-1 font-sans text-[15.5px] font-medium tracking-[0.04em] text-white/82 transition-[color] duration-200 ${EASE} hover:text-white focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-gold`}
        >
          <SlidersIcon size={14} />
          <span>
            Filtros avanzados
            {advCount > 0 ? <span className="font-semibold text-gold"> ({advCount})</span> : null}
          </span>
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-[220ms] ${EASE} group-hover:scale-x-100`}
          />
        </button>
      </div>
      <AdvancedFiltersModal open={advOpen} onClose={() => setAdvOpen(false)} />

      {/* Filtros activos */}
      {activeCount > 0 ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="mr-1 font-sans text-[12px] font-semibold tracking-[0.16em] text-white/67 uppercase">
            Filtros activos
          </span>
          {types.map((t) => (
            <ActiveChip key={"t" + t} label={t} onRemove={() => actions.toggle("types", t)} />
          ))}
          {comunas.map((c) => (
            <ActiveChip key={"c" + c} label={c} onRemove={() => actions.toggle("comunas", c)} />
          ))}
          {sectorObjs.map((sc) => (
            <ActiveChip key={"s" + sc.id} label={sc.name} onRemove={() => actions.toggle("sectores", sc.id)} />
          ))}
          {[...dorms]
            .sort((a, b) => a - b)
            .map((d) => (
              <ActiveChip
                key={"d" + d}
                label={d === 5 ? "5+ dorm." : `${d} dorm.`}
                onRemove={() => actions.toggle("beds", numToBed(d))}
              />
            ))}
          {priceActive ? (
            <ActiveChip
              label={`UF ${fmtUFNum(priceMin)}–${pMax >= HERO_PRICE_MAX ? "+" : ""}${fmtUFNum(pMax)}`}
              onRemove={clearPrice}
            />
          ) : null}
          {advChips.map((c) => (
            <ActiveChip key={c.key} label={c.label} onRemove={() => actions.set(c.remove)} />
          ))}
          <button
            type="button"
            onClick={clearAll}
            className={`ml-auto cursor-pointer border-0 border-b border-solid border-white/20 bg-transparent px-0 py-1 font-sans text-[12.5px] font-medium tracking-[0.04em] text-white/77 transition-all duration-[220ms] ${EASE} hover:border-gold hover:text-white focus-visible:outline-1 focus-visible:outline-gold`}
          >
            Limpiar todo
          </button>
        </div>
      ) : null}
    </div>
  );
}

interface FieldProps {
  fieldRef: RefObject<HTMLDivElement | null>;
  open: boolean;
  onToggle: () => void;
  haspopup: "listbox" | "dialog";
  ariaLabel: string;
  icon: ReactNode;
  title: string;
  value: string;
  /** Cambia cuando cambia el valor (re-dispara el fundido). */
  valueKey: string;
  filled: boolean;
  onClear: () => void;
  last?: boolean;
  /** El panel (portal) del campo. */
  children?: ReactNode;
}

/** Campo de la barra (legacy `Field` + su botón): ícono, título, valor, "×" y chevron. */
function Field({
  fieldRef,
  open,
  onToggle,
  haspopup,
  ariaLabel,
  icon,
  title,
  value,
  valueKey,
  filled,
  onClear,
  last = false,
  children,
}: FieldProps) {
  return (
    <div
      ref={fieldRef}
      className={`relative min-w-0 flex-1 max-[901px]:w-full max-[901px]:flex-none ${
        last ? "" : "max-[901px]:border-b max-[901px]:border-white/8"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-haspopup={haspopup}
        aria-expanded={open}
        aria-label={`${ariaLabel}: ${value}`}
        className={`relative z-[1] flex h-16 w-full cursor-pointer items-center gap-3 border-0 px-[22px] text-left font-sans text-[14.5px] text-white outline-none transition-[background-color] duration-[220ms] ${EASE} focus-visible:outline-1 focus-visible:-outline-offset-1 focus-visible:outline-gold max-[901px]:h-[60px] max-[901px]:min-h-[60px] ${
          open ? "bg-[rgba(212,175,122,0.06)]" : "bg-transparent focus:bg-white/[0.025]"
        }`}
      >
        <span className={`text-gold transition-opacity duration-[220ms] ${EASE} ${filled ? "opacity-100" : "opacity-55"}`}>
          {icon}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="inline-flex items-center gap-[6px] text-[11px] font-semibold tracking-[0.18em] text-white/62 uppercase">
            {title}
            {filled ? <span className="size-1 rounded-full bg-gold" /> : null}
          </span>
          <span
            key={valueKey}
            className={`animate-[fade-in_150ms_cubic-bezier(0.16,1,0.3,1)_both] truncate text-[14.5px] tracking-[0.01em] ${
              filled ? "font-medium text-white" : "font-normal text-white/45"
            }`}
          >
            {value}
          </span>
        </span>
        {/* Hueco para el botón "×" (va fuera de este botón). */}
        {filled ? <span aria-hidden="true" className="w-[22px] shrink-0" /> : null}
        <span className={`text-white/62 transition-transform duration-[240ms] ${EASE} ${open ? "rotate-180" : "rotate-0"}`}>
          <Chevron size={10} className="opacity-55" />
        </span>
      </button>
      {filled ? (
        <ClearX
          label={`Limpiar ${title.toLowerCase()}`}
          onClick={(e) => {
            e.stopPropagation();
            onClear();
          }}
          className="absolute top-1/2 right-[44px] z-[2] -translate-y-1/2"
        />
      ) : null}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-[22px] bottom-2 left-[22px] h-px origin-left bg-gold transition-transform duration-[280ms] ${EASE} ${
          open ? "scale-x-100" : "scale-x-0"
        }`}
      />
      {!last ? (
        <span aria-hidden="true" className="pointer-events-none absolute top-4 right-0 bottom-4 w-px bg-white/8 max-[901px]:hidden" />
      ) : null}
      {children}
    </div>
  );
}
