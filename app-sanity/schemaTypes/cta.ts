import { defineField, defineType } from "sanity";

/** Llamado a la acción al final del artículo. Lleva al catálogo, filtrado por comuna si se indica. */
export const cta = defineType({
  name: "cta",
  title: "Llamado a la acción",
  type: "object",
  description: "Opcional: sin título y texto del botón se muestra uno genérico al catálogo.",
  options: { collapsible: true, collapsed: true },
  fields: [
    defineField({ name: "eyebrow", type: "string", title: "Texto pequeño superior" }),
    defineField({ name: "title", type: "string", title: "Título" }),
    defineField({ name: "text", type: "text", rows: 3, title: "Texto" }),
    defineField({ name: "label", type: "string", title: "Texto del botón" }),
    defineField({
      name: "comuna",
      type: "string",
      title: "Comuna",
      description: "Filtra el catálogo. Escribirla igual que en el sitio, p. ej. «Vitacura».",
    }),
  ],
});
