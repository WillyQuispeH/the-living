# app-sanity

Panel del blog (Revista) de The Living Co. El contenido vive en Sanity; `www` lo lee y actualiza `/blog` en unos minutos, sin volver a desplegar.

## Puesta en marcha

1. Crear un proyecto **propio de The Living** en https://www.sanity.io/manage, con un dataset `production` **público**.
2. En *API → CORS origins* agregar, con credenciales, `http://localhost:4301` y el dominio donde se publique el panel.
3. Poner el Project ID en `SANITY_PROJECT_ID` de `.env.local` y `.env.prod`, aquí y en `www`. `env.mjs` carga el `.env.local` de esta carpeta.
4. `yarn install && yarn dev` → http://localhost:4301

Sanity 7 declara Node ≥ 22.21, pero funciona con 22.16: `.yarnrc` evita que yarn lo trate como error.

## Importar los artículos actuales

Hacerlo **antes** de configurar `SANITY_PROJECT_ID` en `www`; si no, la Revista se ve vacía hasta importar.

```bash
yarn import:articles:dry   # no escribe en Sanity: verifica la conversión y genera tmp/articles.ndjson
yarn import:articles       # requiere SANITY_WRITE_TOKEN en `.env.local` (API → Tokens → Editor)
```

Sube las imágenes y crea sólo lo que falta: repetirlo no pisa lo editado en el panel. Después se puede revocar el token.

## Cambiar los campos

Los esquemas (`schemaTypes/`) van de la mano con `www/src/lib/blog/queries.ts` y `convert.ts`. Las categorías están también en `ARTICLE_CATEGORIES` (`www/src/data/articles.ts`).
