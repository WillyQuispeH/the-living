// Perfiles del equipo (antes la constante BROKERS de legacy/js/Ejecutivos.js).
// Datos propios de esta página: bio, enfoque, indicadores y medios del retrato.
// El listado básico compartido (contacto + foto recortada) sigue en src/data/brokers.ts.

export interface FocusItem {
  icon: string;
  title: string;
  desc: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  /** Retrato fijo 4:5 (también es el póster del video). Vacío = inicial del nombre. */
  img: string;
  /** Retrato animado. Si el navegador bloquea la reproducción automática se usa `<video>-anim.webp`. */
  portraitVideo?: string;
  phone: string;
  whatsapp: string;
  email: string;
  tagline: string;
  historia: string[];
  comunas: string[];
  focus: FocusItem[];
  /** true = muestra "Propiedades del Portafolio" (y los indicadores de la firma). */
  portfolio: boolean;
  /** Sólo propiedades en venta en su portafolio. */
  soloVenta?: boolean;
  ufTransadas?: number;
  anosTrayectoria?: number;
  propiedadesGestionadas?: number;
  clientesAnio?: number;
  /** Años de experiencia como texto (perfiles de gestión). */
  anos?: string;
  anosLabel?: string;
}

export const TEAM: readonly TeamMember[] = [
  {
    id: "anibal",
    name: "Aníbal Cortés",
    role: "CEO",
    img: "/uploads/generated/exec-anibal.webp",
    portraitVideo: "/uploads/generated/exec-anibal.mp4",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "anibal@theliving.cl",
    tagline: "Liderazgo, visión comercial y un amplio conocimiento del mercado inmobiliario chileno.",
    historia: [
      "Aníbal Cortés es el CEO de The Living Co. Destaca por su capacidad de liderazgo, sus dotes comerciales y de negociación, y su amplio conocimiento del mercado inmobiliario.",
      "Fue Gerente de Brokerage Services en CBRE Chile, donde formó el equipo más grande y robusto del país y desarrolló las áreas Industrial, Retail, Oficinas y desarrollo de terrenos. Durante esa etapa integró los equipos que lideraron las mayores transacciones del país, con más de 1.100 millones en activos.",
      "Inició su carrera en Procasa, una importante corredora de propiedades local, donde contribuyó a ampliar la red en todo el país y a posicionar a la empresa entre las 10 principales.",
    ],
    comunas: ["Información próximamente"],
    focus: [
      {
        icon: "⬢",
        title: "Dirección General",
        desc: "Conducción de la firma y de su crecimiento estratégico.",
      },
      {
        icon: "◆",
        title: "Negociación",
        desc: "Experiencia en las mayores transacciones del mercado chileno.",
      },
      {
        icon: "◉",
        title: "Liderazgo de Equipos",
        desc: "Formación y dirección de equipos comerciales de alto desempeño.",
      },
      {
        icon: "⬟",
        title: "Conocimiento de Mercado",
        desc: "Trayectoria en oficinas, industrial, retail, terrenos y residencial.",
      },
    ],
    portfolio: false,
  },
  {
    id: "francisca",
    ufTransadas: 800000,
    anosTrayectoria: 4,
    propiedadesGestionadas: 350,
    clientesAnio: 150,
    name: "Francisca Zenteno",
    role: "Broker Inmobiliario",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1285_xl_kkEiWo2vgM8ThslHY4LI20250729225536.png",
    portraitVideo: "/uploads/generated/exec-francisca.mp4",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "Francisca@theliving.cl",
    tagline:
      "Trabaja con la convicción de que cada propiedad premium merece el mismo cuidado editorial con que fue concebida.",
    historia: [
      "Soy socia de The Living Propiedades y he desafiado los paradigmas del corretaje inmobiliario tradicional en Chile. Con una visión disruptiva, he desarrollado una nueva forma de vender propiedades, fusionando estrategia comercial, marketing y marca personal.",
      "Mi capacidad para romper esquemas me ha posicionado como una referente de la nueva generación de brokers inmobiliarios. Más que vender propiedades, busco transformar la manera de conectar con los clientes y generar oportunidades de negocio.",
      "Mi sello: hackear el sistema inmobiliario, demostrando que para obtener resultados extraordinarios hay que atreverse a hacer las cosas diferente.",
    ],
    comunas: ["Las Condes", "Vitacura", "Lo Barnechea", "Chicureo", "Zapallar"],
    focus: [
      {
        icon: "⬢",
        title: "Propiedades Premium",
        desc: "Casas y departamentos sobre UF 20.000 en el sector oriente.",
      },
      {
        icon: "◆",
        title: "Asesoría Integral",
        desc: "Acompañamiento completo desde la evaluación de precio hasta la escritura.",
      },
      {
        icon: "◉",
        title: "Portafolio Boutique",
        desc: "Cartera curada de propiedades con exclusividad y discreción.",
      },
      {
        icon: "⬟",
        title: "Patrimonio & Inversión",
        desc: "Estrategia para clientes de alto patrimonio y family offices.",
      },
    ],
    portfolio: true,
  },
  {
    id: "constanza",
    ufTransadas: 150000,
    anosTrayectoria: 4,
    propiedadesGestionadas: 200,
    name: "Constanza Améstica",
    role: "Broker Inmobiliario",
    img: "/uploads/generated/exec-constanza.webp",
    portraitVideo: "/uploads/generated/exec-constanza.mp4",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "constanza@theliving.cl",
    tagline: "Asesoría cercana, personalizada y transparente durante todo el proceso.",
    historia: [
      "Soy Constanza Améstica, broker inmobiliaria con cuatro años de experiencia en el rubro. Me especializo en propiedades residenciales del sector oriente de Santiago, principalmente en las comunas de Vitacura, Las Condes, Lo Barnechea, Providencia y Colina.",
      "Trabajo tanto en la venta como en el arriendo de casas y departamentos, entregando una asesoría cercana, personalizada y transparente durante todo el proceso.",
      "Mi objetivo es comprender las necesidades de cada cliente, acompañarlo en cada etapa y ayudarlo a tomar la mejor decisión inmobiliaria.",
    ],
    comunas: ["Vitacura", "Las Condes", "Lo Barnechea", "Providencia", "Colina"],
    focus: [
      {
        icon: "⬢",
        title: "Residencial Sector Oriente",
        desc: "Casas y departamentos en el sector oriente de Santiago.",
      },
      { icon: "◆", title: "Venta", desc: "Venta de casas y departamentos." },
      {
        icon: "◉",
        title: "Arriendo",
        desc: "Arriendo de casas y departamentos.",
      },
      {
        icon: "⬟",
        title: "Asesoría Personalizada",
        desc: "Acompañamiento cercano y transparente en cada etapa.",
      },
    ],
    portfolio: true,
  },
  {
    id: "matias",
    anos: "+4",
    name: "Matias Serrano",
    role: "Gerente de Marketing",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1288_xl_PDYJtafzqwTp3roGOZew20250729225804.png",
    portraitVideo: "/uploads/generated/exec-matias.mp4",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "matias@theliving.cl",
    tagline: "Lidera la estrategia de marca y presentación editorial del portafolio de The Living Co.",
    historia: [
      "Matías está a cargo del área de marketing de The Living Co., definiendo cómo se comunican y presentan las propiedades de la firma.",
      "Su trabajo cruza la dirección de arte, la producción fotográfica y la estrategia digital para sostener un estándar editorial coherente en cada operación.",
    ],
    comunas: ["Información próximamente"],
    focus: [
      {
        icon: "⬢",
        title: "Dirección de Marca",
        desc: "Identidad visual y narrativa de la firma.",
      },
      {
        icon: "◆",
        title: "Presentación Editorial",
        desc: "Fotografía, copy y puesta en escena de cada propiedad.",
      },
      {
        icon: "◉",
        title: "Estrategia Digital",
        desc: "Canales, campañas y presencia online.",
      },
      {
        icon: "⬟",
        title: "Alianzas",
        desc: "Colaboraciones con medios, estudios y marcas aliadas.",
      },
    ],
    portfolio: false,
  },
  {
    id: "christian",
    anos: "21",
    name: "Christian Goldberger",
    role: "Gerente de Administración y Finanzas",
    img: "https://demoazimg.prop360.cl/theliving/img/usuarios/1280_xl_i1oeNieVhcN3Bhf0nRj020250729224803.png",
    portraitVideo: "/uploads/generated/exec-christian.mp4",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "christian@theliving.cl",
    tagline: "Un profesional metódico y analítico, con experiencia en negociación y en el liderazgo de equipos.",
    historia: [
      "Christian Goldberger es el Gerente de Administración y Finanzas de The Living Co. Sobresale por ser un profesional metódico y analítico, con habilidades en negociación y en el liderazgo y desarrollo de equipos de trabajo.",
      "Fue responsable de la comercialización de terrenos para desarrollo en CBRE y Gerente General de la filial de Paz Corp dedicada al negocio de proyectos Multifamily.",
      "Inició su carrera como Subgerente General en NAI Sarrá, donde tuvo un rol activo en el crecimiento de la empresa y en su incorporación a la red NAI Global.",
    ],
    comunas: ["Información próximamente"],
    focus: [
      {
        icon: "⬢",
        title: "Finanzas y Contabilidad",
        desc: "Gestión financiera y contable de la firma.",
      },
      {
        icon: "◆",
        title: "Análisis",
        desc: "Un enfoque metódico y analítico en cada decisión.",
      },
      {
        icon: "◉",
        title: "Negociación",
        desc: "Experiencia en terrenos para desarrollo y proyectos Multifamily.",
      },
      {
        icon: "⬟",
        title: "Liderazgo de Equipos",
        desc: "Formación y desarrollo de equipos de trabajo.",
      },
    ],
    portfolio: false,
  },
  {
    id: "valeria",
    ufTransadas: 100000,
    anosTrayectoria: 2,
    propiedadesGestionadas: 120,
    clientesAnio: 300,
    name: "Valeria Ortega",
    role: "Broker Inmobiliario",
    img: "/uploads/generated/exec-valeria.webp",
    portraitVideo: "/uploads/generated/exec-valeria.mp4",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "valeria@theliving.cl",
    tagline: "Atención cercana, personalizada y orientada a resultados, con una mirada comercial y estratégica.",
    historia: [
      "Desde junio de 2025 formo parte de The Living, donde me especializo en la comercialización de propiedades en Lo Barnechea, Vitacura, Las Condes y Providencia, principalmente en un rango de 8.000 a 25.000 UF.",
      "Mi experiencia se concentra tanto en ventas como en arriendos, trabajando principalmente con propiedades residenciales y acompañando a los clientes durante todo el proceso, desde la evaluación y comercialización de la propiedad hasta la negociación y el cierre.",
      "Me caracteriza una atención cercana, personalizada y orientada a resultados, buscando comprender las necesidades de cada cliente para entregar una asesoría transparente y estratégica.",
      "Mi experiencia previa en ventas, marketing y gestión comercial complementa mi trabajo como broker, permitiéndome aportar una mirada comercial y estratégica a la promoción y posicionamiento de cada propiedad.",
    ],
    comunas: ["Lo Barnechea", "Vitacura", "Las Condes", "Providencia"],
    focus: [
      {
        icon: "⬢",
        title: "Residencial",
        desc: "Toma propiedades residenciales, principalmente entre 8.000 y 25.000 UF.",
      },
      {
        icon: "◆",
        title: "Ventas y Arriendos",
        desc: "Experiencia en ambos tipos de operación.",
      },
      {
        icon: "◉",
        title: "Proceso Completo",
        desc: "Desde la evaluación de la propiedad hasta la negociación y el cierre.",
      },
      {
        icon: "⬟",
        title: "Mirada Comercial",
        desc: "Experiencia en ventas, marketing y gestión comercial aplicada a cada propiedad.",
      },
    ],
    portfolio: true,
  },
  {
    id: "tomas",
    soloVenta: true,
    ufTransadas: 800000,
    anosTrayectoria: 7,
    name: "Tomas Ruz",
    role: "Broker Inmobiliario",
    img: "/uploads/generated/exec-tomas.webp",
    portraitVideo: "/uploads/generated/exec-tomas.mp4",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "tomas@theliving.cl",
    tagline: "Gestiona operaciones residenciales con comunicación clara y seguimiento constante.",
    historia: [
      "Tomas es broker inmobiliario de The Living Co., donde lleva adelante operaciones de compraventa.",
      "Trabaja de cerca con cada cliente para encontrar la propiedad adecuada y acompañarlo hasta el cierre.",
    ],
    comunas: ["Vitacura", "Las Condes", "Lo Barnechea"],
    focus: [
      {
        icon: "⬢",
        title: "Residencial",
        desc: "Casas y departamentos para familias y ejecutivos.",
      },
      {
        icon: "◆",
        title: "Compra y Venta",
        desc: "Gestión completa de la operación, de la evaluación a la escritura.",
      },
      {
        icon: "◉",
        title: "Negociación",
        desc: "Acompañamiento en la negociación hasta el cierre de la venta.",
      },
      {
        icon: "⬟",
        title: "Seguimiento Detallado",
        desc: "Acompañamiento continuo en cada etapa del proceso.",
      },
    ],
    portfolio: true,
  },
  {
    id: "ainara",
    anos: "+8",
    anosLabel: "Años liderando equipos comerciales",
    name: "Ainara Fuentes",
    role: "Coordinadora Comercial",
    img: "",
    phone: "+56 9 3260 8338",
    whatsapp: "56932608338",
    email: "ina.fuentes@theliving.cl",
    tagline: "Coordina cada operación para que todo avance a tiempo y sin sorpresas.",
    historia: [
      "Ainara integra el equipo de The Living Co. como Coordinadora Comercial, conectando a clientes, brokers y propietarios en cada etapa de la operación.",
      "Su trabajo se centra en la organización, el seguimiento y la comunicación clara, para que cada compraventa y arriendo avance de forma ordenada.",
    ],
    comunas: ["Información próximamente"],
    focus: [
      {
        icon: "⬢",
        title: "Coordinación",
        desc: "Agenda de visitas, documentos y plazos de cada operación.",
      },
      {
        icon: "◆",
        title: "Atención al Cliente",
        desc: "Primer contacto y seguimiento cercano con cada cliente.",
      },
      {
        icon: "◉",
        title: "Apoyo Comercial",
        desc: "Soporte al equipo de brokers en toda la gestión.",
      },
      {
        icon: "⬟",
        title: "Seguimiento",
        desc: "Control ordenado de cada etapa hasta el cierre.",
      },
    ],
    portfolio: false,
  },
];

