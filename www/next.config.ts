import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// CSP: ya no hace falta 'unsafe-eval' (antes se usaba Babel en el navegador).
// 'unsafe-inline' sigue en script-src por los scripts de hidratación de Next y el JSON-LD.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.youtube.com https://s.ytimg.com`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' data:",
  "img-src 'self' https: data: blob:",
  "media-src 'self' https:",
  `connect-src 'self'${isDev ? " ws:" : ""}`,
  "frame-src 'self' https://www.google.com https://maps.google.com https://www.openstreetmap.org https://www.youtube-nocookie.com https://www.youtube.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://api.whatsapp.com mailto:",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Content-Security-Policy", value: csp },
];

// URLs del sitio anterior (.html) → rutas nuevas. 301 para conservar el SEO.
const legacyPages: [string, string][] = [
  ["/index.html", "/"],
  ["/Catalogo.html", "/catalogo"],
  ["/OfreceTuPropiedad.html", "/ofrece-tu-propiedad"],
  ["/ComoFunciona.html", "/como-funciona"],
  ["/Ejecutivos.html", "/ejecutivos"],
  ["/Blog.html", "/blog"],
  ["/Favoritos.html", "/favoritos"],
  ["/Legal.html", "/legal"],
  ["/Academy.html", "/academy"],
  ["/Match.html", "/match"],
  ["/404.html", "/"],
  // Sitio anterior en www.theliving.cl (ASP.NET)
  ["/index.aspx", "/"],
  ["/contacto.aspx", "/#contacto"],
  ["/quienesSomos.aspx", "/ejecutivos"],
  ["/listado.aspx", "/catalogo"],
  // Fichas: /5989 (el mismo código que hoy)
  ["/:id(\\d+)", "/propiedad/:id"],
  // Búsquedas: /Casa/Venta/Vitacura, /Todos_los_tipos/Todas_las_comunas. La comuna no se conserva.
  ...["Todos_los_tipos", "Casa", "Departamento", "Oficina", "Sitio", "Parcela"].flatMap((tipo): [string, string][] => {
    const filtro = tipo === "Todos_los_tipos" ? "" : `&tipo=${tipo.toLowerCase()}`;
    return [
      [`/${tipo}/Venta/:comuna*`, `/catalogo?operacion=venta${filtro}`],
      [`/${tipo}/Arriendo/:comuna*`, `/catalogo?operacion=arriendo${filtro}`],
      [`/${tipo}/:resto*`, `/catalogo?operacion=todas${filtro}`],
    ];
  }),
];

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  // Un solo proceso genera las páginas: así Asset se lee una vez por build (límite: 600 consultas/min).
  experimental: { cpus: 1 },
  // Tailwind CSS 4 con Turbopack: sin este loader, @theme/@apply/@utility llegan sin compilar.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    // En Docker la caché vive en un tmpfs de 200 MB (ver docker-compose.yml).
    maximumDiskCacheSize: 150_000_000,
    qualities: [60, 75, 85],
    remotePatterns: [
      { protocol: "https", hostname: "demoazimg.prop360.cl" },
      // Fotos de Asset
      { protocol: "https", hostname: "pub-asset.r2.dev" },
      { protocol: "https", hostname: "api-asset.portalfirma.cl" },
      { protocol: "https", hostname: "www.theliving.cl" },
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" },
      { protocol: "https", hostname: "img.youtube.com" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/uploads/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=604800" }] },
    ];
  },
  async redirects() {
    return [
      {
        source: "/Propiedad.html",
        has: [{ type: "query", key: "id", value: "(?<id>\\d+)" }],
        destination: "/propiedad/:id",
        permanent: true,
      },
      {
        source: "/Articulo.html",
        has: [{ type: "query", key: "id", value: "(?<id>[\\w-]+)" }],
        destination: "/blog/:id",
        permanent: true,
      },
      { source: "/Propiedad.html", destination: "/catalogo", permanent: true },
      { source: "/Articulo.html", destination: "/blog", permanent: true },
      ...legacyPages.map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
};

export default nextConfig;
