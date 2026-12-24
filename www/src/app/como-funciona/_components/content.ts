// Contenido de "¿Cómo funciona?" (FLOWS y FAQS de legacy/js/ComoFunciona.js).
import { routes } from "@/lib/site";

export type FlowId = "comprar" | "arrendar" | "publicar";

export interface FlowStep {
  tag: string;
  title: string;
  desc: string;
  /** Mensaje prellenado: muestra el recuadro "Escríbenos por WhatsApp". */
  wa?: string;
}

export const FLOW_TABS: { id: FlowId; label: string; dot: string; cta: { label: string; href: string } }[] = [
  {
    id: "comprar",
    label: "Quiero comprar",
    dot: "bg-ivory",
    cta: { label: "Ver propiedades disponibles", href: routes.catalogo },
  },
  {
    id: "arrendar",
    label: "Quiero arrendar",
    dot: "bg-[#050504]",
    cta: { label: "Ver propiedades en arriendo", href: `${routes.catalogo}?operacion=arriendo` },
  },
  {
    id: "publicar",
    label: "Quiero publicar mi propiedad",
    dot: "bg-[#2a3d5c]",
    cta: { label: "Publicar mi propiedad →", href: routes.ofrece },
  },
];

export const FLOWS: Record<FlowId, FlowStep[]> = {
  comprar: [
    {
      tag: "Conversamos",
      title: "Hablas directo con tu ejecutivo",
      desc: "Te comunicas directamente con un ejecutivo de The Living y le cuentas qué necesitas: zona, tipo de propiedad, presupuesto y estilo de vida.",
    },
    {
      tag: "Buscamos",
      title: "Tu ejecutivo busca por ti",
      desc: "Tu ejecutivo recorre el mercado completo, incluidas propiedades que no están publicadas, y te presenta solo las que realmente calzan con lo que buscas.",
    },
    {
      tag: "Visitamos",
      title: "Agendamos las visitas",
      desc: "Coordinamos cada visita y te acompañamos en ellas, para que compares las opciones con información clara.",
    },
    {
      tag: "Negociamos",
      title: "Negociación y carta de oferta",
      desc: "Cuando eliges tu propiedad, preparamos la carta de oferta y negociamos por ti para conseguir las mejores condiciones.",
    },
    {
      tag: "Te acompañamos",
      title: "Acompañamiento completo hasta la entrega",
      desc: "Estamos contigo en cada paso, con abogados, notaría y banco, hasta que recibes las llaves de tu nueva propiedad.",
    },
  ],
  arrendar: [
    {
      tag: "Conversamos",
      title: "Hablas con tu ejecutivo a cargo",
      desc: "Te comunicas con nosotros y tu ejecutivo a cargo conversa contigo sobre lo que buscas: zona, presupuesto mensual, mascotas, estacionamientos y lo que sea importante para ti.",
    },
    {
      tag: "Buscamos",
      title: "Tu ejecutivo busca por ti",
      desc: "Te presentamos las propiedades que calzan con lo que necesitas, incluidas las que manejamos directamente y no están en portales públicos.",
    },
    {
      tag: "Visitamos",
      title: "Agendamos las visitas",
      desc: "Coordinamos cada visita y te acompañamos, para que compares con calma y elijas con seguridad.",
    },
    {
      tag: "Negociamos",
      title: "Negociación y oferta",
      desc: "Presentamos tu oferta al propietario, negociamos las condiciones y revisamos el contrato contigo para que entiendas cada cláusula.",
    },
    {
      tag: "Te acompañamos",
      title: "Acompañamiento completo hasta la entrega",
      desc: "Gestionamos contrato y garantía, y te acompañamos hasta la entrega de la propiedad, con todo documentado y protegido.",
    },
  ],
  publicar: [
    {
      tag: "Contactas",
      title: "Escríbenos por WhatsApp",
      desc: "Nos contactas por WhatsApp y te asignamos un ejecutivo a cargo de tu propiedad, que te acompañará durante todo el proceso.",
      wa: "Hola, quiero publicar mi propiedad con The Living.",
    },
    {
      tag: "Evaluamos",
      title: "Captación y evaluación de precio",
      desc: "Tu ejecutivo visita tu propiedad, analiza el mercado de la zona y propiedades comparables, y te entrega un rango de precio realista — no inflado para captarte.",
    },
    {
      tag: "Publicamos",
      title: "Fotos, video profesional y publicación",
      desc: "Hacemos la sesión de fotos y video profesional, redactamos el aviso y publicamos tu propiedad en portales, redes sociales y nuestra base de clientes. Desde ahí, forma parte de nuestra cartera.",
    },
    {
      tag: "Visitas",
      title: "Coordinamos cada visita",
      desc: "Filtramos a los interesados, agendamos y acompañamos cada visita, y te contamos cómo le fue a cada visitante.",
    },
    {
      tag: "Cerramos",
      title: "Negociación y cierre",
      desc: "Mediamos la oferta y gestionamos contrato, garantía y notaría. Solo cobramos comisión cuando la operación se cierra con éxito.",
    },
  ],
};

