/**
 * Importa los artículos de `www/src/data/articles.ts` a Sanity.
 *
 *   yarn import:articles:dry   no escribe en Sanity; genera tmp/articles.ndjson y verifica la conversión
 *   yarn import:articles       crea lo que falte (requiere SANITY_WRITE_TOKEN en .env.local)
 *
 * Nunca pisa documentos existentes, así que se puede repetir sin perder lo editado en el Studio.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { createClient } from "@sanity/client";
import { evaluate, parse } from "groq-js";
import { ARTICLES, type Article, type ArticleBlock, type Inline } from "../../www/src/data/articles";
import { toArticle, type SanityArticle } from "../../www/src/lib/blog/convert";
import { ARTICLES_QUERY, ARTICLE_QUERY } from "../../www/src/lib/blog/queries";

type Doc = { _id: string; _type: string } & Record<string, unknown>;

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const postId = (slug: string) => `post-${slug}`;
const authorId = (name: string) => `author-${slugify(name)}`;
const ref = (id: string) => ({ _type: "reference", _ref: id });

function textBlock(key: string, content: Inline[], extra: { style?: string; listItem?: string } = {}) {
  return {
    _type: "block",
    _key: key,
    style: extra.style ?? "normal",
    ...(extra.listItem && { listItem: extra.listItem, level: 1 }),
    markDefs: [],
    children: content.map((part, i) => {
      const span = { _type: "span", _key: `${key}s${i}` };
      if (typeof part === "string") return { ...span, text: part, marks: [] };
      if ("text" in part) throw new Error("Formato combinado no soportado por el importador");
      return "strong" in part
        ? { ...span, text: part.strong, marks: ["strong"] }
        : { ...span, text: part.num, marks: ["num"] };
    }),
  };
}

function toPortableText(blocks: ArticleBlock[]) {
  return blocks.flatMap((block, i): object[] => {
    const key = `b${i}`;
    switch (block.type) {
      case "p":
        return [textBlock(key, block.content)];
      case "h2":
      case "h3":
        return [textBlock(key, [block.text], { style: block.type })];
      case "ul":
      case "ol":
        return block.items.map((item, j) =>
          textBlock(`${key}i${j}`, item, { listItem: block.type === "ol" ? "number" : "bullet" }),
        );
      case "stats":
        return [{ _type: "stats", _key: key, items: block.items.map((s, j) => ({ _key: `${key}i${j}`, ...s })) }];
      case "table":
        return [
          {
            _type: "dataTable",
            _key: key,
            head: block.head,
            rows: block.rows.map((cells, j) => ({ _type: "row", _key: `${key}r${j}`, cells })),
          },
        ];
      case "quote":
        return [{ _type: "quote", _key: key, text: block.text, cite: block.cite }];
      case "image":
        throw new Error("Imágenes en el cuerpo no soportadas por el importador");
    }
  });
}

function toPost(a: Article, assetId: string): Doc {
  return {
    _id: postId(a.slug),
    _type: "post",
    title: a.title,
    titleEm: a.titleEm,
    shortTitle: a.shortTitle,
    slug: { _type: "slug", current: a.slug },
    category: a.category,
    excerpt: a.excerpt,
    lead: a.lead,
    mainImage: { _type: "image", asset: ref(assetId), alt: a.imageAlt, caption: a.heroCaption },
    body: a.body && toPortableText(a.body),
    cta: a.cta && { _type: "cta", ...a.cta },
    publishedAt: `${a.isoDate}T12:00:00.000Z`,
    author: ref(authorId(a.author)),
    featured: a.featured,
    popular: a.popular,
    readMinutes: parseInt(a.readTime, 10),
    tags: a.tags,
    related: a.related?.map((slug, i) => ({ ...ref(postId(slug)), _key: `r${i}` })),
    seo: a.seoDescription ? { _type: "seo", metaDescription: a.seoDescription } : undefined,
  };
}

/** El cargo puede venir en un solo artículo del autor. */
function toAuthors(): Doc[] {
  return [...new Set(ARTICLES.map((a) => a.author))].map((name) => {
    const own = ARTICLES.filter((a) => a.author === name);
    return {
      _id: authorId(name),
      _type: "author",
      name,
      initials: own[0].authorInitials,
      role: own.find((a) => a.authorRole)?.authorRole,
    };
  });
}

