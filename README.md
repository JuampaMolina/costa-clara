# Costa Clara

[![CI](https://github.com/JuampaMolina/costa-clara/actions/workflows/ci.yml/badge.svg)](https://github.com/JuampaMolina/costa-clara/actions/workflows/ci.yml)
[![Deploy](https://github.com/JuampaMolina/costa-clara/actions/workflows/deploy.yml/badge.svg)](https://github.com/JuampaMolina/costa-clara/actions/workflows/deploy.yml)
[![Lighthouse](https://img.shields.io/badge/Lighthouse-96%2F100%2F100%2F100-0f9f6e)](./docs/rendimiento.md)

Observatorio de playas y calidad del agua de Baleares. Un mapa interactivo para consultar el estado de las playas, sus servicios y su ubicación.

**Demo:** <https://costa-clara-k23.pages.dev>

> **Si eres el agente que continúa el proyecto, lee [HANDOFF.md](./HANDOFF.md) antes de tocar código.**

> **Estado:** v0.3 en curso · dataset curado de 19 playas + muestreo OSM de 456 playas servido por API v1. La calidad del agua sigue siendo de demostración; el modo OSM no tiene calidad oficial (`sin-datos`). Ver [BACKLOG.md](./BACKLOG.md#v03--datos-reales-dataset-osm-y-pulido).

## Stack

- Angular 22 (standalone, signals, control flow)
- OpenLayers
- Tailwind CSS 4
- Vitest (tests unitarios)
- Playwright (e2e y capturas)
- GitHub Actions (CI/CD) + Cloudflare Pages

## Desarrollo

```bash
npm install
npm start
```

Abre `http://localhost:4200`.

## Scripts

```bash
npm start        # servidor de desarrollo
npm run build    # build de producción
npm test         # tests unitarios
npm run test:e2e # tests e2e con Playwright (desktop + móvil)
npm run lighthouse   # Lighthouse CI sobre el build de producción (>=90)
npm run serve:dist   # sirve dist/costa-clara/browser en :4300
npm run data:import  # importa data/raw y regenera el dataset
npm run data:api     # genera la API estática en public/api/v1
npm run data:health  # valida integridad de los datasets
npm run data:check   # regenera y falla si hay drift
npm run data:example # prueba el importador con el fixture
npm run deploy   # build + deploy manual a Cloudflare Pages
```

## Despliegue

- **Producción:** <https://costa-clara-k23.pages.dev>
- **Cloudflare Pages** con deploy automático en cada push a `main` mediante [deploy.yml](./.github/workflows/deploy.yml).
- Build: `npm run build` → `dist/costa-clara/browser`.
- Rutas SPA: `public/_redirects` (recargar `?isla=mallorca` no da 404).
- Deploy manual: `npm run deploy` con `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID` en el entorno.

Instrucciones y rotación del token en [docs/despliegue.md](./docs/despliegue.md).

## Documentación

- [Equipo de subagentes](./TEAM.md)
- [API de datos v1](./docs/api.md)
- [Arquitectura front/back y bundle](./docs/arquitectura.md)
- [Revisión del backlog (28 nov 2026)](./docs/revision-backlog-2026-11-28.md)
- [Caso de estudio](./docs/caso-de-estudio.md)
- [ADRs](./docs/adr/)
- [Fuentes de datos](./docs/datos.md)
- [Privacidad](./docs/privacidad.md)
- [Rendimiento](./docs/rendimiento.md)
- [Storybook](./docs/storybook.md)
- [Despliegue](./docs/despliegue.md)

## Qué hay hecho

- Mapa OpenLayers con clustering, capas base (mapa, relieve y satélite), geolocalización, pantalla completa y leyenda colapsable.
- Filtros por texto, isla, calidad y bandera azul, con orden y contadores cross-filter.
- Búsqueda con debounce, sinónimos baleares y panel de filtros avanzados (servicios y accesibilidad).
- Comparador de 0–3 playas con modal accesible y URL compartible.
- Estado de filtros y playa seleccionada en la URL (compartible).
- Ficha de playa con calidad, servicios, última muestra, histórico con gráfica, coordenadas y enlace a cómo llegar. Las 19 playas del seed tienen serie demo de 5 muestras (dato de ejemplo, no oficial).
- Procedencia visible: datos demo, muestreo OSM u oficiales, con fuente y licencia.
- Favoritos guardados en `localStorage` y enlace para compartir la ficha.
- Leyenda de calidad y diseño responsive.
- Página 404 propia, título y metadatos dinámicos por playa.
- Imagen OG 1200×630 y metas Open Graph/Twitter.
- Accesibilidad WCAG AA con axe, foco visible y `prefers-reduced-motion`.
- Estado del mar en la ficha (Open-Meteo Marine) y analítica sin cookies/PII.
- Reportar datos incorrectos y SEO técnico (sitemap, JSON-LD, canonical).
- PWA instalable con offline, banner sin conexión y aviso de nueva versión.
- Mar con oleaje, periodo, temperatura y viento reales; sitemap regenerable.
- i18n ES/EN/CA con selector, `?lang=` y persistencia; ES en el inicial y EN/CA
  lazy. Descripciones del seed traducidas (OSM cae a español).
- API estática v1 (`/api/v1/**`) con 19 + 456 playas, validación de contrato,
  caché CDN/PWA y cliente `BeachesApi` con carga, error y reintento. El front no
  importa datasets: pide seed y OSM por HTTP; EN/CA se cargan bajo demanda.
- Muestreo OSM de 456 playas con nombre y modo de prueba `?dataset=osm` / `/osm`
  (`/real` redirige a `/osm`; calidad `sin-datos`, noindex) cargado bajo demanda.
  Dataset saneado: sin municipios placeholder, `blueFlag`/`lastSample`
  desconocidos y descripciones en español o vacías.
- Layout ultrawide/4K y selector de escala de interfaz (Auto/100–150 %).
- Tests: 131 unitarios y 80 e2e (79 pasan; 1 skip de 4K en móvil).
- Importador CSV con validación, fixture y fallback al dataset demo.
- CI con tests, build, e2e y **Lighthouse**; deploy automático en Cloudflare Pages.
- Dataset semilla de 19 playas reales (calidad y servicios de ejemplo).

## Calidad

Lighthouse 13.6 sobre el build de producción (móvil, servido estático):

| Categoría | Puntuación |
| --- | ---: |
| Performance | **96** |
| Accessibility | **100** |
| Best practices | **100** |
| SEO | **100** |

El workflow de CI ejecuta `npm run lighthouse` (3 pasadas, mediana) y **falla si
cualquier categoría baja de 90**. El detalle de la medición está en
[docs/rendimiento.md](./docs/rendimiento.md).

## Próximos pasos

1. **v0.3 / P0:** decidir la vía legal de NÁYADE, importar la calidad EEA
   (CC BY 4.0) y activar `dataStatus: real`. La API v1, la carga diferida y el
   saneamiento OSM ya están hechos (CC-79/CC-80/CC-61).
2. **P1:** SEO del modo OSM (`noindex`/canonical), rendimiento con 456 playas,
   accesibilidad, PWA versionada y API estática si el ADR lo aprueba.
3. **P2:** i18n del contenido del dataset, fotos con licencia, CrUX y
   favoritos/comparador entre datasets.
4. Backend/PostGIS solo si el dataset crece; hoy el JSON estático es suficiente.
5. Medición de campo (CrUX) y mantenimiento de dependencias.

El bloque v0.1–v0.2 (36 tickets) está cerrado; el v0.3 está abierto en
[BACKLOG.md](./BACKLOG.md#v03--datos-reales-dataset-osm-y-pulido). La revisión que
lo justifica está en [docs/revision-backlog-2026-11-28.md](./docs/revision-backlog-2026-11-28.md).

## Datos

Los nombres y las coordenadas son reales. La calidad, los servicios y las fechas son de demostración. Antes de publicar datos reales hay que citar la fuente oficial y su licencia.

El importador está en `npm run data:import`; el esquema y las fuentes candidatas están en [data/README.md](./data/README.md) y [docs/datos.md](./docs/datos.md).

## Licencia

MIT
