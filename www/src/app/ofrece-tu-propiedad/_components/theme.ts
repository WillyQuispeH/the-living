// Zona que cambia de color según la operación (legacy .op-zone / .t-vender / .t-arrendar).
// Las variables --z-* se definen en el contenedor y las usan todas las secciones de la zona.

export type Operacion = "Vender" | "Arrendar";

/** Variables comunes (fondo marfil uniforme en ambas operaciones). */
export const ZONE_VARS =
  "[--z-bg:#f7f5f1] [--z-bg2:#efebe3] [--z-fg:#141412] [--z-text:#3a3a36] [--z-muted:#6b6a64] [--z-accent:#8a6a2f] [--z-line:rgba(20,20,18,0.12)] [--z-line-strong:rgba(20,20,18,0.28)] [--z-card:#ffffff] [--z-field:#ffffff] [--z-field-line:rgba(20,20,18,0.22)] [--z-chip:rgba(138,106,47,0.08)] [--z-err:#b3261e]";

/** Botones y números: carbón al vender, dorado al arrendar. */
export const ZONE_THEME: Record<Operacion, string> = {
  Vender: "[--z-btn-bg:#141412] [--z-btn-fg:#f7f5f1] [--z-step-fg:#c9a96e]",
  Arrendar: "[--z-btn-bg:#c9a96e] [--z-btn-fg:#141412] [--z-step-fg:#141412]",
};

const EASE = "ease-[cubic-bezier(0.25,0.46,0.45,0.94)]";

/** .btn (sin color de borde ni relleno: los agrega cada variante). */
export const BTN = `inline-flex items-center justify-center gap-2.5 border font-sans text-[12.5px] font-semibold tracking-[0.14em] uppercase transition-all duration-[250ms] ${EASE} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2`;
/** .btn-zone */
export const BTN_ZONE =
  "px-[34px] py-[17px] border-(--z-btn-bg) bg-(--z-btn-bg) text-(--z-btn-fg) focus-visible:outline-(--z-accent) hover:border-(--z-fg) hover:bg-transparent hover:text-(--z-fg)";
/** .btn-zone-outline */
export const BTN_ZONE_OUTLINE =
  "px-[34px] py-[17px] focus-visible:outline-(--z-accent) border-(--z-line-strong) bg-transparent text-(--z-fg) hover:border-(--z-fg)";

/** .zone-title (h1/h2 de la zona), sin tamaño: 54px máx. en secciones, 64px en la portada. */
export const ZONE_TITLE = "font-display leading-[1.1] font-medium tracking-[-0.01em]";
/** .zone-sub */
export const ZONE_SUB = "text-[17px] leading-[1.65] font-normal";
/** .eyebrow de las páginas de esta zona. */
export const EYEBROW = "mb-[18px] text-xs font-bold tracking-[0.2em] uppercase";
