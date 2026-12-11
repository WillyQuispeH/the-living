// Ejecutivos + propiedad destacada de demostración + pines del mapa ilustrativo
// (antes legacy/property-data.js → window.PROPERTY_DATA).

import type { Broker, Operation } from "@/types/property";

export const BROKERS: readonly Broker[] = [
  {
    id: "anibal",
    name: "Aníbal Cortés",
    role: "CEO",
    img: "/uploads/generated/exec-anibal-cutout.webp",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "anibal@theliving.cl",
  },
  {
    id: "francisca",
    name: "Francisca Zenteno",
    role: "Socia",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1285_xl_kkEiWo2vgM8ThslHY4LI20250729225536.png",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "Francisca@theliving.cl",
  },
  {
    id: "constanza",
    name: "Constanza Améstica",
    role: "Broker Inmobiliario",
    img: "/uploads/generated/exec-constanza-cutout.png",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "constanza@theliving.cl",
  },
  {
    id: "matias",
    name: "Matias Serrano",
    role: "Gerente de Marketing",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1288_xl_PDYJtafzqwTp3roGOZew20250729225804.png",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "matias@theliving.cl",
  },
  {
    id: "christian",
    name: "Christian Goldberger",
    role: "Gerente de Administración y Finanzas",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1280_xl_i1oeNieVhcN3Bhf0nRj020250729224803.png",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "christian@theliving.cl",
  },
  {
    id: "valeria",
    name: "Valeria Ortega",
    role: "Broker Inmobiliario",
    img: "/uploads/generated/exec-valeria-cutout.webp",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "valeria@theliving.cl",
  },
  {
    id: "tomas",
    name: "Tomas Ruz",
    role: "Broker Inmobiliario",
    img: "/uploads/generated/exec-tomas-cutout2.webp",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "tomas@theliving.cl",
  },
];

/**
 * Ejecutivo asignado (de demostración) a una propiedad sin corredor: rota por id.
 * Ids no numéricos o negativos se convierten a un índice válido.
 */
export function brokerFor(propId: number | string): Broker {
  const n = typeof propId === "number" ? propId : Number(propId);
  const i = isFinite(n) ? Math.abs(Math.trunc(n)) % BROKERS.length : 0;
  return BROKERS[i];
}

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1600&q=80",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1600&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&q=80",
  "https://images.unsplash.com/photo-1600607687644-aac4c3eac7f4?w=1600&q=80",
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1600&q=80",
  "https://images.unsplash.com/photo-1600573472550-8090b5e0745e?w=1600&q=80",
  "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1600&q=80",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1600&q=80",
  "https://images.unsplash.com/photo-1600563438938-a9a27216b4f5?w=1600&q=80",
  "https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1600&q=80",
];

export interface FeaturedAmenity {
  name: string;
  has: boolean;
}
export interface FeaturedDistance {
  icon: string;
  label: string;
  time: string;
}
export interface FeaturedProperty {
  id: number;
  title: string;
  subtitle: string;
  type: string;
  op: Operation;
  price: string;
  priceNum: number;
  priceCLP: string;
  beds: number;
  baths: number;
  areaCons: number;
  areaTerr: number;
  comuna: string;
  region: string;
  imgs: string[];
  desc: string;
  detalles: Record<string, string>;
  amenities: FeaturedAmenity[];
  distancias: FeaturedDistance[];
}

/** Propiedad de demostración (ficha de ejemplo del sitio anterior). */
export const FEATURED_PROPERTY: FeaturedProperty = {
  id: 5762,
  title: "Casa de Autor en Lo Barnechea",
  subtitle: "Lo Barnechea, Región Metropolitana",
  type: "Casa",
  op: "Venta",
  price: "UF 80.000",
  priceNum: 80000,
  priceCLP: "~CLP $3.080.000.000",
  beds: 8,
  baths: 6,
  areaCons: 686,
  areaTerr: 3359,
  comuna: "Lo Barnechea",
  region: "Reg. Metropolitana",
  imgs: HERO_IMAGES,
  desc: "Casa de gran envergadura emplazada en uno de los barrios más exclusivos de Lo Barnechea, con vistas privilegiadas a la cordillera. La propiedad fue concebida por un destacado arquitecto local privilegiando la conexión entre interior y exterior, con grandes ventanales hacia el jardín y terrazas en cada nivel principal. Incluye living, comedor, sala de estar, biblioteca, ocho dormitorios (siete en pisos superiores y uno de servicio), seis baños, cocina equipada con isla, despensa, sala de juegos, gimnasio y bodega. El terreno de 3.359 m² alberga jardines diseñados por paisajista, piscina temperada, quincho con horno de barro y dos accesos vehiculares con estacionamiento para seis autos. Ubicación segura, a minutos del Colegio San Benito, Clínica Alemana de Chicureo y centros comerciales del sector.",
  detalles: {
    "Año de construcción": "2014 (remodelada 2022)",
    "Rol de avalúo": "Por confirmar",
    Contribuciones: "UF 18 / trimestre (aprox.)",
    "Gastos comunes": "No aplica",
    Orientación: "Norte / Poniente",
    Pisos: "3 niveles + subterráneo",
    Estacionamientos: "6",
    Bodegas: "2",
  },
  amenities: [
    { name: "Piscina temperada", has: true },
    { name: "Quincho con horno", has: true },
    { name: "Jardín paisajista", has: true },
    { name: "Terrazas amplias", has: true },
    { name: "Calefacción central", has: true },
    { name: "Aire acondicionado", has: true },
    { name: "Alarma perimetral", has: true },
    { name: "Portería 24/7", has: true },
    { name: "Generador eléctrico", has: true },
    { name: "Domótica", has: true },
    { name: "Vista a cordillera", has: true },
    { name: "Sala de gimnasio", has: true },
    { name: "Cava de vinos", has: false },
    { name: "Ascensor interior", has: false },
  ],
  distancias: [
    { icon: "🏫", label: "Colegio San Benito", time: "2 min" },
    { icon: "🏥", label: "Clínica Alemana", time: "5 min" },
    { icon: "🛒", label: "Supermercado", time: "3 min" },
    { icon: "🏋️", label: "Sportlife", time: "4 min" },
    { icon: "🌳", label: "Parque San Carlos", time: "6 min" },
    { icon: "✈️", label: "Aeropuerto AMB", time: "35 min" },
  ],
};

export interface MapPin {
  /** Posición en % del ancho/alto del mapa ilustrativo. */
  x: number;
  y: number;
  label: string;
  primary?: boolean;
}

/** Pines del mapa ilustrativo de la ficha de demostración. */
export const MAP_PINS: readonly MapPin[] = [
  { x: 50, y: 50, label: "Propiedad", primary: true },
  { x: 30, y: 42, label: "Colegio" },
  { x: 62, y: 35, label: "Clínica" },
  { x: 55, y: 64, label: "Supermercado" },
  { x: 38, y: 62, label: "Gimnasio" },
];

/** Equivalente al antiguo window.PROPERTY_DATA. */
export const PROPERTY_DATA = { FEATURED_PROPERTY, BROKERS, brokerFor, MAP_PINS };