const clean = <T>(value: T): T => JSON.parse(JSON.stringify(value));

/** Ejecuta las consultas reales de www sobre los documentos generados y compara con el original. */
async function dryRun() {
  const assets = ARTICLES.map((a, i): Doc => ({ _id: `image-dry${i}`, _type: "sanity.imageAsset", url: a.image }));
  const authors = toAuthors();
  const posts = ARTICLES.map((a, i) => toPost(a, assets[i]._id));
  const dataset = clean([...assets, ...authors, ...posts]);

  mkdirSync("tmp", { recursive: true });
  writeFileSync("tmp/articles.ndjson", clean([...authors, ...posts]).map((d) => JSON.stringify(d)).join("\n") + "\n");

  const run = async (query: string, params = {}) =>
    (await evaluate(parse(query, { params }), { dataset, params })).get();

  const listed = ((await run(ARTICLES_QUERY)) as SanityArticle[]).map((r) => r.slug);
  let failures = 0;
  if (!isDeepStrictEqual(listed, ARTICLES.map((a) => a.slug))) {
    failures++;
    console.error("✗ El listado no coincide en contenido u orden:", listed);
  }

  for (const original of ARTICLES) {
    const row = (await run(ARTICLE_QUERY, { slug: original.slug })) as SanityArticle | null;
    const actual = row && clean(toArticle(row));
    // El cargo es del autor: al importar, todos sus artículos lo heredan.
    const role = authors.find((d) => d._id === authorId(original.author))?.role;
    const expected = clean({ ...original, authorRole: role });
    const ok = isDeepStrictEqual(actual, expected);
    if (!ok) failures++;
    console.log(`${ok ? "✓" : "✗"} ${original.slug}${original.body ? "" : "  (sin cuerpo en el original)"}`);
    if (!ok) console.error({ actual, expected });
  }

  console.log(`\n${posts.length} artículos y ${authors.length} autores → tmp/articles.ndjson. Diferencias: ${failures}`);
  if (failures) process.exitCode = 1;
}

async function importAll() {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!projectId || !token) throw new Error("Faltan SANITY_PROJECT_ID o SANITY_WRITE_TOKEN en .env.local");

  const client = createClient({
    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
    apiVersion: "2025-02-19",
    token,
    useCdn: false,
  });

  // Incluye borradores: si alguien ya está editando el artículo, no se toca.
  const existing = new Set(
    (await client.fetch<string[]>(`*[_type == "post"]._id`, {}, { perspective: "raw" })).map((id) =>
      id.replace(/^drafts\./, ""),
    ),
  );
  const pending = ARTICLES.filter((a) => !existing.has(postId(a.slug)));

  const posts: Doc[] = [];
  for (const a of pending) {
    const response = await fetch(`${a.image}?w=2400&q=90&fm=jpg`);
    if (!response.ok) throw new Error(`No se pudo descargar la imagen de ${a.slug}: HTTP ${response.status}`);
    const asset = await client.assets.upload("image", Buffer.from(await response.arrayBuffer()), {
      filename: `${a.slug}.jpg`,
    });
    posts.push(toPost(a, asset._id));
    console.log(`imagen ✓ ${a.slug}`);
  }

  // Una sola transacción: los relacionados se referencian entre sí.
  const tx = client.transaction();
  for (const doc of clean([...toAuthors(), ...posts])) tx.createIfNotExists(doc);
  await tx.commit();
  console.log(`\nCreados: ${posts.length}. Ya existían: ${ARTICLES.length - pending.length}.`);
}

await (process.argv.includes("--dry-run") ? dryRun() : importAll());
