# CHANGELOG

Historial de cambios por aplicación y servicio. Versionado semántico (MAJOR.MINOR.PATCH) independiente por servicio.
Las versiones vigentes están en [VERSION.md](./VERSION.md).

---

## [2026-12-22] Proyecto separado en www y app-sanity, blog con Sanity y Docker — Willy Abad
**Rama:** `feature/migracion-paginas`
**Servicios:** `theliving-www` (antes `theliving-web`) 1.1.0 → 1.2.0 · `theliving-app-sanity` 1.0.0 (nuevo)

### theliving-www — v1.2.0 (MINOR)
**Fecha:** 2026-12-22
**Descripción:** El sitio pasa a la carpeta `www/` y la Revista puede leer sus artículos desde Sanity, con el mismo diseño y las mismas URLs. Sin `SANITY_PROJECT_ID` sigue usando los artículos del código.

Archivos modificados:
- estructura
  - `src/`, `public/` y archivos de configuración → `www/` [RENOMBRADO]: se mueven sin cambios, salvo los listados abajo.
- lib
  - `www/src/lib/blog/index.ts` [NUEVO]: `getArticles`, `getArticle`, `pickFeatured`, `pickPopular` y `pickRelated`; elige entre Sanity y los artículos locales. Si Sanity falla, Next conserva la última versión buena de la página.
  - `www/src/lib/blog/queries.ts` [NUEVO]: consultas GROQ; sólo artículos publicados y con fecha cumplida.
  - `www/src/lib/blog/convert.ts` [NUEVO]: documento de Sanity → `Article` (fecha de Chile, minutos de lectura, enlaces seguros).
- data
  - `www/src/data/articles.ts` [ACTUALIZADO]: el modelo suma listas numeradas, imágenes, texto con enlace y campos SEO; las funciones de lectura pasan a `lib/blog`.
- pages
  - `www/src/app/blog/page.tsx`, `www/src/app/blog/[slug]/page.tsx` [ACTUALIZADO]: leen de `lib/blog` y se regeneran cada 5 minutos; los artículos nuevos se generan al visitarlos. Meta title, imagen social y `noindex` por artículo.
  - `www/src/app/sitemap.ts` [ACTUALIZADO]: incluye los artículos de Sanity y omite los `noindex`.
- components
  - `www/src/app/blog/_components/BlogSidebar.tsx` [ACTUALIZADO]: recibe los más leídos por props.
  - `www/src/app/blog/[slug]/_components/ArticleBody.tsx` [ACTUALIZADO]: listas numeradas, imágenes y enlaces.
- api
  - `www/src/app/api/forms/deliver.ts` [ACTUALIZADO]: evita que el build copie todo el proyecto dentro de la imagen.
- config
  - `www/next.config.ts` [ACTUALIZADO]: permite imágenes de `cdn.sanity.io`; la caché de imágenes se limita a 150 MB.
  - `www/Dockerfile`, `www/.dockerignore` [ACTUALIZADO]: build args `SANITY_PROJECT_ID` y `SANITY_DATASET`.
  - `www/package.json`, `www/yarn.lock` [ACTUALIZADO]: `@sanity/client`; el paquete pasa a llamarse `theliving-www` y el puerto es 4300.
  - `www/eslint.config.mjs` [ACTUALIZADO]: se quita la exclusión de `legacy/`, que ya no está dentro del proyecto.
  - `www/.env.example` [NUEVO]: ahora se versiona, sin valores reales.

### theliving-app-sanity — v1.0.0 (nuevo)
**Fecha:** 2026-12-22
**Descripción:** Panel de Sanity propio de The Living para escribir la Revista.

Archivos modificados:
- schemaTypes
  - `app-sanity/schemaTypes/post.ts`, `author.ts`, `seo.ts`, `cta.ts` [NUEVO]: artículo, autor, SEO y llamado a la acción por comuna.
  - `app-sanity/schemaTypes/blockContent.ts`, `blocks.ts`, `index.ts` [NUEVO]: contenido con cifras, tablas, citas, imágenes y enlaces.
- scripts
  - `app-sanity/scripts/import-articles.ts` [NUEVO]: importa los artículos actuales; `--dry-run` verifica la conversión y nunca pisa lo existente.
- config
  - `app-sanity/sanity.config.ts`, `sanity.cli.ts`, `structure.ts`, `package.json`, `yarn.lock`, `.yarnrc`, `tsconfig.json`, `.env.example`, `README.md` [NUEVO]: configuración del panel.
  - `app-sanity/Dockerfile`, `nginx.conf`, `.dockerignore` [NUEVO]: panel estático servido con nginx sin root, con `noindex`.

