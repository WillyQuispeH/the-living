import { defineField, defineType } from "sanity";

export const author = defineType({
  name: "author",
  title: "Autor",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", title: "Nombre", validation: (r) => r.required() }),
    defineField({
      name: "initials",
      type: "string",
      title: "Iniciales",
      description: "Se muestran en el círculo del autor. Si está vacío se calculan del nombre.",
      validation: (r) => r.max(3),
    }),
    defineField({ name: "role", type: "string", title: "Cargo" }),
  ],
  preview: { select: { title: "name", subtitle: "role" } },
});
