"use client";

import { useState, type ReactNode } from "react";
import { ARTICLE_CATEGORIES, ARTICLE_TOPICS, type Article, type ArticleCategory } from "@/data/articles";
import { ArticleCard } from "./ArticleCard";

type Filter = "Todos" | ArticleCategory;
const FILTERS: Filter[] = ["Todos", ...ARTICLE_CATEGORIES];

function scrollToGrid() {
  setTimeout(() => {
    const el = document.getElementById("grid");
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - 80;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, 50);
}

function CategoryPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`border px-[22px] py-3 text-[12.5px] font-semibold tracking-[0.1em] uppercase transition-all duration-250 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] ${
        active
          ? "border-gold bg-gold text-coal"
          : "border-coal/27 bg-coal/[0.02] text-coal/85 hover:border-gold/30 hover:text-coal"
      }`}
    >
      {label}
    </button>
  );
}

/**
 * Parte interactiva de la Revista: portada con categorías, grilla filtrable y temas populares.
 * El artículo destacado y el sidebar llegan renderizados desde el servidor.
 */
export function BlogExplorer({
  articles,
  featured,
  sidebar,
}: {
  articles: Article[];
  featured: ReactNode;
  sidebar: ReactNode;
}) {
  const [active, setActive] = useState<Filter>("Todos");
  const visible = active === "Todos" ? articles : articles.filter((a) => a.category === active);

  return (
    <>
      {/* HERO EDITORIAL */}
      <section className="relative flex min-h-[600px] items-center overflow-hidden bg-[radial-gradient(ellipse_at_85%_15%,rgba(201,169,110,0.16),transparent_55%),var(--color-ivory)] px-[clamp(24px,5vw,48px)] pt-[130px] pb-[70px] max-[900px]:min-h-[480px] max-[900px]:pt-24 max-[900px]:pb-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(201,169,110,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(201,169,110,0.04)_1px,transparent_1px)] bg-size-[80px_80px] mask-[radial-gradient(ellipse_at_30%_50%,#000_0%,transparent_75%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute top-[8%] right-[6%] -rotate-4 font-display text-[clamp(120px,18vw,260px)] font-light text-gold/12 italic select-none"
        >
          Re·
        </div>
        <div
          aria-hidden
          className="pointer-events-none absolute right-[18%] bottom-[8%] text-[clamp(80px,12vw,170px)] font-extralight tracking-[0.3em] text-gold/4 uppercase select-none"
        >
          Vol. 04
        </div>

        <div className="relative z-2 mx-auto w-full max-w-[1180px] animate-fade-up">
          <div className="mb-8 inline-flex items-center gap-3.5 text-[12.5px] font-bold tracking-[0.18em] text-gold uppercase before:h-px before:w-8 before:bg-gold">
            The Living · Revista inmobiliaria
          </div>
          <h1 className="mb-8 max-w-[14ch] font-display text-[clamp(52px,8.5vw,96px)] leading-[1.02] font-medium tracking-[-0.015em] text-balance text-coal max-[900px]:text-[clamp(40px,9vw,64px)]">
            El mercado <em className="font-medium text-gold italic">premium</em> de Santiago
          </h1>
          <p className="mb-9 max-w-[560px] text-[clamp(16px,1.7vw,19px)] leading-[1.55] text-coal/85">
            Análisis, tendencias y guías del mercado inmobiliario de lujo. Actualizado cada semana por nuestro equipo.
          </p>
          <div className="mb-9 h-px w-10 bg-gold" />
          <div className="flex flex-wrap gap-2.5">
            {FILTERS.map((c) => (
              <CategoryPill
                key={c}
                label={c}
                active={active === c}
                onClick={() => {
                  setActive(c);
                  scrollToGrid();
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {featured}

      {/* GRILLA + SIDEBAR */}
      <section id="grid" className="bg-ivory-2 px-[clamp(24px,5vw,48px)] py-[88px] max-[680px]:px-5 max-[680px]:py-16">
        <div className="mx-auto grid max-w-[1380px] grid-cols-[minmax(0,1fr)_320px] gap-[60px] max-[1100px]:grid-cols-1 max-[1100px]:gap-12">
          <div>
            <div className="mb-8 flex items-baseline gap-[18px]">
              <h2 className="font-display text-[clamp(28px,3.4vw,40px)] font-medium tracking-[-0.01em] text-coal">
                Últimos artículos
              </h2>
              <span aria-hidden className="h-px max-w-[120px] flex-1 bg-[linear-gradient(90deg,var(--color-gold)_0%,transparent_100%)]" />
              <span className="text-[13px] font-medium tracking-[0.1em] text-coal/70" aria-live="polite">
                {visible.length} {visible.length === 1 ? "artículo" : "artículos"}
              </span>
            </div>

            <div className="mb-10 flex flex-wrap gap-2">
              {FILTERS.map((c) => (
                <CategoryPill key={c} label={c} active={active === c} onClick={() => setActive(c)} />
              ))}
            </div>

            <div key={active} className="grid grid-cols-3 gap-[18px] max-[1100px]:grid-cols-2 max-[680px]:grid-cols-1">
              {visible.map((a, i) => (
                <ArticleCard key={a.slug} article={a} index={i} />
              ))}
            </div>
          </div>

          {sidebar}
        </div>
      </section>

      {/* TEMAS POPULARES */}
      <section className="bg-ivory px-[clamp(24px,5vw,48px)] py-20 max-[680px]:px-5 max-[680px]:py-16">
        <div className="mx-auto max-w-[1180px] text-center">
          <h3 className="mb-3.5 font-display text-[clamp(26px,3.2vw,36px)] leading-[1.2] font-medium text-coal">
            Temas populares
          </h3>
          <p className="mb-10 text-base tracking-[0.02em] text-coal/80">
            Explora los contenidos más buscados por nuestra comunidad.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {ARTICLE_TOPICS.map((t) => (
              <button
                key={t.name}
                type="button"
                onClick={() => {
                  setActive(t.category);
                  scrollToGrid();
                }}
                className="group inline-flex items-center gap-2.5 border border-gold/25 bg-gold/4 px-[22px] py-3 text-[14.5px] tracking-[0.04em] text-coal/90 transition-all duration-250 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-white"
              >
                {t.name} <span className="text-[13px] font-bold text-gold group-hover:text-white">{t.count}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
