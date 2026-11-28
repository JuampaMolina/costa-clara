# ADR 0005 — API de datos estática y frontend delgado

- **Estado:** aceptada (implementada)
- **Fecha:** 2026-11-28
- **Referencia:** `CC-79` / `CC-80` · [docs/api.md](../api.md)

## Contexto

La app importaba `beaches.seed.ts` y `beaches-osm.generated.ts` directamente.
Con 456 playas, el muestreo OSM metía 258 kB de TypeScript en el bundle inicial:
el total pasó de ~381 kB a **560,60 kB**. Además, la lógica de datos y la de
presentación vivían en el mismo componente.

El dataset es de solo lectura, público, pequeño y de actualización estacional.
No hay autenticación, escritura ni consultas complejas. El proyecto está
desplegado en Cloudflare Pages sin backend.

## Decisión

1. **API estática versionada** en `public/api/v1/`:
   - `index.json`
   - `datasets/seed.json`
   - `datasets/osm.json`
2. La genera `scripts/build-api.ts` en el build (`prebuild` → `data:api`).
3. El front solo accede por `BeachesApi`, que valida el contrato en runtime,
   cachea en memoria y expone errores claros.
4. El dataset OSM se carga bajo demanda; el seed sigue siendo el initial.
5. Caché CDN (`public/_headers`) y PWA (`ngsw-config.json`).
6. Sin backend en runtime. Si hace falta, una Pages Function/Worker detrás del
   mismo contrato; no se reescribe el front.

## Alternativas descartadas

| Alternativa | Por qué no ahora |
| --- | --- |
| Mantener los datos en TS | Infla el bundle y mezcla datos con presentación. |
| Worker + D1/KV desde el día uno | Coste, cold starts y operación para un dataset read-only de 456 filas. |
| API externa (Supabase/PostGIS) | Añade dependencia, secretos y latencia sin necesidad actual. |
| Fetch directo a Overpass/EEA en el cliente | Licencias, CORS, rate limits y datos sin normalizar. |

## Consecuencias

- El bundle inicial baja a **~413 kB** (de 108,64 a ~103,6 kB transferidos).
- El front deja de importar datasets; los componentes solo pintan.
- El contrato se puede testear y versionar; un JSON roto no rompe la app.
- Hay un paso más en el build (`data:api`) y un contrato `v1` que mantener.
- El modo OSM necesita red la primera vez; la PWA cachea la respuesta 1 h.
- Si el dataset crece mucho, se puede añadir filtrado/paginación en servidor sin
  cambiar la URL pública.

## Criterios de revisión

- `npm run build` genera `public/api/v1/**` y el inicial no supera 500 kB.
- `BeachesApi` valida `apiVersion`, `dataset`, `count` y la forma de cada playa.
- `/real` y `?dataset=osm` muestran carga, error y reintento.
- Ningún componente importa `beaches-osm.generated.ts` ni hace `fetch` directo.
- NÁYADE no aparece en la API sin permiso escrito.
