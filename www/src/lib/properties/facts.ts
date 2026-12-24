// Datos que los avisos sólo traen dentro del texto de la descripción.
// Módulo puro (servidor y cliente).
//
// La ficha pública no tiene campos para estacionamientos, bodegas, gastos
// comunes, año ni piso, y en algunas propiedades tampoco para los m². Aquí
// se leen del texto que escribió el ejecutivo. Los campos estructurados
// siempre tienen prioridad: esto sólo rellena lo que falta.

import { areaVal } from "./format";

/** Lo que extractFacts puede encontrar en el texto. */
export interface TextFacts {
  areaUtil?: number;
  areaTotal?: number;
  areaCons?: number;
  areaTerr?: number;
  parking?: number;
  storage?: number;
  beds?: number;
  baths?: number;
  year?: number;
  floor?: number;
  orientation?: string;
  gastosComunes?: string;
}

type AreaKey = "areaUtil" | "areaTotal" | "areaCons" | "areaTerr";

const NUM_WORDS: Record<string, number> = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8 };
const ORDINALS: Record<string, number> = {
  primer: 1,
  primero: 1,
  segundo: 2,
  tercer: 3,
  tercero: 3,
  cuarto: 4,
  quinto: 5,
  sexto: 6,
  séptimo: 7,
  septimo: 7,
  octavo: 8,
  noveno: 9,
  décimo: 10,
  decimo: 10,
};
const NUM_RE = "(\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|\\d+(?:[.,]\\d{1,2})?)";
const UNIT_RE = "(?:m²|m2|mt2|mts2|mts\\.?|metros(?:\\s+cuadrados)?)";
const WORDNUM_RE = "(\\d{1,2}|un[oa]?|dos|tres|cuatro|cinco|seis|siete|ocho)";

/** "1.200" → 1200 · "109,71" → 109.71 · "122.5" → 122.5 */
export function textNum(s: unknown): number | null {
  const t = String(s || "").trim();
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return parseFloat(t.replace(/\./g, "").replace(",", "."));
  if (/^\d+,\d+$/.test(t)) return parseFloat(t.replace(",", "."));
  if (/^\d+(\.\d{1,2})?$/.test(t)) return parseFloat(t);
  return null;
}
function wordNum(s: unknown): number | null {
  const t = String(s || "").toLowerCase();
  return /^\d+$/.test(t) ? Number(t) : NUM_WORDS[t] || null;
}
function areaKey(word: unknown): AreaKey | null {
  const w = String(word || "").toLowerCase();
  if (/^[úu]til/.test(w)) return "areaUtil";
  if (/^total/.test(w)) return "areaTotal";
  if (/^(const|construc|de\s+construc)/.test(w)) return "areaCons";
  if (/^terreno/.test(w)) return "areaTerr";
  return null;
}

/**
 * Quita la numeración de las listas "1. … 2. … 3. …" sólo cuando de verdad es
 * una lista correlativa: así "3.122 m² útiles" (punto 3) se lee como 122 m²,
 * pero una línea suelta "1.200 m² de terreno" conserva sus 1.200 m².
 */
export function stripListNumbers(lines: string[]): string[] {
  const num = lines.map((l) => {
    const m = l.match(/^(\d{1,2})[.)-]\s*(\S.*)$/);
    return m ? { n: Number(m[1]), rest: m[2] } : null;
  });
  return lines.map((l, i) => {
    const cur = num[i];
    if (!cur) return l;
    const prev = i > 0 ? num[i - 1] : null,
      next = i < lines.length - 1 ? num[i + 1] : null;
    const inRun = (prev && prev.n === cur.n - 1) || (next && next.n === cur.n + 1);
    return inRun ? cur.rest : l;
  });
}

const ORIENTATIONS: Record<string, string> = {
  nororiente: "Nor-Oriente",
  norponiente: "Nor-Poniente",
  suroriente: "Sur-Oriente",
  surponiente: "Sur-Poniente",
  norte: "Norte",
  sur: "Sur",
  oriente: "Oriente",
  poniente: "Poniente",
};
/** "nor oriente" / "Nor-Oriente" → "Nor-Oriente"; null si no es una orientación conocida. */
export function normOrientation(s: unknown): string | null {
  const w = String(s || "")
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/-/g, "");
  return ORIENTATIONS[w] || null;
}

