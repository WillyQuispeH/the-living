// Textos y datos fijos de la portada (legacy/js/index.js: HERO_SLIDES, LOCATIONS, TEAM, Formula, Contact).

/** Portadas rotativas del hero (sólo texto: el fondo es el video/póster). */
export const HERO_SLIDES = [
  { title: "Vivir es un\nArte", sub: "Las Condes · Vitacura · Lo Barnechea" },
  { title: "Propiedades\nExcepcionales", sub: "Santiago · Zapallar · Sur de Chile" },
  { title: "Tu Próximo\nHogar", sub: "Asesoría Boutique · Trato Exclusivo" },
] as const;

export const HERO_SLIDE_MS = 5500;

export const HERO_VIDEO = {
  poster: "/uploads/generated/villa-hero-2.jpg",
  posterMobile: "/uploads/generated/villa-hero-2-m.jpg",
  video: "/uploads/generated/villa-hero-2.mp4",
  videoMobile: "/uploads/generated/villa-hero-2-m2.mp4",
  /** Respaldo animado (WebP pesado): sólo si el navegador bloquea el autoplay. */
  anim: "/uploads/generated/villa-hero-anim.webp",
  animMobile: "/uploads/generated/villa-hero-anim-m2.webp",
  alt: "Casa moderna con piscina infinita al atardecer, con la cordillera de los Andes de fondo — The Living Co.",
} as const;

export const LOCATIONS = [
  {
    name: "Las Condes",
    desc: "El corazón financiero y residencial del sector oriente",
    img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=600&q=80&fit=crop",
  },
  {
    name: "Vitacura",
    desc: "Elegancia urbana y arquitectura contemporánea",
    img: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=600&q=80&fit=crop",
  },
  {
    name: "Lo Barnechea",
    desc: "Naturaleza y exclusividad en los faldeos andinos",
    img: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80&fit=crop",
  },
  {
    name: "Colina",
    desc: "Vida de campo, condominios y parcelas a minutos de Santiago",
    img: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=600&q=80&fit=crop",
  },
] as const;

/** Filtros rápidos de "Propiedades Destacadas". */
export const FEATURED_FILTERS = ["Todas", "Venta", "Arriendo", "Casa", "Departamento"] as const;
export type FeaturedFilter = (typeof FEATURED_FILTERS)[number];
export const FEATURED_FALLBACK_IMG = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80";

export const FORMULA_ITEMS = [
  {
    icon: "Compass",
    title: "Asesoría Personalizada",
    desc: "Cada cliente recibe atención exclusiva de un ejecutivo especializado que acompaña el proceso de inicio a fin, con un enfoque boutique que marca la diferencia.",
  },
  {
    icon: "Chart",
    title: "Conocimiento del Mercado",
    desc: "Más de 15 años operando en el mercado inmobiliario del sector oriente nos dan una visión privilegiada sobre tendencias, valores y oportunidades que otros no ven.",
  },
  {
    icon: "Award",
    title: "Negociación Experta",
    desc: "Representamos los intereses de nuestros clientes con estrategias de negociación probadas, asegurando condiciones óptimas en cada transacción.",
  },
] as const;

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  /** Vacío = se muestra la inicial. */
  img: string;
}

/**
 * Equipo tal como lo mostraba la portada. Difiere de `BROKERS` (data/brokers.ts):
 * otro orden, roles propios de la portada e incluye a Ainara (sin foto).
 */
export const TEAM: readonly TeamMember[] = [
  {
    id: "anibal",
    name: "Aníbal Cortés",
    role: "CEO",
    phone: "+56 9 3260 8338",
    email: "anibal@theliving.cl",
    img: "/uploads/generated/exec-anibal-cutout.webp",
  },
  {
    id: "francisca",
    name: "Francisca Zenteno",
    role: "Broker Inmobiliario",
    phone: "+56 9 3260 8338",
    email: "Francisca@theliving.cl",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1285_xl_kkEiWo2vgM8ThslHY4LI20250729225536.png",
  },
  {
    id: "matias",
    name: "Matias Serrano",
    role: "Gerente de Marketing",
    phone: "+56 9 3260 8338",
    email: "matias@theliving.cl",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1288_xl_PDYJtafzqwTp3roGOZew20250729225804.png",
  },
  {
    id: "christian",
    name: "Christian Goldberger",
    role: "Gerente de Administración y Finanzas",
    phone: "+56 9 3260 8338",
    email: "christian@theliving.cl",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1280_xl_i1oeNieVhcN3Bhf0nRj020250729224803.png",
  },
  {
    id: "valeria",
    name: "Valeria Ortega",
    role: "Broker Inmobiliario",
    phone: "+56 9 3260 8338",
    email: "valeria@theliving.cl",
    img: "/uploads/generated/exec-valeria-cutout.webp",
  },
  {
    id: "constanza",
    name: "Constanza Amestica",
    role: "Broker Inmobiliario",
    phone: "+56 9 3260 8338",
    email: "constanza@theliving.cl",
    img: "/uploads/generated/exec-constanza-cutout.webp",
  },
  {
    id: "tomas",
    name: "Tomas Ruz",
    role: "Broker Inmobiliario",
    phone: "+56 9 3260 8338",
    email: "tomas@theliving.cl",
    img: "/uploads/generated/exec-tomas-cutout2.webp",
  },
  {
    id: "ainara",
    name: "Ainara Fuentes",
    role: "Coordinadora Comercial",
    phone: "+56 9 3260 8338",
    email: "ina.fuentes@theliving.cl",
    img: "",
  },
];

/** Opciones de "¿Qué te interesa?" del formulario de contacto. */
export const CONTACT_INTERESTS = [
  "Comprar una propiedad",
  "Arrendar una propiedad",
  "Vender mi propiedad",
  "Asesoría de inversión",
] as const;
