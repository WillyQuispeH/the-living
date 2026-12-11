// Artículos de la Revista (antes en legacy/js/Blog.js → ARTICLES y legacy/js/Articulo.js).
// El sitio anterior sólo tenía el cuerpo completo del artículo de Vitacura (Articulo.js lo
// mostraba para cualquier id); el resto de los artículos sólo tenía título y bajada.
// `slug` = el antiguo `?id=` de Articulo.html, así la redirección /Articulo.html?id=X → /blog/X funciona.

export const ARTICLE_CATEGORIES = ["Mercado", "Guías", "Inversión", "Comunas", "Tendencias"] as const;
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

/** Fragmento de texto dentro de un párrafo o ítem de lista. */
export type Inline = string | { strong: string } | { num: string };

export type ArticleBlock =
  | { type: "p"; content: Inline[] }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "stats"; items: { value: string; label: string }[] }
  | { type: "table"; head: string[]; rows: string[][] }
  | { type: "ul"; items: Inline[][] }
  | { type: "quote"; text: string; cite: string };

export interface Article {
  /** Identificador en la URL (/blog/[slug]); igual al `id` del sitio anterior. */
  slug: string;
  category: ArticleCategory;
  title: string;
  /** Palabra del título que se destaca en dorado/cursiva en la página del artículo. */
  titleEm?: string;
  /** Título corto para la miga de pan y para compartir. */
  shortTitle?: string;
  excerpt: string;
  /** Bajada larga de la página del artículo (por defecto, `excerpt`). */
  lead?: string;
  /** Descripción SEO (por defecto, `excerpt`). */
  seoDescription?: string;
  /** Imagen (Unsplash, sin parámetros de tamaño). */
  image: string;
  imageAlt?: string;
  heroCaption?: string;
  author: string;
  authorInitials: string;
  authorRole?: string;
  /** Fecha como se muestra ("24 abr 2025"). */
  date: string;
  /** Fecha ISO (JSON-LD, sitemap). */
  isoDate: string;
  readTime: string;
  featured?: boolean;
  popular?: boolean;
  tags?: string[];
  /** Slugs de artículos relacionados. */
  related?: string[];
  /** Llamado a la acción final (por defecto, uno genérico al catálogo). */
  cta?: { eyebrow: string; title: string; text: string; label: string; comuna?: string };
  body?: ArticleBlock[];
}

const img = (photo: string) => `https://images.unsplash.com/${photo}`;

/** URL de Unsplash con el ancho pedido (las imágenes vienen sin parámetros). */
export const articleImage = (a: Pick<Article, "image">, width = 900) => `${a.image}?w=${width}&q=80`;

