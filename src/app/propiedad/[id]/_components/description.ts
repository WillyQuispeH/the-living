// Lectura del texto del aviso en bloques (titular, ficha técnica, listas,
// secciones temáticas). Port literal de `parseDescription` y sus ayudantes de
// legacy/js/property-bundle.js. Módulo puro.

const DESC_HEADING_KW =
  /caracter[ií]sticas|resumen|detalles|ficha|equipamiento|amenidades|amenities|terminaciones|distribuci[oó]n|incluye|destacad|\btop\b|espacios comunes|[áa]reas comunes|datos|informaci[oó]n|condiciones|requisitos|primer piso|segundo piso|tercer piso|piso superior|piso inferior|nivel|subterr[áa]neo|basement|exterior|interior/i;

const DESC_TOPICS: { key: string; title: string; re: RegExp }[] = [
  {
    key: "ubic",
    title: "Ubicación y entorno",
    re: /\b(ubicad\w*|sector|barrio|conectividad|metro|cercan\w*|minutos|avenidas?|colegios?|parques?|comercio|vecindario|entorno|autopistas?|accesos?)\b/gi,
  },
  {
    key: "social",
    title: "Espacios sociales",
    re: /\b(living|comedor|cocina|terrazas?|hall|sala de estar|social|logia|balc[oó]n|family|patio|recibir|chimenea|quincho)\b/gi,
  },
  { key: "priv", title: "Área privada", re: /\b(dormitorios?|suite|walk-?in|cl[oó]sets?|privad[oa]|vestidor|principal)\b/gi },
  {
    key: "edif",
    title: "Edificio y amenidades",
    re: /\b(edificio|condominio|piscina|gimnasio|gym|conserjer[ií]a|porter[ií]a|seguridad|comunes|ascensor(?:es)?|eventos|lavander[ií]a|cowork)\b/gi,
  },
  {
    key: "cierre",
    title: "En resumen",
    re: /\b(ideal para|oportunidad|no te pierdas|agenda|cont[aá]ct\w*|inversi[oó]n|perfect[ao] para|imperdible)\b/gi,
  },
];

export const DESC_KEY_SECTION =
  /caracter[ií]sticas|\btop\b|resumen|ficha|destacad|principales|aspectos|ventajas|especial|superficie|gastos|datos|adicional|detalles/i;
export const DESC_TOP_SECTION = /\btop\b|destacad|ventajas|especial|estrella/i;

// Corte de oraciones (lookbehind: se arma con RegExp para no depender del target de TS).
const SENTENCE_SPLIT = new RegExp("(?<=[.!?…])\\s+(?=[A-ZÁÉÍÓÚÑ¡¿\"“])");

export interface KV {
  k: string;
  v: string;
}
export type Block = { t: "p"; text: string } | { t: "kv"; items: KV[] } | { t: "ul"; items: string[] };
export interface TitledSection {
  title: string;
  blocks: Block[];
}
export interface NarrativeSection {
  title: string;
  paras: string[];
}
export interface ParsedDescription {
  headline: string | null;
  sections: NarrativeSection[];
  kv: KV[];
  highlights: string[];
  titled: TitledSection[];
}

function descListNumbers(lines: string[]): (string | null)[] {
  const num = lines.map((l) => {
    const m = l && l.match(/^(\d{1,2})[.)-]\s*(\S.*)$/);
    return m ? { n: Number(m[1]), rest: m[2] } : null;
  });
  return lines.map((l, i) => {
    const cur = num[i];
    if (!cur) return null;
    const prev = num[i - 1],
      next = num[i + 1];
    if ((prev && prev.n === cur.n - 1) || (next && next.n === cur.n + 1)) return cur.rest;
    const m = l.match(/^\d{1,2}[.)]\s+([^\d\s].*)$/);
    return m ? m[1] : null;
  });
}

function isDescHeading(line: string): boolean {
  if (line.length > 60) return false;
  if (/^[^:]{2,55}:$/.test(line)) return true;
  if (/^[A-Z0-9ÁÉÍÓÚÑÜ][A-Z0-9ÁÉÍÓÚÑÜ\s.()&/–-]{3,59}$/.test(line) && /[A-ZÁÉÍÓÚÑ]{3}/.test(line) && !/\d\s*m2/i.test(line))
    return true;
  if (/\$/.test(line) || (/^\d/.test(line) && !/^\d+\s+(caracter|aspectos|razones|motivos)/i.test(line))) return false;
  return line.length <= 50 && !/[.:;!?,]$/.test(line) && !/:\s/.test(line) && DESC_HEADING_KW.test(line);
}

function cleanHeading(t: string): string {
  t = t
    .replace(/[.:]+$/, "")
    .replace(/^[*•\-\s]+|[*\s]+$/g, "")
    .trim();
  if (t === t.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(t)) t = t.charAt(0) + t.slice(1).toLowerCase();
  return t;
}

