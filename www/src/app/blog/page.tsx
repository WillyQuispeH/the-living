import type { Metadata } from "next";
import { SITE_URL, routes, site } from "@/lib/site";
import type { Article } from "@/data/articles";
import { getArticles, pickFeatured, pickPopular } from "@/lib/blog";
import { BlogExplorer } from "./_components/BlogExplorer";
import { BlogSidebar } from "./_components/BlogSidebar";
import { FeaturedArticle } from "./_components/FeaturedArticle";

const title = "Revista — Mercado Inmobiliario de Lujo en Chile";
const description =
  "Revista de The Living Co.: guías, análisis de precios y tendencias del mercado inmobiliario de lujo en Chile. Vitacura, Las Condes, Zapallar y más.";

// ISR: lo que se publica en Sanity aparece en unos minutos sin volver a desplegar.
export const revalidate = 300;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: routes.blog },
  openGraph: {
    siteName: site.name,
    locale: "es_CL",
    type: "website",
    url: routes.blog,
    title: `${title} · ${site.name}`,
    description,
    images: [site.ogImage],
  },
  twitter: { card: "summary_large_image", title: `${title} · ${site.name}`, description, images: [site.ogImage] },
};

const blogJsonLd = (articles: Article[]) => ({
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "Revista The Living Co.",
  url: `${SITE_URL}${routes.blog}`,
  inLanguage: "es-CL",
  publisher: { "@type": "RealEstateAgent", name: site.name, url: `${SITE_URL}/` },
  blogPost: articles.map((a) => ({
    "@type": "BlogPosting",
    headline: a.title,
    url: `${SITE_URL}${routes.articulo(a.slug)}`,
    datePublished: a.isoDate,
  })),
});

export default async function BlogPage() {
  const articles = await getArticles();
  const featured = pickFeatured(articles);
  const rest = articles.filter((a) => a !== featured);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogJsonLd(articles)).replace(/</g, "\\u003c") }}
      />
      <BlogExplorer
        articles={rest}
        featured={featured && <FeaturedArticle article={featured} />}
        sidebar={<BlogSidebar popular={pickPopular(articles)} />}
      />
    </main>
  );
}