export const ARTICLES: Article[] = [
  {
    slug: "vitacura-m2-2025",
    category: "Mercado",
    featured: true,
    popular: true,
    title: "¿Cuánto cuesta el metro cuadrado en Vitacura en 2025?",
    titleEm: "Vitacura",
    shortTitle: "¿Cuánto cuesta el m² en Vitacura en 2025?",
    excerpt:
      "El precio promedio por m² en Vitacura alcanzó las UF 85 en el primer trimestre de 2025, marcando un alza de 12% respecto al año anterior. Analizamos zona por zona.",
    lead: "El precio promedio por m² en Vitacura alcanzó las UF 85 en el primer trimestre de 2025, marcando un alza de 12% respecto al año anterior. Analizamos zona por zona, el por qué del alza y si todavía queda espacio para invertir.",
    seoDescription:
      "¿Cuánto cuesta el metro cuadrado en Vitacura en 2025? Análisis de precios en UF, sectores más cotizados y proyecciones del mercado inmobiliario de lujo en Santiago.",
    image: img("photo-1545324418-cc1a3fa10c00"),
    imageAlt:
      "Vista panorámica de Vitacura, Santiago de Chile — sector de propiedades de lujo analizado en el artículo",
    heroCaption: "Edificios residenciales en el sector de Nueva Costanera, Vitacura · Foto referencial",
    author: "Equipo The Living",
    authorInitials: "TL",
    authorRole: "Análisis de mercado",
    date: "24 abr 2025",
    isoDate: "2025-04-24",
    readTime: "5 min",
    tags: ["Vitacura", "Mercado", "Inversión", "Las Condes", "Crédito hipotecario", "Q1 2025"],
    related: ["5-comunas-rentabilidad", "lo-barnechea-zona-lujo", "providencia-vs-las-condes"],
    cta: {
      eyebrow: "¿Te interesa el barrio?",
      title: "¿Buscas una propiedad en Vitacura?",
      text: "Tenemos un portafolio curado de departamentos y casas en los mejores sectores de la comuna. Nuestros ejecutivos pueden mostrarte opciones que aún no están publicadas.",
      label: "Ver propiedades en Vitacura",
      comuna: "Vitacura",
    },
    body: [
      {
        type: "p",
        content: [
          "El mercado inmobiliario premium de Santiago cerró el primer trimestre de 2025 con cifras que confirman lo que ya se intuía durante el año pasado: ",
          { strong: "Vitacura volvió a ser la comuna más cara de Chile en términos de valor por metro cuadrado" },
          ". El promedio para departamentos nuevos llegó a las ",
          { num: "UF 85 / m²" },
          ", una cifra que no se veía desde el ciclo expansivo del 2017.",
        ],
      },
      {
        type: "p",
        content: [
          "Pero como siempre en bienes raíces, el promedio esconde más de lo que muestra. Hay sectores donde el m² superó las UF 110 y otros, dentro de la misma comuna, donde todavía es posible encontrar oportunidades bajo UF 70. Aquí desglosamos el panorama completo.",
        ],
      },
      {
        type: "stats",
        items: [
          { value: "UF 85", label: "Precio prom. m² Q1" },
          { value: "+12%", label: "Alza interanual" },
          { value: "38 días", label: "Tiempo prom. de venta" },
        ],
      },
      { type: "h2", text: "Análisis por sector dentro de Vitacura" },
      {
        type: "p",
        content: [
          "Vitacura no es homogénea. Sus barrios responden a lógicas de mercado distintas, con compradores y oferta diferenciados. Estas son las zonas que marcan el ritmo:",
        ],
      },
      { type: "h3", text: "Nueva Costanera y entorno" },
      {
        type: "p",
        content: [
          "El corredor sobre Nueva Costanera, especialmente en proyectos con vista despejada al río Mapocho y la cordillera, lidera los precios con un promedio de ",
          { num: "UF 110 / m²" },
          " para unidades de 200 m² o más. Los proyectos boutique con menos de 20 unidades por edificio rompen incluso esa barrera.",
        ],
      },
      { type: "h3", text: "Lo Curro y Santa María de Manquehue" },
      {
        type: "p",
        content: [
          "Casas y departamentos de gran formato se transan en torno a las UF 95 / m². El comprador típico es familiar, con preferencia por amplitud, jardín y baja densidad por sobre el acceso comercial.",
        ],
      },
      { type: "h3", text: "El sector tradicional" },
      {
        type: "p",
        content: [
          "Cerca de Avenida Bicentenario y el Parque Bicentenario, el m² promedio se ubica en ",
          { num: "UF 78 / m²" },
          ". Es el segmento con mayor liquidez y rotación: allí se cierran la mayoría de las operaciones de la comuna.",
        ],
      },
      {
        type: "table",
        head: ["Sector", "Tipología", "Precio prom. m²"],
        rows: [
          ["Nueva Costanera", "Departamento premium", "UF 110"],
          ["Lo Curro", "Casa / Depto familiar", "UF 95"],
          ["Santa María de Manquehue", "Casa", "UF 92"],
          ["Bicentenario / Tradicional", "Departamento", "UF 78"],
          ["Vitacura Sur", "Departamento estándar", "UF 68"],
        ],
      },
      { type: "h2", text: "Comparativa con otras comunas premium" },
      {
        type: "p",
        content: [
          "Para dimensionar la cifra, vale la pena ponerla al lado de las otras comunas que compiten por el mismo segmento de comprador:",
        ],
      },
      {
        type: "ul",
        items: [
          [
            { strong: "Las Condes" },
            " — UF 76 / m² promedio. Marginalmente bajo Vitacura, pero con mucho más volumen y oferta variada.",
          ],
          [
            { strong: "Lo Barnechea" },
            " — UF 72 / m² en zona urbana; los proyectos en el sector cordillerano con casas grandes pueden superar las UF 90.",
          ],
          [
            { strong: "Providencia" },
            " — UF 64 / m² en promedio. Si bien sigue subiendo, ya está en una categoría distinta a Vitacura.",
          ],
          [
            { strong: "Ñuñoa" },
            " — UF 58 / m². Rentabilidad alta para arriendo, pero perfil de comprador y plusvalía proyectada distintos.",
          ],
        ],
      },
      { type: "h2", text: "¿Qué factores explican el alza?" },
      {
        type: "p",
        content: [
          "La subida de 12% no es un fenómeno aislado. Confluyen varias fuerzas que vienen presionando el segmento alto desde fines de 2023:",
        ],
      },
      {
        type: "ul",
        items: [
          [
            { strong: "Escasez estructural de oferta nueva." },
            " Vitacura prácticamente no tiene suelo disponible para grandes desarrollos. Cada nuevo proyecto que se aprueba es noticia.",
          ],
          [
            { strong: "Migración de compradores desde Las Condes." },
            " Especialmente desde sectores como El Golf, donde la densidad y el ruido empujaron a familias hacia barrios más residenciales.",
          ],
          [
            { strong: "Demanda en UF." },
            " El comprador de Vitacura suele financiarse con menor proporción de crédito, lo que lo hace menos sensible al ciclo de tasas.",
          ],
          [
            { strong: "Plusvalía consolidada." },
            " Comprar acá sigue siendo una decisión patrimonial defensiva. El mercado lo refleja con primas estables, incluso en años malos.",
          ],
        ],
      },
      {
        type: "quote",
        text: "La pregunta ya no es si Vitacura va a seguir subiendo, sino qué tan rápido lo hará. Con el suelo disponible que queda, lo razonable es proyectar entre 6% y 9% anual durante los próximos tres años.",
        cite: "— Francisca Zenteno · Broker Inmobiliario, The Living Co.",
      },
      { type: "h2", text: "¿Es buen momento para comprar en Vitacura?" },
      {
        type: "p",
        content: [
          "La respuesta corta: ",
          { strong: "depende de qué tipo de comprador eres y qué horizonte tienes" },
          ". Para quien busca residencia principal con horizonte de 10+ años, el ciclo importa menos que el barrio: comprar bien en Vitacura siempre ha sido buen negocio en plazos largos.",
        ],
      },
      {
        type: "p",
        content: [
          "Para el inversionista puro, el cap rate de arriendo en Vitacura ronda el 4,5% anual, inferior a comunas como Ñuñoa o San Miguel. Pero la plusvalía proyectada y la baja vacancia (menor al 3%) compensan en términos de retorno total.",
        ],
      },
      {
        type: "p",
        content: [
          "Si tu interés es entrar al mercado y los UF 85 / m² promedio se ven prohibitivos, la recomendación es mirar el sector sur de la comuna o proyectos de reposición que aún no han ajustado completamente sus listas de precios al mercado actual.",
        ],
      },
      { type: "h2", text: "Lo que viene en el resto del año" },
      {
        type: "p",
        content: [
          "Para los próximos trimestres esperamos que la presión continúe, aunque a un ritmo menor. La tasa hipotecaria, que ha empezado a bajar, debería terminar de reactivar la demanda en el segundo semestre. Y el inventario nuevo proyectado para Vitacura es bajo: menos de 1.200 unidades en los próximos 18 meses.",
        ],
      },
      {
        type: "p",
        content: [
          "Conclusión: el mercado de Vitacura está sano, pero ya no es barato. Si entras ahora, hacelo con buen asesoramiento y mirando los detalles del proyecto, no sólo el promedio comunal.",
        ],
      },
    ],
  },
  {
    slug: "guia-primera-propiedad",
    category: "Guías",
    popular: true,
    title: "Guía completa para comprar tu primera propiedad en Santiago",
    excerpt:
      "Desde la búsqueda hasta la firma notarial: una hoja de ruta paso a paso con los plazos, costos y errores más comunes que debes evitar.",
    image: img("photo-1560518883-ce09059eeffa"),
    author: "Constanza Améstica",
    authorInitials: "CA",
    date: "18 abr 2025",
    isoDate: "2025-04-18",
    readTime: "12 min",
  },
  {
    slug: "5-comunas-rentabilidad",
    category: "Inversión",
    popular: true,
    title: "Las 5 comunas con mejor rentabilidad de arriendo en 2025",
    excerpt:
      "Ñuñoa, Providencia, Las Condes, San Miguel y La Cisterna. Comparamos cap rates, precio promedio y proyección a 5 años.",
    image: img("photo-1560448204-e02f11c3d0e2"),
    author: "Christian Goldberger",
    authorInitials: "CG",
    date: "12 abr 2025",
    isoDate: "2025-04-12",
    readTime: "8 min",
  },
  {
    slug: "lo-barnechea-zona-lujo",
    category: "Comunas",
    title: "Lo Barnechea: por qué se convirtió en la nueva zona de lujo",
    excerpt:
      "Naturaleza, exclusividad y proyectos arquitectónicos únicos están redefiniendo lo que significa vivir en lo más alto de Santiago.",
    image: img("photo-1600585154340-be6161a56a0c"),
    author: "Equipo The Living",
    authorInitials: "TL",
    date: "08 abr 2025",
    isoDate: "2025-04-08",
    readTime: "7 min",
  },
  {
    slug: "arriendo-o-compro",
    category: "Guías",
    popular: true,
    title: "¿Arriendo o compro? Cómo decidir según tu situación actual",
    excerpt:
      "Las matemáticas no lo son todo. Una guía práctica con los factores financieros, personales y de mercado que debes considerar.",
    image: img("photo-1560185007-cde436f6a4d0"),
    author: "Francisca Zenteno",
    authorInitials: "FZ",
    date: "02 abr 2025",
    isoDate: "2025-04-02",
    readTime: "9 min",
  },
  {
    slug: "domotica-propiedades",
    category: "Tendencias",
    title: "Domotización y propiedades inteligentes: el nuevo estándar",
    excerpt:
      "De lujo opcional a expectativa de mercado. Qué buscan los compradores premium en 2025 y cuánto agrega al valor.",
    image: img("photo-1558618666-fcd25c85cd64"),
    author: "Matías Serrano",
    authorInitials: "MS",
    date: "28 mar 2025",
    isoDate: "2025-03-28",
    readTime: "6 min",
  },
  {
    slug: "analisis-q1-2025",
    category: "Mercado",
    title: "Análisis: el mercado inmobiliario chileno en el primer trimestre 2025",
    excerpt:
      "Volumen de operaciones, precios, plazos de venta y financiamiento. Las tendencias que están marcando el año.",
    image: img("photo-1554469384-e58fac16e23a"),
    author: "Equipo The Living",
    authorInitials: "TL",
    date: "24 mar 2025",
    isoDate: "2025-03-24",
    readTime: "10 min",
  },
  {
    slug: "rentabilidad-real",
    category: "Inversión",
    title: "Cómo calcular la rentabilidad real de una propiedad de arriendo",
    excerpt:
      "Más allá del cap rate: gastos comunes, vacancia, mantención e impuestos. La fórmula que usan los inversionistas profesionales.",
    image: img("photo-1444653614773-995cb1ef9efa"),
    author: "Christian Goldberger",
    authorInitials: "CG",
    date: "18 mar 2025",
    isoDate: "2025-03-18",
    readTime: "8 min",
  },
  {
    slug: "providencia-vs-las-condes",
    category: "Comunas",
    popular: true,
    title: "Providencia vs Las Condes: comparativa completa",
    excerpt:
      "Para vivir o para invertir, precios, conectividad, plusvalía y calidad de vida. Una comparativa cuadra por cuadra.",
    image: img("photo-1564013799919-ab600027ffc6"),
    author: "Valeria Ortega",
    authorInitials: "VO",
    date: "12 mar 2025",
    isoDate: "2025-03-12",
    readTime: "11 min",
  },
  {
    slug: "credito-hipotecario-2025",
    category: "Guías",
    title: "Todo sobre el crédito hipotecario en Chile: guía paso a paso 2025",
    excerpt:
      "Tasas, plazos, comparación entre bancos y los documentos que necesitas. Una guía actualizada para no perderse en el camino.",
    image: img("photo-1450101499163-c8848c66ca85"),
    author: "Constanza Améstica",
    authorInitials: "CA",
    date: "06 mar 2025",
    isoDate: "2025-03-06",
    readTime: "14 min",
  },
];

