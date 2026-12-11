"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Property } from "@/types/property";
import { findEntry } from "@/lib/properties/catalog";
import { routes } from "@/lib/site";
import { useCatalogList } from "@/stores/catalog";
import { useFavorites } from "@/stores/favorites";
import { useToast } from "@/stores/toast";
import { CompareModal } from "./CompareModal";
import { FavCard } from "./FavCard";
import { commonOp, toFavView, type FavView, type StoredFavorite } from "./fav-model";

const MAX_COMPARE = 3;
const REMOVE_MS = 400;

const HEART_PATH =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

/** ¿Ya se leyeron los favoritos de localStorage? (StoreHydrator lo hace tras montar) */
const useFavoritesHydrated = () =>
  useSyncExternalStore(
    (cb) => useFavorites.persist.onFinishHydration(cb),
    () => useFavorites.persist.hasHydrated(),
    () => false,
  );

/** Página de favoritos (legacy/js/Favoritos.js App): lista, quitar, vaciar y comparar. */
export function FavoritesClient({ properties }: { properties: Property[] }) {
  const hydrated = useFavoritesHydrated();
  const stored = useFavorites((s) => s.items) as StoredFavorite[];
  const catalog = useCatalogList(properties);
  const [selected, setSelected] = useState<number[]>([]);
  const [removing, setRemoving] = useState<number[]>([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const items = useMemo<FavView[]>(() => stored.map((f) => toFavView(f, findEntry(catalog, f.id))), [stored, catalog]);
  // Ignora selecciones de favoritos que ya no existen (p. ej. quitados en otra pestaña).
  const selectedIds = selected.filter((id) => items.some((p) => p.id === id));
  const compareItems = items.filter((p) => selectedIds.includes(p.id));
  const selOp = commonOp(compareItems);
  const canCompare = selectedIds.length >= 2 && !!selOp;
  const isBlocked = (p: FavView) => compareItems.length > 0 && !selectedIds.includes(p.id) && !commonOp([...compareItems, p]);

  const toast = (msg: string, variant: "add" | "warn" | "default" = "default") => useToast.getState().show(msg, variant);

  const toggleSelect = (id: number) => {
    if (selectedIds.includes(id)) {
      setSelected(selectedIds.filter((x) => x !== id));
      return;
    }
    if (selectedIds.length >= MAX_COMPARE) {
      toast("Solo puedes comparar hasta 3 propiedades a la vez", "warn");
      return;
    }
    const next = items.filter((p) => selectedIds.includes(p.id) || p.id === id);
    if (!commonOp(next)) {
      toast("Solo puedes comparar venta con venta, o arriendo con arriendo", "warn");
      return;
    }
    setSelected([...selectedIds, id]);
  };

  const handleRemove = (id: number) => {
    toast("♡  Propiedad eliminada de favoritos");
    setRemoving((prev) => [...prev, id]);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    timers.current.push(
      window.setTimeout(
        () => {
          useFavorites.getState().remove(id);
          setRemoving((prev) => prev.filter((x) => x !== id));
          setSelected((prev) => prev.filter((x) => x !== id));
        },
        reduce ? 0 : REMOVE_MS,
      ),
    );
  };

  const handleClear = () => {
    useFavorites.getState().clear();
    setSelected([]);
    setConfirmClear(false);
    toast("Lista de favoritos vaciada");
  };

  const closeCompare = useCallback(() => setCompareOpen(false), []);
  const count = items.length;

  return (
    <>
      <main
        className={`mx-auto max-w-[1440px] px-[clamp(16px,4vw,40px)] pt-[120px] ${count >= 2 ? "pb-[180px]" : "pb-[100px]"}`}
      >
        <div className="mb-[38px] flex flex-wrap items-end justify-between gap-[30px] border-b border-[#e8e3da] pb-[30px]">
          <div>
            <p className="eyebrow mb-[14px]">Tus favoritos</p>
            <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.05] font-medium tracking-[-0.01em] text-ink">
              Propiedades guardadas
            </h1>
            <p className="mt-[14px] min-h-[1lh] font-sans text-[14.5px] font-normal text-[#6b6963]" aria-live="polite">
              {!hydrated
                ? ""
                : count === 0
                  ? "Aún no has guardado propiedades."
                  : count === 1
                    ? "Tienes 1 propiedad guardada"
                    : `Tienes ${count} propiedades guardadas`}
            </p>
          </div>
          {count > 0 &&
            (confirmClear ? (
              <div className="flex items-center gap-2" role="group" aria-label="Confirmar">
                <span className="font-sans text-[12.5px] font-medium text-ink">¿Vaciar la lista?</span>
                <button
                  type="button"
                  onClick={handleClear}
                  className="cursor-pointer border border-[#b34141] bg-[#b34141] px-4 py-[9px] font-sans text-[12px] font-bold tracking-[0.14em] text-white uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  Sí, vaciar
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmClear(false)}
                  className="cursor-pointer border border-[#e8e3da] bg-transparent px-4 py-[9px] font-sans text-[12px] font-semibold tracking-[0.14em] text-[#6b6963] uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="cursor-pointer border border-[#e8e3da] bg-transparent px-[22px] py-[11px] font-sans text-[12px] font-semibold tracking-[0.16em] text-[#6b6963] uppercase transition-all duration-250 hover:border-[#6b6963] hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
              >
                Vaciar lista
              </button>
            ))}
        </div>

        <style href="tl-fav-card" precedence="default">
          {"@keyframes tl-card-out{from{opacity:1;transform:scale(1)}to{opacity:0;transform:scale(.92)}}"}
        </style>

        {!hydrated ? (
          <div className="min-h-[320px]" aria-busy="true" />
        ) : count === 0 ? (
          <div className="px-5 py-20 text-center">
            <svg
              className="mx-auto mb-7 text-gold opacity-30"
              width="80"
              height="80"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={HEART_PATH} />
            </svg>
            <h2 className="mb-[14px] font-display text-[32px] font-medium text-ink">Aún no tienes propiedades guardadas</h2>
            <p className="mx-auto mb-[30px] max-w-[420px] font-sans text-[14.5px] leading-[1.6] text-[#6b6963]">
              Explora el catálogo y guarda las que más te interesen. Vuelve aquí cuando quieras compararlas.
            </p>
            <Link
              href={routes.catalogo}
              className="inline-block bg-gold px-8 py-[14px] font-sans text-[12.5px] font-bold tracking-[0.16em] text-coal uppercase transition-[background-color,letter-spacing] duration-250 hover:bg-[#d8b87a] hover:tracking-[0.2em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              Ir al catálogo →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-7 max-[1100px]:grid-cols-2 max-[680px]:grid-cols-1 max-[680px]:gap-[22px]">
            {items.map((p) => (
              <FavCard
                key={p.id}
                p={p}
                selected={selectedIds.includes(p.id)}
                blocked={isBlocked(p)}
                removing={removing.includes(p.id)}
                onToggleSelect={toggleSelect}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </main>

      {hydrated && count >= 2 && (
        <div
          role="region"
          aria-label="Comparar favoritos"
          className="fixed inset-x-0 bottom-0 z-[800] border-t border-[rgba(201,169,110,0.4)] bg-coal px-[clamp(16px,4vw,40px)] py-[18px]"
        >
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-5">
            <p className="font-sans text-[12.5px] tracking-[0.04em] text-white/75 [&_strong]:font-semibold [&_strong]:text-gold">
              {selOp && selectedIds.length > 0 ? (
                <>
                  Comparando propiedades en <strong>{selOp.toLowerCase()}</strong> (hasta 3) &nbsp;·&nbsp;{" "}
                </>
              ) : (
                <>Selecciona hasta 3 propiedades de la misma operación (venta o arriendo) &nbsp;·&nbsp; </>
              )}
              <strong>
                {selectedIds.length} {selectedIds.length === 1 ? "seleccionada" : "seleccionadas"}
              </strong>
            </p>
            <div className="flex items-center gap-[10px]">
              {selectedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="cursor-pointer px-[18px] py-[11px] font-sans text-[12px] font-medium tracking-[0.16em] text-white/82 uppercase hover:text-white focus-visible:outline-2 focus-visible:outline-gold"
                >
                  Limpiar
                </button>
              )}
              <button
                type="button"
                disabled={!canCompare}
                onClick={() => setCompareOpen(true)}
                className="cursor-pointer bg-gold px-6 py-3 font-sans text-[12px] font-bold tracking-[0.18em] text-coal uppercase transition-[opacity,letter-spacing] duration-250 enabled:hover:tracking-[0.22em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-40"
              >
                Comparar ({selectedIds.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {compareOpen && compareItems.length >= 2 && <CompareModal items={compareItems} op={selOp} onClose={closeCompare} />}
    </>
  );
}
