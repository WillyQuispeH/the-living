// Iconos SVG del sitio anterior (legacy/site-header.js, site-shell.js, favorites.js y
// los íconos de legacy/js/index.js). Componentes de servidor: sin estado.
import type { SVGProps } from "react";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  /** Ancho y alto en px (por defecto, el del original). */
  size?: number;
};

type StrokeOpts = { strokeWidth?: number | string; defaultSize: number };

function strokeProps({ size, strokeWidth, ...rest }: IconProps, opts: StrokeOpts): SVGProps<SVGSVGElement> {
  const s = size ?? opts.defaultSize;
  return {
    width: s,
    height: s,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: strokeWidth ?? opts.strokeWidth ?? 1.6,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
    focusable: false,
    ...rest,
    className: ["shrink-0", rest.className].filter(Boolean).join(" "),
  };
}

function fillProps({ size, ...rest }: IconProps, defaultSize: number): SVGProps<SVGSVGElement> {
  const s = size ?? defaultSize;
  return {
    width: s,
    height: s,
    viewBox: "0 0 24 24",
    fill: "currentColor",
    "aria-hidden": true,
    focusable: false,
    ...rest,
    className: ["shrink-0", rest.className].filter(Boolean).join(" "),
  };
}

const HEART_PATH =
  "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z";

const WHATSAPP_PATH =
  "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z";

/* ── Favoritos ─────────────────────────────────────────────── */

export function Heart(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 20 })}>
      <path d={HEART_PATH} />
    </svg>
  );
}

export function HeartFilled(props: IconProps) {
  return (
    <svg {...fillProps(props, 20)}>
      <path d={HEART_PATH} />
    </svg>
  );
}

/* ── Marcas / contacto ─────────────────────────────────────── */

export function WhatsApp(props: IconProps) {
  return (
    <svg {...fillProps(props, 20)}>
      <path d={WHATSAPP_PATH} />
    </svg>
  );
}

export function Phone(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <path d="M5 3.5h3.2l1.5 5-2.2 1.5a12.5 12.5 0 0 0 5 5l1.5-2.2 5 1.5V18a2.5 2.5 0 0 1-2.7 2.5A16.5 16.5 0 0 1 2.5 6.2 2.5 2.5 0 0 1 5 3.5z" />
    </svg>
  );
}

export function Mail(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <rect x="3" y="5" width="18" height="14" rx="1.5" />
      <path d="m3.5 6.5 8.5 6 8.5-6" />
    </svg>
  );
}

export function Instagram(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16 })}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function Facebook(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16 })}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

export function LinkedIn(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16 })}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

export function YouTube(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16 })}>
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
    </svg>
  );
}

export function TikTok(props: IconProps) {
  return (
    <svg {...fillProps(props, 16)}>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5.8 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.84-.1z" />
    </svg>
  );
}

/* ── Navegación / interfaz ─────────────────────────────────── */

export function MapIcon(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 15, strokeWidth: 2 })}>
      <path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z" />
      <line x1="9" y1="3" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="21" />
    </svg>
  );
}

export function Close(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 12 })}>
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/** Chevron hacia abajo; rotar con clases (`-rotate-90`, `rotate-180`…). */
export function Chevron(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 10 })}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 14 })}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Search(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 14, strokeWidth: 1.8 })}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 22, strokeWidth: 2 })}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export function Home(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 14 })}>
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

export function BarChart(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 14 })}>
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

export function Bell(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 14 })}>
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

/* ── Fichas de propiedad ───────────────────────────────────── */

export function Pin(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}

export function Bed(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <path d="M3 18V8" />
      <path d="M21 18v-5a3 3 0 0 0-3-3H3" />
      <circle cx="8" cy="13" r="2" />
      <path d="M3 21v-3M21 21v-3" />
    </svg>
  );
}

/** Baño (el original usaba el emoji 🚿; mismo trazo que el resto de íconos). */
export function Bath(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <path d="M3 12h18v3a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
      <path d="M6 12V5.5A2.5 2.5 0 0 1 8.5 3 2.5 2.5 0 0 1 11 5.5" />
      <path d="M7 20l-1 2M17 20l1 2" />
    </svg>
  );
}

/** Superficie (el original usaba el emoji 📐). */
export function Area(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="1" />
      <path d="M3.5 9h3M3.5 15h3M9 3.5v3M15 3.5v3" />
    </svg>
  );
}

/** Terreno (el original usaba el emoji 🌿). */
export function Leaf(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15z" />
      <path d="M5 19 13 11" />
    </svg>
  );
}

export function Tag(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 16, strokeWidth: 1.4 })}>
      <path d="M20.5 12.5 12 21l-9-9V3h9z" />
      <circle cx="7.5" cy="7.5" r="1.4" />
    </svg>
  );
}

export function Compass(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 22, strokeWidth: 1.4 })}>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.6 8.4-2 5.2-5.2 2 2-5.2z" />
    </svg>
  );
}

/** Tendencia (Chart de legacy/js/index.js). */
export function Chart(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 22, strokeWidth: 1.4 })}>
      <path d="M3.5 20h17" />
      <path d="m4.5 15 4-4 3 3 6.5-7.5" />
      <path d="M16.5 6.5H20V10" />
    </svg>
  );
}

export function Award(props: IconProps) {
  return (
    <svg {...strokeProps(props, { defaultSize: 22, strokeWidth: 1.4 })}>
      <circle cx="12" cy="9" r="5" />
      <path d="m8.8 13.2-1.8 7.3 5-2.9 5 2.9-1.8-7.3" />
    </svg>
  );
}
