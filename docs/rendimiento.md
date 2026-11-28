# Rendimiento y presupuesto de bundle (CC-41)

**Última medición:** 2026-11-28 (API v1) · `npm run build` (Angular 22.3, `@angular/build:application`, producción).

## Medición antes / después

| Estado                                | `main` (raw / transfer)                      | `styles` (raw / transfer) | **Total inicial (raw / transfer)** | Chunks diferidos (lazy)                                                                                                        | Margen vs. 700 kB |
| ------------------------------------- | -------------------------------------------- | ------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------- |
| **Antes** (línea base)                | 655.38 kB / 167.18 kB                        | 39.62 kB / 7.02 kB        | **695.00 kB / 174.19 kB**          | —                                                                                                                              | −5.00 kB          |
| `@defer` solo comparador              | 496.28 kB + 154.63 kB / 124.05 kB + 46.09 kB | 39.77 kB / 7.02 kB        | **690.68 kB / 177.16 kB**          | `beach-compare` (16.86 kB / 4.55 kB)                                                                                           | −9.32 kB          |
| `@defer` comparador + ficha           | 641.18 kB / 163.93 kB                        | 39.77 kB / 7.02 kB        | **680.95 kB / 170.94 kB**          | `beach-detail` (19.01 kB / 6.00 kB), `beach-compare` (17.28 kB / 4.68 kB), común (482 B)                                       | −19.05 kB         |
| **Después** (`@defer` + PWA SW)       | 647.30 kB / 165.44 kB                        | 39.77 kB / 7.02 kB        | **687.08 kB / 172.46 kB**          | `beach-detail` (19.01 kB / 5.98 kB), `beach-compare` (17.28 kB / 4.70 kB), común (482 B)                                       | **−12.92 kB**     |
| **Después + mapa diferido** (CC-52)   | 337.43 kB / 88.06 kB                         | 40.45 kB / 7.08 kB        | **377.88 kB / 95.14 kB**           | `beach-map` 329.54 kB, `beach-detail` 19.41 kB, `beach-compare` 18.65 kB, común 482 B                                          | **−322.12 kB**    |
| **Después + polish** (CC-40/27/53/54) | —                                            | —                         | **381.00 kB / —**                  | mismos chunks + banner PWA/viento/sitemap                                                                                      | **−319.00 kB**    |
| **v0.3 + OSM** (28 nov 2026)          | 518.73 kB / 101.35 kB                        | 41.87 kB / 7.29 kB        | **560.60 kB / 108.64 kB**          | `beach-map` 329.98 kB, `beach-detail` 21.47 kB, `beach-compare` 18.66 kB, común 499 B                                          | **−139.40 kB**    |
| **v0.3 + API v1** (28 nov 2026)       | 359.82 kB / 93.34 kB                         | 41.87 kB / 7.29 kB        | **401.88 kB / 100.67 kB**          | `beach-map` 329.98 kB, `beach-detail` 22.33 kB, `beach-compare` 18.97 kB, `translations-en` 8.85 kB, `translations-ca` 9.44 kB | **−298.12 kB**    |

### Desglose de chunks finales (bloque v0.1–v0.2)

- **Iniciales:**
  - `main-*.js`: 647.30 kB raw (165.44 kB estimado transferido)
  - `styles-*.css`: 39.77 kB raw (7.02 kB estimado transferido)
- **Diferidos (cargados bajo demanda):**
  - `beach-detail`: 19.01 kB raw (5.98 kB transferido) — incluye la ficha de playa, la gráfica SVG `BeachHistory` y `MarineWeatherService`.
  - `beach-compare`: 17.28 kB raw (4.70 kB transferido) — modal accesible de comparativa 2–3 playas.
  - `translations-en` / `translations-ca`: 8.85 / 9.44 kB raw (2.52 / 2.94 kB transferidos) — solo al cambiar de idioma.
  - Chunk compartido (`beach-history` util): 482 bytes.

## Estrategia de carga diferida

