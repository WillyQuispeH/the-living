"use client";

import dynamic from "next/dynamic";
import type { PropertyMapProps } from "./PropertyMap";

/** Fondo mientras se descarga Leaflet (mismo gris del contenedor original). */
export function MapPlaceholder({ className = "" }: { className?: string }) {
  return (
    <div
      role="status"
      className={`absolute inset-0 flex items-center justify-center bg-[#eee] font-sans text-[12.5px] tracking-[0.08em] text-muted uppercase ${className}`}
    >
      Cargando mapa…
    </div>
  );
}

/**
 * <PropertyMap> sin SSR (Leaflet necesita `window`). Ocupa todo su contenedor
 * (`absolute inset-0`): ponlo dentro de un elemento `relative` con alto.
 */
export const LazyPropertyMap = dynamic<PropertyMapProps>(() => import("./PropertyMap").then((m) => m.PropertyMap), {
  ssr: false,
  loading: () => <MapPlaceholder />,
});

export type { MapPin, MapCircle, MapPopupData, PropertyMapApi, PropertyMapProps, PinId } from "./PropertyMap";
export type { MapBounds, LatLngTuple } from "./coords";