### Repositorio / infraestructura (sin versión)
- `docker-compose.yml` [ACTUALIZADO]: servicios `www` y `app-sanity` con imágenes `willyquispe/*`, puertos sólo en `127.0.0.1`, sin root, sólo lectura, límites de CPU y memoria y rotación de logs.
- `start-dev.ps1` [NUEVO]: levanta `www` (4300) y `app-sanity` (4301) con un solo comando; `-SinSanity`, `-Detener` y `-Simular`.
- `.env.example` [NUEVO]: variables públicas de Docker.
- `.gitignore` [ACTUALIZADO]: reglas para ambas carpetas; ignora los secretos y versiona los `.env.example`.
- `AGENTS.md` [NUEVO]: guía de la raíz; la de Next.js queda en `www/AGENTS.md`.
- `README.md` [ACTUALIZADO]: estructura, Docker y publicación en Docker Hub.
- `TAREAS.md` [NUEVO]: plan de despliegue a producción.

---

## [2026-12-11] Migración de portada, catálogo, ficha, favoritos, equipo, ofrece y Match; Tailwind y yarn — Willy Abad
**Rama:** `feature/migracion-paginas`
**Servicios:** `theliving-web` 1.0.0 → 1.1.0

### theliving-web — v1.1.0 (MINOR)
**Fecha:** 2026-12-11
**Descripción:** Se migran al App Router las páginas que faltaban del sitio estático (`legacy/`): portada, catálogo con mapa, ficha de propiedad, favoritos con comparador, equipo, «Ofrece tu propiedad» y el cuestionario Match. Se corrige la integración de Tailwind CSS 4 con Turbopack (el sitio se veía sin estilos) y el proyecto pasa a administrarse con yarn.

Archivos modificados:
- pages
  - `src/app/page.tsx` [ACTUALIZADO]:
    - Reemplaza la plantilla de Create Next App por la portada real: `Hero`, `Locations`, `FeaturedProperties`, `Formula`, `Team`, `Contact`, envueltas en `HomeCatalogProvider`.
    - Metadatos Open Graph/Twitter, JSON-LD `RealEstateAgent` y `WebSite`, y `preload` del póster del hero (móvil y escritorio).
  - `src/app/catalogo/page.tsx` [NUEVO]: `/catalogo` estático; los filtros se leen de la URL en el cliente dentro de `<Suspense>` (`?comuna=…&vista=mapa`).
  - `src/app/propiedad/[id]/page.tsx` [NUEVO]:
    - Fichas generadas en el build con `generateStaticParams` y `generateMetadata`.
    - `dynamicParams` para ids que solo existen en vivo (Asset), resueltos en el navegador con `LiveLookup`.
  - `src/app/propiedad/[id]/not-found.tsx` [NUEVO]: 404 para ids con formato inválido.
  - `src/app/favoritos/page.tsx` [NUEVO]: `/favoritos` (localStorage), `noindex` como el original.
  - `src/app/ejecutivos/page.tsx` [NUEVO]: `/ejecutivos` con el perfil y la cartera de cada ejecutivo.
  - `src/app/ofrece-tu-propiedad/page.tsx` [NUEVO]: `/ofrece-tu-propiedad` con portada, formulario y proceso.
  - `src/app/match/page.tsx` [NUEVO]: `/match`, oculta (`noindex`, fuera del menú y del sitemap) como en el sitio anterior.
