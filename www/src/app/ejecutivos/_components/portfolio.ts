// Cartera de cada ejecutivo (antes: ConvectaAPI.loadCatalogData() + filtro por
// nombre del corredor dentro de BrokerProfile). Puro: sirve en servidor y cliente.
import type { Property } from "@/types/property";
import type { TeamMember } from "./team";

/** Máximo de propiedades que muestra el perfil. */
export const PORTFOLIO_MAX = 6;

/** Lo mínimo que necesita la tarjeta del portafolio. */
export interface PortfolioCard {
  id: number;
  title: string;
  subtitle: string;
  type: string;
  op: string;
  price: string;
  tag: string | null;
  beds: number | null;
  baths: number | null;
  img: string;
}

export interface Portfolio {
  /** Hasta PORTFOLIO_MAX tarjetas. */
  items: PortfolioCard[];
  /** Total de propiedades a cargo del ejecutivo. */
  total: number;
}

const norm = (t: string | null | undefined) =>
  String(t ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

/** Nombre + primer apellido, sin tildes (así se cruzaba el corredor de cada aviso). */
const personKey = (t: string | null | undefined) => norm(t).split(/\s+/).slice(0, 2).join(" ");

const isSale = (e: Property) => (e.ops?.length ? e.ops : [e.op]).includes("Venta");

const toCard = (e: Property): PortfolioCard => ({
  id: e.id,
  title: e.title,
  subtitle: e.sector || e.comuna || e.subtitle,
  type: String(e.type),
  op: e.op,
  price: e.price,
  tag: e.tag,
  beds: e.beds,
  baths: e.baths,
  img: e.imgs[0],
});

/** Propiedades con foto a cargo del ejecutivo: primero las en venta, luego por precio. */
export function portfolioFor(member: TeamMember, list: readonly Property[]): Portfolio {
  if (!member.portfolio) return { items: [], total: 0 };
  const mine = personKey(member.name);
  const own = list
    .filter((e) => e.agent && personKey(e.agent.name) === mine && e.imgs?.length && (!member.soloVenta || isSale(e)))
    .sort((a, b) => Number(isSale(b)) - Number(isSale(a)) || (b.priceNum || 0) - (a.priceNum || 0));
  return { items: own.slice(0, PORTFOLIO_MAX).map(toCard), total: own.length };
}
