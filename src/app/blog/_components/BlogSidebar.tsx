import Image from "next/image";
import Link from "next/link";
import { routes } from "@/lib/site";
import { getPopularArticles } from "@/data/articles";
import { MortgageCalculator } from "./MortgageCalculator";

const blockClass = "border border-coal/[0.075] bg-white p-7";
const titleClass =
  "mb-6 flex items-center gap-2.5 border-b border-gold/30 pb-3.5 text-[12.5px] font-bold tracking-[0.16em] text-gold uppercase";

/** Sidebar de la Revista: más leídos, propiedad sugerida y calculadora rápida. */
export function BlogSidebar() {
  const popular = getPopularArticles(5);

  return (
    <aside className="sticky top-[88px] flex flex-col gap-8 self-start max-[1100px]:static">
      <div className={blockClass}>
        <div className={titleClass}>Más leídos</div>
        <ol className="flex flex-col gap-[18px]">
          {popular.map((a, i) => (
            <li key={a.slug}>
              <Link href={routes.articulo(a.slug)} className="group grid grid-cols-[auto_1fr] items-start gap-4">
                <span className="text-[28px] leading-none font-bold text-gold">0{i + 1}</span>
                <div>
                  <h4 className="mb-2 text-[15px] leading-[1.4] font-semibold text-coal transition-colors group-hover:text-gold">
                    {a.title}
                  </h4>
                  <span className="text-[10.5px] font-bold tracking-[0.14em] text-gold uppercase">
                    {a.category} · {a.readTime}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </div>

      <div className={`${blockClass} overflow-hidden p-0`}>
        <div className="relative h-40">
          <Image
            src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&q=80"
            alt="Casa Camino del Yunque en Lo Barnechea, casa en venta de The Living Co."
            fill
            sizes="(max-width: 1100px) 100vw, 320px"
            className="object-cover"
          />
        </div>
        <div className="p-[22px]">
          <span className="mb-3.5 block text-[12.5px] font-bold tracking-[0.16em] text-gold uppercase">
            También te puede interesar
          </span>
          <span className="mb-2 block text-[11px] font-bold tracking-[0.14em] text-gold uppercase">Casa · Lo Barnechea</span>
          <h4 className="mb-1.5 text-[17px] font-semibold tracking-[-0.005em] text-coal">Casa Camino del Yunque</h4>
          <p className="mb-[18px] text-[12.5px] tracking-[0.06em] text-coal/72 uppercase">277 / 507 m² · 4D 4B</p>
          <p className="mb-3.5 text-[15px] font-semibold tracking-[0.04em] text-gold">UF 80.000</p>
          <Link
            href={routes.catalogo}
            className="inline-block border-b border-gold/30 pb-[3px] text-xs font-semibold tracking-[0.14em] text-gold uppercase transition-colors hover:border-gold"
          >
            Ver propiedad →
          </Link>
        </div>
      </div>

      <div className={blockClass}>
        <div className={titleClass}>Calculadora rápida</div>
        <MortgageCalculator />
      </div>
    </aside>
  );
}
