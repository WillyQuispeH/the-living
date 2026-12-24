import type { StructureResolver } from "sanity/structure";

export const structure: StructureResolver = (S) =>
  S.list()
    .title("Contenido")
    .items([
      S.documentTypeListItem("post")
        .title("Artículos")
        .child(
          S.documentTypeList("post")
            .title("Artículos")
            .defaultOrdering([{ field: "publishedAt", direction: "desc" }]),
        ),
      S.documentTypeListItem("author").title("Autores"),
    ]);
