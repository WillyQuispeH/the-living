# The Living Co. — sitio web

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Zustand · Docker.

Migrado desde el sitio estático original (guardado localmente en `legacy/`, fuera de git).

## Desarrollo

```bash
cp .env.example .env.local   # completar valores
yarn install                 # usar sólo yarn (yarn.lock); no npm
yarn dev                     # http://localhost:3000
```

## Producción con Docker

```bash
cp .env.example .env.production.local   # SMTP, FORMS_TO, etc. (runtime)
NEXT_PUBLIC_SITE_URL=https://www.theliving.cl \
NEXT_PUBLIC_ASSET_PUBLIC_KEY=pk_live_xxx \
docker compose up -d --build
```

- Las variables `NEXT_PUBLIC_*` se incrustan al construir (build args).
- Los secretos (SMTP) se pasan en runtime con `.env.production.local`; nunca entran a la imagen.
- Si no hay SMTP configurado, los formularios se guardan en el volumen `forms-data` (`/app/data/forms.jsonl`).
- Healthcheck: `GET /api/health`.

## Estructura

| Carpeta | Contenido |
|---|---|
| `src/app` | Rutas (App Router) |
| `src/components/layout` | Header, footer, newsletter, cookies, shell móvil |
| `src/components/ui` | Primitivas reutilizables |
| `src/lib/properties` | Catálogo, formato, privacidad de ubicación, cliente de la API Asset (ver su README) |
| `src/stores` | Stores de Zustand (favoritos, filtros, catálogo, UI, toast) |
| `src/data` | Catálogo (`catalog.json`), ejecutivos, artículos |

## URLs antiguas

Las rutas `.html` del sitio anterior redirigen con 301 a las nuevas (ver `next.config.ts`).
