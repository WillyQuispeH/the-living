// Modelo de vista de la ficha (antes `apiToPropiedad` + `brokerFromAgent` de
// legacy/js/property-bundle.js). Módulo puro: sirve en servidor y cliente.
//
// Importa sólo submódulos de "@/lib/properties" que NO cargan el catálogo
// (catalog.json pesa ~1 MB): nunca "@/lib/properties" (index) ni ".../catalog".

import type { Broker, Operation, Property, PropertyAreas, PropertyFacts } from "@/types/property";
import { sectorOf } from "@/lib/sectores";
import { regionFull } from "@/lib/properties/asset-build";
import { demoImage } from "@/lib/properties/card";
import { BROKERS, brokerFor } from "@/data/brokers";
import { site } from "@/lib/site";

export interface Amenity {
  name: string;
  has: boolean;
}

export interface PropertyVM {
  id: number;
  title: string;
  type: string;
  /** Operación principal (la de la tarjeta). */
  op: Operation;
  /** true si también (o sólo) se arrienda: muestra «Postular». */
  isRent: boolean;
  price: string;
  priceCLP: string;
  /** Precio de arriendo cuando la propiedad se vende Y se arrienda. */
  priceRentAlt: string | null;
  beds: number | null;
  baths: number | null;
  areas: PropertyAreas;
  facts: PropertyFacts;
  video: string | null;
  videoVertical: boolean;
  comuna: string;
  region: string;
  /** Texto de sector del aviso (sin numeración de calle). */
  sector: string;
  barrio: { id: string; name: string } | null;
  /** Coordenadas YA aproximadas (geoRef). Nunca exactas. */
  coords: { lat: number; lng: number } | null;
  imgs: string[];
  desc: string;
  detalles: Record<string, string>;
  amenities: Amenity[];
  broker: Broker;
}

const FORMER_AGENTS = ["raimundo varas"];

const norm = (s: unknown) =>
  String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Corredor de la ficha → ejecutivo (con foto/cargo del equipo si se le reconoce). */
export function brokerFromAgent(agent: Property["agent"]): Broker | null {
  if (!agent || !agent.name) return null;
  if (FORMER_AGENTS.includes(norm(agent.name).trim())) {
    return {
      id: "",
      name: site.name,
      role: "Equipo de ventas",
      img: "",
      phone: site.phoneDisplay,
      whatsapp: site.whatsapp,
      email: site.email,
    };
  }
  const first = norm(agent.name).split(" ")[0];
  const known = BROKERS.find((b) => norm(b.name).split(" ")[0] === first);
  return {
    id: known?.id || norm(agent.name).replace(/\s+/g, "-"),
    name: known?.name || agent.name,
    role: known?.role || "Ejecutivo",
    img: agent.img || known?.img || "",
    phone: agent.phone || known?.phone || site.phoneDisplay,
    whatsapp: agent.whatsapp || known?.whatsapp || site.whatsapp,
    email: agent.email || known?.email || site.email,
  };
}

/** Amenidades: las del aviso; si no trae, la lista base del sitio anterior. */
function amenitiesOf(e: Property): Amenity[] {
  const names = (e.amenities || []).map(String).filter(Boolean);
  if (names.length) return names.map((name) => ({ name, has: true }));
  const has = (re: RegExp) => names.some((n) => re.test(n));
  const heating = /calefacci[oó]n/i.test(String((e.detalles || {})["Tipo Calefacción"] || ""));
  return [
    { name: "Piscina", has: has(/piscina/i) },
    { name: "Quincho", has: has(/quincho|barbecue|parrilla/i) },
    { name: "Jardín", has: has(/jard[ií]n/i) },
    { name: "Terraza", has: has(/terraza/i) },
    { name: "Calefacción central", has: heating },
    { name: "Aire acondicionado", has: false },
    { name: "Alarma", has: false },
    { name: "Conserjería", has: false },
  ].filter((a) => a.has || ["Piscina", "Quincho", "Jardín", "Terraza"].includes(a.name));
}

export function toViewModel(e: Property): PropertyVM {
  const ops = e.ops?.length ? e.ops : [e.op];
  const isSale = ops.includes("Venta");
  const isRent = ops.includes("Arriendo");
  const s = sectorOf(e);
  const realImgs = (e.imgs || []).filter(Boolean);
  const desc = e.desc && e.desc !== "no disponible" ? e.desc : "";
  return {
    id: e.id,
    title: e.title || `${e.type} en ${e.comuna}`,
    type: String(e.type || "Propiedad"),
    op: isSale ? "Venta" : "Arriendo",
    isRent,
    price: e.price,
    priceCLP: e.priceCLP || "",
    priceRentAlt: isSale && isRent && e.priceRent ? e.priceRent : null,
    beds: e.beds ?? null,
    baths: e.baths ?? null,
    areas: e.areas || { util: null, total: null, cons: e.areaCons ?? null, terr: e.areaTerr ?? null },
    facts: e.facts,
    video: e.video || null,
    videoVertical: e.video ? e.videoVertical !== false : false,
    comuna: e.comuna || "",
    region: e.region ? regionFull(e.region) : "",
    sector: e.sector || "",
    barrio: s ? { id: s.id, name: s.name } : null,
    coords: e.lat != null && e.lng != null ? { lat: e.lat, lng: e.lng } : null,
    imgs: realImgs.length ? realImgs : [0, 1, 2, 3].map((i) => demoImage(e, i)),
    desc: desc || "Sin descripción disponible.",
    detalles: e.detalles || {},
    amenities: amenitiesOf(e),
    broker: brokerFromAgent(e.agent) || brokerFor(e.id),
  };
}

