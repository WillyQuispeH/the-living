// Datos y lógica del «Match» (legacy/js/Match.js): preguntas, zonas, puntaje
// y armado del mazo. Módulo puro (no importa el catálogo: lo recibe).

import type { Operation } from "@/types/property";
import type { PropertyCard } from "@/lib/properties/card";
import { regionFull } from "@/lib/properties/asset-build";

export interface Prefs {
  op: Operation | undefined;
  tipos: string[];
  zonas: string[];
  budget: number;
  beds: number;
  prioridad: string[];
}

export const INITIAL_PREFS: Prefs = { op: undefined, tipos: [], zonas: [], budget: 40000, beds: 0, prioridad: [] };

export interface MatchProp {
  id: number;
  title: string;
  subtitle: string;
  type: string;
  op: Operation;
  price: string;
  priceNum: number;
  curr: "UF" | "CLP" | "USD";
  beds: number | null;
  baths: number | null;
  areaCons: number | null;
  areaTerr: number | null;
  comuna: string;
  /** "Reg. Metropolitana" */
  region: string;
  desc: string;
  imgs: string[];
}

export interface Scored extends MatchProp {
  score: number;
  reasons: string[];
}

// ── Fotos de demostración (sólo si un aviso no trae fotos) ──
const IMG: Record<"Casa" | "Departamento" | "Otro", string[]> = {
  Casa: [
    "1600596542815-ffad4c1539a9",
    "1600585154340-be6161a56a0c",
    "1613490493576-7fde63acd811",
    "1605276374104-dee2a0ed3cd6",
    "1568605114967-8130f3a36994",
    "1576941089067-2de3c901e126",
    "1600607687939-ce8a6c25118c",
    "1512917774080-9991f1c4c750",
    "1600566753190-17f0baa2a6c3",
    "1600573472550-8090b5e0745e",
  ],
  Departamento: [
    "1600210492486-724fe5c67fb0",
    "1502672260266-1c1ef2d93688",
    "1545324418-cc1a3fa10c00",
    "1493809842364-78817add7ffb",
    "1560448204-e02f11c3d0e2",
    "1522708323590-d24dbb6b0267",
    "1567767292278-a4f21aa2d36e",
    "1484154218962-a197022b5858",
    "1556912172-45b7abe8b7e1",
    "1600607687644-aac4c3eac7f4",
  ],
  Otro: ["1500382017468-9049fed747ef", "1416331108676-a22ccb276e35", "1501594907352-04cda38ebc29"],
};

function imgsFor(p: Pick<MatchProp, "id" | "type">): string[] {
  const pool = p.type === "Casa" ? IMG.Casa : p.type === "Departamento" ? IMG.Departamento : IMG.Otro;
  const base = Math.abs(p.id);
  const out: string[] = [];
  const seen = new Set<string>();
  for (let k = 0; out.length < 5 && k < pool.length * 3; k++) {
    const id = pool[(base + k * 2) % pool.length];
    if (!seen.has(id)) {
      seen.add(id);
      out.push(`https://images.unsplash.com/photo-${id}?w=900&q=80&auto=format&fit=crop`);
    }
  }
  return out;
}

// ── Preguntas ───────────────────────────────────────────────
export const ZONAS: { key: string; label: string; comunas: string[] }[] = [
  { key: "lascondes", label: "Las Condes", comunas: ["Las Condes"] },
  { key: "vitacura", label: "Vitacura", comunas: ["Vitacura"] },
  { key: "barnechea", label: "Lo Barnechea", comunas: ["Lo Barnechea"] },
  { key: "providencia", label: "Providencia", comunas: ["Providencia"] },
  { key: "nunoa", label: "Ñuñoa", comunas: ["Ñuñoa"] },
  { key: "colina", label: "Colina / Chicureo", comunas: ["Colina"] },
  { key: "costa", label: "Costa", comunas: ["Viña del Mar", "Santo Domingo"] },
  { key: "sur", label: "Campo & Sur", comunas: ["Machalí", "Requínoa", "Talagante", "Buín", "Curacaví", "Chimbarongo"] },
];

export interface StepOption {
  value: string | number;
  label: string;
  hint: string;
}
export type Step =
  | { id: "op" | "beds"; kind: "single"; q: string; sub: string; options: StepOption[] }
  | { id: "tipos" | "prioridad"; kind: "multi"; q: string; sub: string; options: StepOption[]; max?: number }
  | { id: "zonas"; kind: "zonas"; q: string; sub: string }
  | { id: "budget"; kind: "budget"; q: string; sub: string };

