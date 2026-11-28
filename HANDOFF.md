# Costa Clara — Handoff para el siguiente agente

> Lee esto antes de tocar código. La app está desplegada, con CI/CD, e2e y Lighthouse. El bloque **v0.3** está casi cerrado: API v1, seed/OSM por HTTP, i18n lazy, OSM saneado y decisión NÁYADE hechos. Lo que queda son la calidad EEA (bloqueada por red) y fotos/CrUX. El plan está en [BACKLOG.md](./BACKLOG.md#v03--datos-reales-dataset-osm-y-pulido), el contrato en [docs/api.md](./docs/api.md) y el equipo en [TEAM.md](./TEAM.md).

## Qué es

Observatorio de playas y calidad del agua de Baleares: mapa interactivo, filtros, ficha de playa y estado compartible por URL.

- **Estado:** v0.3 en curso · seed de 19 playas + muestreo OSM de 456 por API v1 · Lighthouse 96/100/100/100 · desplegada.
- **Demo:** <https://costa-clara-k23.pages.dev>
- **Repo:** <https://github.com/JuampaMolina/costa-clara>
- **Local:** `C:\Users\Juampa\.t3\projects\costa-clara`
- **Usuario:** Juan Pastor Ruiz Molina (`JuampaMolina` en GitHub).

## Stack

- Angular 22.3 (standalone, signals, control flow)
- OpenLayers 10
- Tailwind CSS 4 vía PostCSS
- Vitest (unitarios) + Playwright (e2e)
- Wrangler (deploy)
- GitHub Actions + Cloudflare Pages
- npm (no pnpm)

## Cómo ejecutarlo

Node está en `C:\Program Files\nodejs` pero **no está en el PATH** de esta máquina. Añádelo al PATH o usa la ruta completa:

```powershell
$env:Path = 'C:\Program Files\nodejs;C:\Program Files\Git\cmd;' + $env:Path
Set-Location 'C:\Users\Juampa\.t3\projects\costa-clara'
npm start -- --port 4200
```

Abre **http://localhost:4200** (no `127.0.0.1`).

```powershell
npm run build          # build de producción
npm test -- --watch=false
npm run test:e2e       # Playwright, desktop + móvil
npm run data:import    # importa data/raw y regenera el dataset
npm run data:api       # genera la API estática en public/api/v1
npm run data:health    # valida integridad de los datasets
npm run data:check     # regenera y falla si hay drift
npm run data:example   # prueba el importador con el fixture
npm run lighthouse     # Lighthouse CI (3 pasadas, umbral 90)
npm run serve:dist     # sirve el build en :4300
npm run deploy         # build + deploy manual (requiere token de Cloudflare)
```

## Qué funciona (v0.3)

- Mapa de Baleares con OpenLayers, clustering, capas base (mapa/relieve/satélite), geolocalización, pantalla completa y selección de playa.
- 19 playas reales en `src/app/core/data/beaches.seed.ts` (calidad y servicios de ejemplo).
- API estática v1 en `public/api/v1/**` (`index.json`, `datasets/seed.json`, `datasets/osm.json`) generada por `npm run data:api`; cliente `BeachesApi` con validación, caché, carga, error y reintento.
- Muestreo OSM de 456 playas con nombre, activable con `?dataset=osm` o la ruta `/osm` y cargado bajo demanda desde la API. La calidad es `sin-datos`: **no es un dataset oficial**.
- Layout ultrawide/4K y selector de escala de interfaz (Auto/100–150 %).
- Filtros por texto, isla, calidad y bandera azul, sincronizados con la URL (`?q=&isla=&calidad=&bandera=&playa=`), con orden (`?orden=`) y contadores cross-filter.
- Búsqueda con debounce, apóstrofos y sinónimos baleares; panel “Más filtros” de servicios y accesibilidad (`?servicios=`, `?accesibilidad=`).
- Comparador de 0–3 playas con modal accesible y URL (`?comparar=`).
- Favoritos en `localStorage`, con filtro “Favoritas”, contador y sincronización entre pestañas.
- Ficha con calidad, servicios, última muestra, histórico con gráfica y tendencia, coordenadas, enlace a Google Maps y botón para compartir (Web Share API + portapapeles). Las 19 playas del seed tienen serie demo de 5 muestras; en OSM el histórico está vacío y se explica por qué.
- Procedencia visible: demo/oficial, fuente, licencia y fecha de actualización.
- Importador CSV con validación (`npm run data:import`), fixture de ejemplo y fallback al seed.
- Leyenda, diseño responsive y estado vacío.
- Página 404 propia y título/descripción/Open Graph dinámicos al abrir una playa; imagen OG 1200×630.
- Tests: 131 unitarios y 80 e2e (79 pasan; 1 skip de 4K en móvil) + axe, SEO, PWA, modo OSM y contrato API.
- i18n ES/EN/CA con selector, `?lang=` y persistencia; ES en el inicial y EN/CA
  lazy. Descripciones del seed traducidas (OSM cae a español).
- Storybook 10 con 5 componentes y 20 stories (`npm run storybook`).
- PWA con banner offline y aviso de actualización; mar con viento real; sitemap regenerable.
- CI (`.github/workflows/ci.yml`) con tests, build, e2e y Lighthouse (≥90); deploy automático en `main` (`.github/workflows/deploy.yml`). Lighthouse usa 3 pasadas y mediana; el informe queda como artefacto.

## Bugs y deuda conocidos

- **Dataset OSM incompleto (parcialmente resuelto):** CC-61 dejó 0 municipios
  `Baleares`, `blueFlag`/`lastSample` en `null`, descripciones en español o vacías
  e ids únicos. Quedan 424 playas sin servicios (CC-67), 456 sin calidad (CC-64) y
  23 nombres repetidos en coordenadas distintas (legítimos, ids únicos).
- **Frontend:** CC-81 hecho en lo estructural (`BeachesStore`,
  `BeachesSelectionStore`, `beaches-url.ts`); `beaches-page.ts` sigue siendo el
  componente grande de filtros/presentación, pero ya no importa datasets ni
  construye URLs a mano.
- **SEO del modo OSM:** resuelto en CC-69: `/osm` es canónica, `/real` redirige,
  `noindex, follow` y `buildBeachUrl` distingue dataset. CC-71/CC-82 (CI de datos)
  también están hechos.
- **NÁYADE:** scraper y join ya están en `main` como verificación interna (223/456
  playas), pero NÁYADE no tiene licencia de reutilización. No publicar sin permiso
  escrito; decisión en [ADR 0006](./docs/adr/0006-calidad-eea-nayade.md).

## Ramas pendientes

- `docs/equipo-agentes`: `TEAM.md` + `team/` ya están en `main` (CC-60); la rama
  puede borrarse.
- `feat/nayade-quality`: rebasada y mergeada; puede borrarse tras verificar CI.

## Git y despliegue

- `origin` → `https://github.com/JuampaMolina/costa-clara.git`, rama `main`.
- Cada push a `main` ejecuta **CI** y **Deploy** en paralelo. El deploy sube `dist/costa-clara/browser` al proyecto de Pages `costa-clara`.
- Secretos del repo: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. No se commitean.
- Detalles y rotación del token en [docs/despliegue.md](./docs/despliegue.md).
- `public/_redirects` da fallback SPA a `index.html`; sin él, recargar una URL con filtros daría 404.

## Estructura

```
src/app/
  core/
    api/beaches-api.ts         # cliente HTTP, validación y caché
    data/beaches.ts            # build-time: alimenta API/sitemap; el front no lo importa
    data/beaches.generated.ts  # salida del importador (null = demo)
    data/beaches-osm.generated.ts # fuente del generador de API, no del front
    data/beaches.seed.ts       # dataset de demostración
    models/beach.ts            # tipos, islas, calidades, colores, muestras
    services/favorites.ts      # favoritos en localStorage + tests
    utils/beach-filter.ts      # filtrado puro + tests
    utils/beach-history.ts     # muestras y tendencia + tests
    utils/data-import.ts       # validación del CSV + tests
    utils/geo.ts               # distancia Haversine + tests
  features/beaches/
    beaches-page.ts/html/scss  # estado, filtros, URL, títulos
    beach-map.ts               # OpenLayers: mapa, clustering, capas, ubicación
    beach-detail.ts            # ficha lateral
    beach-history.ts           # gráfica SVG del histórico
  features/not-found/
    not-found.ts               # 404
  app.ts / app.routes.ts       # shell y rutas
src/styles.css                 # Tailwind + estilos globales de OpenLayers
e2e/beaches.spec.ts            # flujos críticos con Playwright
playwright.config.ts
scripts/import-data.ts         # CLI del importador
scripts/build-api.ts           # genera public/api/v1/**
scripts/sample-osm.ts          # muestreo OSM (PoC)
scripts/build-osm-dataset.ts   # genera beaches-osm.generated.ts
public/api/v1/                 # API estática versionada
data/raw/example/              # fixture CSV (no oficial)
data/raw/overpass/             # muestreo OSM crudo + README
data/README.md                 # esquema de datos
.github/workflows/             # ci.yml + deploy.yml + update-data.yml
docs/api.md                    # contrato de la API v1
docs/datos.md                  # fuentes y licencias
docs/datos-reales.md           # viabilidad OSM/EEA/NÁYADE
docs/revision-backlog-2026-11-28.md # revisión y propuestas v0.3
docs/despliegue.md
TEAM.md / team/                # equipo de subagentes
BACKLOG.md                     # histórico + bloque v0.3
```

## Próximos pasos

1. **v0.3 / P0:** CC-64 (calidad EEA) y CC-65 (activar datos reales), **bloqueados
   por red**: `sdi.eea.europa.eu` no responde. El plan y el comando de descarga
   están en [docs/eea.md](./docs/eea.md). CC-61/63/79/80 ya están hechos.
2. **v0.3 / P1:** cerrado salvo CC-67 (Overpass inaccesible). CC-81 (stores de
   datos/selección/URL) ya está hecho.
3. **Bloqueos externos:** CC-67 (Overpass), CC-76 (faltan fotos con licencia) y
   CC-77 (CrUX/Lighthouse no medibles aquí). No inventar datos.
4. **v0.3 / P2:** fotos con licencia y CrUX. i18n del seed y favoritas entre
   datasets ya están hechos.
5. **Backend runtime:** solo si aparece una necesidad medida; la API v1 es
   estática y no hay que añadir Worker/D1 por ahora.
6. **Mantenimiento:** CrUX/Lighthouse, dependencias y revisión de datos.

El bloque v0.1–v0.2 (36 tickets) está cerrado; el v0.3 está abierto.

## Reglas y decisiones

- **Idioma de la UI:** español.
- **No inventar datos oficiales.** La calidad/servicios del seed son demo y deben seguir etiquetados como tales. Al conectar datos reales, cita la fuente y su licencia.
- **NÁYADE no se publica sin permiso escrito.** Sus datos no tienen licencia de reutilización; el scraper y el join son verificación interna y `data/generated/*` está ignorado por git.
- **API-first, sin backend runtime.** Los datos se sirven en `/api/v1/**`; el front no importa datasets. Si se añade Worker/D1/Supabase, documenta variables de entorno, secretos y ADR.
- **No cambiar el stack** (Angular/OpenLayers/Tailwind) ni migrar a otro framework.
- **Tailwind 4** se configura con `.postcssrc.json` y `@import "tailwindcss"` en `src/styles.css`. No hace falta `tailwind.config.js`.
- **Presupuesto de bundle:** 700 kB warning / 1.2 MB error. Ahora mismo **~402 kB inicial** (~100,7 kB transferidos) + 329,98 kB de mapa diferido; el OSM ya no está en el bundle.
- **No tocar el CV** de `C:\Users\Juampa\.t3\projects\cv`; es otro repo.

## Criterio de “terminado”

- `npm run build`, `npm test -- --watch=false` y `npm run test:e2e` pasan.
- CI y Deploy en verde en GitHub Actions.
- La demo pública carga, mantiene los filtros al recargar y no tiene errores de consola.
- README, HANDOFF y BACKLOG reflejan el estado real.
