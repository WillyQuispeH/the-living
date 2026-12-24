import { defineField, defineType } from "sanity";

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  fields: [
    defineField({
      name: "metaTitle",
      type: "string",
      title: "Meta title",
      description: "Si está vacío se usa el título. Ideal: menos de 60 caracteres.",
      validation: (r) => r.max(70).warning("Google suele cortar sobre 60 caracteres"),
    }),
    defineField({
      name: "metaDescription",
      type: "text",
      rows: 3,
      title: "Meta description",
      description: "Si está vacía se usa el extracto. Ideal: 120–160 caracteres.",
      validation: (r) => r.max(170).warning("Google suele cortar sobre 160 caracteres"),
    }),
    defineField({
      name: "ogImage",
      type: "image",
      title: "Imagen para redes sociales",
      description: "Si está vacía se usa la imagen destacada. 1200×630.",
    }),
    defineField({
      name: "noIndex",
      type: "boolean",
      title: "Ocultar de Google",
      description: "El artículo sigue visible en el sitio, pero sale del sitemap y no se indexa.",
      initialValue: false,
    }),
  ],
});
