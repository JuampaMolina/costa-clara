# Revisión del backlog · 28 nov 2026

> Revisión hecha con el equipo de [TEAM.md](../TEAM.md) y el estado real de
> `main` (no con el backlog teórico). El resultado es el bloque **v0.3** de
> [BACKLOG.md](../BACKLOG.md).

## 1. Resumen ejecutivo

El bloque de 36 tickets está cerrado, pero **el producto ya avanzó por encima del
backlog**: `main` tiene el muestreo OSM (456 playas), la ruta `/osm`, el layout
ultrawide/4K y el selector de escala. Ese trabajo no está documentado como tickets
y deja tres frentes abiertos:

1. **Integridad de datos OSM**: 442/456 playas tienen municipio `Baleares`, las
   456 tienen `blueFlag: false` (desconocido, no “sin bandera”), 212 descripciones
   mezclan inglés y español y hay 23 nombres duplicados.
2. **Rendimiento**: el dataset OSM (258 kB de TS) se importa estáticamente y sube
   el bundle inicial de ~381 kB a **560,60 kB** (108,64 kB transferidos).
3. **Calidad real**: la rama `feat/nayade-quality` tiene un scraper y un join
   potentes (223/456 playas), pero NÁYADE **no tiene licencia de reutilización**.
   La fuente publicable es EEA (CC BY 4.0), que aún no está integrada.

La recomendación es **no publicar NÁYADE**, usar EEA como calidad oficial, sanear
OSM antes de activar `dataStatus: real` y sacar el dataset OSM del bundle inicial.

## 2. Qué ha cambiado desde el cierre del backlog

| Cambio                                                              | Dónde                                                              | Estado    |
| ------------------------------------------------------------------- | ------------------------------------------------------------------ | --------- |
| Muestreo OSM de 614 playas (456 con nombre) y dataset `OSM_BEACHES` | `data/raw/overpass/`, `src/app/core/data/beaches-osm.generated.ts` | En `main` |
| Modo de prueba `?dataset=osm` y ruta `/osm`                         | `beaches-page.ts`, `app.routes.ts`, e2e                            | En `main` |
| Layout ultrawide/4K                                                 | commits `fe3fefa`, `8fa45e8`                                       | En `main` |
| Selector de escala de interfaz (Auto/100–150 %)                     | commit `b6177d0`                                                   | En `main` |
| Scraper NÁYADE + join con 456 playas                                | rama `feat/nayade-quality` (3 commits)                             | Sin merge |
| Equipo de subagentes `TEAM.md` + `team/`                            | rama `docs/equipo-agentes` (`39aa625`)                             | Sin merge |

## 3. Evidencia del estado actual

### Build y tests (28 nov 2026)

| Métrica                       |                                  Valor |
| ----------------------------- | -------------------------------------: |
| Bundle inicial (OSM embebido) | **560,60 kB** (108,64 kB transferidos) |
| Bundle inicial (API v1)       |   **~402 kB** (~100,7 kB transferidos) |
| Mapa diferido                 |                              329,98 kB |
| Tests unitarios               |                                    131 |
| Tests e2e                     |            80 (79 pasan; 1 skip de 4K) |

El salto de ~381 kB a 560,60 kB era el dataset OSM importado de forma estática en
`core/data/beaches.ts`; al sacarlo a `/api/v1/**` baja a ~402 kB.

### Dataset OSM (456 playas)

| Comprobación                               |                         Antes |      Tras CC-61 |
| ------------------------------------------ | ----------------------------: | --------------: |
| Playas por isla                            | 242 M · 112 Me · 84 Ib · 18 F |           igual |
| Municipio `Baleares` (placeholder)         |                 **442 / 456** |           **0** |
| Municipio vacío                            |                             0 | 440 (16 reales) |
| `blueFlag: false`                          |                 **456 / 456** |      0 (`null`) |
| `lastSample: ''`                           |                 **456 / 456** |      0 (`null`) |
| Sin servicios                              |                 **424 / 456** |     424 (CC-67) |
| Descripción con términos OSM en inglés     |                       **212** |           **0** |
| Descripción vacía                          |                             0 |             246 |
| Nombres repetidos en coordenadas distintas |                            23 | 23 (ids únicos) |
| `quality: sin-datos`                       |                           456 |     456 (CC-64) |
| Coordenadas fuera de rango                 |                             0 |               0 |
| IDs únicos                                 |                           456 |             456 |

