// Documento de Sanity → `Article`, el mismo modelo que ya usan los componentes de la Revista.
// Sin alias "@/": también lo usa `app-sanity/scripts/import-articles.ts` para verificar la importación.
import type { Article, ArticleBlock, ArticleCategory, Inline } from "../../data/articles";

type Maybe<T> = T | null | undefined;

interface Span {
  text?: string;
  marks?: string[];
}

interface MarkDef {
  _key: string;
  _type: string;
  href?: string;
  blank?: boolean;
}

export interface SanityBlock {
  _type: string;
  // block
  style?: string;
  listItem?: string;
  children?: Span[];
  markDefs?: Maybe<MarkDef[]>;
  // stats
  items?: { value?: string; label?: string }[];
  // dataTable
  head?: string[];
  rows?: { cells?: string[] }[];
  // quote
  text?: string;
  cite?: string;
  // image
  url?: string;
  width?: number;
  height?: number;
  alt?: string;
  caption?: string;
}

export interface SanityArticle {
  slug: string;
  category: ArticleCategory;
  title: string;
  titleEm?: Maybe<string>;
  shortTitle?: Maybe<string>;
  excerpt: Maybe<string>;
  lead?: Maybe<string>;
  image: string;
  imageAlt?: Maybe<string>;
  heroCaption?: Maybe<string>;
  author: Maybe<{ name: string; initials?: Maybe<string>; role?: Maybe<string> }>;
  publishedAt: string;
  readMinutes?: Maybe<number>;
  featured?: Maybe<boolean>;
  popular?: Maybe<boolean>;
  tags?: Maybe<string[]>;
  chars?: Maybe<number>;
  related?: Maybe<Maybe<string>[]>;
  cta?: Maybe<{
    eyebrow?: Maybe<string>;
    title?: Maybe<string>;
    text?: Maybe<string>;
    label?: Maybe<string>;
    comuna?: Maybe<string>;
  }>;
  seo?: Maybe<{
    title?: Maybe<string>;
    description?: Maybe<string>;
    noIndex?: Maybe<boolean>;
    image?: Maybe<string>;
  }>;
  body?: Maybe<SanityBlock[]>;
}

const DEFAULT_AUTHOR = { name: "Equipo The Living", initials: "TL", role: undefined };
const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const CHARS_PER_MINUTE = 1200;

/** Fecha en Chile (YYYY-MM-DD): el servidor corre en UTC. */
function chileDate(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

function displayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-");
  return `${day} ${MONTHS[Number(month) - 1]} ${year}`;
}

function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/);
  return words
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Sólo enlaces web, correo, teléfono o rutas internas (descarta `javascript:` y similares). */
const isSafeHref = (href: string) => /^(https?:|mailto:|tel:|\/(?!\/)|#)/i.test(href);

function toInline(block: SanityBlock): Inline[] {
  const links = new Map((block.markDefs ?? []).filter((d) => d._type === "link").map((d) => [d._key, d]));
  return (block.children ?? [])
    .filter((span) => span.text)
    .map((span): Inline => {
      const text = span.text ?? "";
      const marks = span.marks ?? [];
      if (marks.length === 0) return text;
      if (marks.length === 1 && marks[0] === "strong") return { strong: text };
      if (marks.length === 1 && marks[0] === "num") return { num: text };
      const link = marks.map((m) => links.get(m)).find((d) => d?.href && isSafeHref(d.href));
      return {
        text,
        strong: marks.includes("strong"),
        em: marks.includes("em"),
        num: marks.includes("num"),
        href: link?.href,
        blank: link?.blank,
      };
    });
}

const plainText = (block: SanityBlock) => (block.children ?? []).map((s) => s.text ?? "").join("");

export function toBlocks(body: SanityBlock[]): ArticleBlock[] {
  const out: ArticleBlock[] = [];
  let previousList: string | undefined;

  for (const block of body) {
    const list = block._type === "block" ? block.listItem : undefined;
    const continuesList = Boolean(list) && list === previousList;
    previousList = list;

    switch (block._type) {
      case "block": {
        if (list) {
          const last = out.at(-1);
          const item = toInline(block);
          if (continuesList && (last?.type === "ul" || last?.type === "ol")) last.items.push(item);
          else out.push({ type: list === "number" ? "ol" : "ul", items: [item] });
          break;
        }
        const text = plainText(block);
        if (!text.trim()) break; // párrafos vacíos del editor
        if (block.style === "h2" || block.style === "h3") out.push({ type: block.style, text });
        else out.push({ type: "p", content: toInline(block) });
        break;
      }
      case "stats":
        out.push({
          type: "stats",
          items: (block.items ?? []).map((i) => ({ value: i.value ?? "", label: i.label ?? "" })),
        });
        break;
      case "dataTable":
        out.push({ type: "table", head: block.head ?? [], rows: (block.rows ?? []).map((r) => r.cells ?? []) });
        break;
      case "quote":
        out.push({ type: "quote", text: block.text ?? "", cite: block.cite ?? "" });
        break;
      case "image":
        if (block.url)
          out.push({
            type: "image",
            src: block.url,
            alt: block.alt ?? "",
            caption: block.caption || undefined,
            width: block.width ?? 1200,
            height: block.height ?? 800,
          });
        break;
    }
  }
  return out;
}

export function toArticle(row: SanityArticle): Article {
  const author = row.author ?? DEFAULT_AUTHOR;
  const isoDate = chileDate(row.publishedAt);
  const minutes = row.readMinutes ?? Math.max(1, Math.ceil((row.chars ?? 0) / CHARS_PER_MINUTE));
  const related = (row.related ?? []).filter((s): s is string => Boolean(s));
  const { cta } = row;
  const body = row.body?.length ? toBlocks(row.body) : undefined;

  return {
    slug: row.slug,
    category: row.category,
    title: row.title,
    titleEm: row.titleEm ?? undefined,
    shortTitle: row.shortTitle ?? undefined,
    excerpt: row.excerpt ?? "",
    lead: row.lead ?? undefined,
    seoTitle: row.seo?.title ?? undefined,
    seoDescription: row.seo?.description ?? undefined,
    seoImage: row.seo?.image ?? undefined,
    noIndex: row.seo?.noIndex ?? undefined,
    image: row.image,
    imageAlt: row.imageAlt ?? undefined,
    heroCaption: row.heroCaption ?? undefined,
    author: author.name,
    authorInitials: author.initials || initialsOf(author.name),
    authorRole: author.role ?? undefined,
    date: displayDate(isoDate),
    isoDate,
    readTime: `${minutes} min`,
    featured: row.featured ?? undefined,
    popular: row.popular ?? undefined,
    tags: row.tags?.length ? row.tags : undefined,
    related: related.length ? related : undefined,
    // Un CTA a medias dejaría un botón vacío: sin título y botón se usa el genérico.
    cta:
      cta?.title && cta.label
        ? {
            eyebrow: cta.eyebrow ?? "",
            title: cta.title,
            text: cta.text ?? "",
            label: cta.label,
            comuna: cta.comuna ?? undefined,
          }
        : undefined,
    body: body?.length ? body : undefined,
  };
}