// ── Superficies y datos clave ───────────────────────────────

/** "1.250,5" (sin unidad), como el sitio anterior. */
export const fmtArea = (n: number) => Number(n).toLocaleString("es-CL", { maximumFractionDigits: 2 });

export interface AreaSpec {
  key: "util" | "cons" | "total" | "terr";
  val: number;
  label: string;
  short: string;
}

export function areaSpecs(a: PropertyAreas | null | undefined, compact = false): AreaSpec[] {
  const out: AreaSpec[] = [];
  if (!a) return out;
  if (a.util != null) out.push({ key: "util", val: a.util, label: "Sup. útil", short: "útiles" });
  if (a.cons != null && a.cons !== a.util) out.push({ key: "cons", val: a.cons, label: "Sup. construida", short: "const." });
  if (a.total != null && a.total !== a.terr && !(compact && a.total === a.util))
    out.push({ key: "total", val: a.total, label: "Sup. total", short: "totales" });
  if (a.terr != null) out.push({ key: "terr", val: a.terr, label: "Terreno", short: "terreno" });
  return out;
}

export type FactIconName =
  | "area"
  | "terr"
  | "bed"
  | "bath"
  | "car"
  | "box"
  | "door"
  | "floor"
  | "compass"
  | "coin"
  | "cal"
  | "home";

export interface KeyFact {
  icon: FactIconName;
  label: string;
  value: string;
}

export function keyFacts(p: PropertyVM): KeyFact[] {
  const f: Partial<PropertyFacts> = p.facts || {};
  const det = p.detalles || {};
  const out: KeyFact[] = [];
  const add = (icon: FactIconName, label: string, value: string | number | null | undefined | boolean) => {
    if (value != null && value !== "" && value !== false) out.push({ icon, label, value: String(value) });
  };
  areaSpecs(p.areas).forEach((s) => add(s.key === "terr" ? "terr" : "area", s.label, `${fmtArea(s.val)} m²`));
  add("bed", p.beds === 1 ? "Dormitorio" : "Dormitorios", p.beds);
  add("bath", p.baths === 1 ? "Baño" : "Baños", p.baths);
  add("car", f.parking === 1 ? "Estacionamiento" : "Estacionamientos", f.parking);
  add(
    "box",
    f.storage === true || f.storage === 1 ? "Bodega" : "Bodegas",
    f.storage === true ? "Incluida" : f.storage,
  );
  add("door", "Privados", f.privados);
  add("floor", "Piso", f.floor);
  add("compass", "Orientación", f.orientation);
  add("coin", "Gastos comunes", f.gastosComunes);
  add("cal", "Año de construcción", f.year);
  add("home", "Tipo", det["Tipo depto."] || det["Tipo casa"] || det["Tipo oficina"] || det["Tipo local comercial"]);
  return out;
}

// ── Afines ──────────────────────────────────────────────────

/** Tarjeta de «También podría interesarte» (liviana, para pasar del servidor). */
export interface SimilarItem {
  id: number;
  img: string | null;
  op: Operation;
  type: string;
  comuna: string;
  title: string;
  beds: number | null;
  baths: number | null;
  areaCons: number | null;
  areaTerr: number | null;
  price: string;
  why: string[];
}

export function toSimilarItems(list: { entry: Property; op: Operation; why: string[] }[]): SimilarItem[] {
  return list.map(({ entry: e, op, why }) => ({
    id: e.id,
    img: e.imgs?.[0] || null,
    op,
    type: String(e.type || ""),
    comuna: e.comuna,
    title: e.title,
    beds: e.beds,
    baths: e.baths,
    areaCons: e.areaCons,
    areaTerr: e.areaTerr,
    price: op === "Arriendo" && e.priceRent ? e.priceRent : e.price,
    why: why.slice(0, 2),
  }));
}

/** Referencia para buscar afines (igual que `useSimilar` del sitio anterior). */
export function similarRef(e: Property) {
  return {
    id: e.id,
    type: e.type,
    op: e.op,
    ops: [e.op],
    priceNum: e.priceNum,
    areaCons: e.areaCons,
    areaTerr: e.areaTerr,
    comuna: e.comuna,
    beds: e.beds,
    lat: e.lat,
    lng: e.lng,
  };
}

/** Lo que se guarda en favoritos (sin la descripción ni la galería completa). */
export function favoriteOf(e: Property) {
  return {
    id: e.id,
    title: e.title,
    subtitle: e.subtitle,
    type: e.type,
    op: e.op,
    ops: e.ops,
    price: e.price,
    priceNum: e.priceNum,
    currency: e.currency,
    priceCLP: e.priceCLP,
    priceRent: e.priceRent,
    beds: e.beds,
    baths: e.baths,
    areaCons: e.areaCons,
    areaTerr: e.areaTerr,
    comuna: e.comuna,
    region: e.region,
    imgs: (e.imgs || []).slice(0, 3),
  };
}

export const waLink = (phone: string, text?: string) =>
  `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;
