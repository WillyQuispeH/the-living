// Íconos propios del buscador (legacy/js/index.js `Icon` y advanced-filters.js).
// Los que coinciden con components/ui/Icons se importan desde allí.
import type { SVGProps } from "react";

type P = Omit<SVGProps<SVGSVGElement>, "children"> & { size?: number };

const base = (size: number, strokeWidth: number | string, rest: Omit<P, "size">): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  focusable: false,
  ...rest,
  className: ["shrink-0", rest.className].filter(Boolean).join(" "),
});

/** Casa (campo "Tipo"). Distinta de `Home` de ui/Icons. */
export function HouseIcon({ size = 16, ...rest }: P) {
  return (
    <svg {...base(size, 1.4, rest)}>
      <path d="M3 11.5 12 4l9 7.5" />
      <path d="M5 10v9a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1v-9" />
    </svg>
  );
}

/** Mapa plegado (botón "Ver mapa"). */
export function FoldedMapIcon({ size = 13, ...rest }: P) {
  return (
    <svg {...base(size, 1.5, rest)}>
      <polygon points="1 6 9 3 15 6 23 3 23 18 15 21 9 18 1 21" />
      <line x1="9" y1="3" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="21" />
    </svg>
  );
}

/** Deslizadores (botón "Filtros avanzados"). */
export function SlidersIcon({ size = 14, ...rest }: P) {
  return (
    <svg {...base(size, 1.5, rest)}>
      <line x1="3" y1="6" x2="14" y2="6" />
      <line x1="18" y1="6" x2="21" y2="6" />
      <circle cx="16" cy="6" r="2" />
      <line x1="3" y1="12" x2="6" y2="12" />
      <line x1="10" y1="12" x2="21" y2="12" />
      <circle cx="8" cy="12" r="2" />
      <line x1="3" y1="18" x2="14" y2="18" />
      <line x1="18" y1="18" x2="21" y2="18" />
      <circle cx="16" cy="18" r="2" />
    </svg>
  );
}

/** Cruz delgada (limpiar / cerrar). */
export function XIcon({ size = 11, strokeWidth = 2, ...rest }: P) {
  return (
    <svg {...base(size, strokeWidth, rest)}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/** Rosa de los vientos decorativa (sección "Orientación" del modal). */
export function WindRose() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 28 28"
      fill="none"
      stroke="var(--color-gold)"
      strokeWidth="1"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
      className="opacity-55"
    >
      <circle cx="14" cy="14" r="10" />
      <path d="M14 4 L14 24 M4 14 L24 14" />
      <path d="M14 14 L14 7 L17 10 Z" fill="var(--color-gold)" stroke="none" />
    </svg>
  );
}