export const STEPS: Step[] = [
  {
    id: "op",
    kind: "single",
    q: "¿Qué estás buscando?",
    sub: "Empecemos por lo esencial.",
    options: [
      { value: "Venta", label: "Comprar", hint: "Quiero adquirir una propiedad" },
      { value: "Arriendo", label: "Arrendar", hint: "Busco arriendo" },
    ],
  },
  {
    id: "tipos",
    kind: "multi",
    q: "¿Qué tipo de propiedad?",
    sub: "Puedes elegir más de una. O ninguna para verlas todas.",
    options: [
      { value: "Casa", label: "Casa", hint: "Espacio, terreno, privacidad" },
      { value: "Departamento", label: "Departamento", hint: "Ubicación, comodidad, seguridad" },
    ],
  },
  { id: "zonas", kind: "zonas", q: "¿En qué zona te imaginas viviendo?", sub: "Marca tus sectores favoritos — o déjalo abierto." },
  {
    id: "budget",
    kind: "budget",
    q: "¿Cuál es tu presupuesto?",
    sub: "Desliza hasta tu tope. Lo usamos para priorizar, no para excluir.",
  },
  {
    id: "beds",
    kind: "single",
    q: "¿Cuántos dormitorios necesitas?",
    sub: "Mínimo que buscas.",
    options: [
      { value: 1, label: "1+", hint: "" },
      { value: 2, label: "2+", hint: "" },
      { value: 3, label: "3+", hint: "" },
      { value: 4, label: "4+", hint: "" },
      { value: 0, label: "Indiferente", hint: "" },
    ],
  },
  {
    id: "prioridad",
    kind: "multi",
    q: "¿Qué es lo que más valoras?",
    sub: "Esto afina tu match. Elige hasta 2.",
    max: 2,
    options: [
      { value: "espacio", label: "Espacio y terreno", hint: "Metros, jardín, amplitud" },
      { value: "ubicacion", label: "Ubicación premium", hint: "El mejor barrio posible" },
      { value: "precio", label: "Mejor precio", hint: "Máximo valor por mi presupuesto" },
      { value: "exclusividad", label: "Exclusividad", hint: "Propiedades únicas, de autor" },
    ],
  },
];

/** Rango del presupuesto según operación (UF, o UF/mes en arriendo). */
export const budgetRange = (op: Prefs["op"]) =>
  op === "Arriendo" ? { min: 15, max: 350, step: 5 } : { min: 3000, max: 100000, step: 1000 };

export const ufFmt = (n: number) => (n >= 1000 ? `UF ${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K` : `UF ${n}`);

const PREMIUM_COMUNAS = ["Vitacura", "Las Condes", "Lo Barnechea", "Providencia"];

