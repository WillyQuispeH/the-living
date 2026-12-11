"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useRef, useState } from "react";
import type { Operation, Property } from "@/types/property";
import { get as getSector, type Sector } from "@/lib/sectores";
import { toCardModel } from "@/components/property/card-model";
import {
  LazyPropertyMap,
  type MapBounds,
  type MapCircle,
  type MapPin,
  type PinId,
  type PropertyMapApi,
} from "@/components/map/LazyPropertyMap";
import { boundsContain, resolveCoords } from "@/components/map/coords";

interface CatalogMapViewProps {
  /** Propiedades de la página (hasta PER_PAGE_MAP). */
  items: readonly Property[];
  prefer: Operation | "";
  /** Sectores filtrados: se dibujan como círculos. */
  sectores: readonly string[];
}

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Vista mapa: lista compacta sincronizada con el mapa (legacy MapView, `.tl-split`). */
export function CatalogMapView({ items, prefer, sectores }: CatalogMapViewProps) {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<PinId | null>(null);
  const [selectedId, setSelectedId] = useState<PinId | null>(null);
  const [pane, setPane] = useState<"list" | "map">("map");
  const [bounds, setBounds] = useState<MapBounds | null>(null);
  const apiRef = useRef<PropertyMapApi | null>(null);

  const points = useMemo(
    () =>
      items.flatMap((p) => {
        const m = toCardModel(p, prefer);
        const ll = resolveCoords({ lat: p.lat, lng: p.lng }, p.comuna || m.comuna, p.id);
        return ll ? [{ m, ll }] : [];
      }),
    [items, prefer],
  );

  const pins = useMemo<MapPin[]>(
    () =>
      points.map(({ m, ll }) => ({
        id: m.id,
        lat: ll[0],
        lng: ll[1],
        label: (m.price || "—").replace(" / mes", ""),
        popup: {
          href: m.href,
          image: m.image,
          eyebrow: m.op + (m.comuna ? " · " + m.comuna : ""),
          title: m.title || "Propiedad",
          price: m.price,
        },
      })),
    [points],
  );

  const circles = useMemo<MapCircle[]>(
    () =>
      sectores
        .map((id) => getSector(id))
        .filter((s): s is Sector => !!s)
        .map((s) => ({ id: s.id, lat: s.lat, lng: s.lng, radius: s.radius, label: `${s.name} · ${s.comuna}` })),
    [sectores],
  );

  const visible = bounds ? points.filter(({ ll }) => boundsContain(bounds, ll[0], ll[1])) : points;

  const onPinClick = useCallback((id: PinId) => {
    setSelectedId(id);
    document.getElementById("tl-card-" + id)?.scrollIntoView({
      block: "nearest",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, []);

  const focusMarker = (id: PinId) => {
    setSelectedId(id);
    // En móvil, la fila de la lista lleva al mapa.
    if (pane === "list" && window.matchMedia("(max-width: 900px)").matches) {
      setPane("map");
      window.setTimeout(() => apiRef.current?.focus(id), 80);
    } else apiRef.current?.focus(id);
  };

  const onReady = useCallback((api: PropertyMapApi | null) => {
    apiRef.current = api;
  }, []);
  const onNavigate = useCallback((href: string) => router.push(href), [router]);

  const n = visible.length;
  return (
    <div className="relative grid h-[calc(100vh-210px)] min-h-[560px] grid-cols-[360px_1fr] overflow-hidden border border-ivory-2 bg-white shadow-[0_2px_14px_rgba(0,0,0,0.06)] max-[900px]:h-[calc(100vh-170px)] max-[900px]:min-h-[480px] max-[900px]:grid-cols-1">
      <div
        className={`overflow-y-auto border-r border-ivory-2 bg-white max-[900px]:border-r-0 ${
          pane === "list" ? "" : "max-[900px]:hidden"
        }`}
      >
        <p
          aria-live="polite"
          className="sticky top-0 z-[2] border-b border-ivory-2 bg-white px-4 py-[13px] font-sans text-[12.5px] tracking-[0.08em] text-muted uppercase"
        >
          {n} propiedad{n === 1 ? "" : "es"} en esta zona
          {n < points.length ? ` · ${points.length} en total` : ""}
        </p>
        <ul>
          {visible.map(({ m }) => {
            const active = String(m.id) === String(selectedId) || String(m.id) === String(hoveredId);
            return (
              <li
                key={m.id}
                id={"tl-card-" + m.id}
                onMouseEnter={() => setHoveredId(m.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`relative grid grid-cols-[104px_1fr] gap-3 border-b border-ivory-2 px-4 py-3 transition-colors duration-150 hover:bg-ivory ${
                  active ? "bg-ivory shadow-[inset_3px_0_0_#c9a96e]" : ""
                }`}
              >
                <button
                  type="button"
                  onClick={() => focusMarker(m.id)}
                  aria-label={`Ver ${m.title} en el mapa`}
                  className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold"
                />
                <div className="pointer-events-none relative h-20 overflow-hidden rounded-[3px] bg-[#ddd]">
                  {m.image && <Image src={m.image} alt="" fill sizes="104px" className="object-cover" />}
                </div>
                <div className="pointer-events-none min-w-0 font-sans">
                  <p className="mb-[3px] text-[12px] tracking-[0.08em] text-gold uppercase">
                    {m.op}
                    {m.comuna ? " · " + m.comuna : ""}
                  </p>
                  <p className="mb-[3px] font-display text-[16px] leading-[1.15] font-medium text-ink">{m.title || "Propiedad"}</p>
                  <p className="mb-1.5 text-[14.5px] font-semibold text-ink">{m.price}</p>
                  <Link
                    href={m.href}
                    className="pointer-events-auto relative z-[1] border-b border-gold pb-px text-[12px] tracking-[0.06em] text-coal uppercase hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                  >
                    Ver propiedad →
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
        {!points.length && (
          <p className="px-5 py-10 text-center font-sans text-[13.5px] text-muted">
            Sin ubicación disponible para estos resultados.
          </p>
        )}
        {points.length > 0 && !visible.length && (
          <p className="px-5 py-10 text-center font-sans text-[13.5px] text-muted">
            No hay propiedades en esta zona del mapa. Aleja el zoom o mueve el mapa para ver más.
          </p>
        )}
      </div>

      <div className={`relative ${pane === "map" ? "" : "max-[900px]:hidden"}`}>
        <LazyPropertyMap
          pins={pins}
          circles={circles}
          activeId={hoveredId ?? selectedId}
          onPinHover={setHoveredId}
          onPinClick={onPinClick}
          onBoundsChange={setBounds}
          onReady={onReady}
          onNavigate={onNavigate}
          label="Mapa de propiedades"
        />
      </div>

      <div
        role="group"
        aria-label="Mostrar"
        className="absolute bottom-4 left-1/2 z-[900] hidden -translate-x-1/2 rounded-3xl bg-coal p-1 shadow-[0_8px_24px_rgba(0,0,0,0.3)] max-[900px]:flex"
      >
        {(["list", "map"] as const).map((v) => (
          <button
            key={v}
            type="button"
            aria-pressed={pane === v}
            onClick={() => setPane(v)}
            className={`cursor-pointer rounded-[20px] border-0 px-5 py-2 font-sans text-[12.5px] font-semibold tracking-[0.1em] uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
              pane === v ? "bg-gold text-coal" : "bg-transparent text-white/70"
            }`}
          >
            {v === "list" ? "Lista" : "Mapa"}
          </button>
        ))}
      </div>
    </div>
  );
}
