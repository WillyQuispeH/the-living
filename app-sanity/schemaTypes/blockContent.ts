import { defineArrayMember, defineField, defineType } from "sanity";

/** Cuerpo del artículo. Cada opción tiene su equivalente en `www/src/lib/blog/convert.ts`. */
export const blockContent = defineType({
  name: "blockContent",
  title: "Contenido",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Título 2", value: "h2" },
        { title: "Título 3", value: "h3" },
      ],
      lists: [
        { title: "Viñetas", value: "bullet" },
        { title: "Numerada", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Negrita", value: "strong" },
          { title: "Cursiva", value: "em" },
          { title: "Cifra dorada", value: "num", icon: () => "UF" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            type: "object",
            title: "Enlace",
            fields: [
              defineField({
                name: "href",
                type: "url",
                title: "URL",
                description: "Para páginas del sitio basta la ruta: /catalogo",
                validation: (r) =>
                  r.required().uri({ allowRelative: true, scheme: ["http", "https", "mailto", "tel"] }),
              }),
              defineField({ name: "blank", type: "boolean", title: "Abrir en pestaña nueva", initialValue: false }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({
      type: "image",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          type: "string",
          title: "Texto alternativo",
          description: "Describe la imagen (SEO y accesibilidad).",
          validation: (r) => r.required(),
        }),
        defineField({ name: "caption", type: "string", title: "Leyenda" }),
      ],
    }),
    defineArrayMember({ type: "stats" }),
    defineArrayMember({ type: "dataTable" }),
    defineArrayMember({ type: "quote" }),
  ],
});
