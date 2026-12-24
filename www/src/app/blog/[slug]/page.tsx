import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SITE_URL, routes, site, whatsappUrl } from "@/lib/site";
import { articleImage, type Article } from "@/data/articles";
import { getArticle, getArticles, pickRelated } from "@/lib/blog";
import { AuthorAvatar } from "../_components/AuthorAvatar";
import { ArrowIcon, CalendarIcon, ClockIcon } from "../_components/icons";
import { ArticleBody } from "./_components/ArticleBody";
import { ReadingProgress } from "./_components/ReadingProgress";
import { ShareButtons } from "./_components/ShareButtons";

type Props = { params: Promise<{ slug: string }> };

// ISR: lo que se publica en Sanity aparece en unos minutos sin volver a desplegar.
export const revalidate = 300;

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return {};
  const title = article.seoTitle ?? article.title;
  const description = article.seoDescription ?? article.excerpt;
  const image = articleImage({ image: article.seoImage ?? article.image }, 1600);
  const url = routes.articulo(article.slug);
  return {
    title,
    description,
    robots: article.noIndex ? { index: false, follow: true } : undefined,
    alternates: { canonical: url },
    openGraph: {
      siteName: site.name,
      locale: "es_CL",
      type: "article",
      url,
      title: `${title} · ${site.name}`,
      description,
      publishedTime: article.isoDate,
      authors: [article.author],
      section: article.category,
      tags: article.tags,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: `${title} · ${site.name}`, description, images: [image] },
  };
}

function articleJsonLd(article: Article) {
  const url = `${SITE_URL}${routes.articulo(article.slug)}`;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription ?? article.excerpt,
    datePublished: article.isoDate,
    inLanguage: "es-CL",
    mainEntityOfPage: url,
    url,
    image: articleImage(article, 1600),
    articleSection: article.category,
    keywords: article.tags?.join(", "),
    author: article.author.startsWith("Equipo")
      ? { "@type": "Organization", name: site.name }
      : { "@type": "Person", name: article.author },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: `${SITE_URL}/`,
      logo: { "@type": "ImageObject", url: site.logo },
    },
  };
}

function breadcrumbJsonLd(article: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Revista", item: `${SITE_URL}${routes.blog}` },
      { "@type": "ListItem", position: 3, name: article.title, item: `${SITE_URL}${routes.articulo(article.slug)}` },
    ],
  };
}

/** Título con la palabra destacada (`titleEm`) en cursiva dorada. */
function ArticleTitle({ article }: { article: Article }) {
  const em = article.titleEm;
  const i = em ? article.title.indexOf(em) : -1;
  if (!em || i < 0) return <>{article.title}</>;
  return (
    <>
      {article.title.slice(0, i)}
      <em className="font-light text-gold italic">{em}</em>
      {article.title.slice(i + em.length)}
    </>
  );
}

const GENERIC_CTA: NonNullable<Article["cta"]> = {
  eyebrow: "¿Hablamos?",
  title: "¿Buscas tu próxima propiedad?",
  text: "Tenemos un portafolio curado de casas y departamentos en los mejores sectores de Santiago. Nuestros ejecutivos pueden mostrarte opciones que aún no están publicadas.",
  label: "Ver propiedades",
};

