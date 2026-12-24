import type { Metadata } from "next";
import { getCatalog } from "@/lib/properties/server";
import { routes } from "@/lib/site";
import { FavoritesClient } from "./_components/FavoritesClient";

// Se regenera para reflejar los cambios de Asset.
export const revalidate = 300;

export const metadata: Metadata = {
  title: { absolute: "Mis Favoritos — The Living Co." },
  description:
    "Guarda y compara tus propiedades favoritas de The Living Co.: revisa precios, superficies y características lado a lado para decidir mejor.",
  alternates: { canonical: routes.favoritos },
  robots: { index: false, follow: true },
};

/** /favoritos — lista guardada en este navegador (localStorage), noindex como el original. */
export default async function FavoritosPage() {
  return <FavoritesClient properties={await getCatalog()} />;
}