export interface FaqItem {
  q: string;
  /** Respuesta en texto plano (también va al JSON-LD FAQPage). */
  a: string;
  /** Muestra el detalle de comisiones (tarjetas Venta / Arriendo) en lugar del texto. */
  comision?: boolean;
}

export interface FaqCategory {
  id: "buyers" | "owners";
  title: string;
  items: FaqItem[];
}

export const FAQS: FaqCategory[] = [
  {
    id: "buyers",
    title: "Compradores y arrendatarios",
    items: [
      {
        q: "¿Cuánto cobran de comisión?",
        a: "Solo cobramos comisión si la operación se cierra con éxito. En una venta es el 2% del precio total más IVA, y lo pagan el vendedor y el comprador (2% + IVA cada uno). En un arriendo es el 50% de un mes de arriendo más IVA, y lo pagan el propietario y el arrendatario (50% + IVA cada uno).",
        comision: true,
      },
      {
        q: "¿Puedo visitar una propiedad sin compromiso?",
        a: "Sí, absolutamente. Las visitas son gratuitas y sin compromiso. Puedes ver todas las propiedades que quieras antes de tomar cualquier decisión.",
      },
      {
        q: "¿Trabajan con crédito hipotecario?",
        a: "Sí. Te orientamos en el proceso y tenemos contacto directo con ejecutivos hipotecarios de los principales bancos para agilizar tu preaprobación.",
      },
      {
        q: "¿Qué pasa si encontré la propiedad por mi cuenta pero quiero que me ayuden a negociar?",
        a: "Podemos asesorarte en la negociación y revisión de documentos. Contáctanos y evaluamos cómo podemos ayudarte en tu situación específica.",
      },
      {
        q: "¿Cuánto demora arrendar una propiedad?",
        a: "Depende de la propiedad y de los plazos de ambas partes. Tu ejecutivo coordina las visitas, el contrato y la entrega de llaves para que todo avance sin demoras.",
      },
    ],
  },
  {
    id: "owners",
    title: "Propietarios",
    items: [
      {
        q: "¿Cuánto cobran por publicar mi propiedad?",
        a: "Nada. Publicar tu propiedad con nosotros es completamente gratis: la fotografía profesional, el video, la redacción del aviso y la publicación en portales y redes no tienen ningún costo.",
      },
      {
        q: "¿Cuánto vale mi propiedad?",
        a: "Te ofrecemos una evaluación gratuita de precio y mercado, sin compromiso. Analizamos el mercado actual de tu zona, propiedades comparables y condiciones de tu inmueble para entregarte un rango de precio real y fundamentado.",
      },
      {
        q: "¿Qué incluye el servicio de publicación?",
        a: "Fotografía profesional, video profesional, contenido para redes sociales, publicación en Portal Inmobiliario, en nuestro sitio web y en todas nuestras redes sociales, y difusión a nuestra base de clientes activos. Coordinamos todas las visitas y te mantenemos informado de cada interacción.",
      },
      {
        q: "¿Cuánto demora vender una propiedad?",
        a: "Depende del precio, la condición y la zona de la propiedad. En la evaluación, tu ejecutivo te da una estimación pensada para tu caso.",
      },
      {
        q: "¿Puedo publicar con The Living si ya la tengo publicada en otro portal?",
        a: "Sí, no requerimos exclusividad. Sin embargo, trabajamos mejor cuando podemos coordinar la estrategia completa de marketing y precios.",
      },
      {
        q: "¿Qué pasa si quiero arrendar pero después decido vender?",
        a: "Sin problema. Adaptamos la estrategia según tus necesidades en cualquier momento del proceso.",
      },
    ],
  },
];