/** Temas populares de la Revista y la categoría que filtran. */
export const ARTICLE_TOPICS: { name: string; count: number; category: ArticleCategory }[] = [
  { name: "Vitacura", count: 8, category: "Comunas" },
  { name: "Inversión", count: 6, category: "Inversión" },
  { name: "Crédito hipotecario", count: 5, category: "Guías" },
  { name: "Las Condes", count: 7, category: "Comunas" },
  { name: "Arriendo", count: 9, category: "Inversión" },
  { name: "Lo Barnechea", count: 4, category: "Comunas" },
  { name: "Tendencias 2025", count: 6, category: "Tendencias" },
];

export const getArticle = (slug: string): Article | undefined => ARTICLES.find((a) => a.slug === slug);

export const getFeaturedArticle = (): Article => ARTICLES.find((a) => a.featured) ?? ARTICLES[0];

export const getPopularArticles = (limit = 5): Article[] => ARTICLES.filter((a) => a.popular).slice(0, limit);

/** Relacionados explícitos o, si no hay, los más recientes de la misma categoría y luego del resto. */
export function getRelatedArticles(article: Article, limit = 3): Article[] {
  if (article.related?.length) {
    return article.related.map(getArticle).filter((a): a is Article => Boolean(a)).slice(0, limit);
  }
  const others = ARTICLES.filter((a) => a.slug !== article.slug);
  const same = others.filter((a) => a.category === article.category);
  const rest = others.filter((a) => a.category !== article.category);
  return [...same, ...rest].slice(0, limit);
}