function splitLongParagraph(text: string): string[] {
  if (text.length <= 380) return [text];
  const sentences = text.split(SENTENCE_SPLIT);
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur && (cur + " " + s).length > 320) {
      out.push(cur);
      cur = s;
    } else cur = cur ? cur + " " + s : s;
  }
  if (cur) out.push(cur);
  return out;
}

export function parseDescription(desc: string): ParsedDescription {
  const raw = String(desc || "")
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/ /g, " ").trim());
  const nonEmpty = raw.filter(Boolean);
  const listed = descListNumbers(nonEmpty);
  let headline: string | null = null;
  const narrative: string[] = [];
  const kv: KV[] = [];
  const highlights: string[] = [];
  const titled: TitledSection[] = [];
  let cur: TitledSection | null = null;

  nonEmpty.forEach((line, i) => {
    let m: RegExpMatchArray | null;
    const item = listed[i] != null ? listed[i] : (m = line.match(/^[-•*·▪►✓✔]\s*(.+)$/)) ? m[1] : null;
    if (i === 0 && item == null && line.length <= 140 && !/[.!?]$/.test(line) && nonEmpty.length > 2) {
      headline = line;
      return;
    }
    if (item == null && isDescHeading(line)) {
      cur = { title: cleanHeading(line), blocks: [] };
      titled.push(cur);
      return;
    }
    const sec: TitledSection | null = cur;
    const pushKv = (x: KV) => {
      if (!sec) return;
      const b = sec.blocks[sec.blocks.length - 1];
      if (b && b.t === "kv") b.items.push(x);
      else sec.blocks.push({ t: "kv", items: [x] });
    };
    const pushUl = (x: string) => {
      if (!sec) return;
      const b = sec.blocks[sec.blocks.length - 1];
      if (b && b.t === "ul") b.items.push(x);
      else sec.blocks.push({ t: "ul", items: [x] });
    };
    const kvm = (item || line).match(/^([^:]{2,40}?)\s*:\s*(.{1,90})$/);
    if (kvm && !/^https?$/i.test(kvm[1])) {
      const pair = { k: kvm[1].replace(/^[*•\-\s]+/, "").trim(), v: kvm[2].trim() };
      if (sec) pushKv(pair);
      else kv.push(pair);
      return;
    }
    if (item != null) {
      if (sec) pushUl(item);
      else highlights.push(item);
      return;
    }
    if (sec) {
      if (line.length <= 90 && !/[.!?]$/.test(line)) pushUl(line);
      else splitLongParagraph(line).forEach((t) => sec.blocks.push({ t: "p", text: t }));
      return;
    }
    narrative.push(line);
  });

  const sections: NarrativeSection[] = [];
  narrative.forEach((text, i) => {
    const parts = splitLongParagraph(text);
    if (i === 0 || narrative.length <= 2) {
      if (!sections.length) sections.push({ title: "La propiedad", paras: [] });
      sections[sections.length - 1].paras.push(...parts);
      return;
    }
    let best: (typeof DESC_TOPICS)[number] | null = null,
      bestScore = 0;
    DESC_TOPICS.forEach((t) => {
      const n = (text.match(t.re) || []).length;
      if (n > bestScore) {
        best = t;
        bestScore = n;
      }
    });
    const last = sections[sections.length - 1];
    const b = best as (typeof DESC_TOPICS)[number] | null;
    let title = b ? b.title : null;
    if (b && b.key === "edif" && /condominio/i.test(text) && !/edificio/i.test(text)) title = "Condominio y amenidades";
    if (!title || title === last.title || sections.some((s) => s.title === title)) {
      last.paras.push(...parts);
      return;
    }
    sections.push({ title, paras: parts });
  });

  return { headline, sections, kv, highlights, titled };
}

/** Si una sección no tiene párrafos, junta su ficha y su lista en un bloque cada una. */
export function groupSectionBlocks(blocks: Block[]): Block[] {
  if (blocks.some((b) => b.t === "p")) return blocks;
  const kv = blocks.flatMap((b) => (b.t === "kv" ? b.items : []));
  const ul = blocks.flatMap((b) => (b.t === "ul" ? b.items : []));
  const out: Block[] = [];
  if (kv.length) out.push({ t: "kv", items: kv });
  if (ul.length) out.push({ t: "ul", items: ul });
  return out;
}

/** "PRECIOSA CASA EN LA DEHESA" → "Preciosa casa en la dehesa" (sólo palabras en mayúsculas). */
export function softenCaps(text: string): string {
  let first = true;
  return String(text).replace(/[A-Za-zÁÉÍÓÚÑÜáéíóúñü]+/g, (w) => {
    const isFirst = first;
    first = false;
    if (
      (w.length >= 3 || /^(DE|EL|LA|EN|AL|LO|UN|SU|SE|ES|Y|O|A)$/.test(w)) &&
      w === w.toUpperCase() &&
      /[A-ZÁÉÍÓÚÑ]/.test(w)
    ) {
      const low = w.toLowerCase();
      return isFirst ? low.charAt(0).toUpperCase() + low.slice(1) : low;
    }
    return w;
  });
}
