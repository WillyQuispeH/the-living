import Image from "next/image";
import Link from "next/link";
import { routes } from "@/lib/site";
import { articleImage, type Article } from "@/data/articles";
import { AuthorAvatar } from "./AuthorAvatar";
import { ArrowIcon, ClockIcon } from "./icons";

/** "Artículo destacado — de la edición" (Featured en legacy/js/Blog.js). */
export function FeaturedArticle({ article }: { article: Article }) {
  return (
    <section className="border-t border-gold/8 bg-ivory px-[clamp(24px,5vw,48px)] pt-[72px] pb-24 max-[680px]:px-5 max-[680px]:pt-14 max-[680px]:pb-[72px]">
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-9 flex items-baseline justify-between border-b border-coal/9 pb-[18px]">
          <span className="flex items-center gap-3.5 text-xs font-bold tracking-[0.18em] text-gold uppercase">
            <span className="text-[15px] font-bold tracking-normal text-coal/75">01</span>
            Artículo destacado
          </span>
          <span className="text-[13px] font-semibold text-coal/70">— de la edición</span>
        </div>

        <Link
          href={routes.articulo(article.slug)}
          className="group grid grid-cols-[60%_40%] overflow-hidden border border-gold/40 bg-coal shadow-[0_30px_80px_rgba(20,20,18,0.18)] transition-transform duration-400 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] hover:-translate-y-[3px] max-[1100px]:grid-cols-1"
        >
          <div className="relative min-h-[520px] overflow-hidden max-[1100px]:h-[340px] max-[1100px]:min-h-[340px] max-[680px]:h-[260px] max-[680px]:min-h-[260px]">
            <Image
              src={articleImage(article, 1400)}
              alt={article.title}
              fill
              sizes="(max-width: 1100px) 100vw, 780px"
              className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.04]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,transparent_0%,transparent_60%,rgba(20,20,18,0.4)_100%)]"
            />
          </div>

          <div className="flex flex-col justify-center bg-[linear-gradient(135deg,#1f1e1b_0%,#0e0e0c_100%)] p-[clamp(32px,4vw,56px)] max-[680px]:px-6 max-[680px]:py-8">
            <span className="mb-6 self-start border border-gold px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.16em] text-gold uppercase">
              {article.category}
            </span>
            <h2 className="mb-6 font-display text-[clamp(30px,3.5vw,44px)] leading-[1.1] font-medium tracking-[-0.01em] text-balance text-white">
              {article.title}
            </h2>
            <p className="mb-8 text-[16.5px] leading-[1.75] text-pretty text-white/80">{article.excerpt}</p>

            <div className="mb-[30px] flex flex-wrap items-center gap-3.5 border-b border-white/10 pb-[30px]">
              <AuthorAvatar initials={article.authorInitials} />
              <div className="text-[13.5px] tracking-[0.04em] text-white/65">
                <strong className="font-semibold text-white">{article.author}</strong>
                <span className="text-white/30"> · </span>
                {article.date}
                <span className="text-white/30"> · </span>
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon /> {article.readTime}
                </span>
              </div>
            </div>

            <span className="inline-flex items-center gap-2.5 self-start border border-gold px-7 py-3.5 text-[12.5px] font-semibold tracking-[0.14em] text-white uppercase transition-all duration-250 hover:bg-gold hover:text-coal">
              Leer artículo completo <ArrowIcon />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
