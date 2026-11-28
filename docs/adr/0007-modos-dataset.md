# ADR 0007 — Modos de dataset: curado, real y muestreo OSM

- **Estado:** aceptada
- **Fecha:** 2026-11-28
- **Referencias:** `CC-69`, `CC-79`, `CC-80`, `docs/api.md`

## Contexto

La app tiene dos conjuntos de datos con naturalezas distintas:

- **Seed curado** (`/`): 19 playas con calidad y servicios de ejemplo. Es el
  dataset publicable e indexable.
- **Muestreo OSM** (`/osm`): 456 playas con nombre, geometría y parte de los
  servicios, pero sin calidad oficial (`sin-datos`). Sirve para demostrar el
  flujo y preparar el pipeline real.

Mezclarlos en una sola lista haría imposible saber qué es demo, qué es muestra y
qué es oficial. Tampoco conviene indexar 456 fichas sin calidad ni canibalizar
las URLs del seed.

## Decisión

1. **Dos modos explícitos** con `dataStatus`:
   - `demo`: seed de ejemplo.
   - `sampled`: muestreo OSM, calidad pendiente.
   - `real`: dataset publicado con calidad y licencia (cuando llegue EEA).
2. **Rutas separadas:** `/` para el seed; `/osm` para el muestreo. `/real`
   redirige a `/osm` por compatibilidad.
3. **SEO distinto:** el seed es indexable; `/osm` lleva `noindex, follow` y
   canonical propio. El sitemap solo incluye el dataset publicado.
4. **API única:** `/api/v1/datasets/{seed|osm}.json`; el front no importa
   datasets. El modo OSM se carga bajo demanda.
5. **La UI no mezcla:** badge de muestra, nota de calidad pendiente, municipio
   vacío oculto, `blueFlag`/`lastSample` desconocidos en `null`.
6. **NÁYADE no entra:** es verificación interna, no fuente publicable
   ([ADR 0006](./0006-calidad-eea-nayade.md)).

## Consecuencias

- El usuario puede explorar 456 playas sin que parezcan fichas oficiales.
- El seed sigue siendo rápido, indexable y con URL estable.
- El modo OSM se puede apagar o cambiar de ruta sin tocar el pipeline.
- Hay dos contratos de UI/SEO que mantener y probar (e2e y axe cubren ambos).
- Cuando EEA active `real`, se publica en el modo curado; el muestreo OSM queda
  como exploración, no como fuente de calidad.
