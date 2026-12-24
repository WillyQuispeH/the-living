import { defineArrayMember, defineField, defineType } from "sanity";

/** Deben coincidir con ARTICLE_CATEGORIES de `www/src/data/articles.ts` (filtros de la Revista). */
const CATEGORIES = ["Mercado", "Guías", "Inversión", "Comunas", "Tendencias"];

export const post = defineType({
  name: "post",
  title: "Artículo",
  type: "document",
  groups: [
    { name: "content", title: "Contenido", default: true },
    { name: "meta", title: "Publicación" },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({ name: "title", type: "string", title: "Título", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "titleEm",
      type: "string",
      title: "Palabra destacada del título",
      group: "content",
      description: "Se muestra en dorado y cursiva. Debe estar escrita igual que en el título.",
      validation: (r) =>
        r.custom((value, context) => {
          const title = (context.document?.title as string | undefined) ?? "";
          return !value || title.includes(value) || "No aparece en el título";
        }),
    }),
    defineField({
      name: "slug",
      type: "slug",
      title: "URL (/blog/…)",
      group: "content",
      description: "No cambiar en artículos publicados: se pierde el posicionamiento.",
      options: { source: "title", maxLength: 96 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "category",
      type: "string",
      title: "Categoría",
      group: "content",
      options: { list: CATEGORIES, layout: "radio", direction: "horizontal" },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "excerpt",
      type: "text",
      rows: 3,
      title: "Extracto",
      group: "content",
      description: "Se muestra en los listados y en Google si no hay meta description.",
      validation: (r) => r.required().max(300),
    }),
    defineField({
      name: "lead",
      type: "text",
      rows: 4,
      title: "Bajada larga",
      group: "content",
      description: "Primer párrafo de la página del artículo. Si está vacía se usa el extracto.",
    }),
    defineField({
      name: "mainImage",
      type: "image",
      title: "Imagen destacada",
      group: "content",
      validation: (r) => r.required().assetRequired(),
      fields: [
        defineField({ name: "alt", type: "string", title: "Texto alternativo" }),
        defineField({ name: "caption", type: "string", title: "Leyenda" }),
      ],
    }),
    defineField({ name: "body", type: "blockContent", title: "Contenido", group: "content" }),
    defineField({ name: "cta", type: "cta", title: "Llamado a la acción", group: "content" }),

    defineField({
      name: "publishedAt",
      type: "datetime",
      title: "Fecha de publicación",
      group: "meta",
      description: "Con una fecha futura, el artículo aparece recién ese día.",
      initialValue: () => new Date().toISOString(),
      validation: (r) => r.required(),
    }),
    defineField({
      name: "author",
      type: "reference",
      title: "Autor",
      group: "meta",
      to: [{ type: "author" }],
      validation: (r) => r.required(),
    }),
    defineField({
      name: "featured",
      type: "boolean",
      title: "Destacado",
      group: "meta",
      description: "Portada de la Revista. Si hay varios, se usa el más reciente.",
      initialValue: false,
    }),
    defineField({
      name: "popular",
      type: "boolean",
      title: "Mostrar en «Más leídos»",
      group: "meta",
      initialValue: false,
    }),
    defineField({
      name: "readMinutes",
      type: "number",
      title: "Minutos de lectura",
      group: "meta",
      description: "Si está vacío se calcula del contenido.",
      validation: (r) => r.integer().positive(),
    }),
    defineField({
      name: "shortTitle",
      type: "string",
      title: "Título corto",
      group: "meta",
      description: "Para la miga de pan y para compartir.",
    }),
    defineField({
      name: "tags",
      type: "array",
      title: "Tags",
      group: "meta",
      of: [defineArrayMember({ type: "string" })],
      options: { layout: "tags" },
    }),
    defineField({
      name: "related",
      type: "array",
      title: "Artículos relacionados",
      group: "meta",
      description: "Si está vacío se eligen de la misma categoría.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "post" }] })],
      validation: (r) => r.max(3).unique(),
    }),
    defineField({ name: "seo", type: "seo", title: "SEO", group: "seo" }),
  ],
  orderings: [
    { title: "Más recientes", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: { select: { title: "title", subtitle: "category", media: "mainImage" } },
});
