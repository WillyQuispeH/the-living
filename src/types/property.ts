// Tipos del catálogo de propiedades (forma de src/data/catalog.json, que
// antes era window.CATALOG_DATA en legacy/catalog_data.js).

export type PropertyType = "Departamento" | "Casa" | "Sitio" | "Oficina" | "Parcela" | (string & {});
export type Operation = "Venta" | "Arriendo";

export interface PropertyAgent {
  name: string;
  /** Foto del corredor (algunas entradas antiguas no la traen). */
  img: string | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
}

export interface PropertyAreas {
  util: number | null;
  total: number | null;
  cons: number | null;
  terr: number | null;
}

export interface PropertyFacts {
  parking: number | null;
  /** Cantidad de bodegas, o `true` si sólo se sabe que tiene bodega. */
  storage: number | boolean | null;
  privados: number | null;
  floor: number | null;
  orientation: string | null;
  gastosComunes: string | null;
  year: number | null;
}

/** Claves que pueden venir del texto del aviso (ver extractFacts). */
export type FactKey =
  | keyof PropertyFacts
  | "beds"
  | "baths"
  | "areaUtil"
  | "areaTotal"
  | "areaCons"
  | "areaTerr";

export interface Property {
  /**
   * Id público (ruta /propiedad/:id). Es el código de Asset cuando es numérico;
   * si Asset llegara a usar un código con letras, se usa un número negativo
   * estable derivado del código (ver asset-api.ts) y el código va en `code`.
   */
  id: number;
  /** Código de Asset (sólo en fichas sincronizadas en vivo). */
  code?: string;
  /** Id antiguo de Convecta, para enlaces y favoritos ya guardados. */
  legacyId?: number | string;
  /** Título del aviso en Asset, sin numeración de calles. */
  headline?: string | null;
  /** Fecha de última modificación en Asset (ISO). */
  updated?: string | null;
  /** Sólo se conoce el resumen del listado de Asset: falta pedir la ficha completa. */
  partial?: boolean;
  /** «Departamento con jardín», si algún día lo trae la API (ver isGardenApt). */
  gardenApt?: boolean;
  title: string;
  subtitle: string;
  type: PropertyType;
  /** Operación principal mostrada en la tarjeta. */
  op: Operation;
  /** Todas las operaciones disponibles (una propiedad puede venderse y arrendarse). */
  ops: Operation[];
  /** Precio formateado, p. ej. "UF 13.990". */
  price: string;
  priceNum: number;
  currency: string;
  curr: string;
  priceCLP: string;
  priceRent?: string;
  priceRentNum?: number;
  currencyRent?: string;
  beds: number | null;
  baths: number | null;
  areaCons: number | null;
  areaTerr: number | null;
  areas: PropertyAreas;
  facts: PropertyFacts;
  /** Datos que se extrajeron del texto del aviso (no de campos estructurados). */
  fromText: FactKey[];
  /** Id de YouTube. */
  video: string | null;
  videoVertical?: boolean;
  comuna: string;
  region: string;
  sector: string;
  sectorId?: string;
  /** Coordenadas ya desplazadas por privacidad (ver lib/properties/geo.ts). */
  lat: number | null;
  lng: number | null;
  geoRef?: boolean;
  imgs: string[];
  agent: PropertyAgent | null;
  amenities: string[];
  detalles: Record<string, string>;
  desc: string;
  tag: string | null;
}

/** Lo que se guarda en favoritos (localStorage `theliving_favoritos`). */
export type FavoriteProperty = Pick<Property, "id"> &
  Partial<Omit<Property, "id">> & {
    /** Algunas páginas antiguas guardaban `img` en vez de `imgs`. */
    img?: string;
    fechaGuardado?: string;
  };

export interface Broker {
  id: string;
  name: string;
  role: string;
  img: string;
  phone: string;
  whatsapp: string;
  email: string;
}
