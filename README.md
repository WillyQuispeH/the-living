# The Living Co.

| Carpeta | Qué es | Puerto |
|---|---|---|
| [`www/`](www) | Sitio público: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Zustand | 4300 |
| [`app-sanity/`](app-sanity) | Panel para escribir el blog (Revista): Sanity Studio | 4301 |

Cada carpeta es un proyecto independiente y usa **sólo yarn**. El sitio estático original se guarda localmente en `legacy/` (fuera de git).

## Desarrollo

```powershell
.\start-dev.ps1              # levanta el sitio y el panel en una pestaña de Windows Terminal
.\start-dev.ps1 -SinSanity   # solo el sitio
.\start-dev.ps1 -Detener     # cierra todo
```

Para levantar sólo el sitio a mano:

```bash
cd www
yarn install
yarn dev                     # http://localhost:4300
```

El panel del blog se explica en [`app-sanity/README.md`](app-sanity/README.md).

## Variables de entorno

Cada aplicación tiene las suyas, en su carpeta y fuera de git. No hay plantilla: en un equipo nuevo, pedir los archivos a quien los tenga.

| Archivo | Para qué |
|---|---|
| `www/.env.local` · `app-sanity/.env.local` | Desarrollo en tu equipo |
| `www/.env.prod` · `app-sanity/.env.prod` | Producción: en el servidor son el `.env` de cada carpeta |

Los dos archivos de una misma aplicación llevan las mismas variables:

- **`www`**: `NEXT_PUBLIC_SITE_URL`, `ASSET_SECRET_KEY`, `SANITY_PROJECT_ID`, `SANITY_DATASET`, `FORMS_TO`, `FORMS_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `FORMS_DIR`, `ACADEMY_SHEETS_URL`, `WWW_VERSION`, `WWW_PORT`.
- **`app-sanity`**: `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_WRITE_TOKEN` (solo en `.env.local`; vacía en producción), `APP_SANITY_VERSION`, `APP_SANITY_PORT`.

`SANITY_PROJECT_ID` y `SANITY_DATASET` se repiten en ambas y deben coincidir.

## Docker

```powershell
$env:ENV_FILE='.env.local'; docker compose up -d --build     # en tu equipo; o `… --build www` para levantar sólo el sitio
```

- El `docker-compose.yml` de la raíz une los de `www/` y `app-sanity/`. Sin `ENV_FILE`, cada uno lee el `.env` de su carpeta (así funciona en el servidor).
- `app-sanity` no se construye sin `SANITY_PROJECT_ID`; `www` sí, y en ese caso usa los artículos de `www/src/data/articles.ts`.
- Las propiedades vienen de Asset con `ASSET_SECRET_KEY` (ver [`www/src/lib/properties/README.md`](www/src/lib/properties/README.md)). La llave no queda en la imagen.
- `NEXT_PUBLIC_*`, `SANITY_PROJECT_ID` y `SANITY_DATASET` quedan dentro de las imágenes: si cambian, hay que reconstruir.
- Los puertos se publican sólo en `127.0.0.1`: en el servidor, un proxy inverso (Caddy, nginx…) pone HTTPS y los dominios.
- Los contenedores corren sin root y en sólo lectura. Los formularios se guardan siempre en el volumen `forms-data` (`/app/data/forms.jsonl`).
- «Contacto», «Ofrece tu propiedad» y «Solicitar información» (en cada ficha) crean además un lead en Asset con `ASSET_SECRET_KEY`. El de la ficha lleva el código de la propiedad, para que Asset avise al corredor. Lo que no se pudo enviar espera en `leads-pendientes.jsonl` y se reintenta cada minuto y al reiniciar. Con SMTP, también llegan por correo. Con `NEXT_PUBLIC_SITE_URL` en `localhost` no se envía nada a Asset: el lead sólo se muestra en la consola.
- Healthchecks: `www` → `/api/health` · `app-sanity` → `/health`.

### Publicar en Docker Hub (`willyquispe`)

```powershell
docker login -u willyquispe
$env:ENV_FILE='.env.prod'; docker compose build; docker compose push
```

Imágenes: `willyquispe/theliving-www` y `willyquispe/theliving-app-sanity`. La versión sale de `WWW_VERSION` y `APP_SANITY_VERSION`.
En el servidor, con los mismos `docker-compose.yml` y el `.env` de cada carpeta: `docker compose pull && docker compose up -d --no-build`.

## Servidor y despliegue

Se despliega con git: commit y push desde tu equipo, `git pull` y construir en el servidor. Cómo está armado, cómo operarlo y cómo mudarse a otro: [`servidor/README.md`](servidor/README.md).

## Estructura de `www`

| Carpeta | Contenido |
|---|---|
| `src/app` | Rutas (App Router) |
| `src/components/layout` | Header, footer, newsletter, cookies, shell móvil |
| `src/components/ui` | Primitivas reutilizables |
| `src/lib/blog` | Lectura de la Revista (Sanity o artículos locales) |
| `src/lib/properties` | Catálogo, formato, privacidad de ubicación y lectura de Asset en el servidor (ver su README) |
| `src/stores` | Stores de Zustand (favoritos, filtros, catálogo, UI, toast) |
| `src/data` | Catálogo (`catalog.json`), ejecutivos, artículos de respaldo |

Las rutas `.html` del sitio anterior redirigen con 301 a las nuevas (ver `www/next.config.ts`).
