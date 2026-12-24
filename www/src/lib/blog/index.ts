// Punto único de lectura de la Revista.
//  - Con SANITY_PROJECT_ID: artículos de Sanity (Studio en `app-sanity`).
//  - Sin SANITY_PROJECT_ID: artículos de `src/data/articles.ts`.
// Si Sanity está configurado y falla, el error se propaga a propósito: Next conserva la última
// versión buena de la página (ISR) en vez de publicar una Revista vacía o desactualizada.
import { cache } from "react";
import { createClient, type SanityClient } from "@sanity/client";
import { ARTICLES, type Article } from "@/data/articles";
import { toArticle, type SanityArticle } from "./convert";
import { ARTICLES_QUERY, ARTICLE_QUERY } from "./queries";

let client: SanityClient | undefined;

function sanity(): SanityClient | null {
  const projectId = process.env.SANITY_PROJECT_ID;
  if (!projectId) return null;
  client ??= createClient({
    projectId,
    dataset: process.env.SANITY_DATASET || "production",
    apiVersion: "2025-02-19",
    useCdn: true,
    perspective: "published",
  });
  return client;
}

/** Artículos publicados, del más nuevo al más antiguo (sin el cuerpo cuando vienen de Sanity). */
export const getArticles = cache(async (): Promise<Article[]> => {
  const api = sanity();
  if (!api) return ARTICLES;
  return (await api.fetch<SanityArticle[]>(ARTICLES_QUERY)).map(toArticle);
});

/** Artículo completo, o `undefined` si no existe o no está publicado. */
export const getArticle = cache(async (slug: string): Promise<Article | undefined> => {
  const api = sanity();
  if (!api) return ARTICLES.find((a) => a.slug === slug);
  const row = await api.fetch<SanityArticle | null>(ARTICLE_QUERY, { slug });
  return row ? toArticle(row) : undefined;
});

export const pickFeatured = (articles: Article[]): Article | undefined =>
  articles.find((a) => a.featured) ?? articles[0];

export const pickPopular = (articles: Article[], limit = 5): Article[] =>
  articles.filter((a) => a.popular).slice(0, limit);

/** Relacionados explícitos o, si no hay, los más recientes de la misma categoría y luego del resto. */
export function pickRelated(article: Article, articles: Article[], limit = 3): Article[] {
  const others = articles.filter((a) => a.slug !== article.slug);
  const explicit = (article.related ?? [])
    .map((slug) => others.find((a) => a.slug === slug))
    .filter((a): a is Article => Boolean(a));
  if (explicit.length) return explicit.slice(0, limit);
  const same = others.filter((a) => a.category === article.category);
  const rest = others.filter((a) => a.category !== article.category);
  return [...same, ...rest].slice(0, limit);
}
