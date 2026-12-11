"use client";

// Mapa Leaflet de propiedades (legacy/js/Catalogo.js MapView): capa clara de
// CARTO + satélite de Esri, pines con el precio, clusters, popups con foto y
// círculos de sector. Sólo cliente: cárgalo con <LazyPropertyMap> (next/dynamic
// con ssr:false), porque Leaflet toca `window` al importarse.

import "leaflet/dist/leaflet.css";
import "./map.css";
import * as L from "leaflet";
import { MarkerClusterGroup } from "leaflet.markercluster";
import { useEffect, useEffectEvent, useRef } from "react";
import { SANTIAGO_CENTER, inSantiagoRegion, type LatLngTuple, type MapBounds } from "./coords";

export type PinId = number | string;

/** Contenido del popup de un pin. */
export interface MapPopupData {
  href: string;
  image?: string | null;
  /** Línea dorada superior ("Venta · Vitacura"). */
  eyebrow?: string;
  title: string;
  price?: string;
  /** Texto del enlace (por defecto "Ver propiedad →"). */
  cta?: string;
}

export interface MapPin {
  id: PinId;
  lat: number;
  lng: number;
  /** Texto del pin (precio). */
  label: string;
  /** Texto accesible del pin (por defecto, el título del popup y el label). */
  title?: string;
  popup?: MapPopupData | null;
}

/** Círculo de sector (lib/sectores: lat, lng, radio en metros). */
export interface MapCircle {
  id: string;
  lat: number;
  lng: number;
  radius: number;
  label?: string;
}

/** Acciones imperativas del mapa, entregadas por `onReady`. */
export interface PropertyMapApi {
  /** Acerca el mapa al pin (abriendo su cluster) y abre su popup. */
  focus: (id: PinId) => void;
  /** Recalcula el tamaño (p. ej. tras mostrar un contenedor oculto). */
  invalidateSize: () => void;
}

export interface PropertyMapProps {
  pins: readonly MapPin[];
  /** Pin resaltado (hover de la lista). */
  activeId?: PinId | null;
  onPinHover?: (id: PinId | null) => void;
  onPinClick?: (id: PinId) => void;
  /** Rectángulo visible tras cada movimiento (para filtrar la lista por zona). */
  onBoundsChange?: (bounds: MapBounds) => void;
  onReady?: (api: PropertyMapApi | null) => void;
  /** Navegación del enlace del popup (p. ej. router.push); sin él, enlace normal. */
  onNavigate?: (href: string) => void;
  circles?: readonly MapCircle[];
  /** Agrupar pines cercanos (por defecto sí). */
  cluster?: boolean;
  /** Control Mapa / Satélite (por defecto sí). */
  layerControl?: boolean;
  /** Vista inicial (antes de encuadrar los pines). */
  center?: LatLngTuple;
  zoom?: number;
  /** Encuadrar los pines cada vez que cambian (por defecto sí). */
  fit?: boolean;
  /** Zoom máximo al encuadrar (13 en el catálogo). */
  maxFitZoom?: number;
  /** Margen al encuadrar (px). */
  fitPadding?: number;
  /** Encuadra sólo los pines de Santiago si hay alguno (como el catálogo). */
  preferSantiago?: boolean;
  scrollWheelZoom?: boolean;
  /** Etiqueta accesible del mapa. */
  label?: string;
  className?: string;
}

const DEFAULT_CTA = "Ver propiedad →";

function popupNode(p: MapPopupData, navigate: (href: string, e: MouseEvent) => void): HTMLElement {
  const root = document.createElement("div");
  root.className = "tl-pop";
  if (p.image) {
    const img = document.createElement("div");
    img.className = "tl-pop__img";
    img.setAttribute("role", "img");
    img.setAttribute("aria-label", p.title);
    img.style.backgroundImage = `url(${JSON.stringify(p.image)})`;
    root.appendChild(img);
  }
  const body = document.createElement("div");
  body.className = "tl-pop__body";
  const line = (cls: string, text: string | undefined) => {
    if (!text) return;
    const el = document.createElement("div");
    el.className = cls;
    el.textContent = text;
    body.appendChild(el);
  };
  line("tl-pop__op", p.eyebrow);
  line("tl-pop__title", p.title || "Propiedad");
  line("tl-pop__price", p.price);
  const a = document.createElement("a");
  a.className = "tl-pop__cta";
  a.href = p.href;
  a.textContent = p.cta ?? DEFAULT_CTA;
  a.addEventListener("click", (e) => navigate(p.href, e));
  body.appendChild(a);
  root.appendChild(body);
  return root;
}