/** Puntaje 8–99 con motivos; las 30 mejores (buildMatches). */
export function buildMatches(prefs: Prefs, source: MatchProp[]): Scored[] {
  const all = source.filter((p) => p.op === prefs.op);
  const selectedComunas = prefs.zonas.flatMap((z) => ZONAS.find((zz) => zz.key === z)?.comunas ?? []);
  let pool = all;
  if (prefs.tipos.length) pool = pool.filter((p) => prefs.tipos.includes(p.type));
  if (pool.length < 5) pool = all;
  const budget = prefs.budget;
  const maxArea = Math.max(...pool.map((p) => p.areaCons || 0), 1);
  const maxTerr = Math.max(...pool.map((p) => p.areaTerr || 0), 1);

  const scored = pool.map((p): Scored => {
    let score = 50;
    const reasons: string[] = [];
    const inUF = !!p.priceNum && (p.curr || "UF") === "UF";
    if (selectedComunas.length) {
      if (selectedComunas.includes(p.comuna)) {
        score += 22;
        reasons.push(`En ${p.comuna}, una de tus zonas`);
      } else score -= 14;
    }
    if (prefs.tipos.length && prefs.tipos.includes(p.type)) score += 10;
    if (budget > 0 && inUF) {
      const ratio = p.priceNum / budget;
      if (ratio <= 0.7) {
        score += 14;
        reasons.push("Cómodo dentro de tu presupuesto");
      } else if (ratio <= 1) {
        score += 18;
        reasons.push("Justo en tu presupuesto");
      } else if (ratio <= 1.15) {
        score += 4;
        reasons.push("Apenas sobre tu tope");
      } else score -= 18;
    }
    if (prefs.beds > 0 && p.beds != null) {
      if (p.beds >= prefs.beds) {
        score += 12;
        reasons.push(`${p.beds} dormitorios`);
      } else score -= 10;
    }
    if (prefs.prioridad.includes("espacio")) {
      const a = (p.areaCons || 0) / maxArea;
      const t = (p.areaTerr || 0) / maxTerr;
      score += Math.round(a * 12 + t * 8);
      if (p.areaTerr && p.areaTerr > 1500) reasons.push(`Terreno de ${p.areaTerr.toLocaleString("es-CL")} m²`);
      else if (p.areaCons && p.areaCons > 200) reasons.push(`${p.areaCons} m² construidos`);
    }
    if (prefs.prioridad.includes("ubicacion") && selectedComunas.includes(p.comuna)) score += 10;
    if (prefs.prioridad.includes("precio") && budget > 0 && inUF && p.priceNum <= budget * 0.75) {
      score += 12;
      reasons.push("Excelente relación precio / valor");
    }
    if (prefs.prioridad.includes("exclusividad")) {
      if (PREMIUM_COMUNAS.includes(p.comuna)) score += 8;
      if (inUF && p.priceNum > 40000) {
        score += 8;
        reasons.push("Propiedad de alto estándar");
      }
    }
    score = Math.max(8, Math.min(99, Math.round(score)));
    if (!reasons.length) reasons.push(`${p.type}${p.comuna ? " en " + p.comuna : ""}`);
    return { ...p, imgs: p.imgs.length ? p.imgs : imgsFor(p), score, reasons: reasons.slice(0, 3) };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 30);
}

/** Tarjeta del catálogo (mapApiToCard) → propiedad del Match (normalizeConvecta). */
export function toMatchProp(c: PropertyCard): MatchProp | null {
  if (c.op === "—") return null;
  const raw = c.raw;
  const pf = (c.priceFmt || "").trim();
  const curr = pf.startsWith("UF") ? "UF" : pf.startsWith("USD") ? "USD" : pf.startsWith("$") ? "CLP" : "UF";
  let imgs = (raw.images || []).map((g) => g?.url).filter((u): u is string => !!u);
  if (!imgs.length && c.image) imgs = [c.image];
  return {
    id: c.id,
    title: c.title,
    subtitle: c.subtitle,
    type: c.type,
    op: c.op,
    price: c.priceFmt,
    priceNum: c.priceNum,
    curr,
    beds: c.bedrooms,
    baths: c.bathrooms,
    areaCons: c.buildedSurface,
    areaTerr: c.totalSurface,
    comuna: c.subtitle || raw.boroughName || "",
    region: raw.regionName || raw.cityName || "",
    desc: raw.observations || "no disponible",
    imgs,
  };
}

/** "Reg. Metropolitana" → "Metropolitana" (para la línea comuna · región). */
export const regionShort = (r: string) => r.replace(/^Reg(?:\.|ión)\s+(?:de\s+)?/i, "");
/** "Reg. Metropolitana" → "Región Metropolitana". */
export const regionLong = (r: string) => (r ? regionFull(r) : "");

/** Descripción del aviso o una generada con los datos (propDescription). */
export function propDescription(p: MatchProp): string {
  if (p.desc && p.desc !== "no disponible") return p.desc;
  const parts: string[] = [];
  parts.push(`${p.type} ${p.op === "Venta" ? "en venta" : "en arriendo"} en ${p.comuna}, ${regionLong(p.region)}.`);
  if (p.areaCons)
    parts.push(
      `Ofrece ${p.areaCons.toLocaleString("es-CL")} m² construidos${
        p.areaTerr ? ` y un terreno de ${p.areaTerr.toLocaleString("es-CL")} m²` : ""
      }.`,
    );
  else if (p.areaTerr) parts.push(`Emplazada en un terreno de ${p.areaTerr.toLocaleString("es-CL")} m².`);
  if (p.beds != null || p.baths != null)
    parts.push(
      `Distribuida en ${p.beds != null ? `${p.beds} dormitorios` : ""}${p.beds != null && p.baths != null ? " y " : ""}${
        p.baths != null ? `${p.baths} baños` : ""
      }.`,
    );
  parts.push(
    "Una propiedad seleccionada por The Living Co. en uno de los sectores más cotizados del país. Solicita una visita o más información a través de un ejecutivo.",
  );
  return parts.join(" ");
}

export function detailRows(p: MatchProp): [string, string | number][] {
  return [
    ["Operación", p.op],
    ["Tipo", p.type],
    ["Comuna", p.comuna],
    ["Región", regionLong(p.region)],
    ["Dormitorios", p.beds != null ? p.beds : "—"],
    ["Baños", p.baths != null ? p.baths : "—"],
    ["Sup. construida", p.areaCons ? `${p.areaCons} m²` : "—"],
    ["Sup. terreno", p.areaTerr ? `${p.areaTerr.toLocaleString("es-CL")} m²` : "—"],
  ];
}