const btnBase =
  "inline-flex items-center gap-2.5 px-7 py-4 text-[12.5px] tracking-[0.14em] uppercase transition-all duration-200";

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const related = pickRelated(article, await getArticles(), 3);
  const cta = article.cta ?? GENERIC_CTA;
  const ctaHref = cta.comuna ? `${routes.catalogo}?comuna=${encodeURIComponent(cta.comuna)}` : routes.catalogo;
  const shortTitle = article.shortTitle ?? article.title;
  const tags = article.tags ?? [article.category];

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([articleJsonLd(article), breadcrumbJsonLd(article)]).replace(/</g, "\\u003c"),
        }}
      />
      <ReadingProgress />

      {/* MIGA DE PAN */}
      <div className="mx-auto max-w-[980px] px-[clamp(20px,5vw,48px)] pt-24 pb-6">
        <nav aria-label="Miga de pan" className="flex flex-wrap items-center gap-2.5 text-[13px] tracking-[0.04em] text-coal/72">
          <Link href={routes.home} className="text-coal/78 transition-colors hover:text-gold">
            Inicio
          </Link>
          <span aria-hidden className="text-coal/45">→</span>
          <Link href={routes.blog} className="text-coal/78 transition-colors hover:text-gold">
            Revista
          </Link>
          <span aria-hidden className="text-coal/45">→</span>
          <Link href={routes.blog} className="text-coal/78 transition-colors hover:text-gold">
            {article.category}
          </Link>
          <span aria-hidden className="text-coal/45">→</span>
          <span aria-current="page" className="max-w-[36ch] truncate text-gold">
            {shortTitle}
          </span>
        </nav>
      </div>

      {/* ENCABEZADO */}
      <header className="mx-auto max-w-[760px] px-[clamp(20px,5vw,48px)] pt-6 pb-14">
        <span className="mb-8 inline-block animate-[fade-up_0.6s_cubic-bezier(0.25,0.46,0.45,0.94)_both] border border-gold px-3.5 py-1.5 text-[11.5px] font-bold tracking-[0.16em] text-gold uppercase">
          {article.category}
        </span>
        <h1 className="mb-12 animate-[fade-up_0.7s_cubic-bezier(0.25,0.46,0.45,0.94)_both] font-display text-[clamp(40px,6vw,64px)] leading-[1.12] font-medium tracking-[-0.018em] text-balance text-coal">
          <ArticleTitle article={article} />
        </h1>
        <p className="mb-[42px] animate-[fade-up_0.8s_cubic-bezier(0.25,0.46,0.45,0.94)_both] border-l-2 border-gold/30 pl-[22px] text-[clamp(17px,1.8vw,19.5px)] leading-[1.7] text-pretty text-coal/88">
          {article.lead ?? article.excerpt}
        </p>
        <div className="flex animate-[fade-up_0.9s_cubic-bezier(0.25,0.46,0.45,0.94)_both] flex-wrap items-center gap-[18px] border-y border-coal/9 py-6 max-[680px]:gap-3">
          <AuthorAvatar initials={article.authorInitials} size="lg" />
          <div className="min-w-[140px] flex-1">
            <div className="mb-[3px] text-[15px] font-semibold text-coal">{article.author}</div>
            {article.authorRole && (
              <div className="text-[13px] tracking-[0.04em] text-coal/70">{article.authorRole}</div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3.5 text-[13px] tracking-[0.04em] text-coal/72">
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon /> <time dateTime={article.isoDate}>{article.date}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon /> {article.readTime} de lectura
            </span>
          </div>
          <ShareButtons shareText={`${shortTitle} — ${site.name}`} />
        </div>
      </header>

      {/* IMAGEN PRINCIPAL */}
      <figure className="mx-auto max-w-[1200px] px-[clamp(20px,5vw,48px)]">
        <div className="relative h-[clamp(300px,52vw,520px)] w-full animate-fade-in">
          <Image
            src={articleImage(article, 1600)}
            alt={article.imageAlt ?? article.title}
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1104px"
            className="object-cover"
          />
        </div>
        {article.heroCaption && (
          <figcaption className="mx-auto mt-3.5 max-w-[760px] text-center text-[13px] text-coal/65 italic">
            {article.heroCaption}
          </figcaption>
        )}
      </figure>

      <div
        aria-hidden
        className="mx-auto my-14 h-px max-w-[760px] bg-[linear-gradient(90deg,transparent_0%,var(--color-gold)_50%,transparent_100%)]"
      />

      {/* CUERPO */}
      {article.body && (
        <article className="mx-auto max-w-[760px] px-[clamp(20px,5vw,48px)] pb-[88px]">
          <ArticleBody blocks={article.body} />
        </article>
      )}

      {/* PIE: tags, relacionados y CTA */}
      <div className="mx-auto max-w-[760px] px-[clamp(20px,5vw,48px)] pb-[88px]">
        {article.body && (
          <div
            aria-hidden
            className="mt-12 mb-9 h-px bg-[linear-gradient(90deg,transparent_0%,var(--color-gold)_50%,transparent_100%)]"
          />
        )}
        <span className="mb-[18px] block text-xs font-bold tracking-[0.18em] text-gold uppercase">Tags</span>
        <div className="mb-9 flex flex-wrap gap-2.5">
          {tags.map((t) => (
            <Link
              key={t}
              href={routes.blog}
              className="border border-gold/25 bg-gold/4 px-[18px] py-2 text-[13px] tracking-[0.06em] text-coal transition-all duration-200 hover:border-gold hover:bg-gold hover:text-white"
            >
              {t}
            </Link>
          ))}
        </div>

        <h3 className="mt-8 mb-7 flex items-baseline gap-3.5 font-display text-[32px] font-medium tracking-[-0.005em] text-coal before:h-px before:w-8 before:shrink-0 before:bg-gold">
          También te puede interesar
        </h3>
        <div className="grid grid-cols-3 gap-0.5 bg-coal/4 max-[900px]:grid-cols-1">
          {related.map((r) => (
            <Link
              key={r.slug}
              href={routes.articulo(r.slug)}
              className="group relative flex flex-col overflow-hidden bg-white transition-transform duration-350 before:absolute before:inset-x-0 before:top-0 before:z-2 before:h-0.5 before:origin-left before:scale-x-0 before:bg-gold before:transition-transform before:duration-400 hover:before:scale-x-100"
            >
              <div className="relative h-40 overflow-hidden">
                <Image
                  src={articleImage(r, 600)}
                  alt={r.title}
                  fill
                  sizes="(max-width: 900px) 100vw, 260px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span className="mb-2.5 block text-[11px] font-bold tracking-[0.14em] text-gold uppercase">{r.category}</span>
                <h4 className="text-[17px] leading-[1.4] font-semibold tracking-[-0.005em] text-coal">{r.title}</h4>
              </div>
            </Link>
          ))}
        </div>

        <div className="relative mt-16 overflow-hidden border border-gold/30 bg-[linear-gradient(135deg,#fff_0%,var(--color-ivory-2)_100%)] p-[clamp(36px,5vw,56px)] before:pointer-events-none before:absolute before:-top-[30%] before:-right-[10%] before:size-[280px] before:bg-[radial-gradient(circle,rgba(201,169,110,0.15)_0%,transparent_70%)]">
          <span className="relative mb-3.5 block text-xs font-bold tracking-[0.18em] text-gold uppercase">{cta.eyebrow}</span>
          <h3 className="relative mb-[18px] font-display text-[clamp(26px,3vw,34px)] leading-[1.2] font-medium tracking-[-0.01em] text-balance text-coal">
            {cta.title}
          </h3>
          <p className="relative mb-8 max-w-[48ch] text-base leading-[1.7] text-coal/85">{cta.text}</p>
          <div className="relative flex flex-wrap gap-3">
            <Link href={ctaHref} className={`${btnBase} bg-gold font-bold text-coal hover:bg-[#dab87f]`}>
              {cta.label} <ArrowIcon />
            </Link>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener"
              className={`${btnBase} border border-coal/40 font-semibold text-coal hover:border-coal hover:bg-coal hover:text-white`}
            >
              Hablar con un ejecutivo
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