Conclusión: el dataset ya no afirma datos que no tiene (`blueFlag`, municipio,
`lastSample`) y las descripciones son españolas o vacías. Sigue sin calidad ni
servicios completos, así que **no es publicable como ficha oficial** hasta
CC-64/CC-67.

### NÁYADE (rama `feat/nayade-quality`)

| Métrica                 |      Valor |
| ----------------------- | ---------: |
| Zonas de baño           |        160 |
| Muestras 2023–2026      |      7.005 |
| Playas OSM con muestreo |  223 / 456 |
| Última muestra          | 2026-09-28 |

Técnicamente es la mejor fuente de frescura; legalmente **no es publicable** sin
autorización del Ministerio de Sanidad. El JSON de salida ya está ignorado por
git, que es lo correcto.

## 4. Revisión de tickets anteriores

| Ticket                   | Estado real                                                                     | Acción v0.3  |
| ------------------------ | ------------------------------------------------------------------------------- | ------------ |
| CC-41 Rendimiento        | El OSM subió el bundle; la API v1 lo dejó en 413 kB                             | CC-80 ✅     |
| CC-42 Fotos / OG         | Solo OG genérica; no hay fotos                                                  | CC-76        |
| CC-52 i18n               | UI traducida; contenido del dataset no                                          | CC-75        |
| CC-53 SEO                | Sitemap y JSON-LD del seed; `/osm` no tiene noindex y su canonical apunta a `/` | CC-69, CC-71 |
| CC-54 Caso de estudio    | No menciona OSM, `/osm`, NÁYADE ni ultrawide                                    | CC-74        |
| CC-04 Documentación viva | README/HANDOFF no reflejan 456 playas ni ramas pendientes                       | CC-74        |
| CC-13 Actualización      | Workflow CSV sin fetch; no cubre OSM/EEA                                        | CC-68        |
| CC-15 Procedencia        | El modo OSM muestra fuente/licencia, pero `blueFlag: false` induce a error      | CC-61        |
| CC-34/CC-50 A11y         | Probado con 19 playas, no con 456                                               | CC-72        |
| CC-03/CC-51 Tests        | 131 unitarios y 80 e2e; los scripts de datos no tienen tests                    | CC-71, CC-82 |

## 5. Bloque v0.3

