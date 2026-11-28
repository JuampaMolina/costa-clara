# API de datos v1

**Estado:** implementada (2026-11-28) · estática · sin backend en runtime.
**Decisión:** [ADR 0005](./adr/0005-api-datos-estatica.md).
**Contrato:** `v1` · generado por [`scripts/build-api.ts`](../scripts/build-api.ts).

## Por qué una API estática

El dataset es de solo lectura, pequeño (456 playas) y se actualiza por
temporada. Generar JSON en el build y servirlo desde Cloudflare Pages da:

- caché CDN y `stale-while-revalidate` sin cómputo;
- cero cold starts, cero coste de Worker/D1;
- builds reproducibles y diff revisable;
- un contrato claro para el front, sin importar datos en el bundle.

Si en el futuro hacen falta filtros o paginación en servidor, se añade una
Pages Function detrás del mismo contrato. No se cambia la URL pública.

## Endpoints

| Método | Ruta                         | Uso                                    |
| ------ | ---------------------------- | -------------------------------------- |
| `GET`  | `/api/v1/index.json`         | Catálogo de datasets y versión         |
| `GET`  | `/api/v1/datasets/seed.json` | Dataset curado (19 playas)             |
| `GET`  | `/api/v1/datasets/osm.json`  | Muestreo OSM (456 playas, `sin-datos`) |

Los ficheros viven en `public/api/v1/` y se sirven como estáticos.

### `GET /api/v1/datasets/osm.json`

```json
{
  "meta": {
    "apiVersion": "v1",
    "dataset": "osm",
    "generatedAt": "2026-11-27",
    "count": 456,
    "status": "sampled",
    "sources": [
      {
        "name": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/copyright",
        "license": "ODbL 1.0"
      }
    ],
    "byIsland": { "mallorca": 242, "menorca": 112, "ibiza": 84, "formentera": 18 },
    "quality": {
      "excelente": 0,
      "buena": 0,
      "suficiente": 0,
      "insuficiente": 0,
      "sin-datos": 456
    }
  },
  "beaches": [
    {
      "id": "cala-xada-node-2702946491",
      "name": "Cala Xada",
      "municipality": "Baleares",
      "island": "mallorca",
      "lon": 2.9,
      "lat": 39.4,
      "quality": "sin-datos",
      "blueFlag": null,
      "services": [],
      "description": "Superficie de arena.",
      "lastSample": null,
      "source": {
        "name": "OpenStreetMap",
        "url": "https://www.openstreetmap.org/copyright",
        "license": "ODbL 1.0"
      },
      "updatedAt": "2026-11-27",
      "dataStatus": "sampled"
    }
  ]
}
```

`meta.status` distingue `demo`, `real` y `sampled`. **Nunca** se publica un
dataset `sampled` como si tuviera calidad oficial. NÁYADE no entra en la API
mientras no haya permiso escrito.

`blueFlag` y `lastSample` admiten `null` (“no consta”); no se usa `false` ni `''`
como sustituto de un dato desconocido. `municipality` puede ser cadena vacía y
la UI muestra solo la isla.

`descriptionI18n` es opcional (`{ en?, ca? }`); si falta un idioma, la UI usa
`description`. Los nombres propios no se traducen.

## Regeneración

```powershell
npm run data:api   # genera public/api/v1/**
npm run build      # prebuild ejecuta data:api antes de ng build
```

El generador es determinista salvo `generatedAt`, que toma la fecha máxima de
`updatedAt` del dataset. Si se añade un campo al modelo `Beach`, se añade al
payload sin romper `v1` (cambio aditivo).

## Cliente en el front

- [`BeachesApi`](../src/app/core/api/beaches-api.ts) es el **único** punto que
  hace HTTP para datos. El seed y el OSM se piden a
  `/api/v1/datasets/{seed,osm}.json`; el front no importa ningún dataset.
- Valida el contrato en runtime (`parseDatasetResponse`): versión, `count`,
  forma de cada playa.
- Cachea en memoria por dataset y comparte la petición (`shareReplay`).
- Si falla, elimina la caché y permite reintentar.
- La página muestra estados de carga, error y reintento; no importa
  `beaches-osm.generated.ts`.

Regla: **los componentes no hacen `fetch` ni importan datasets**. Solo consumen
señales del store/servicio y pintan.

## Caché y PWA

- [`public/_headers`](../public/_headers): `/api/*` con
  `Cache-Control: public, max-age=3600, stale-while-revalidate=86400`.
- [`ngsw-config.json`](../ngsw-config.json): `dataGroups` para `/api/v1/**`
  (`freshness`, 1 h, timeout 5 s).
- El service worker puede servir el último dataset si no hay red; la UI debe
  indicar que los datos pueden estar desactualizados (CC-73).

## Errores y versionado

- Un JSON inválido, `apiVersion` distinta o `count` incoherente lanza un error
  claro y la UI ofrece reintentar.
- Cambios incompatibles → `v2` (`/api/v2/...`); `v1` se mantiene hasta migrar.
- Cambios aditivos (campos nuevos) no rompen `v1`.
- No se sirven datos personales, tokens ni secretos: la API es pública y de
  solo lectura.

## Tests

- [`beaches-api.spec.ts`](../src/app/core/api/beaches-api.spec.ts): contrato,
  caché y errores.
- [`e2e/beaches.spec.ts`](../e2e/beaches.spec.ts): `?dataset=osm`, `/osm`,
  volver al seed y estados de carga.
- El contrato debe validarse también en CI cuando se añada `data:check`
  (CC-82).

## Cuándo pasar a backend runtime

Solo si aparece una necesidad real:

- filtros/paginación en servidor con datasets mucho mayores;
- escritura (reportes, fotos, moderación);
- datos que cambian a diario y no se pueden regenerar en build.

En ese caso, una Pages Function o Worker detrás del mismo contrato; no se
reescribe el front.
