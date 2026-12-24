# The Living Co.

Repositorio con dos aplicaciones independientes (cada una con su `package.json`, `yarn.lock` y Dockerfile):

- `www/`: sitio público, Next.js 16. **Antes de tocar código lee [`www/AGENTS.md`](www/AGENTS.md)**: los docs de Next están en `www/node_modules/next/dist/docs/`.
- `app-sanity/`: Sanity Studio del blog (SPA estática servida con nginx).

Usar solo yarn. Cada aplicación tiene sus propias variables: `.env.local` (desarrollo) y `.env.prod` (producción) en su carpeta, los dos con las mismas variables y ninguno en git (ver README). No hay `.env` en la raíz.
