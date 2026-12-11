import type { Metadata } from "next";
import { SITE_URL, routes, site } from "@/lib/site";
import { ARTICLES, getFeaturedArticle } from "@/data/articles";
import { BlogExplorer } from "./_components/BlogExplorer";
import { BlogSidebar } from "./_components/BlogSidebar";
import { FeaturedArticle } from "./_components/FeaturedArticle";

const title = "Revista — Mercado Inmobiliario de Lujo en Chile";
const description =
  "Revista de The Living Co.: guías, análisis de precios y tendencias del mercado inmobiliario de lujo en Chile. Vitacura, Las Condes, Zapallar y más.";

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

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "Revista The Living Co.",
  url: `${SITE_URL}${routes.blog}`,
  inLanguage: "es-CL",
  publisher: { "@type": "RealEstateAgent", name: site.name, url: `${SITE_URL}/` },
  blogPost: ARTICLES.map((a) => ({
    "@type": "BlogPosting",
    headline: a.title,
    url: `${SITE_URL}${routes.articulo(a.slug)}`,
    datePublished: a.isoDate,
  })),
};

export default function BlogPage() {
  const featured = getFeaturedArticle();
  const rest = ARTICLES.filter((a) => a.slug !== featured.slug);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <BlogExplorer
        articles={rest}
        featured={<FeaturedArticle article={featured} />}
        sidebar={<BlogSidebar />}
      />
    </main>
  );
}
