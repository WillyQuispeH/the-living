# Tareas — Despliegue a producción de The Living Co.

Objetivo: publicar `theliving-web` (Next.js 16, imagen Docker *standalone*) en un servidor propio con `www.theliving.cl`, en reemplazo del sitio estático actual en Netlify.

> Estimaciones = **tu tiempo de trabajo** (1 persona). Las esperas de terceros (DNS, accesos) van aparte con badge gris.
> Leyenda: ![](https://img.shields.io/badge/⏱-≤1h-2ea44f) corta · ![](https://img.shields.io/badge/⏱-2--3h-dfb317) media · ![](https://img.shields.io/badge/⏱-≥4h-fe7d37) larga · ![](https://img.shields.io/badge/espera-externa-lightgrey) depende de otros

---

## 1. Diagrama de conexiones

```mermaid
flowchart LR
  U([Visitante<br/>navegador])

  subgraph SRV["Servidor de producción (Docker)"]
    PX["Proxy inverso + TLS<br/>(Caddy / Traefik)<br/>:80 / :443"]
    APP["theliving-web<br/>Next.js standalone :4300"]
    VOL[("Volumen forms-data<br/>/app/data/forms.jsonl")]
    PX --> APP
    APP -- "si no hay SMTP" --> VOL
  end

  subgraph DATA["Datos en el código (build)"]
    CAT["src/data/catalog.json<br/>catálogo base"]
    ART["src/data/articles.ts<br/>Blog / Revista (12 artículos)"]
    BRK["src/data/brokers.ts<br/>ejecutivos"]
  end
  CAT & ART & BRK -. "se compilan en la imagen" .-> APP

  DNS["DNS theliving.cl"] --> PX
  U -- "HTTPS" --> DNS

  %% Desde el NAVEGADOR
  U -- "fetch con llave pública pk_live<br/>/v1/publico/propiedades" --> ASSET["Asset · PortalFirma<br/>api-asset.portalfirma.cl"]
  U -- "fotos de propiedades" --> P360["demoazimg.prop360.cl<br/>(fotos, ~5.000 refs)"]
  U -- "imágenes blog" --> UNS["images.unsplash.com"]
  U -- "teselas mapa" --> MAP["CARTO basemaps<br/>ArcGIS (satélite)"]
  U -- "iframe ubicación" --> GMAPS["Google Maps embed"]
  U -- "video tour" --> YT["YouTube / ytimg"]
  U -- "enlaces / CTA" --> WA["WhatsApp<br/>api.whatsapp.com · wa.me"]
  U -- "Postula a arriendo (enlace)" --> LOV["livingco-rentpro.lovable.app"]

  %% Desde el SERVIDOR
  APP -- "POST /api/forms<br/>contacto · ofrece · newsletter · academy" --> SMTP["Servidor SMTP<br/>(correo a contacto@theliving.cl)"]
  APP -- "sólo Academy" --> GS["Google Apps Script<br/>→ Google Sheets"]

  classDef ext fill:#fff4e5,stroke:#e8a33d,color:#000;
  classDef risk fill:#fde8e8,stroke:#d33,color:#000;
  class ASSET,UNS,MAP,GMAPS,YT,WA,SMTP,GS ext;
  class P360,LOV risk;
```

### Qué hace cada conexión

| Servicio | Desde | Para qué | Config / archivo | Observación |
|---|---|---|---|---|
| **Asset (PortalFirma)** `api-asset.portalfirma.cl` | Servidor | **Origen de las propiedades.** Se lee cada 5 min; si falla o no hay propiedades publicadas, se usa `catalog.json` | `ASSET_SECRET_KEY` · `src/lib/properties/server.ts` | La llave secreta va sólo en los `.env`; nunca debe llegar al navegador |
| **Catálogo base** `src/data/catalog.json` | Build | Respaldo si Asset no responde; SSR / SEO / sitemap | `src/lib/properties/catalog.ts` | Queda fijo en la imagen: se actualiza sólo al reconstruir |
| **Prop360** `demoazimg.prop360.cl` | Navegador | Fotos de las propiedades del catálogo base | `next.config.ts` `remotePatterns` | ⚠️ Es un dominio *demo* del proveedor anterior (Convecta). Si lo apagan, se caen las fotos |
| **SMTP** (por definir) | Servidor | Envía por correo los formularios | `SMTP_*`, `FORMS_TO`, `FORMS_FROM` · `src/app/api/forms/deliver.ts` | Sin `SMTP_HOST`, los envíos se guardan en `/app/data/forms.jsonl` (nadie los ve si no se revisa) |
| **Google Apps Script** | Servidor | Copia las postulaciones de Academy a una planilla | `ACADEMY_SHEETS_URL` (por defecto, la URL del sitio anterior) | Confirmar quién es dueño de la planilla |
| **Unsplash** | Navegador | Imágenes del blog y relleno | `src/data/articles.ts` | — |
| **CARTO / ArcGIS** | Navegador | Teselas del mapa Leaflet (claro y satélite) | `src/components/map/PropertyMap.tsx` | Servicios gratuitos con límites de uso |
| **Google Maps** | Navegador | iframe en la pestaña Ubicación (coordenadas aproximadas) | `TabUbicacion.tsx` | — |
| **YouTube** | Navegador | Video tour de las propiedades | `VideoTour.tsx` | — |
| **WhatsApp** | Navegador | Contacto y "agendar visita" (mensaje prellenado) | `src/lib/site.ts` | Es el único "agendamiento" del sitio |
| **Lovable RentPro** | Navegador (enlace) | Botón "Postula a arriendo" | `ContactSidebar.tsx` | App externa: confirmar si es definitiva |

### Respuestas rápidas

- **¿De dónde vienen las propiedades?** De **Asset (PortalFirma)**, que el navegador consulta directo con la llave pública. Si Asset no responde, se muestra `catalog.json`, que viene dentro de la imagen.
- **¿Tiene reservas?** **No.** No hay motor de reservas ni calendario. "Agendar visita" abre WhatsApp con un mensaje listo, y "Postula a arriendo" lleva a una app externa (`livingco-rentpro.lovable.app`).
- **¿Qué usa el blog?** **Ningún CMS.** Los artículos están escritos en `src/data/articles.ts` (12 artículos, y sólo el de Vitacura tiene el texto completo). Para publicar uno nuevo hay que editar el código y volver a desplegar.
- **¿Newsletter?** El formulario llega a `/api/forms` → correo (o archivo). No hay lista en Mailchimp, Brevo ni otro servicio.
- **¿Base de datos?** No hay. El único estado del servidor es el volumen `forms-data`.
- **Analítica:** no hay Google Analytics, Meta Pixel ni nada parecido. Sólo un banner de cookies.

---

## 2. Tareas

### Fase 0 — Pedir accesos (bloqueante, empezar YA)

- [ ] **0.1 Acceso al DNS de `theliving.cl`** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f) ![](https://img.shields.io/badge/espera-1--3%20días-lightgrey)
  Averiguar dónde está el dominio (NIC Chile, Cloudflare u otro) y pedir acceso, o que alguien haga los cambios. **Exportar la zona actual** (MX, SPF y TXT de Google/Microsoft) antes de tocar nada.
- [ ] **0.2 Servidor de producción** ![](https://img.shields.io/badge/⏱-1h-2ea44f) ![](https://img.shields.io/badge/espera-1--2%20días-lightgrey)
  VPS Linux (Ubuntu 24.04) con mínimo 2 vCPU y 4 GB de RAM (el `yarn build` necesita memoria; o compilar en CI). Pedir acceso SSH con llave (no con contraseña), IP fija y acceso al panel del proveedor (firewall, snapshots).
- [ ] **0.3 Asset (PortalFirma)** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f) ![](https://img.shields.io/badge/espera-1%20día-lightgrey)
  Obtener la `pk_live_…` y autorizar los dominios `www.theliving.cl`, `theliving.cl` y `staging.theliving.cl` en *Configuración › Integraciones › Sitio web*. Preguntar en qué dominio guarda Asset las fotos (ver 1.3).
- [ ] **0.4 Correo SMTP** ![](https://img.shields.io/badge/⏱-1h-2ea44f) ![](https://img.shields.io/badge/espera-1%20día-lightgrey)
  Saber qué correo usa `theliving.cl` (Google Workspace, Microsoft 365…). Pedir un buzón o una app password para `no-reply@theliving.cl`, o usar un SMTP transaccional (Brevo, SES, Resend).
- [ ] **0.5 Netlify actual** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Acceso al equipo "the living team" para ver qué está publicado (`stunning-quokka-4ca7dc.netlify.app`) y dejarlo como respaldo durante el corte.
- [ ] **0.6 Google Sheets de Academy** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Confirmar quién es dueño del Apps Script o la planilla y si se sigue usando.
- [ ] **0.7 Google Search Console** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Acceso a la propiedad del dominio (para el sitemap y para revisar los 301).
- [ ] **0.8 GitHub / registro de imágenes** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Repo remoto, permisos para Actions y GHCR (o Docker Hub) para guardar la imagen.

### Fase 1 — Ajustes al código antes de producción

- [ ] **1.1 `SITE_URL` por defecto** ![](https://img.shields.io/badge/⏱-0.25h-2ea44f)
  `src/lib/site.ts` usa la URL de Netlify si falta `NEXT_PUBLIC_SITE_URL`. Cambiarla a `https://www.theliving.cl` o hacer que el build falle sin ella.
- [ ] **1.2 Logo alojado en el sitio viejo** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  `site.logo` apunta a `www.theliving.cl/assets/img/global/Logo1.png`, que **deja de existir al reemplazar el sitio** (afecta al JSON-LD/SEO). Moverlo a `public/`.
- [ ] **1.3 Fotos en `demoazimg.prop360.cl`** ![](https://img.shields.io/badge/⏱-3h-dfb317)
  Unas 5.000 referencias en `catalog.json` apuntan a un dominio *demo* del proveedor anterior. Regenerar el catálogo base desde Asset y agregar el dominio de las fotos de Asset a `images.remotePatterns`.
- [ ] **1.4 Redes sociales del footer** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Instagram, Facebook, LinkedIn y TikTok apuntan a la portada genérica de cada red. Poner las cuentas reales.
- [x] **1.5 `.env.example` no está en git** ![](https://img.shields.io/badge/⏱-0.25h-2ea44f)
  `.gitignore` tiene `.env*`: agregar `!.env.example`.
- [ ] **1.6 IP del cliente detrás del proxy** ![](https://img.shields.io/badge/⏱-1h-2ea44f)
  `rate-limit.ts` confía en el primer valor de `X-Forwarded-For`, que el cliente puede falsificar para saltarse el límite. Hacer que el proxy reescriba el header (o usar `X-Real-IP` que pone el proxy).
- [ ] **1.7 Build y prueba Docker local** ![](https://img.shields.io/badge/⏱-1.5h-2ea44f)
  `yarn lint`, `yarn build`, `docker compose up --build`; probar `/api/health`, formularios, mapa, sync con Asset y las imágenes optimizadas (`sharp` en Alpine).
- [x] **1.8 Decidir el sistema del blog** → **Sanity** (`app-sanity/`). Proyecto creado y 10 artículos importados ![](https://img.shields.io/badge/⏱-1h-2ea44f)
  Opción A: seguir con los artículos en el código (sin costo ni infraestructura). Opción B: CMS headless (Sanity, Strapi, Decap…) si marketing va a publicar solo → ![](https://img.shields.io/badge/⏱-16--24h-fe7d37) extra.
- [ ] **1.9 Contenido de la Revista** ![](https://img.shields.io/badge/⏱-3h-dfb317) ![](https://img.shields.io/badge/espera-contenido%20cliente-lightgrey)
  11 de los 12 artículos sólo tienen título y bajada. Pedir los textos o quitar esos artículos antes de lanzar.

### Fase 2 — Servidor y Docker en producción

- [ ] **2.1 Asegurar el servidor** ![](https://img.shields.io/badge/⏱-3h-dfb317)
  Usuario sin root, SSH sólo con llave (sin root ni contraseña), firewall (22/80/443), fail2ban, actualizaciones automáticas, Docker Engine y Compose v2.24+ (necesario para `env_file.required`).
- [ ] **2.2 Proxy inverso con TLS** ![](https://img.shields.io/badge/⏱-2h-dfb317)
  Caddy (o Traefik) con Let's Encrypt automático, redirección `theliving.cl → www`, compresión y `X-Forwarded-For` correcto.
- [x] **2.3 `docker-compose.prod.yml`** → queda en `docker-compose.yml` ![](https://img.shields.io/badge/⏱-1.5h-2ea44f)
  Publicar el puerto 4300 **sólo en 127.0.0.1** (hoy se expone a todo internet), `no-new-privileges`, `cap_drop: ALL`, límites de memoria y CPU, rotación de logs, `restart: unless-stopped`.
- [ ] **2.4 Secretos** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  El `.env.prod` de cada aplicación, que se copia como su `.env` al servidor con permisos `600`. Nunca en git ni en la imagen.
- [ ] **2.5 CI/CD** ![](https://img.shields.io/badge/⏱-4h-fe7d37)
  GitHub Actions: lint → build de la imagen (con los build args `NEXT_PUBLIC_*`) → push a GHCR → deploy por SSH (`docker compose pull && up -d`), con etiquetas por versión para poder volver atrás.
- [ ] **2.6 Entorno de staging** ![](https://img.shields.io/badge/⏱-2h-dfb317)
  `staging.theliving.cl` con `noindex`, autorizado en Asset, para probar antes de producción.
- [ ] **2.7 Respaldos** ![](https://img.shields.io/badge/⏱-1h-2ea44f)
  Respaldo diario del volumen `forms-data` y snapshot del VPS.
- [ ] **2.8 Monitoreo** ![](https://img.shields.io/badge/⏱-1.5h-2ea44f)
  Monitor de disponibilidad sobre `/api/health` (UptimeRobot o similar) con alertas, y revisión de logs (`docker logs` o Loki/Grafana si se quiere más).

### Fase 3 — Revisión de seguridad

- [ ] **3.1 Dependencias** ![](https://img.shields.io/badge/⏱-1h-2ea44f)
  `yarn audit`, actualizar lo crítico y activar Dependabot.
- [ ] **3.2 Auditar la API de formularios** ![](https://img.shields.io/badge/⏱-2h-dfb317)
  Validación zod, honeypot, rate limit, tamaño máximo, inyección en el correo, abuso como relay de spam. Considerar Cloudflare Turnstile si llega spam.
- [ ] **3.3 CSP con nonce** (opcional) ![](https://img.shields.io/badge/⏱-3h-dfb317)
  Quitar `'unsafe-inline'` de `script-src` usando nonces del proxy de Next.
- [ ] **3.4 HSTS `preload` + `includeSubDomains`** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Confirmar que **todos** los subdominios de `theliving.cl` funcionan con HTTPS antes de enviar el dominio a la lista de preload (es difícil de revertir).
- [ ] **3.5 SPF / DKIM / DMARC** ![](https://img.shields.io/badge/⏱-1h-2ea44f)
  Para que los correos de formularios no lleguen a spam.
- [ ] **3.6 Privacidad de ubicación** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Confirmar que el iframe de Google Maps y el mapa usan coordenadas aproximadas (`fuzzCoords`) y nunca las exactas.
- [ ] **3.7 Escaneo después del deploy** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
  Mozilla Observatory, securityheaders.com y SSL Labs (apuntar a A+).

### Fase 4 — Corte a producción (DNS)

- [ ] **4.1 Bajar el TTL** de los registros `@` y `www` a 300 s, 24–48 h antes ![](https://img.shields.io/badge/⏱-0.25h-2ea44f)
- [ ] **4.2 Respaldar la zona DNS** y **no tocar MX ni los TXT de correo** ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
- [ ] **4.3 Apuntar** `A`/`AAAA` de `@` y `www` al servidor ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
- [ ] **4.4 Pruebas en producción** ![](https://img.shields.io/badge/⏱-2h-dfb317)
  Formularios (llega el correo), sync con Asset desde el dominio nuevo, redirecciones 301 de las `.html` antiguas, sitemap y robots, canonical/OG, móvil, Lighthouse.
- [ ] **4.5 Search Console**: enviar `sitemap.xml` y vigilar los errores de rastreo ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
- [ ] **4.6 Plan de vuelta atrás**: Netlify sigue arriba 1–2 semanas, y volver = revertir el DNS ![](https://img.shields.io/badge/⏱-0.5h-2ea44f)
- [ ] **4.7 Runbook** en el README (deploy, rollback, rotar secretos, revisar formularios) ![](https://img.shields.io/badge/⏱-1h-2ea44f)

---

## 3. Resumen de tiempo

| Fase | Tiempo |
|---|---|
| 0 · Accesos | ![](https://img.shields.io/badge/⏱-5h-blue) + 2–5 días de espera |
| 1 · Código | ![](https://img.shields.io/badge/⏱-11h-blue) |
| 2 · Servidor y Docker | ![](https://img.shields.io/badge/⏱-15.5h-blue) |
| 3 · Seguridad | ![](https://img.shields.io/badge/⏱-8.5h-blue) |
| 4 · Corte | ![](https://img.shields.io/badge/⏱-5.25h-blue) |
| **Total** | ![](https://img.shields.io/badge/⏱%20total-45h%20≈%206%20días-success) |
| Opcional: CMS para el blog | ![](https://img.shields.io/badge/⏱-+16--24h-fe7d37) |

Camino crítico: **0.1 DNS + 0.2 servidor + 0.3 Asset** → 2.x → 4.x. Pide esos accesos el primer día y avanza la Fase 1 mientras esperas.