// leaflet.markercluster 2 trae tipos para Leaflet 2; con Leaflet 1.9 se usan
// los de @types/leaflet.markercluster (L.MarkerClusterGroup), que describen la
// misma API. La única conversión está aquí.
function createClusterGroup(options: L.MarkerClusterGroupOptions): L.MarkerClusterGroup {
  return new MarkerClusterGroup(options as ConstructorParameters<typeof MarkerClusterGroup>[0]) as unknown as L.MarkerClusterGroup;
}

const sigOf = (pins: readonly MapPin[]) => pins.map((p) => `${p.id}:${p.lat},${p.lng}:${p.label}`).join("|");
const circleSig = (cs: readonly MapCircle[]) => cs.map((c) => `${c.id}:${c.radius}`).join("|");

/** Mapa de propiedades (Leaflet). Componente sólo-cliente: usa <LazyPropertyMap>. */
export function PropertyMap({
  pins,
  activeId = null,
  onPinHover,
  onPinClick,
  onBoundsChange,
  onReady,
  onNavigate,
  circles,
  cluster = true,
  layerControl = true,
  center = SANTIAGO_CENTER,
  zoom = 11,
  fit = true,
  maxFitZoom = 13,
  fitPadding = 60,
  preferSantiago = true,
  scrollWheelZoom = true,
  label = "Mapa de propiedades",
  className = "",
}: PropertyMapProps) {
  const elRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const clusterRef = useRef<L.MarkerClusterGroup | null>(null);
  const circlesRef = useRef<L.LayerGroup | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const lastSigRef = useRef<string | null>(null);
  const lastCircleSigRef = useRef<string | null>(null);
  const reducedRef = useRef(false);

  const emitHover = useEffectEvent((id: PinId | null) => onPinHover?.(id));
  const emitClick = useEffectEvent((id: PinId) => onPinClick?.(id));
  const emitBounds = useEffectEvent((b: MapBounds) => onBoundsChange?.(b));
  const emitReady = useEffectEvent((api: PropertyMapApi | null) => onReady?.(api));
  const navigate = useEffectEvent((href: string, e: MouseEvent) => {
    if (!onNavigate || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(href);
  });

  // Crear el mapa una sola vez (las opciones iniciales no se reaplican).
  const initial = useRef({ center, zoom, cluster, layerControl, scrollWheelZoom });
  useEffect(() => {
    const el = elRef.current;
    if (!el || mapRef.current) return;
    const opts = initial.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    reducedRef.current = reduce;
    const map = L.map(el, {
      center: opts.center,
      zoom: opts.zoom,
      zoomControl: true,
      scrollWheelZoom: opts.scrollWheelZoom,
      zoomAnimation: !reduce,
      fadeAnimation: !reduce,
      markerZoomAnimation: !reduce,
    });
    const light = L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      subdomains: "abcd",
      maxZoom: 20,
    }).addTo(map);
    if (opts.layerControl) {
      const sat = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
        attribution: "Imagery &copy; Esri",
        maxZoom: 19,
      });
      L.control.layers({ Mapa: light, Satélite: sat }, undefined, { position: "topright" }).addTo(map);
    }
    const clusterGroup = opts.cluster
      ? createClusterGroup({
          showCoverageOnHover: false,
          maxClusterRadius: 46,
          spiderfyOnMaxZoom: true,
          chunkedLoading: true,
          animate: !reduce,
          iconCreateFunction: (c) =>
            L.divIcon({
              className: "tl-cluster",
              html: `<span>${c.getChildCount()}</span>`,
              iconSize: [42, 42],
            }),
        })
      : null;
    const group: L.LayerGroup = clusterGroup ?? L.layerGroup();
    group.addTo(map);
    const circleLayer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = group;
    clusterRef.current = clusterGroup;
    circlesRef.current = circleLayer;

    const bounds = (): MapBounds => {
      const b = map.getBounds();
      return { south: b.getSouth(), west: b.getWest(), north: b.getNorth(), east: b.getEast() };
    };
    map.on("moveend", () => emitBounds(bounds()));

    const api: PropertyMapApi = {
      focus: (id) => {
        const m = markersRef.current.get(String(id));
        if (!m) return;
        const g = clusterRef.current;
        if (g) g.zoomToShowLayer(m, () => m.openPopup());
        else {
          map.setView(m.getLatLng(), Math.max(map.getZoom(), 15), { animate: !reduce });
          m.openPopup();
        }
      },
      invalidateSize: () => map.invalidateSize(),
    };
    emitReady(api);

    // Recalcular el tamaño cuando cambia el contenedor (pestañas Lista/Mapa en móvil).
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(el);
    const t = window.setTimeout(() => map.invalidateSize(), 60);

    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      emitReady(null);
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      clusterRef.current = null;
      circlesRef.current = null;
      markersRef.current = new Map();
      lastSigRef.current = null;
      lastCircleSigRef.current = null;
    };
  }, []);

  // Pines: se rehacen sólo si cambia la lista (ids, posición o precio).
  useEffect(() => {
    const map = mapRef.current,
      group = layerRef.current;
    if (!map || !group) return;
    const sig = sigOf(pins);
    if (sig === lastSigRef.current) return;
    lastSigRef.current = sig;
    group.clearLayers();
    markersRef.current = new Map();
    if (!pins.length) return;
    const markers = pins.map((p) => {
      const pill = document.createElement("span");
      pill.className = "tl-pin__pill";
      pill.textContent = p.label;
      const icon = L.divIcon({ className: "tl-pin", html: pill, iconSize: [0, 0], iconAnchor: [0, 0] });
      const title = p.title ?? [p.popup?.title, p.label].filter(Boolean).join(" — ");
      const m = L.marker([p.lat, p.lng], { icon, riseOnHover: true, keyboard: true, title });
      if (p.popup) {
        m.bindPopup(popupNode(p.popup, (href, e) => navigate(href, e)), {
          closeButton: true,
          minWidth: 220,
          maxWidth: 240,
          offset: [90, 8],
          autoPanPadding: [24, 24],
        });
      }
      m.on("mouseover", () => emitHover(p.id));
      m.on("mouseout", () => emitHover(null));
      m.on("click", () => emitClick(p.id));
      markersRef.current.set(String(p.id), m);
      return m;
    });
    const clusterGroup = clusterRef.current;
    if (clusterGroup) clusterGroup.addLayers(markers);
    else markers.forEach((m) => group.addLayer(m));

    if (fit) {
      const local = preferSantiago ? pins.filter((p) => inSantiagoRegion(p.lat, p.lng)) : [];
      const frame = local.length ? local : pins;
      map.fitBounds(L.latLngBounds(frame.map((p) => [p.lat, p.lng] as LatLngTuple)), {
        padding: [fitPadding, fitPadding],
        maxZoom: maxFitZoom,
        animate: !reducedRef.current,
      });
    } else if (pins.length === 1) {
      map.setView([pins[0].lat, pins[0].lng], map.getZoom(), { animate: false });
    }
  }, [pins, fit, preferSantiago, fitPadding, maxFitZoom]);

  // Pin resaltado (sincronía con la lista).
  useEffect(() => {
    markersRef.current.forEach((m, id) => {
      const on = activeId != null && id === String(activeId);
      m.getElement()?.classList.toggle("is-hover", on);
      m.setZIndexOffset(on ? 1000 : 0);
    });
  }, [activeId, pins]);

  // Círculos de sector.
  useEffect(() => {
    const layer = circlesRef.current;
    if (!layer) return;
    const list = circles ?? [];
    const sig = circleSig(list);
    if (sig === lastCircleSigRef.current) return;
    lastCircleSigRef.current = sig;
    layer.clearLayers();
    list.forEach((c) => {
      const circle = L.circle([c.lat, c.lng], {
        radius: c.radius,
        color: "#c9a96e",
        weight: 1.5,
        dashArray: "4 3",
        fillColor: "#c9a96e",
        fillOpacity: 0.14,
        interactive: !!c.label,
      });
      if (c.label) circle.bindTooltip(c.label, { direction: "center", className: "tl-sector-tip" });
      layer.addLayer(circle);
    });
  }, [circles]);

  return <div ref={elRef} role="region" aria-label={label} className={`tl-leaflet absolute inset-0 ${className}`} />;
}

export default PropertyMap;