/** Lee del texto del aviso superficies, estacionamientos, bodegas, dormitorios, baños, año, piso, orientación y gastos comunes. */
export function extractFacts(desc: unknown, type?: unknown): TextFacts {
  const out: TextFacts = {};
  const set = <K extends keyof TextFacts>(k: K | null, v: TextFacts[K] | null | undefined) => {
    if (k == null) return;
    if (v != null && v !== "" && out[k] == null) out[k] = v;
  };
  const raw = String(desc || "")
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const lines = stripListNumbers(raw).map((l) => l.replace(/^[-•*·▪►✓✔]\s*/, ""));
  const isHouse = /casa|parcela|terreno|sitio|agr[ií]cola/i.test(String(type || ""));
  // 1) "Clave: valor" — la forma más fiable.
  const labelArea = new RegExp(
    "^(?:superficie|sup\\.?|metros|mts2?|m2|m²)?\\s*(útil(?:es)?|util(?:es)?|total(?:es)?|construid[oa]s?|const\\.?|terreno)" +
      "\\s*(?:aprox(?:imad[oa]s?)?\\.?)?\\s*[:=]\\s*(?:aprox\\.?\\s*)?" +
      NUM_RE,
    "i",
  );
  const parkingLabel = new RegExp("^estacionamientos?\\b[^:=\\d]{0,20}[:=]\\s*" + WORDNUM_RE + "\\b", "i");
  const storageLabel = new RegExp("^bodegas?\\b[^:=\\d]{0,12}[:=]\\s*" + WORDNUM_RE + "\\b", "i");
  for (const l of lines) {
    let m: RegExpMatchArray | null;
    if ((m = l.match(labelArea))) set(areaKey(m[1]), areaVal(textNum(m[2])));
    if (!/visita/i.test(l) && (m = l.match(parkingLabel))) set("parking", wordNum(m[1]));
    if ((m = l.match(storageLabel))) set("storage", wordNum(m[1]));
    if ((m = l.match(/^dormitorios?\s*[:=]\s*(\d{1,2})\b/i))) set("beds", Number(m[1]));
    if ((m = l.match(/^ba[ñn]os?\s*[:=]\s*(\d{1,2})\b/i))) set("baths", Number(m[1]));
    if ((m = l.match(/^a[ñn]o(?:\s+de)?(?:\s+construcci[oó]n)?\s*[:=]\s*((?:19|20)\d{2})\b/i))) set("year", Number(m[1]));
    if (!isHouse && (m = l.match(/^piso\s*(?:n[°º.]?\s*)?[:=]\s*(\d{1,2})\b/i))) set("floor", Number(m[1]));
  }
  // 2) Texto corrido ("cuenta con 122 m² útiles y 137 m² totales").
  const text = lines.join("\n");
  let m: RegExpMatchArray | RegExpExecArray | null;
  let re = new RegExp(
    "(?:^|[^\\d.,])" +
      NUM_RE +
      "\\s*" +
      UNIT_RE +
      "\\s+(?:de\\s+)?(?:superficie\\s+)?" +
      "(útil(?:es)?|util(?:es)?|total(?:es)?|construid[oa]s?|de\\s+construcci[oó]n|construcci[oó]n|terreno)",
    "gi",
  );
  while ((m = re.exec(text))) set(areaKey(m[2]), areaVal(textNum(m[1])));
  re = new RegExp(
    "(?:superficie\\s+)?(útil|total|construida|terreno)\\s+de\\s+(?:aprox\\.?\\s*)?" + NUM_RE + "\\s*" + UNIT_RE,
    "gi",
  );
  while ((m = re.exec(text))) set(areaKey(m[1]), areaVal(textNum(m[2])));
  if (isHouse && out.areaTerr == null) {
    m =
      text.match(/terreno\s+(?:de\s+)?(?:aprox\.?\s*)?(\d+(?:[.,]\d+)?)\s*(?:hect[áa]reas?|há|ha)\b/i) ||
      text.match(/(\d+(?:[.,]\d+)?)\s*(?:hect[áa]reas?|há|ha)\s+(?:de\s+)?terreno/i);
    if (m) set("areaTerr", areaVal(parseFloat(m[1].replace(",", ".")) * 10000));
  }
  if ((m = text.match(new RegExp("\\b" + WORDNUM_RE + "\\s+estacionamientos?\\b(?!\\s+(?:de\\s+)?visitas?)", "i"))))
    set("parking", wordNum(m[1]));
  if ((m = text.match(new RegExp("\\b" + WORDNUM_RE + "\\s+bodegas?\\b", "i")))) set("storage", wordNum(m[1]));
  if (/(?:\+|&|\by\b|\bcon\b|\bm[aá]s\b)\s*bodega\b/i.test(text)) set("storage", 1);
  if ((m = text.match(/\b(\d{1,2})\s+dormitorios?\b/i))) set("beds", Number(m[1]));
  if ((m = text.match(/\b(\d{1,2})\s+ba[ñn]os?\b/i))) set("baths", Number(m[1]));
  if (
    (m = text.match(
      /(?:a[ñn]o\s+(?:de\s+)?construcci[oó]n|construid[oa]\s+en(?:\s+el)?(?:\s+a[ñn]o)?|edificio\s+(?:del\s+)?a[ñn]o)\s*[:=]?\s*((?:19|20)\d{2})\b/i,
    ))
  )
    set("year", Number(m[1]));
  if (!isHouse) {
    // Sólo frases que ubican la unidad ("departamento en primer piso",
    // "ubicado en un quinto piso"); "en el segundo piso se encuentra…" describe
    // niveles interiores de un dúplex y no se considera.
    const lead =
      "(?:departamento|depto\\.?|oficina|ubicad[oa]|emplazad[oa]|situad[oa])\\s+(?:en\\s+)?(?:\\S+\\s+){0,2}?en\\s+(?:el\\s+|un\\s+)?";
    if ((m = text.match(new RegExp(lead + "(\\d{1,2})\\s*(?:°|º|er|do|ro|to|vo|mo|no)?\\s+piso\\b", "i"))))
      set("floor", Number(m[1]));
    else if (
      (m = text.match(
        new RegExp(lead + "(primer|segundo|tercer|cuarto|quinto|sexto|s[ée]ptimo|octavo|noveno|d[ée]cimo)\\s+piso\\b", "i"),
      ))
    )
      set("floor", ORDINALS[m[1].toLowerCase()]);
  }
  if (
    (m = text.match(
      /orientaci[oó]n(?:es)?\s*[:=]?\s*(nor[\s-]?oriente|nor[\s-]?poniente|sur[\s-]?oriente|sur[\s-]?poniente|norte|sur|oriente|poniente)\b/i,
    ))
  )
    set("orientation", normOrientation(m[1]));
  // Gastos comunes: se guarda el texto tal cual lo publicó el ejecutivo.
  if ((m = text.match(/\b(?:gastos?\s+com[uú]n(?:es)?|g\.?g\.?c\.?c\.?)\b[ \t]*(?:aprox(?:imad[oa]s?)?\.?)?[ \t]*[:=]?[ \t]*([^\n]{0,90})/i))) {
    let v = m[1].replace(/^[^\w$]+/, "").replace(/^(?:de|son|aprox(?:imad[oa]s?)?\.?|alrededor de)\s+/i, "");
    v = v
      .split(/\.(?=\s|$)|;/)[0]
      .replace(/[\s,.\-–]+$/, "")
      .replace(/\$\s+(?=\d)/g, "$")
      .trim();
    v = v.replace(/(\$\d{1,3}(?:\.\d{3})*\.\d{3})\d+\b/g, "$1"); // "$380.0000" (dígito de más) → "$380.000"
    if (/aprox/i.test(m[0])) {
      const core = v.replace(/\s*\baprox(?:imad[oa]s?)?\.?\s*$/i, "");
      v = /aprox/i.test(core) ? v : core + " aprox.";
    }
    if (/\d/.test(v) && v.length <= 70 && !/superficie|contribuci|m2|m²|mts/i.test(v)) set("gastosComunes", v);
  }
  if (out.beds != null && (out.beds < 0 || out.beds > 30)) delete out.beds;
  if (out.baths != null && (out.baths < 0 || out.baths > 30)) delete out.baths;
  if (out.parking != null && (out.parking < 1 || out.parking > 30)) delete out.parking;
  if (out.storage != null && (out.storage < 1 || out.storage > 10)) delete out.storage;
  if (out.year != null && (out.year < 1900 || out.year > new Date().getFullYear() + 3)) delete out.year;
  return out;
}

// ── «Departamento con jardín» ───────────────────────────────
// Las APIs (Convecta / PortalFirma) aún no traen este dato. Si algún día llega
// como campo (gardenApt), se usa ese valor; mientras tanto se detecta en el
// título y la descripción del aviso.
const GARDEN_RE =
  /jard[ií]n\s+(privad|propio|exclusiv|de\s+uso\s+exclusivo)|con\s+(un\s+)?(gran\s+|amplio\s+|espectacular\s+|hermoso\s+|lindo\s+)?jard[ií]n\b(?!es)|¡gran\s+jard[ií]n|terraza\s+y\s+jard[ií]n\b(?!es)/i;

export function isGardenApt(
  e: { type?: string | null; gardenApt?: boolean | null; title?: string | null; desc?: string | null } | null | undefined,
): boolean {
  if (!e || String(e.type || "").toLowerCase() !== "departamento") return false;
  if (typeof e.gardenApt === "boolean") return e.gardenApt;
  return GARDEN_RE.test(String(e.title || "") + " " + String(e.desc || ""));
}