La tabla completa, con prioridad, tamaño, agentes, tope de coste y criterio de
cierre, está en [BACKLOG.md § v0.3](../BACKLOG.md#v03--datos-reales-dataset-osm-y-pulido).
Resumen:

| Prioridad | Tickets                                        | Objetivo                                                                                     |
| --------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **P0**    | CC-61, CC-63, CC-64, CC-65, ✅ CC-79, ✅ CC-80 | Sanear OSM, decidir NÁYADE, importar EEA y activar datos reales; API v1 y cliente ya hechos  |
| **P1**    | CC-60, CC-67–CC-74, CC-81, CC-82               | Servicios, actualización, SEO del modo OSM, rendimiento, CI, a11y, PWA, refactor y contratos |
| **P2**    | CC-75–CC-78                                    | i18n del dataset, fotos, CrUX y favoritos/comparador entre datasets                          |

## 6. Propuestas de mejora

### Datos

1. **`blueFlag` debe ser `boolean | null`**, no `false` por defecto. “No consta” no
   es “no tiene bandera azul”.
2. **`lastSample` debe ser `string | null`**; hoy se usa `''` como ausencia.
3. **Municipio real o vacío**, nunca `Baleares` como municipio. Derivarlo de
   IDEIB/Nominatim o dejarlo sin dato y ocultarlo en la ficha.
4. **Descripciones en español o vacías**: no generar frases con `surface=pebbles`.
5. **Deduplicar los 23 nombres repetidos** por coordenadas/OSM id antes de asignar
   ids estables; los ids actuales (`slug-node-123`) no son amigables para SEO.
6. **Script `data:health`** que calcule estos contadores y falle en CI si empeoran
   (municipios placeholder, `blueFlag` masivo, nombres duplicados, coordenadas).
7. **Script `data:check`** que regenere OSM/EEA y falle si el resultado commiteado
   no coincide (determinismo y drift).
8. **Fuente y licencia por muestra**, no solo por playa; y `meta.sources` a nivel
   de dataset.
9. **NÁYADE**: pedir autorización por escrito o mantenerlo como verificación
   interna. No publicar nunca sin licencia.
10. **EEA**: documentar el criterio de unión zona→playa (distancia y nombre) y la
    temporada; una clasificación anual no es una muestra semanal.

### Producto y UX

11. **Renombrar `/osm`**: “real” sugiere calidad oficial, pero es un muestreo OSM
    con `sin-datos`. Mejor `/osm` o `/muestra`, con redirect desde `/osm`.
12. **Sacar el selector de dataset del header principal** o marcarlo como
    experimental; un usuario normal no debería comparar 19 playas curadas con 456
    sin calidad.
13. **Estado vacío de calidad explícito**: “Sin datos oficiales de calidad” y
    filtro correspondiente; no mezclar `sin-datos` con `excelente`.
14. **Carga diferida del dataset OSM** (`import()` dinámico) y `aria-busy` mientras
    carga; el seed debe seguir siendo el initial bundle.
15. **SEO del modo OSM**: `noindex` o canonical propio, sitemap solo con el dataset
    publicado y `buildBeachUrl` consciente del dataset. Hoy una ficha OSM enlaza a
    `/?playa=id`, que puede no existir en el seed.
16. **PWA con cache versionada por dataset** y aviso de datos obsoletos; no servir
    un OSM viejo como si fuera actual.
17. **A11y con 456 elementos**: probar lista, clustering, teclado, live regions y
    axe en `/osm`; 456 nodos pueden degradar el lector de pantalla.
18. **Favoritos/comparador entre datasets**: ids estables y migración al cambiar de
    dataset; hoy una favorita OSM puede desaparecer al volver al seed.
19. **Analítica**: evento de cambio de dataset y de selección de playa OSM, sin PII.

### Proceso y equipo

20. **Integrar `docs/equipo-agentes` en `main`**: el equipo no debe vivir en una
    rama; `TEAM.md` es el contrato operativo.
21. **Cerrar o rebasar `feat/nayade-quality`**: la rama está 3 commits por delante
    y puede tener conflictos en `docs/datos.md`; decidir merge o archivo.
22. **ADR 0005** (API estática), **ADR 0006** (calidad EEA/NÁYADE) y **ADR 0007**
    (modo seed vs OSM, `dataStatus` y SEO) pendiente. Las decisiones de datos deben
    quedar escritas.
23. **Convertir los tickets en issues** con labels `epic:datos`, `epic:producto`,
    `P0/P1/P2`, `S/M/L` y milestone `v0.3`.
24. **Plantilla de PR con checklist de datos**: fuente, licencia, muestra
    verificada, diff de dataset, sitemap y atribución.
25. **Registro de coste por ticket**: anotar coste real en el cierre y parar al
    superar el tope. El presupuesto es la restricción principal del equipo.
26. **Protección de `main`** con CI obligatoria y preview de Cloudflare por PR.
27. **Artefactos visuales** en CI: capturas 390/1440/2560 de home, ficha y `/osm`;
    así Iris/Probe revisan sin reejecutar todo.
28. **Actualizar README/HANDOFF/caso de estudio** al cerrar cada bloque; hoy dicen
    “36 tickets cerrados” y no mencionan OSM ni las ramas pendientes.
29. **Normalizar finales de línea:** `npm run format:check` marca 23 archivos
    preexistentes por CRLF en Windows; añadir `.gitattributes` (`* text=auto
eol=lf`) y formatear en un PR aparte.

## 7. Próximos pasos recomendados

| Orden | Ticket   | Por qué ahora                                                   |   Coste |
| ----: | -------- | --------------------------------------------------------------- | ------: |
|     1 | CC-61 ✅ | Dataset OSM saneado; ya no hay placeholders ni datos falsos     | ~0,40 $ |
|     2 | CC-80 ✅ | API v1 + cliente delgado; inicial 560 → 413 kB                  | ~0,25 $ |
|     3 | CC-63    | Desbloquea o archiva la rama NÁYADE; es una decisión, no código | ~0,10 $ |
|     4 | CC-64    | EEA es la única calidad publicable (CC BY 4.0)                  | ~0,60 $ |
|     5 | CC-65    | Activa el dataset real con atribución y sitemap                 | ~0,30 $ |

Total P0: **~1,90 $ de Go**, de los que CC-61/CC-79/CC-80 (~0,90 $) ya están
hechos. Después, CC-69/70/72 y CC-81 antes de enseñar `/osm` como producto.

## 8. Actualización: API-first (28 nov 2026)

Tras la revisión se decidió no solo diferir el dataset OSM, sino **sacarlo del
front** y servirlo por una API estática versionada:

- **CC-79 · API v1:** `public/api/v1/{index,datasets/seed,datasets/osm}.json`,
  generador `scripts/build-api.ts`, `_headers` y `dataGroups` de PWA. Contrato en
  [api.md](./api.md) y [ADR 0005](./adr/0005-api-datos-estatica.md).
- **CC-80 · Cliente y carga diferida:** `BeachesApi` valida el contrato, cachea y
  permite reintentar; `beaches.ts` ya no importa el dataset OSM. La lista muestra
  carga/error/reintento.
- **Resultado:** bundle inicial **560,60 → 401,88 kB** (100,67 kB transferidos),
  131 unitarios y 80 e2e (79 pasan; 1 skip de 4K en móvil). El seed se pide por
  API y EN/CA se cargan bajo demanda.
- **Re-scoped:** CC-62 se absorbe en CC-80; CC-66 se absorbe en CC-79.
- **Equipo:** se añaden **Vega** (API y datos) y **Lumen** (refactor frontend),
  con prompts en [`team/`](../team/).

Además se cerraron:

- **CC-61:** dataset OSM saneado (`blueFlag`/`lastSample` en `null`, municipio
  vacío en vez de `Baleares`, descripciones en español o vacías, ids únicos).
- **CC-69:** `/osm` canónica, `/real` redirige, `noindex` + canonical propio y
  URLs conscientes del dataset.
- **CC-81 (fase 1):** `BeachesStore` saca dataset, carga, caché y error de la
  página.
- **CC-81 (fase 2):** `beaches-url.ts` centraliza query params y share URL con
  tests.
- **CC-81 (fase 3):** `BeachesSelectionStore` saca selección, comparador y
  anuncios; ficha/mapa ya son `input`/`output`.
- **Histórico demo completo:** las 19 playas del seed tienen 5 muestras; las que
  ya tenían serie la conservan. Sigue etiquetado como demo.
- **CC-78:** favoritas entre datasets con aviso y cambio de conjunto.
- **CC-63:** `feat/nayade-quality` rebasada y mergeada como herramienta interna;
  EEA es la única fuente publicable (ADR 0006).
- **CC-64/CC-65 bloqueados:** el xlsx de EEA vive en `sdi.eea.europa.eu`, que no
  responde desde este entorno; `discodata`/`discomap` dan 502. Dejado
  `npm run data:eea:fetch` y [docs/eea.md](./eea.md) con el plan.

La API ya permite hacerlo sin volver a tocar el pipeline.

## 9. Comandos de verificación

```powershell
$env:Path = 'C:\Program Files\nodejs;C:\Program Files\Git\cmd;' + $env:Path
Set-Location 'C:\Users\Juampa\.t3\projects\costa-clara'
npm run build
npm test -- --watch=false
npm run test:e2e
npx tsx -e "import { OSM_BEACHES } from './src/app/core/data/beaches-osm.generated'; console.log(OSM_BEACHES.length)"
```
