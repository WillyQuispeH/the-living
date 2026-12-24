import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/lib/site";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description:
    "Página no encontrada. Vuelve al inicio de The Living Co. y descubre propiedades de lujo en venta y arriendo en los mejores sectores de Chile.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-coal px-6 pt-[120px] pb-20 text-center text-white">
      <div className="max-w-[560px]">
        <div className="font-display text-[clamp(80px,18vw,160px)] leading-none font-medium tracking-[-0.02em] text-gold">
          404
        </div>
        <h1 className="mt-4 mb-3.5 font-display text-[clamp(28px,5vw,40px)] leading-[1.2] font-medium">
          Esta página no existe
        </h1>
        <p className="mb-9 text-[15.5px] leading-[1.7] text-white/82">
          El enlace puede estar roto o la propiedad ya no está disponible. Vuelve al inicio o explora el catálogo
          completo.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href={routes.home}
            className="inline-block bg-gold px-[30px] py-3.5 text-xs font-semibold tracking-[0.18em] text-coal uppercase transition-all duration-250 hover:bg-gold-light"
          >
            Ir al inicio
          </Link>
          <Link
            href={routes.catalogo}
            className="inline-block border border-gold/50 px-[30px] py-3.5 text-xs font-semibold tracking-[0.18em] text-gold uppercase transition-all duration-250 hover:bg-gold/12"
          >
            Ver catálogo
          </Link>
        </div>
      </div>
    </main>
  );
}