1. **Comparador (`<app-beach-compare>`) con `@defer (on immediate)` dentro de su `@if`:** el modal no se muestra en la carga inicial salvo URL con `?comparar=`, así que su código solo se descarga al abrir la comparativa. Mantiene `@placeholder`, `@loading (after 100ms; minimum 150ms)` y `@error` con botón de cierre para no dejar el fondo `inert` bloqueado en caso de fallo de red.
2. **Ficha de playa (`<app-beach-detail>`) con `@defer (on immediate)` dentro de su `@if`:** al diferir la ficha completa también salen del bundle inicial `BeachHistory` y `MarineWeatherService`, compensando el coste del runtime de `@defer` y de `provideServiceWorker` (+6.13 kB raw) y logrando una reducción neta tanto en tamaño raw (−7.92 kB) como en transferencia (−1.73 kB).
3. **Mapa diferido (`<app-beach-map>`) con `@defer (on immediate)`:** al incorporar i18n (CC-52), OpenLayers se extrae a un chunk de 329.54 kB que se carga inmediatamente después del primer render. El panel de filtros/listado pinta primero y el placeholder mantiene el alto (`min-h-[420px]`), evitando saltos de layout. Es el mayor recorte del bundle inicial (377.88 kB) a cambio de que el canvas aparezca unas décimas después; los e2e siguen verificando que el mapa está presente.

## Presupuesto de bundle

En [`angular.json`](../angular.json) el presupuesto de producción exige:

- **Bundle inicial (`initial`):** aviso a partir de **700 kB** (`maximumWarning: "700kB"`) y error a partir de **1.2 MB** (`maximumError: "1.2MB"`).
- **Estilos de componente (`anyComponentStyle`):** aviso a partir de **4 kB** y error a partir de **8 kB**.

Con **401.88 kB raw iniciales** en v0.3 + API v1 (100.67 kB transferidos), el
build sigue sin avisos y conserva **298.12 kB** de margen antes del umbral de
warning. Ni el OSM ni el seed están en el bundle: se sirven por
`/api/v1/datasets/{osm,seed}.json`. El mapa (329.98 kB) y los diccionarios
EN/CA (8.85/9.44 kB) se cargan aparte y no cuentan en el inicial.

> La fila de 381.00 kB corresponde al bloque v0.1–v0.2 (2026-11-26). La medición de
> 560.60 kB es del 28 nov 2026 con el OSM embebido; 401.88 kB tras sacarlo a la
> API; 401.88 kB tras sacar también el seed y lazy-load de EN/CA.

## Validación local con Lighthouse (2026-11-28)

Build de producción servido estático en local, Lighthouse 13.6, emulación móvil:

| Categoría | Puntuación |
| --- | ---: |
| Performance | **96** |
| Accessibility | **100** |
| Best practices | **100** |
| SEO | **100** |

| Métrica | Valor |
| --- | ---: |
| FCP | 1,4 s |
| LCP | 1,4 s |
| TBT | 90 ms |
| CLS | 0,105 |
| Speed Index | 1,4 s |

El CLS viene del reflujo de la cabecera/lista al pasar del estado de carga al
dataset; no rompe el objetivo (>90), pero queda como margen de mejora. El
`scrollbar-gutter: stable` y el placeholder del mapa con la misma altura reducen
el riesgo de saltos en escritorio.

El workflow de CI ejecuta `npm run lighthouse` con **3 pasadas y mediana**, y
falla si Performance, Accessibility, Best practices o SEO bajan de **90**. El
servidor estático de CI comprime con gzip para medir como Cloudflare.

## Validación en producción (2026-11-26)

Medido con **Lighthouse 13.6** contra `https://costa-clara-k23.pages.dev` (móvil, headless, Chromium de Playwright), con el build final (i18n + mapa diferido):

| Métrica        | Valor     |
| -------------- | --------- |
| Performance    | **100**   |
| Accessibility  | **100**   |
| Best practices | **100**   |
| SEO            | **100**   |
| LCP            | **1,5 s** |
| TBT            | **30 ms** |
| FCP            | **1,5 s** |
| CLS            | **0**     |

**PWA / offline:** `navigator.serviceWorker.ready` = `ready`, controlador activo tras recarga y recarga con red desactivada mostrando el shell y las **19 playas**, sin errores de consola. Lighthouse 13 ya no incluye la categoría PWA; la instalabilidad se valida con manifest 192/512 `maskable`, service worker registrado y HTTPS de Cloudflare Pages.

> Valores de una ejecución de laboratorio; no sustituyen datos de campo (CrUX).
