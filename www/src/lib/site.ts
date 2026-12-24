// Datos globales del sitio y rutas. Toda URL interna debe salir de `routes`.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://stunning-quokka-4ca7dc.netlify.app").replace(
  /\/$/,
  "",
);

export const site = {
  name: "The Living Co.",
  legalName: "The Living Propiedades SpA",
  description:
    "The Living Co. es una inmobiliaria boutique del sector oriente de Santiago. Casas, departamentos y parcelas exclusivas en Las Condes, Vitacura, Lo Barnechea y Colina.",
  phone: "+56932608338",
  phoneDisplay: "+56 9 3260 8338",
  whatsapp: "56932608338",
  email: "contacto@theliving.cl",
  address: {
    street: "Av. Presidente Kennedy 7600, Piso 7",
    locality: "Vitacura",
    region: "Región Metropolitana",
    country: "CL",
  },
  logo: "https://www.theliving.cl/assets/img/global/Logo1.png",
  ogImage: "/uploads/generated/villa-hero-2.jpg",
} as const;

export const routes = {
  home: "/",
  catalogo: "/catalogo",
  mapa: "/catalogo?vista=mapa",
  propiedad: (id: number | string) => `/propiedad/${id}`,
  ofrece: "/ofrece-tu-propiedad",
  ejecutivos: "/ejecutivos",
  blog: "/blog",
  articulo: (slug: string) => `/blog/${slug}`,
  comoFunciona: "/como-funciona",
  favoritos: "/favoritos",
  legal: "/legal",
  academy: "/academy",
  match: "/match",
  contacto: "/#contacto",
} as const;

export const whatsappUrl = (text?: string, phone: string = site.whatsapp) =>
  `https://api.whatsapp.com/send?phone=${phone}${text ? `&text=${encodeURIComponent(text)}` : ""}`;

/** Menú principal (igual al del sitio anterior; Match y Academy siguen ocultos). */
export const NAV_LINKS: { label: string; href: string; match: string[] }[] = [
  { label: "Inicio", href: "/", match: ["/"] },
  { label: "Propiedades", href: routes.catalogo, match: ["/catalogo", "/propiedad"] },
  { label: "Ofrece tu propiedad", href: routes.ofrece, match: [routes.ofrece] },
  { label: "Equipo", href: routes.ejecutivos, match: [routes.ejecutivos] },
  { label: "Revista", href: routes.blog, match: [routes.blog] },
  { label: "Contacto", href: routes.contacto, match: [] },
  { label: "¿Cómo funciona?", href: routes.comoFunciona, match: [routes.comoFunciona] },
];
