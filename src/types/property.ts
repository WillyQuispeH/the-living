// Tipos del catálogo de propiedades (forma de src/data/catalog.json, que
// antes era window.CATALOG_DATA en legacy/catalog_data.js).

export type PropertyType = "Departamento" | "Casa" | "Sitio" | "Oficina" | "Parcela" | (string & {});
export type Operation = "Venta" | "Arriendo";

export interface PropertyAgent {
  name: string;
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
  storage: number | null;
  privados: number | null;
  floor: number | null;
  orientation: string | null;
  gastosComunes: string | null;
  year: number | null;
}

export interface Property {
  id: number;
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
  /** Claves de `facts` que se extrajeron del texto del aviso (no de campos estructurados). */
  fromText: (keyof PropertyFacts)[];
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
