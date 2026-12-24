import { defineArrayMember, defineField, defineType } from "sanity";

/** Fila de cifras destacadas ("UF 85 · Precio prom. m²"). */
export const stats = defineType({
  name: "stats",
  title: "Cifras",
  type: "object",
  fields: [
    defineField({
      name: "items",
      type: "array",
      title: "Cifras",
      validation: (r) => r.required().min(1).max(3),
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({ name: "value", type: "string", title: "Cifra", validation: (r) => r.required() }),
            defineField({ name: "label", type: "string", title: "Descripción", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
    }),
  ],
  preview: {
    select: { a: "items.0.value", b: "items.1.value", c: "items.2.value" },
    prepare: ({ a, b, c }) => ({ title: [a, b, c].filter(Boolean).join(" · ") || "Cifras", subtitle: "Cifras" }),
  },
});

export const dataTable = defineType({
  name: "dataTable",
  title: "Tabla",
  type: "object",
  fields: [
    defineField({
      name: "head",
      type: "array",
      title: "Encabezados",
      of: [defineArrayMember({ type: "string" })],
      validation: (r) => r.required().min(1),
    }),
    defineField({
      name: "rows",
      type: "array",
      title: "Filas",
      validation: (r) => r.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "row",
          title: "Fila",
          fields: [
            defineField({
              name: "cells",
              type: "array",
              title: "Celdas",
              description: "Una por columna, en el mismo orden que los encabezados.",
              of: [defineArrayMember({ type: "string" })],
            }),
          ],
          preview: {
            select: { cells: "cells" },
            prepare: ({ cells }) => ({ title: Object.values(cells ?? {}).join(" | ") || "Fila vacía" }),
          },
        }),
      ],
    }),
  ],
  preview: {
    select: { head: "head" },
    prepare: ({ head }) => ({ title: Object.values(head ?? {}).join(" | ") || "Tabla", subtitle: "Tabla" }),
  },
});

export const quote = defineType({
  name: "quote",
  title: "Cita",
  type: "object",
  fields: [
    defineField({ name: "text", type: "text", rows: 4, title: "Cita", validation: (r) => r.required() }),
    defineField({ name: "cite", type: "string", title: "Autor de la cita" }),
  ],
  preview: { select: { title: "text", subtitle: "cite" } },
});
