import Image from "next/image";
import Link from "next/link";
import { routes } from "@/lib/site";
import { articleImage, type Article } from "@/data/articles";
import { AuthorAvatar } from "./AuthorAvatar";
import { ClockIcon } from "./icons";

/** Tarjeta de artículo de la grilla "Últimos artículos". */
export function ArticleCard({ article, index }: { article: Article; index: number }) {
  return (
    <Link
      href={routes.articulo(article.slug)}
      style={{ animationDelay: `${(index % 6) * 0.05}s` }}
      className="group relative flex animate-fade-in flex-col overflow-hidden border border-coal/6 bg-white transition-[transform,box-shadow,border-color] duration-350 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] before:absolute before:inset-x-0 before:top-0 before:z-2 before:h-0.5 before:origin-left before:scale-x-0 before:bg-gold before:transition-transform before:duration-400 hover:border-gold/50 hover:shadow-[0_18px_44px_rgba(20,20,18,0.12)] hover:before:scale-x-100"
    >
      <div className="relative h-[200px] overflow-hidden bg-ivory-2">
        <Image
          src={articleImage(article, 900)}
          alt={article.title}
          fill
          sizes="(max-width: 680px) 100vw, (max-width: 1100px) 50vw, 340px"
          className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.25,0.46,0.45,0.94)] group-hover:scale-[1.06]"
        />
      </div>
      <div className="flex flex-1 flex-col px-[26px] pt-6 pb-[26px]">
        <div className="mb-[18px] flex items-center justify-between">
          <span className="text-[11px] font-bold tracking-[0.14em] text-gold uppercase">{article.category}</span>
          <span className="flex items-center gap-1.5 text-[13px] font-medium text-coal/68">
            <ClockIcon /> {article.readTime}
          </span>
        </div>
        <h3 className="mb-3.5 line-clamp-2 text-[19px] leading-[1.35] font-semibold tracking-[-0.005em] text-coal transition-colors duration-250 group-hover:text-gold">
          {article.title}
        </h3>
        <p className="mb-[22px] line-clamp-3 flex-1 text-[15px] leading-[1.65] text-pretty text-coal/80">
          {article.excerpt}
        </p>
        <div className="flex items-center gap-2.5 border-t border-coal/9 pt-[18px]">
          <AuthorAvatar initials={article.authorInitials} size="sm" />
          <span className="text-[12.5px] tracking-[0.04em] text-coal/72">
            <strong className="font-semibold text-coal">{article.author}</strong> · {article.date}
          </span>
        </div>
      </div>
    </Link>
  );
}
