# Backlog de Costa Clara

Listado de tickets para evolucionar la app desde la v0.3 actual hasta una v1.0 publicable y presentable en portfolio.

> **Contexto:** 19 playas curadas de demostración + muestreo OSM de 456 playas, mapa OpenLayers con clustering, filtros sincronizados con la URL, ficha lateral, CI/CD y e2e. Sin backend; la calidad real (EEA) aún no está integrada.

**Estado:** bloque v0.1–v0.2 cerrado (36/36) · bloque **v0.3** abierto (21 tickets; CC-79/CC-80 hechos) · actualizado 2026-11-28.

> **Revisión 28 nov 2026:** el producto avanzó por encima del backlog. `main` ya
> tiene el muestreo OSM de 456 playas, la ruta `/osm`, el layout ultrawide/4K y el
> selector de escala. La revisión completa, con evidencias y propuestas, está en
> [docs/revision-backlog-2026-11-28.md](./docs/revision-backlog-2026-11-28.md).
> El bloque v0.3 empieza en [§ v0.3](#v03--datos-reales-dataset-osm-y-pulido).

## Hecho

- ✅ **CC-01** Deploy en Cloudflare Pages (auto-deploy desde `main`).
- ✅ **CC-02** CI con GitHub Actions (tests, build y e2e).
- ✅ **CC-03** Playwright configurado + 30 e2e (desktop y móvil).
- ✅ **CC-04** README, HANDOFF y BACKLOG al día.
- ✅ **CC-05** ESLint 10 + Prettier + axe en CI.
- ✅ **CC-06** 404 propia, títulos y metadatos dinámicos.
- ✅ **CC-10** Fuentes y licencias documentadas en `docs/datos.md`.
- ✅ **CC-11** Modelo v1 con muestras, servicios tipados y procedencia.
- ✅ **CC-12** Importador CSV validado + ejemplo y fallback al seed.
- ✅ **CC-13** Workflow mensual de importación y PR automático.
- ✅ **CC-14** Histórico de muestras por playa.
- ✅ **CC-15** Procedencia demo/oficial, fuente y licencia en la ficha.
- ✅ **CC-16** Tests del importador con casos válidos y errores.
- ✅ **CC-20** Gráfica SVG del histórico y tendencia.
- ✅ **CC-21** Comparador 0–3 con modal accesible y URL.
- ✅ **CC-22** Favoritos con `localStorage`, filtro y sincronización entre pestañas.
- ✅ **CC-23** Orden y contadores cross-filter en islas y calidad.
- ✅ **CC-24** Búsqueda con debounce, apóstrofos y sinónimos baleares.
- ✅ **CC-25** Filtros avanzados de servicios y accesibilidad.
- ✅ **CC-26** Compartir ficha con Web Share API y fallback al portapapeles.
- ✅ **CC-27** Estado del mar con Open-Meteo Marine en la ficha.
- ✅ **CC-28** Reportar un dato con issue prellenada.
- ✅ **CC-43** Analítica sin cookies/PII con eventos locales y Plausible opcional.
- ✅ **CC-30** Geolocalización, orden por distancia y marcador de posición.
- ✅ **CC-31** Capas base: mapa, relieve y satélite con atribución.
- ✅ **CC-32** Leyenda colapsable y mapa a pantalla completa.
- ✅ **CC-33** Sincronía lista↔mapa con marcador resaltado.
- ✅ **CC-34** Alternativa textual, live regions y foco en el mapa.
- ✅ **CC-40** PWA instalable, service worker y offline validado.
- ✅ **CC-41** Carga diferida y Lighthouse 98/100/100/100.
- ✅ **CC-42** Imagen OG 1200×630 y metas Open Graph/Twitter.
- ✅ **CC-50** Auditoría axe WCAG AA, foco, contraste y reduced motion.
- ✅ **CC-51** Storybook 10 con 5 componentes y 20 stories.
- ✅ **CC-52** i18n ES/EN/CA con selector, `?lang=` y persistencia.
- ✅ **CC-53** robots, sitemap, JSON-LD, canonical y og:url.
- ✅ **CC-54** Caso de estudio y 4 ADRs.
- ✅ **Post-backlog (sin ticket)** Muestreo OSM de 456 playas, modo `?dataset=osm` y ruta `/osm` (calidad `sin-datos`).
- ✅ **Post-backlog (sin ticket)** Layout ultrawide/4K y selector de escala de interfaz (Auto/100–150 %).

## Revisión 2026-11-28

El bloque anterior está cerrado, pero desde entonces entraron en `main` cambios
que no tienen ticket: muestreo OSM (456 playas), modo `?dataset=osm`, ruta `/osm`,
layout ultrawide/4K y selector de escala. También hay dos ramas pendientes:
`feat/nayade-quality` (scraper y join de NÁYADE) y `docs/equipo-agentes` (equipo
de subagentes). El estado real del producto es **v0.3 en curso**, no “36/36 y
nada más”.

### Qué está realmente cerrado, parcial o desactualizado

| Ticket                   | Estado real                                                           | Acción       |
| ------------------------ | --------------------------------------------------------------------- | ------------ |
| CC-41 Rendimiento        | El OSM subió el inicial a 560,60 kB; la API v1 lo dejó en **~402 kB** | CC-80 ✅     |
| CC-42 Fotos / OG         | Solo hay OG genérica; no hay fotos de playas                          | CC-76        |
| CC-52 i18n               | UI + seed traducidos; OSM cae a español                               | CC-75 ✅     |
| CC-53 SEO                | `/osm` ya tiene `noindex`, canonical propio y `/real` redirige        | CC-69 ✅     |
| CC-54 Caso de estudio    | No menciona OSM, `/osm`, NÁYADE ni ultrawide                          | CC-74        |
| CC-04 Documentación viva | README/HANDOFF no reflejan 456 playas ni ramas pendientes             | CC-74        |
| CC-13 Actualización      | Workflow CSV sin fetch; no cubre OSM/EEA                              | CC-68        |
| CC-15 Procedencia        | El modo OSM etiqueta `blueFlag: false` aunque sea desconocido         | CC-61        |
| CC-34/CC-50 A11y         | Probado con 19 playas, no con 456                                     | CC-72        |
| CC-03/CC-51 Tests        | 131 unitarios y 80 e2e; los scripts de datos aún no tienen tests      | CC-71, CC-82 |

### Evidencia que justifica el bloque

- **OSM**: 456 playas; tras CC-61, 440 sin municipio (16 con municipio real y 0
  con `Baleares`), 456 con `blueFlag: null` y `lastSample: null`, 246 descripciones
  vacías y 0 con términos ingleses; 23 nombres repetidos en coordenadas distintas
  y 456 ids únicos.
- **Bundle**: el OSM embebido subió el inicial a 560,60 kB; tras sacarlo a la API
  v1 queda en **~402 kB** (~100,7 kB transferidos) + 329,98 kB de mapa diferido.
- **NÁYADE**: 160 zonas, 7.005 muestras y 223/456 playas emparejadas; sin licencia
  de reutilización publicada.
- **Tests**: 131 unitarios y 80 e2e (79 pasan; 1 skip de 4K en móvil).

---

## v0.3 · Datos reales, dataset OSM y pulido

**Objetivo:** convertir el muestreo OSM en un dataset publicable y con calidad
oficial (EEA), sin romper el bundle, el SEO ni la accesibilidad. **Regla:** no se
publica NÁYADE sin permiso escrito; no se mezcla demo con oficial. **Arquitectura:**
API estática `v1` + frontend delgado ([ADR 0005](./docs/adr/0005-api-datos-estatica.md)).

| ID           | Ticket                                                                                                   | P   | T   | Agentes                |            Tope | Depende      |
| ------------ | -------------------------------------------------------------------------------------------------------- | --- | --- | ---------------------- | --------------: | ------------ |
| **CC-61** ✅ | Sanear el dataset OSM (isla, municipio, `blueFlag`, descripciones, duplicados)                           | P0  | M   | Ledger + Probe         |          0,40 $ | —            |
| **CC-79** ✅ | API de datos v1: contrato, generador, caché y ADR                                                        | P0  | S   | Vega + Ledger + Quill  |          0,25 $ | —            |
| **CC-80** ✅ | Cliente API y carga diferida del dataset OSM                                                             | P0  | M   | Lumen + Forge + Probe  |          0,25 $ | CC-79        |
| **CC-63** ✅ | Decisión legal NÁYADE y rebase/cierre de `feat/nayade-quality`                                           | P0  | S   | Quill + Atlas          |          0,10 $ | —            |
| **CC-64** ⛔ | Importar calidad EEA (CC BY 4.0) y unirla a las playas (bloqueado: SDI inaccesible)                      | P0  | L   | Ledger + Quill         |          0,60 $ | CC-61        |
| **CC-65** ⛔ | Activar dataset real (`dataStatus: real`), atribución y sitemap (depende de CC-64)                       | P0  | M   | Ledger + Forge + Quill |          0,30 $ | CC-64        |
| **CC-60** ✅ | Integrar `TEAM.md` y `team/` en `main` y mantener el contrato                                            | P1  | S   | Atlas + Quill          |          0,05 $ | —            |
| **CC-67** ⛔ | Join espacial de servicios OSM (`toilets`, `shower`, `parking`, bares) — bloqueado: Overpass inaccesible | P1  | M   | Ledger                 |          0,35 $ | CC-61        |
| **CC-68** ✅ | Actualización programada OSM/EEA con PR y detección de formato                                           | P1  | M   | Ledger + Probe         |          0,30 $ | CC-64, CC-79 |
| **CC-69** ✅ | Modo OSM: ruta, URL, canonical y `noindex`                                                               | P1  | S   | Forge + Probe          |          0,15 $ | CC-80        |
| **CC-70** ✅ | Rendimiento y UX con 456 playas (content-visibility + presupuesto DOM)                                   | P1  | M   | Forge + Probe          |          0,30 $ | CC-80        |
| **CC-71** ✅ | CI de datos: `data:health`, `data:check` y tests de scripts                                              | P1  | S   | Probe                  |          0,10 $ | CC-61, CC-79 |
| **CC-72** ✅ | Accesibilidad y e2e del modo OSM (axe, teclado, 456)                                                     | P1  | S   | Probe + Iris           | 0,15 $ + 0,10 € | CC-69        |
| **CC-73** ✅ | PWA/offline con datasets versionados y aviso de datos obsoletos                                          | P1  | M   | Forge + Probe          |          0,20 $ | CC-80        |
| **CC-74** ✅ | README, HANDOFF, caso de estudio y ADRs al día                                                           | P1  | S   | Quill                  |          0,10 $ | CC-65        |
| **CC-81** ✅ | Refactor del frontend: stores de datos/selección y URL puros                                             | P1  | M   | Lumen + Forge          |          0,35 $ | CC-80        |
| **CC-82** ✅ | Contratos de API y CI de datos (tests + drift)                                                           | P1  | S   | Vega + Probe           |          0,15 $ | CC-79        |
| **CC-75**    | i18n del contenido: seed ✅ (ES/EN/CA); OSM cae a español                                                | P2  | M   | Forge + Quill          |          0,35 $ | CC-65        |
| **CC-76** ⛔ | Fotos con licencia en AVIF/WebP y OG por playa — bloqueado: faltan assets/licencias                      | P2  | M   | Iris + Forge + Quill   | 0,20 $ + 0,30 € | CC-65        |
| **CC-77** ⛔ | CrUX/Lighthouse y mantenimiento de dependencias — bloqueado: CrUX/Lighthouse externos                    | P2  | S   | Probe                  |          0,10 $ | CC-80        |
| **CC-78** ✅ | Favoritos y comparador entre datasets con ids estables                                                   | P2  | S   | Forge                  |          0,15 $ | CC-80        |

**Total estimado:** ~4,9 $ de Go + ~0,4 € de Google. Los tickets L se parten si el
brief supera 2k tokens. Si un ticket llega a su tope, el agente para y reporta; no
sigue “hasta que salga”.

### Hecho el 28 nov 2026 (API-first)

- ✅ **CC-79 · API v1 estática.** `scripts/build-api.ts` genera
  `public/api/v1/index.json`, `datasets/seed.json` y `datasets/osm.json` con
  `meta` (versión, dataset, `count`, `status`, `sources`, conteos), caché
  (`public/_headers`) y PWA (`ngsw-config.json`). Contrato en
  [docs/api.md](./docs/api.md) y [ADR 0005](./docs/adr/0005-api-datos-estatica.md).
- ✅ **CC-80 · Cliente y carga diferida.** `BeachesApi` valida el contrato en
  runtime, cachea en memoria y permite reintentar. El dataset OSM ya no se
  importa en `beaches.ts`; se pide al activar `?dataset=osm` o `/osm`. La lista
  muestra carga, error y reintento.
- ✅ **Bundle: seed por API + i18n lazy.** El front pide también
  `/api/v1/datasets/seed.json` y carga EN/CA con `import()`; inicial
  **423,75 → 401,88 kB** (106,51 → 100,67 kB transferidos).
- ✅ **CC-61 · Dataset OSM saneado.** `buildOsmDataset` vive en
  `core/utils/osm-dataset.ts` con tests; 0 municipios `Baleares`, 0 descripciones
  en inglés, `blueFlag`/`lastSample` en `null`, ids únicos y servicios mapeados.
  La UI oculta municipio vacío y muestra «Sin datos» para bandera desconocida.
- ✅ **CC-69 · Modo OSM honesto.** `/osm` es la ruta canónica, `/real` redirige,
  `noindex, follow` + canonical propio y `buildBeachUrl` distingue dataset.
- ✅ **CC-81 (fase 1) · Store de datos.** `BeachesStore` saca dataset, carga,
  caché y error de la página.
- ✅ **CC-81 (fase 2) · URL pura.** `beaches-url.ts` centraliza query params y
  share URL con tests; la página deja de construir URLs a mano.
- ✅ **CC-81 (fase 3) · Selección/comparador.** `BeachesSelectionStore` saca
  selección, comparador, avisos y anuncios; la ficha y el mapa ya son
  `input`/`output`.
- ✅ **CC-71 + CC-82 · CI de datos.** `data:health` valida placeholders, ids,
  coordenadas, descripciones y `blueFlag`; `data:check` regenera OSM/API y falla
  si hay drift. Ambos corren en CI y tienen tests.
- ✅ **CC-63 · NÁYADE interno.** `feat/nayade-quality` rebasada y mergeada como
  herramienta de verificación (160 zonas, 7.005 muestras, 223/456 playas). EEA
  es la única fuente publicable; NÁYADE no entra en `/api/v1/**` ni en la UI sin
  permiso escrito. Decisión en [ADR 0006](./docs/adr/0006-calidad-eea-nayade.md).
- ✅ **CC-68 · Actualización programada.** `update-data.yml` valida salud y
  determinismo antes de importar, regenera la API y abre PR con
  `beaches.generated.ts` + `public/api/v1`.
- ✅ **CC-72 · A11y del modo OSM.** axe cubre `/osm` con 456 playas; teclado y
  live regions siguen en los e2e existentes.
- ✅ **CC-70 · Rendimiento 456.** `content-visibility` en las filas y e2e con
  presupuesto DOM: 456 filas ≈ 7.019 nodos (< 7.500), sin virtualizar.
- ✅ **CC-73 · PWA y datos obsoletos.** La API ya se cachea 1 h; el store guarda
  `generatedAt` y avisa si el muestreo tiene más de 30 días. e2e cubre el aviso.
- ✅ **CC-60 · Equipo en `main`.** `TEAM.md` + `team/` versionados; rama
  `docs/equipo-agentes` prescindible.
- ✅ **CC-74 · Documentación.** README, HANDOFF, caso de estudio, `docs/api.md` y
  ADRs 0005/0006/0007 reflejan API, modos de dataset y calidad EEA/NÁYADE.
- ✅ **CC-75 (seed).** Las 19 descripciones curadas tienen EN/CA; la ficha usa
  `descriptionI18n` y cae a `description` si falta el idioma. El muestreo OSM
  mantiene el español.
- ✅ **Histórico demo completo del seed.** Las 16 playas que solo tenían
  `lastSample` reciben una serie demo de 5 muestras; el badge de demostración
  sigue visible. Es dato de ejemplo, no analítica oficial.
- ✅ **CC-78 · Favoritas entre datasets.** Si las favoritas no están en el
  conjunto activo, la vista vacía lo explica y ofrece cambiar de conjunto.
- ⛔ **CC-64/CC-65 bloqueados por red.** `sdi.eea.europa.eu` (host del xlsx de
  41 MB) hace timeout y `discodata`/`discomap` dan 502; `www.eea.europa.eu` sí
  responde. `npm run data:eea:fetch` deja el fichero en `data/raw/eea/`
  (ignorado) cuando el host sea accesible. Plan y criterios en
  [docs/eea.md](./docs/eea.md). No se inventa la calidad.
- **Evidencia:** bundle inicial **560,60 → ~402 kB** (~100,7 kB transferidos);
  131 unitarios y 80 e2e (79 pasan; 1 skip de 4K en móvil).
- **Re-scoped:** CC-62 se absorbe en CC-80; CC-66 se absorbe en CC-79. No se
  mantienen como tickets duplicados.

### Bloqueos externos (28 nov 2026)

| Ticket          | Bloqueo                                                                                     | Evidencia / siguiente paso                              |
| --------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| **CC-64/CC-65** | El xlsx de EEA vive en `sdi.eea.europa.eu`, que no responde; `discodata`/`discomap` dan 502 | `npm run data:eea:fetch` + [docs/eea.md](./docs/eea.md) |
| **CC-67**       | Overpass (`overpass-api.de`, kumi, private.coffee) no responde                              | Reintentar desde otra red/CI y ejecutar el join         |
| **CC-76**       | No hay fotos con licencia ni presupuesto para adquirirlas                                   | Aportar assets con autoría/licencia                     |
| **CC-77**       | CrUX/Lighthouse requieren red/Chrome y no se pueden medir aquí                              | Ejecutar en CI o local con Lighthouse                   |

Ninguno de estos bloqueos justifica inventar datos: el modo OSM sigue `sampled`
y NÁYADE queda fuera de la API.

### Detalle de los P0

**CC-61 · Sanear el dataset OSM** · P0 · M · Ledger + Probe · ≤ 0,40 $

- **Qué:** corregir la generación de `beaches-osm.generated.ts`: isla por polígono
  o municipio (no solo centroide), municipio real o vacío (nunca `Baleares`),
  `blueFlag` desconocido (`null`, no `false`), `lastSample` nulo, descripciones en
  español o vacías, nombres duplicados y slugs estables.
- **Archivos:** `scripts/build-osm-dataset.ts`, `src/app/core/data/beaches-osm.generated.ts`,
  `src/app/core/models/beach.ts`, `src/app/core/api/beaches-api.ts` (validator),
  tests de normalización.
- **Hecho cuando:** 0 municipios placeholder; `blueFlag` distingue
  `true`/`false`/desconocido; 0 descripciones con términos OSM en inglés; 0 ids
  duplicados; build y tests pasan; el dataset es determinista.
- **No tocar:** UI, rutas, seed, NÁYADE.

**CC-79 / CC-80 · API v1 y cliente delgado** · ✅ Hecho 2026-11-28

- **Qué:** `scripts/build-api.ts` genera `public/api/v1/**`; `BeachesApi` valida,
  cachea y permite reintentar; `beaches.ts` ya no importa OSM y la página lo pide
  al activar `?dataset=osm` o `/osm`.
- **Archivos:** `scripts/build-api.ts`, `public/api/v1/**`, `public/_headers`,
  `ngsw-config.json`, `src/app/core/api/beaches-api.ts`, `beaches-page.ts/html`.
- **Evidencia:** inicial 560,60 → **~402 kB**; 131 unitarios y 80 e2e (79 pasan);
  carga/error/reintento cubiertos.
- **Pendiente:** refactor profundo de componentes (CC-81) y CI de contrato
  (CC-82).

**CC-63 · Decisión legal NÁYADE** · ✅ Hecho 2026-11-28 · P0 · S · Quill + Atlas

- **Qué:** decidir si se pide autorización escrita al Ministerio de Sanidad o si
  NÁYADE queda como verificación interna. Rebasear `feat/nayade-quality`, resolver
  conflictos en `docs/datos.md`/`docs/datos-reales.md` y dejar la rama mergeable o
  archivada.
- **Hecho:** rama rebasada y mergeada; decisión en
  [ADR 0006](./docs/adr/0006-calidad-eea-nayade.md): EEA publicable, NÁYADE solo
  interno. `data/generated/*` sigue ignorado y NÁYADE no entra en la API.
- **Evidencia:** tests de `water-sampling` en verde; 131 unitarios en la rama.

**CC-64 · Importar calidad EEA** · P0 · L · Ledger + Quill · ≤ 0,60 $

- **Qué:** descargar la clasificación EEA (CC BY 4.0), filtrar ES-IB, unir por zona
  o coordenadas y generar muestras con fecha, calidad, fuente y licencia.
- **Archivos:** `scripts/fetch-eea.ts`, `scripts/build-water-quality.ts`,
  `data/raw/eea/`, `data/generated/`, tests de unión.
- **Hecho cuando:** cada muestra tiene fuente y licencia; el criterio de unión está
  documentado; no se inventan muestras; el dataset sigue siendo determinista.
- **Riesgo:** la descarga EEA no se pudo validar desde el sandbox; probarla desde
  CI/local y dejar el workflow en rojo si el endpoint cambia.
- **No tocar:** NÁYADE, seed, UI.

**CC-65 · Activar datos reales** · P0 · M · Ledger + Forge + Quill · ≤ 0,30 $

- **Qué:** pasar el dataset publicado a `dataStatus: real`, mostrar fuente,
  licencia y fecha en ficha y footer, regenerar sitemap y actualizar el badge.
- **Hecho cuando:** es imposible confundir demo con oficial; el sitemap solo
  incluye playas publicadas; `npm run build`, unitarios y e2e pasan; README y
  HANDOFF lo reflejan.
- **No tocar:** NÁYADE sin permiso.

### Detalle de los P1/P2 (resumen)

- **CC-60:** mergear `docs/equipo-agentes`; `TEAM.md` deja de vivir en una rama.
- **CC-81:** refactor con Lumen: store de datos, componentes que solo pintan, sin
  imports de datasets ni `fetch` en componentes; tests de carga/error.
- **CC-82:** contratos de API y CI: validar `meta`/`count`, `data:check` y tests
  de los scripts; un contrato roto debe fallar en CI.
- **CC-67:** join espacial ≤150 m para aseos, duchas, aparcamiento y chiringuito;
  mapear a `ServiceId` y añadir tests.
- **CC-68:** extender `update-data.yml` a OSM/EEA; si la fuente cambia de formato,
  el workflow falla en rojo y no publica datos vacíos.
- **CC-69 ✅:** `/osm` es la ruta canónica del muestreo, `/real` redirige, la
  página lleva `noindex, follow` + canonical propio y `buildBeachUrl` distingue
  dataset. La SEO del seed sigue siendo indexable.
- **CC-70:** medir filtros, lista y clustering con 456; virtualizar la lista si
  hace falta; e2e de búsqueda/filtro/selección.
- **CC-71:** `data:health` (contadores y umbrales) y `data:check` (drift) en CI;
  tests de los scripts de datos.
- **CC-72:** axe, teclado, live regions y consola limpia en `/osm`, 456 playas,
  390/1440/2560.
- **CC-73:** cache versionada por dataset y aviso de datos obsoletos; no servir OSM
  viejo como actual.
- **CC-74:** README, HANDOFF, caso de estudio y ADR 0007 (seed vs OSM); el 0005
  (API estática) y el 0006 (calidad EEA/NÁYADE) ya están escritos.
- **CC-75 ✅ (seed):** descripciones EN/CA con fallback a español; los topónimos
  no se traducen. El muestreo OSM mantiene el texto español.
- **CC-76:** fotos con autoría/licencia, AVIF/WebP, `srcset` y OG por playa.
- **CC-77:** medir LCP/TBT/CrUX tras CC-80 y actualizar dependencias.
- **CC-78 ✅:** favoritos con ids estables; si están en otro dataset, la vista
  vacía lo explica y ofrece cambiar de conjunto.

### Roadmap v0.3

| Sprint                  | Objetivo                          | Tickets                                  |
| ----------------------- | --------------------------------- | ---------------------------------------- |
| **S5 · Sanear OSM**     | Dataset publicable y API estable  | CC-61, CC-69, CC-71, CC-82               |
| **S6 · Calidad real**   | EEA + activación + atribución     | CC-63, CC-64, CC-65, CC-68               |
| **S7 · Producto 456**   | Refactor, rendimiento, a11y y PWA | CC-67, CC-70, CC-72, CC-73, CC-81        |
| **S8 · Portfolio v1.0** | i18n, fotos, docs y medición      | CC-60, CC-74, CC-75, CC-76, CC-77, CC-78 |

## Propuestas de mejora

Además de los tickets, se propone:

1. **Un solo contrato de datos:** `blueFlag: boolean | null`, `lastSample:
string | null`, municipio real o vacío. “No consta” no es “no tiene”.
2. **Scripts de datos con tests y CI:** `data:health` y `data:check`; sin ellos, el
   dataset se degrada sin que nadie lo vea.
3. **NÁYADE solo como verificación** hasta permiso escrito; EEA como fuente
   publicable. Documentarlo en un ADR.
4. **Ruta `/osm` honesta:** es un muestreo OSM, no una fuente oficial. Ya tiene
   `noindex`, canonical propio y `/real` redirige.
5. **Selector de dataset fuera del header principal** o marcado como experimental;
   el usuario normal no debe comparar 19 playas curadas con 456 sin calidad.
6. **API-first y contrato versionado:** los datos se sirven en `/api/v1/**` y el
   front no importa datasets. Presupuesto más estricto (~500 kB warning) tras
   CC-80.
7. **Frontend delgado (Lumen):** componentes que solo pintan; store/servicio para
   datos, carga y error; ningún `fetch` en componentes.
8. **Issues, labels y milestone v0.3**; plantilla de PR con checklist de fuente,
   licencia, muestra verificada y atribución.
9. **Coste por ticket**: anotar el coste real al cerrar y parar al superar el tope.
10. **Capturas 390/1440/2560 en CI** para que Iris/Probe revisen sin reejecutar todo.
11. **Actualizar README/HANDOFF al cerrar cada bloque**; hoy el “36/36” oculta el
    trabajo real.
12. **Normalizar finales de línea:** `npm run format:check` marca 23 archivos
    preexistentes por CRLF en Windows. Añadir `.gitattributes` (`* text=auto
eol=lf`) y formatear una vez en un PR aparte; no mezclarlo con features.

## Cómo leer esto

| Campo         | Valores                                                                 |
| ------------- | ----------------------------------------------------------------------- |
| **Prioridad** | `P0` bloquea publicar · `P1` siguiente iteración · `P2` mejora deseable |
| **Tamaño**    | `S` ≤ 4 h · `M` 1–2 días · `L` 3–5 días                                 |
| **Depende**   | Tickets que conviene cerrar antes                                       |

Reglas del proyecto que aplican a todos los tickets: UI en español, no inventar datos oficiales (todo dato real debe citar fuente y licencia), no añadir backend sin documentarlo, no cambiar el stack, y no tocar el repo del CV.

---

## Resumen por épica (bloque v0.1–v0.2, histórico)

| Épica                          | Tickets | P0    | P1     | P2     |
| ------------------------------ | ------- | ----- | ------ | ------ |
| E0 · Fundaciones y publicación | 6       | 4     | 2      | 0      |
| E1 · Datos reales              | 7       | 3     | 4      | 0      |
| E2 · Producto y ficha          | 9       | 0     | 6      | 3      |
| E3 · Mapa                      | 5       | 0     | 3      | 2      |
| E4 · PWA y rendimiento         | 4       | 0     | 1      | 3      |
| E5 · Calidad y portfolio       | 5       | 0     | 3      | 2      |
| **Total**                      | **36**  | **7** | **19** | **10** |

## Roadmap del bloque anterior (histórico)

| Sprint                      | Objetivo                                     | Tickets                           |
| --------------------------- | -------------------------------------------- | --------------------------------- |
| **Sprint 1 · Publicar**     | URL pública, CI verde y red de seguridad e2e | CC-01, CC-02, CC-03, CC-06        |
| **Sprint 2 · Datos reales** | Sustituir el seed por un pipeline trazable   | CC-10, CC-11, CC-12, CC-15, CC-16 |
| **Sprint 3 · Producto**     | Histórico, favoritos, compartir y comparador | CC-14, CC-20, CC-22, CC-26, CC-23 |
| **Sprint 4 · Pulido**       | Accesibilidad, PWA, rendimiento y portfolio  | CC-34, CC-50, CC-40, CC-41, CC-54 |

---

## E0 · Fundaciones y publicación

### CC-01 · Desplegar en Cloudflare Pages · P0 · M

**Estado:** ✅ Hecho (2026-11-26) · <https://costa-clara-k23.pages.dev>
**Qué:** conectar el repo a Cloudflare Pages con build `npm run build` y salida `dist/costa-clara/browser`, preview por PR y producción en `main`.
**Hecho cuando:**

- URL pública estable en producción y una preview por PR.
- `_redirects` o regla SPA para que `/?isla=mallorca` y rutas profundas no den 404.
- Cabeceras de cache razonables para assets con hash.
  **Depende:** repo en GitHub (crear remoto si aún no existe).

### CC-02 · CI con GitHub Actions · P0 · S

**Estado:** ✅ Hecho (2026-11-26) · tests, build y e2e en cada push/PR.
**Qué:** workflow en `.github/workflows/ci.yml` que en cada push/PR ejecute instalación con cache, tests unitarios, build de producción y (cuando exista) e2e.
**Hecho cuando:**

- El check es obligatorio para mergear.
- Falla si un test, el build o el presupuesto de bundle se rompen.
  **Depende:** CC-03 para incluir e2e en el mismo workflow.

### CC-03 · Configurar Playwright y e2e de flujos críticos · P0 · M

**Estado:** ✅ Hecho (2026-11-26) · 15 flujos ×2 (30 e2e).
**Qué:** `playwright.config.ts` con `webServer` sobre `ng serve`, proyectos desktop y móvil, y specs de: buscar, filtrar por isla/calidad/bandera, seleccionar playa, recargar URL y estado vacío.
**Hecho cuando:**

- `npx playwright test` pasa en local y en CI.
- Hay capturas en fallo y trazas solo en el primer reintento.
- Se comprueba que no hay errores de consola en los flujos.
  **Nota:** Playwright ya está instalado, falta configuración y specs.

### CC-04 · Documentación viva · P0 · S

**Estado:** ✅ Hecho (2026-11-26).
**Qué:** actualizar `README.md` y `HANDOFF.md` al estado real (bugs cerrados, commits, URL de deploy) y convertir el handoff en guía de contribución en vez de diario de una sesión.
**Hecho cuando:**

- README incluye URL pública, scripts, stack y limitaciones de datos.
- No quedan referencias a bugs ya arreglados ni a scripts temporales.

### CC-05 · Lint y formato en CI · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · ESLint 10 + angular-eslint 22 + Prettier + axe.
**Qué:** añadir ESLint (config Angular + TS) y usar Prettier ya instalado; scripts `lint` y `format:check`.
**Hecho cuando:**

- `npm run lint` y `npm run format:check` pasan y están en CI.
- Reglas mínimas: imports sin usar, `console.log` prohibido en `src/` salvo logger, orden de imports.

### CC-06 · 404, títulos y metadatos base · P0 · S

**Estado:** ✅ Hecho (2026-11-26) · pendiente canonical y sitemap (CC-53).
**Qué:** ruta wildcard con página 404 útil, `TitleStrategy` para títulos por ruta/playa, descripción, canonical y Open Graph básicos.
**Hecho cuando:**

- Una URL inválida muestra una página con enlace al mapa.
- El título cambia al seleccionar playa (`Es Trenc · Costa Clara`).
- Compartir la home muestra título, descripción e imagen.

---

## E1 · Datos reales

### CC-10 · Investigar fuentes y licencias · P0 · M

**Estado:** ✅ Hecho (2026-11-26) · `docs/datos.md` con candidatas y checklist.
**Qué:** documentar en `docs/datos.md` las fuentes candidatas y su licencia antes de escribir código: calidad de aguas de baño (MITECO / sistema de información de aguas de baño y organismos de Baleares), bandera azul (ADEAC), cartografía (IDEIB) y mapa base (OSM). Verificar formato, frecuencia y condiciones de reutilización.
**Hecho cuando:**

- Tabla con fuente, URL, licencia, formato, frecuencia y campos disponibles.
- Decisión razonada de fuente principal y plan B.
- Queda claro qué datos son obligatorios y cuáles opcionales.

### CC-11 · Modelo de datos v1 · P0 · M

**Estado:** ✅ Hecho (2026-11-26) · `samples`, `source`, `dataStatus`, servicios tipados.
**Qué:** evolucionar `Beach` a un modelo con procedencia: `samples[]` (fecha, calidad, fuente), `services[]` tipados, `accessibility`, `blueFlagYear`, `source`, `license`, `updatedAt`, `dataStatus: 'demo' | 'real'`.
**Hecho cuando:**

- Tipos en `core/models` sin `any` y con uniones cerradas.
- El seed se adapta al modelo sin romper filtros ni ficha.
- Tests de normalización de calidad y fechas.

### CC-12 · Importador CSV/JSON con validación · P0 · L

**Estado:** ✅ Hecho (2026-11-26) · `npm run data:import` / `npm run data:example`.
**Qué:** script `npm run import:data` que lea un fichero en `data/raw/`, valide campos, normalice islas/municipios/calidades, deduplique por nombre+coordenadas y genere `src/app/core/data/beaches.generated.ts` (o JSON versionado).
**Hecho cuando:**

- Un CSV/JSON inválido falla con errores claros por fila y no genera salida.
- La salida es determinista (mismo input → mismo output) y está formateada.
- El seed demo se mantiene como fallback si no hay datos reales.

### CC-13 · Actualización programada y snapshot · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · workflow mensual + PR; fetch oficial pendiente de CC-10.
**Qué:** workflow mensual que descarga la fuente, ejecuta el importador, valida y abre PR automático si hay cambios; guardar histórico de snapshots.
**Hecho cuando:**

- Un PR automático muestra el diff de datos y pasa CI.
- Si la fuente cambia de formato, el workflow falla de forma visible (issue o check rojo), no publica datos vacíos.
  **Depende:** CC-10, CC-12.

### CC-14 · Histórico de muestras por playa · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · últimas 3 muestras + tendencia.
**Qué:** almacenar y mostrar la serie de muestras por playa, no solo la última.
**Hecho cuando:**

- La ficha lista las últimas N muestras con fecha y calidad.
- Hay un indicador de tendencia (mejora/empeora/estable) con criterio documentado.

### CC-15 · Procedencia visible en la UI · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · badge demo/oficial y fuente con licencia.
**Qué:** sustituir el badge fijo “Datos de demostración” por un estado derivado: banner ámbar si `dataStatus === 'demo'`, y pie de ficha con fuente, licencia y fecha de actualización cuando sea real.
**Hecho cuando:**

- Es imposible confundir datos demo con datos oficiales.
- Cada muestra enlaza a su fuente.

### CC-16 · Tests del importador · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · 7 casos de validación.
**Qué:** fixtures pequeños (válido, con acentos, duplicado, calidad desconocida, coordenada fuera de Baleares) y tests unitarios del pipeline.
**Hecho cuando:**

- Cobertura de las ramas de error y de normalización.
- Los fixtures no contienen datos personales ni ficheros grandes.

---

## E2 · Producto y ficha

### CC-20 · Gráfica del histórico de calidad · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · SVG propio, sin dependencias extra.
**Qué:** gráfica de la serie de muestras en la ficha. Preferible SVG propio o una librería ligera; no meter otra dependencia pesada sin justificarlo.
**Hecho cuando:**

- Se ve la evolución con eje temporal y colores de calidad accesibles (no solo color: también forma/etiqueta).
- Funciona en móvil y con `prefers-reduced-motion`.

### CC-21 · Comparador de playas · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · 0–3, modal accesible y `?comparar=`.
**Qué:** seleccionar 2–3 playas y comparar calidad, servicios, bandera azul, municipio y última muestra en una vista/tabla.
**Hecho cuando:**

- La selección se puede compartir por URL (`?comparar=id1,id2`).
- En móvil la tabla se convierte en tarjetas apiladas.

### CC-22 · Favoritos · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · localStorage, filtro y sync entre pestañas.
**Qué:** marcar playas como favoritas en `localStorage`, filtro “Favoritas” y contador. Sin cuentas ni backend.
**Hecho cuando:**

- Persisten tras recargar y se sincronizan entre pestañas (`storage` event).
- Hay estado vacío que explica cómo añadir favoritas.
- El corazón tiene `aria-pressed` y nombre accesible.

### CC-23 · Ordenación y facetas · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · `?orden=` y contadores cross-filter.
**Qué:** ordenar resultados (nombre, isla, calidad, última muestra) y mostrar contadores por isla/calidad en los filtros.
**Hecho cuando:**

- El orden elegido se refleja en la URL y en la lista.
- Los contadores respetan el resto de filtros activos.

### CC-24 · Búsqueda robusta · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · debounce 250 ms, apóstrofos y sinónimos.
**Qué:** búsqueda insensible a mayúsculas y acentos, tolerante a “platja/playa/cala”, con debounce y limpieza.
**Hecho cuando:**

- “formentera”, “Formentera” y “fòrmentera” dan el mismo resultado.
- Escribir rápido no dispara navegaciones de URL por cada tecla.

### CC-25 · Filtros avanzados · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · servicios derivados + accesibilidad con `?servicios=`/`?accesibilidad=`.
**Qué:** filtrar por servicios (socorrista, acceso adaptado, chiringuito, aparcamiento…), accesibilidad y tipo de playa, con panel colapsable.
**Hecho cuando:**

- Los servicios se derivan del dataset, no están hardcodeados en la vista.
- Los filtros se combinan con los existentes y se pueden limpiar de una vez.

### CC-26 · Compartir ficha · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · Web Share API + copia al portapapeles.
**Qué:** botón compartir con Web Share API y fallback “copiar enlace”, compartiendo la URL con `?playa=`.
**Hecho cuando:**

- En móvil abre la hoja nativa; en desktop copia y confirma visualmente.
- El enlace abierto en otro dispositivo centra el mapa y abre la ficha.

### CC-27 · Estado del mar y meteorología · P2 · M

**Estado:** ✅ Hecho (2026-11-26) · Open-Meteo Marine + viento, bloque resiliente y atribución.
**Qué:** integración con una API abierta (por ejemplo Open-Meteo marino/meteo o AEMET si su licencia lo permite) para oleaje, viento y temperatura en la ficha.
**Hecho cuando:**

- Se muestra “actualizado a las HH:MM” y la fuente.
- Si la API falla, la ficha sigue funcionando sin el bloque.
- No se guardan claves en el cliente.

### CC-28 · Reportar dato incorrecto · P2 · S

**Estado:** ✅ Hecho (2026-11-26) · issue prellenada con playa, campo y URL.
**Qué:** enlace en la ficha para reportar un dato (formulario `mailto:` o issue prellenada), con playa y campo en el mensaje.
**Hecho cuando:**

- El reporte incluye id de playa, campo y URL.
- Hay texto de qué pasa después y no se piden datos personales innecesarios.

---

## E3 · Mapa

### CC-30 · Geolocalización y “cerca de mí” · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · orden por distancia y marcador azul.
**Qué:** botón de ubicación con permiso explícito, ordenar por distancia y centrar el mapa.
**Hecho cuando:**

- Sin permiso o con error se muestra un aviso claro y la app sigue usable.
- La distancia se calcula con Haversine y se muestra en km.
- No se envía la ubicación a ningún servidor.

### CC-31 · Capas base alternativas · P2 · M

**Estado:** ✅ Hecho (2026-11-26) · OSM, OpenTopoMap y Esri con atribución.
**Qué:** selector OSM / topográfico / satélite con atribución correcta y persistencia de la elección.
**Hecho cuando:**

- Cada capa muestra su atribución y cumple su licencia.
- Cambiar de capa no pierde centro, zoom ni selección.

### CC-32 · Leyenda y mapa a pantalla completa en móvil · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · leyenda cerrada por defecto en móvil.
**Qué:** leyenda colapsable, botón de pantalla completa y layout que no tape la ficha ni los controles.
**Hecho cuando:**

- En 390 px la leyenda no ocupa más de una línea cerrada.
- Salir de pantalla completa restaura el layout y el tamaño del mapa.

### CC-33 · Sincronía lista ↔ mapa · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · halo del marcador y scroll a la ficha/lista.
**Qué:** al seleccionar desde la lista, hacer scroll a la ficha y resaltar el marcador (halo/etiqueta); al seleccionar en el mapa, hacer scroll al item de la lista.
**Hecho cuando:**

- La selección es visible en ambos lados sin recargar.
- El scroll respeta `prefers-reduced-motion` y no secuestra el foco.

### CC-34 · Accesibilidad del mapa · P1 · L

**Estado:** ✅ Hecho (2026-11-26) · lista como alternativa, live regions y foco; axe en CC-50.
**Qué:** alternativa textual navegable (lista ya existente como base), navegación por teclado entre playas, `aria-live` al cambiar la selección y anuncio de resultados.
**Hecho cuando:**

- Se puede recorrer y seleccionar playas solo con teclado.
- El mapa no es la única vía para acceder a la información.
- Auditoría axe sin errores críticos en el flujo principal.

---

## E4 · PWA y rendimiento

### CC-40 · PWA instalable y offline · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · SW, manifest, iconos, banner offline y aviso de actualización.
**Qué:** manifest, iconos, service worker (Angular `ngsw` o Workbox) con shell offline y última respuesta de datos cacheada.
**Hecho cuando:**

- Lighthouse marca instalable.
- Sin red se abre la app y se ve el último dataset con aviso de “sin conexión”.
- Una versión nueva muestra aviso de actualización sin romper la sesión.

### CC-41 · Rendimiento y bundle · P2 · M

**Estado:** ✅ Hecho (2026-11-26) · 695→378 kB inicial + mapa diferido de 330 kB; Lighthouse 100, LCP 1,3 s, TBT 30 ms.
**Qué:** medir y reducir el peso inicial; valorar carga diferida de OpenLayers/mapa, tree-shaking de estilos y presupuesto más estricto.
**Hecho cuando:**

- Hay medición antes/después documentada (LCP, TBT, kB iniciales).
- El build no supera el presupuesto acordado y el mapa no bloquea el primer render de la lista.

### CC-42 · Imágenes de playas y OG images · P2 · M

**Estado:** ✅ Hecho (2026-11-26) · OG 1200×630 y metas; fotos de playas pendientes si se añaden.
**Qué:** si se añaden fotos, servirlas en AVIF/WebP con `srcset` y lazy loading; generar imagen OG por playa o una genérica cuidada.
**Hecho cuando:**

- Ninguna imagen bloquea el LCP ni se sirve a tamaño completo en móvil.
- Las fotos tienen autoría/licencia documentada.

### CC-43 · Analítica respetuosa con la privacidad · P2 · S

**Estado:** ✅ Hecho (2026-11-26) · sin cookies/PII; eventos locales y Plausible opcional.
**Qué:** analítica sin cookies (Plausible/Umami) o ninguna; medir búsquedas, filtros y fichas abiertas.
**Hecho cuando:**

- No hay cookies de terceros ni datos personales.
- Se documenta en privacidad qué se mide y por qué.

---

## E5 · Calidad y portfolio

### CC-50 · Auditoría de accesibilidad WCAG AA · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · 0 critical/serious; 46 e2e con axe.
**Qué:** axe + revisión manual de contraste, foco, labels, jerarquía de encabezados, zoom 200 % y lector de pantalla en el flujo principal.
**Hecho cuando:**

- 0 violaciones críticas/serias de axe en home, ficha y estados vacíos.
- Se corrige el foco al abrir/cerrar la ficha y se respeta `prefers-reduced-motion`.

### CC-51 · Storybook de componentes · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · Storybook 10.6.9, 5 componentes y 20 stories.
**Qué:** Storybook para 5–6 piezas: pill de filtro, item de lista, ficha, leyenda, estado vacío y badge de calidad.
**Hecho cuando:**

- Las stories cubren estados normal/vacío/seleccionado y móvil.
- `npm run storybook` y build estático funcionan.

### CC-52 · Internacionalización ES/EN/CA · P2 · L

**Estado:** ✅ Hecho (2026-11-26) · diccionarios ES/EN/CA, selector, `?lang=` y persistencia; datos del dataset sin traducir.
**Qué:** externalizar textos y añadir catalán e inglés con Angular i18n o un diccionario propio, manteniendo español por defecto.
**Hecho cuando:**

- No quedan textos hardcodeados en templates.
- El idioma se puede fijar por URL o preferencia y no rompe el SEO.

### CC-53 · SEO técnico · P1 · S

**Estado:** ✅ Hecho (2026-11-26) · robots, sitemap regenerable, JSON-LD y canonical; URLs `?playa=id`.
**Qué:** sitemap, `robots.txt`, JSON-LD (`TouristAttraction`/`Beach`), metadatos por playa y URLs legibles.
**Hecho cuando:**

- Cada playa tiene URL propia indexable con título y descripción únicos.
- Rich results válidos en el validador de Google.

### CC-54 · Caso de estudio y ADRs · P1 · M

**Estado:** ✅ Hecho (2026-11-26) · `docs/caso-de-estudio.md`, 4 ADRs y capturas 1440/390.
**Qué:** documento de portfolio con problema, decisiones (OpenLayers vs MapLibre, seed vs backend, URL como estado), trade-offs, métricas y capturas; ADRs cortos en `docs/adr/`.
**Hecho cuando:**

- El caso se puede leer sin clonar el repo y enlaza a la demo.
- Las métricas son reales y fechadas (bundle, tests, Lighthouse).

---

## Quick wins (todas S)

Si hay una tarde suelta, este es el orden de mayor impacto por hora:

1. **CC-06** títulos por playa y 404 — mejora percepción de producto y SEO.
2. **CC-04** documentación al día — evita que el siguiente agente repita trabajo.
3. **CC-24** búsqueda con acentos — fricción real en nombres baleares.
4. **CC-26** compartir ficha — Web Share API son ~30 líneas.
5. **CC-15** procedencia visible — protege la regla de no confundir demo con oficial.
6. **CC-23** contadores en filtros — ayuda a decidir sin probar combinaciones.

## Fuera de alcance por ahora

- Backend propio, autenticación y cuentas de usuario (el `localStorage` cubre favoritos).
- Subida de fotos por usuarios y moderación.
- Predicción de calidad del agua con modelos: sin datos históricos suficientes sería inventar.
- App nativa: la PWA cubre el caso.
- Mapas 3D o animaciones costosas: no aportan a la decisión de “¿a qué playa voy?”.

## De backlog a issues

Cuando el repo tenga remoto en GitHub, cada ticket puede convertirse en issue con:

```powershell
gh issue create --title "CC-12 · Importador CSV/JSON con validación" --body "Ver BACKLOG.md#cc-12"
```

Sugerencia de labels: `epic:datos`, `epic:mapa`, `epic:producto`, `epic:calidad`, `epic:infra`, más `P0`/`P1`/`P2` y `S`/`M`/`L`. Los P0 del Sprint 1 pueden agruparse en un milestone `v0.2 · publicable`.
