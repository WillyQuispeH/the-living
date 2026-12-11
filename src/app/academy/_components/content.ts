// Textos y opciones de The Living Academy (legacy/Academy.html).

export type Ruta = "cero" | "corredor";

export const ACADEMY_CONFIG = {
  whatsappGroupUrl: "https://chat.whatsapp.com/K31nclywO5pHdBI705OxLd?s=sh&p=i&mlu=1",
  instagramUser: "theliving.cl",
  closeFriendsMessage: "Listo The Living!",
} as const;

/** Textos que cambian según el camino elegido (`data-cero` / `data-corredor` del original). */
export const RUTA_TEXT = {
  lead: {
    base: "Nuestro método de corretaje, paso a paso.",
    cero: "Aprende a ser corredor con nuestro método, de 0 a 100.",
    corredor: "Especialízate en propiedades de alto valor.",
  },
  eyebrow: {
    base: "Tu camino",
    cero: "Tu camino · Parto de cero",
    corredor: "Tu camino · Ya soy corredor",
  },
  title: {
    base: "El método completo, de 0 a 100",
    cero: "Aprendes todo, de 0 a 100",
    corredor: "Te especializas en alto valor",
  },
  stepsTitle: {
    base: "Los 8 pasos que aprendes",
    cero: "Los 8 pasos que aprendes",
    corredor: "Los 8 pasos, aplicados al alto valor",
  },
} as const;

export const rutaText = (key: keyof typeof RUTA_TEXT, ruta: Ruta | null) => RUTA_TEXT[key][ruta ?? "base"];

export const PICKS: { id: Ruta; kicker: string; title: string }[] = [
  { id: "cero", kicker: "Parto de cero", title: "Quiero aprender a ser corredor" },
  { id: "corredor", kicker: "Ya soy corredor", title: "Quiero especializarme en alto valor" },
];

export const SALTOS = [
  { icon: "◆", title: "Operaciones de alto valor", text: "Cada venta vale mucho más" },
  { icon: "↗", title: "Marca personal", text: "Que los propietarios te busquen" },
  { icon: "★", title: "Un sistema para escalar", text: "Más ventas, menos improvisación" },
];

export const METHOD_STEPS = [
  { title: "Captación", text: "Encontrar propiedades de alto valor" },
  { title: "Evaluación y precio", text: "Tasar y fijar el precio correcto" },
  { title: "Producción", text: "Fotos, video y presentación" },
  { title: "Marketing y marca", text: "Difusión, redes y tu marca" },
  { title: "Clientes y visitas", text: "Compradores calificados" },
  { title: "Negociación", text: "Ofertas y acuerdo" },
  { title: "Cierre y escritura", text: "Promesa, documentos y firma" },
  { title: "Postventa y referidos", text: "Cada venta trae la siguiente" },
];

export type QuestionName = "motivacion" | "experiencia" | "ciudad" | "inversion" | "presupuesto" | "canal";

export const QUESTIONS: { name: QuestionName; title: string; options: { value: string; label: string }[] }[] = [
  {
    name: "motivacion",
    title: "¿Qué es lo que más te motiva del corretaje?",
    options: [
      { value: "Generar ingresos sin techo", label: "Generar ingresos sin techo" },
      { value: "Independencia y horario propio", label: "Tener independencia y mi propio horario" },
      { value: "Cambiar de rubro", label: "Cambiarme de rubro y empezar algo nuevo" },
      { value: "Complementar lo que hago", label: "Sumar el corretaje a lo que ya hago" },
    ],
  },
  {
    name: "experiencia",
    title: "¿Tienes experiencia en ventas o corretaje?",
    options: [
      { value: "Ninguna", label: "Ninguna, parto desde cero" },
      { value: "Algo en ventas", label: "Algo de experiencia en ventas" },
      { value: "Sí, en propiedades", label: "Sí, ya trabajo en corretaje o propiedades" },
    ],
  },
  {
    name: "ciudad",
    title: "¿En qué ciudad o región de Chile estás?",
    options: [
      { value: "Santiago / Región Metropolitana", label: "Santiago / Región Metropolitana" },
      { value: "Valparaíso y alrededores", label: "Valparaíso y alrededores" },
      { value: "Concepción / Biobío", label: "Concepción / Biobío" },
      { value: "Otra región del país", label: "Otra región del país" },
    ],
  },
  {
    name: "inversion",
    title: "Cuando se abra la academia, ¿invertirías en tu formación?",
    options: [
      { value: "Sí, es prioridad", label: "Sí, es una prioridad para mí" },
      { value: "Sí, según el valor", label: "Sí, dependiendo del valor y lo que incluye" },
      { value: "No estoy segura", label: "Todavía no lo tengo claro" },
    ],
  },
  {
    name: "presupuesto",
    title:
      "¿Cuánto estarías dispuesto a invertir hoy para aprender todo lo necesario para ser corredor high ticket?",
    options: [
      { value: "US$3.000 en adelante", label: "US$3.000 o más — quiero la formación más completa" },
      { value: "US$2.000 a US$3.000", label: "Entre US$2.000 y US$3.000" },
      { value: "US$1.000 a US$2.000", label: "Entre US$1.000 y US$2.000" },
      { value: "US$500 a US$1.000", label: "Entre US$500 y US$1.000" },
    ],
  },
  {
    name: "canal",
    title: "¿Cómo nos encontraste?",
    options: [
      { value: "Instagram", label: "Instagram" },
      { value: "Referido de alguien", label: "Me lo recomendó alguien" },
      { value: "Google", label: "Google" },
      { value: "Sitio web The Living", label: "En el sitio web de The Living" },
      { value: "Otro", label: "Otro" },
    ],
  },
];

/** Valor de "experiencia" que se preselecciona al elegir "Ya soy corredor". */
export const EXPERIENCIA_CORREDOR = "Sí, en propiedades";