export const TEAM_IDS: readonly string[] = TEAM.map((m) => m.id);

export interface FirmStat {
  n: string;
  label: string;
}

export const FIRM_STATS: readonly FirmStat[] = [
  { n: "+500", label: "Propiedades Gestionadas" },
  { n: "15+", label: "Años de Experiencia" },
  { n: "+120", label: "Clientes al año" },
];

/** Indicadores que muestra cada perfil (misma lógica del sitio anterior). */
export function statsFor(m: TeamMember): {
  stats: FirmStat[];
  personal: boolean;
} {
  const personal = typeof m.propiedadesGestionadas === "number" || typeof m.clientesAnio === "number";
  const base = m.portfolio ? FIRM_STATS : FIRM_STATS.filter((s) => s.label === "Años de Experiencia");
  const stats = base
    .map((s): FirmStat => {
      if (s.label === "Propiedades Gestionadas" && typeof m.propiedadesGestionadas === "number")
        return { ...s, n: `+${thousands(m.propiedadesGestionadas)}` };
      if (s.label === "Clientes al año" && typeof m.clientesAnio === "number")
        return { ...s, n: `+${thousands(m.clientesAnio)}` };
      if (s.label === "Años de Experiencia" && typeof m.anosTrayectoria === "number")
        return { ...s, n: `+${m.anosTrayectoria}` };
      if (s.label === "Años de Experiencia" && m.anos) return { ...s, n: m.anos, label: m.anosLabel ?? s.label };
      return s;
    })
    .filter((s) => !(personal && s.label === "Clientes al año" && typeof m.clientesAnio !== "number"));
  return { stats, personal };
}

/** Separador de miles chileno, igual en servidor y navegador (sin depender de ICU). */
export const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