- portada (`src/app/_home`)
  - `src/app/_home/Hero.tsx` [NUEVO]: hero con video/póster, textos rotativos y buscador.
  - `src/app/_home/HeroBackground.tsx` [NUEVO]: video en bucle del hero; oculta los controles que Safari muestra cuando bloquea el autoplay.
  - `src/app/_home/HeroSlides.tsx` [NUEVO]: textos rotativos con puntos de navegación.
  - `src/app/_home/HomeCatalog.tsx` [NUEVO]: `HomeCatalogProvider` / `useHomeCatalog` / `CatalogTotal` comparten el catálogo del servidor entre secciones (total, conteos por comuna, destacadas).
  - `src/app/_home/HomeFx.tsx` [NUEVO]: paralaje de títulos de sección (`[data-parallax-heading]`).
  - `src/app/_home/Locations.tsx` [NUEVO]: «Propiedades por Ubicación», 4 comunas con conteo y sectores al pasar el mouse.
  - `src/app/_home/FeaturedProperties.tsx` [NUEVO]: «Propiedades Destacadas» con filtros rápidos y botón de favorito.
  - `src/app/_home/Formula.tsx` [NUEVO]: sección «Somos brokers inmobiliarios» (#nosotros).
  - `src/app/_home/Team.tsx` [NUEVO]: sección «Nuestro Equipo».
  - `src/app/_home/Contact.tsx` [NUEVO]:
    - Sección #contacto; el formulario ahora envía a `POST /api/forms` (antes Netlify Forms).
    - La flecha del `<select>` (`SELECT_ARROW`) se escribe sin comillas dobles escapadas: Tailwind lee el fuente tal cual y `\"` generaba CSS inválido (error 500).
  - `src/app/_home/content.ts` [NUEVO]: textos fijos (`HERO_SLIDES`, `HERO_VIDEO`, `LOCATIONS`, `FEATURED_FILTERS`, `FORMULA_ITEMS`, `TEAM`).
  - `src/app/_home/hooks.ts` [NUEVO]: `useInView` (aparición al entrar en pantalla) y `useMagnetic`.
  - `src/app/_home/images.ts` [NUEVO]: `canOptimize` sirve sin optimizar las fotos de hosts que no están en `images.remotePatterns`, en vez de romper el render.
- catálogo (`src/app/catalogo/_components`)
  - `src/app/catalogo/_components/CatalogClient.tsx` [NUEVO]: filtros ↔ URL, lista sincronizada con Asset y panel de filtros como cajón en pantallas ≤900px.
  - `src/app/catalogo/_components/CatalogMapView.tsx` [NUEVO]: vista mapa con lista compacta sincronizada.
  - `src/app/catalogo/_components/CatalogSkeleton.tsx` [NUEVO]: esqueleto de carga con la misma estructura (sin saltos).
  - `src/app/catalogo/_components/FilterSidebar.tsx` [NUEVO]: panel de filtros (operación, tipo, precio, dormitorios, baños).
  - `src/app/catalogo/_components/LocationFilter.tsx` [NUEVO]: buscador de comuna o sector con chips.
  - `src/app/catalogo/_components/DualRange.tsx` [NUEVO]: deslizador doble con cajas editables.
  - `src/app/catalogo/_components/ResultsBar.tsx` [NUEVO]: total, chips activos, orden y cambio de vista (grilla, lista, mapa).
  - `src/app/catalogo/_components/Pagination.tsx` [NUEVO]: paginación `1 … p-1 p p+1 … N`.
  - `src/app/catalogo/_components/chips.ts` [NUEVO]: `activeChips`, incluidos los filtros del buscador de la portada, que ahora sí se aplican.
  - `src/app/catalogo/_components/useCatalogUrlSync.ts` [NUEVO]: sincroniza la URL con el store de filtros.
- ficha de propiedad (`src/app/propiedad/[id]/_components`)
  - `PropertyDetail.tsx` [NUEVO]: ficha completa a partir de la entrada del catálogo base y sus afines.
  - `PropertyHeader.tsx`, `Breadcrumb.tsx` [NUEVO]: tipo · sector, título, datos rápidos, precio; miga de pan y «Volver al catálogo».
  - `HeroGallery.tsx`, `Lightbox.tsx` [NUEVO]: galería con carrusel y visor a pantalla completa (Esc, ← →, foco atrapado).
  - `PropertyTabs.tsx`, `TabDescription.tsx`, `TabCaracteristicas.tsx`, `TabUbicacion.tsx`, `TabEjecutivo.tsx` [NUEVO]: pestañas; todos los paneles quedan en el HTML para buscadores.
  - `DescParts.tsx`, `description.ts` [NUEVO]: `parseDescription` ordena el texto del aviso en bloques (ficha técnica, listas, secciones).
  - `ContactSidebar.tsx`, `MobileCTA.tsx` [NUEVO]: precio, postular a arriendo, guardar, formulario a WhatsApp y barra fija en móvil.
  - `Similar.tsx` [NUEVO]: «También podría interesarte» (columna y carrusel).
  - `VideoTour.tsx` [NUEVO]: recorrido en video con la API de YouTube (horizontal o tipo Shorts), con iframe simple de respaldo.
  - `LiveLookup.tsx`, `catalog-client.ts`, `PropertyNotFound.tsx` [NUEVO]: búsqueda en vivo de ids que no están en el build, con esqueleto y estado «No encontramos esta propiedad».
  - `view-model.ts`, `useFavoriteToggle.ts` [NUEVO]: `toViewModel`/`brokerFromAgent` (antes `apiToPropiedad`) y favorito con animación y toast.
- favoritos (`src/app/favoritos/_components`)
  - `FavoritesClient.tsx` [NUEVO]: lista, quitar, vaciar y comparar.
  - `FavCard.tsx` [NUEVO]: tarjeta de favorito.
  - `CompareModal.tsx` [NUEVO]: comparación lado a lado, destacando el mejor valor.
  - `fav-model.ts` [NUEVO]: `toFavView` acepta favoritos guardados con el formato del sitio anterior y el nuevo.
- equipo (`src/app/ejecutivos/_components`)
  - `EjecutivosClient.tsx`, `TeamSidebar.tsx` [NUEVO]: ejecutivo activo según el hash de la URL (`#francisca`); la lista pasa a cajón en pantallas ≤1000px.
  - `BrokerProfile.tsx`, `LivingPortrait.tsx`, `ContactCard.tsx`, `PortfolioCard.tsx` [NUEVO]: perfil con retrato que funde un video en bucle, contacto por correo y cartera.
  - `team.ts`, `portfolio.ts`, `motion.ts` [NUEVO]: perfiles (`TEAM`, `FIRM_STATS`), cartera por ejecutivo (`portfolioFor`) y animaciones de entrada (`useReveal`).
- ofrece tu propiedad (`src/app/ofrece-tu-propiedad/_components`)
  - `OfreceZone.tsx`, `theme.ts` [NUEVO]: portada, formulario y proceso cambian de tema según se elija vender o arrendar (variables `--z-*`).
  - `OwnerForm.tsx` [NUEVO]: formulario de dos pasos (propiedad y contacto) que envía a `/api/forms`.
  - `Process.tsx` [NUEVO]: sección «¿Cómo funciona?».
- match (`src/app/match/_components`)
  - `MatchClient.tsx` [NUEVO]: flujo portada → cuestionario → cálculo (mínimo 1,2 s) → mazo → resultados; normaliza el presupuesto al cambiar entre venta y arriendo.
  - `Intro.tsx`, `Quiz.tsx`, `Screens.tsx`, `Results.tsx` [NUEVO]:
    - Cuestionario de 6 pasos: avanza solo en preguntas de opción única, máximo 2 prioridades y rango de presupuesto según operación.
    - Pantallas «Buscando tu match…» y «No encontramos propiedades».
    - Resumen con favoritas y «tal vez», enlaces a favoritos y catálogo, y botón de WhatsApp.
  - `Deck.tsx`, `DetailModal.tsx`, `parts.tsx` [NUEVO]: mazo para deslizar (→ me gusta, que guarda en favoritos; ← paso; ↑ tal vez), con teclado y ficha rápida.
  - `match-data.ts`, `pool-client.ts` [NUEVO]: preguntas, zonas, puntaje (`buildMatches`) y carga del catálogo solo al terminar el cuestionario (`loadPool`).
- components
  - `src/components/property/PropertyCard.tsx`, `PropertyCardSkeleton.tsx`, `PropertySpecs.tsx`, `card-model.ts` [NUEVO]: tarjeta de propiedad compartida (variantes, etiqueta de operación, datos y esqueleto).
  - `src/components/search/SearchBar.tsx`, `SearchPanel.tsx`, `PricePanel.tsx`, `AdvancedFiltersModal.tsx`, `advanced.ts`, `primitives.tsx`, `icons.tsx`, `index.ts` [NUEVO]: buscador de la portada (Comprar/Arrendar, tipo, ubicación, dormitorios, precio y filtros avanzados); los paneles se abren como hoja inferior en móvil.
  - `src/components/map/PropertyMap.tsx`, `LazyPropertyMap.tsx`, `coords.ts`, `map.css` [NUEVO]: mapa Leaflet (CARTO y satélite de Esri, pines con precio, clusters, popups) cargado sin SSR.
  - `src/components/layout/MobileShell.tsx` [ACTUALIZADO]: en `/ejecutivos` el botón flotante de WhatsApp se corre junto a la barra lateral de 300px en escritorio.
- styles
  - `src/app/globals.css` [ACTUALIZADO]: `@source not` excluye `.next` y `legacy` del escaneo de Tailwind; su JS compilado trae clases escapadas que rompían el CSS.
- config
  - `next.config.ts` [ACTUALIZADO]: se restaura `turbopack.rules` con el loader `@tailwindcss/turbopack`. Sin él, `@theme`/`@apply`/`@utility` llegaban sin compilar y el sitio se veía sin estilos.
  - `eslint.config.mjs` [ACTUALIZADO]: ignora `legacy/**`, así `yarn lint` revisa el repo completo sin errores.
  - `package.json` [ACTUALIZADO]: `"packageManager": "yarn@1.22.22"`.
  - `yarn.lock` [NUEVO] / `package-lock.json` [ELIMINADO]: el proyecto pasa de npm a yarn, con las mismas versiones de las dependencias directas.
  - `Dockerfile` [ACTUALIZADO]: instala con `yarn install --frozen-lockfile` y construye con `yarn build`.
  - `README.md` [ACTUALIZADO]: instrucciones de desarrollo con `yarn install` / `yarn dev`.
  - `CHANGELOG.md`, `VERSION.md` [NUEVO]: historial y versión vigente del servicio.

---
