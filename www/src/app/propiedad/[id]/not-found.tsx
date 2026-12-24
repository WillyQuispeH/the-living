import type { Metadata } from "next";
import { PropertyNotFound } from "./_components/PropertyNotFound";

export const metadata: Metadata = {
  title: "Propiedad no encontrada",
  robots: { index: false, follow: true },
};

/** Id inválido, inexistente o de una propiedad retirada (`notFound()` en la página). */
export default function NotFound() {
  return <PropertyNotFound />;
}
