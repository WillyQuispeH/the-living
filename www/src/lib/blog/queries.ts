// Consultas GROQ de la Revista. Los esquemas están en `app-sanity/schemaTypes`.

const PUBLISHED = `_type == "post" && defined(slug.current) && defined(mainImage.asset) && publishedAt <= now()`;

const LIST_FIELDS = `
  "slug": slug.current,
  category, title, titleEm, shortTitle, excerpt, lead,
  "image": mainImage.asset->url,
  "imageAlt": mainImage.alt,
  "heroCaption": mainImage.caption,
  "author": author->{ name, initials, role },
  publishedAt, readMinutes, featured, popular, tags,
  "chars": length(pt::text(body)),
  "related": related[]->slug.current,
  cta { eyebrow, title, text, label, comuna },
  "seo": { "title": seo.metaTitle, "description": seo.metaDescription, "noIndex": seo.noIndex, "image": seo.ogImage.asset->url }
`;

export const ARTICLES_QUERY = `*[${PUBLISHED}] | order(publishedAt desc) { ${LIST_FIELDS} }`;

export const ARTICLE_QUERY = `*[${PUBLISHED} && slug.current == $slug][0] {
  ${LIST_FIELDS},
  "body": body[]{
    ...,
    _type == "image" => {
      "url": asset->url,
      "width": asset->metadata.dimensions.width,
      "height": asset->metadata.dimensions.height
    }
  }
}`;
