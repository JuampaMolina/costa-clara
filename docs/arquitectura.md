# Arquitectura front/back y presupuesto de bundle

**Estado:** propuesta (2026-11-28). La app actual ya tiene un contrato de API
estático ([docs/api.md](./api.md)); este documento explica cómo separar del todo
front y back sin romper el producto.

## 1. Angular: qué se está usando

### Confirmado

- **Zoneless:** no hay `zone.js` instalado ni polyfill de zona. En Angular 22
  `bootstrapApplication` ya provee el scheduler zoneless; además se declara
  explícitamente `provideZonelessChangeDetection()` en `app.config.ts`.
- **Standalone components** y **signals** (`signal`, `computed`, `effect`).
- **OnPush** en todos los componentes.
- **Control flow nuevo** (`@if`, `@for`, `@defer`).
- **Lazy chunks:** mapa (330 kB), ficha (22 kB), comparador (19 kB) y
  diccionarios EN/CA (~9 kB cada uno) se cargan aparte del inicial.
- **Seed y OSM por API:** el front no importa ningún dataset; pide
  `/api/v1/datasets/{seed,osm}.json` y cachea la respuesta.
- **Producción optimizada:** minificación, hashing, service worker PWA y
  budgets en `angular.json`.
- **Runtime validation** del contrato de API y cliente HTTP único.

### Todavía no se está usando

- **Route-level lazy loading** para la página principal. No ayuda: es la ruta
  inicial; sí podría aplicarse a `NotFound` (peso mínimo).
- **`NgOptimizedImage`:** no hay fotos todavía; aplica a CC-76.
- **SSR/hydration:** no se usa. Útil si el SEO de fichas crece, pero añade
  servidor y complejidad.
- **`@defer` de UI secundaria:** filtros avanzados, leyenda y bandeja del
  comparador están en el DOM inicial; se podrían diferir.

### Presupuesto actual

| Parte             |           Raw |      Transfer |
| ----------------- | ------------: | ------------: |
| `main`            |     359,82 kB |      93,34 kB |
| `styles`          |      42,06 kB |       7,32 kB |
| **Inicial**       | **401,88 kB** | **100,67 kB** |
| Mapa (lazy)       |     329,98 kB |      83,92 kB |
| Ficha (lazy)      |      22,33 kB |       6,32 kB |
| Comparador (lazy) |      18,97 kB |       4,66 kB |
| `translations-en` |       8,85 kB |       2,52 kB |
| `translations-ca` |       9,44 kB |       2,94 kB |

El raw no es lo que descarga el usuario. El objetivo razonable no es “bajar de
400 kB raw”, sino **mantener el transfer por debajo de ~110 kB** y no meter
OpenLayers ni datos grandes en el inicial.

## 2. Separar front y back

Hay tres niveles distintos:

| Nivel                      | Qué significa                              | Qué tenemos                                       |
| -------------------------- | ------------------------------------------ | ------------------------------------------------- |
| **Contrato**               | El front solo conoce HTTP/JSON versionado  | `/api/v1/**`, `docs/api.md`                       |
| **Código**                 | El front no importa código del back        | Ya ocurre: `BeachesApi` es el único cliente       |
| **Repositorio/despliegue** | Cada parte se construye y despliega aparte | Pendiente: hoy la API se genera en el mismo build |

La separación **no exige Nx**. Para 2 apps y 3 librerías, Nx ayuda; para un
proyecto pequeño, npm workspaces o dos repositorios también valen.

## 3. Opciones

### A. Estático + repo separado (recomendado a corto plazo)

- `costa-clara-web`: Angular.
- `costa-clara-api`: pipeline + `public/api/v1/**` (o un bucket/CDN).
- El front consume `API_BASE_URL`; no hay backend en runtime.
- Ventajas: cero coste, cero cold starts, despliegues independientes.
- Inconveniente: los datos se regeneran en build; no hay filtros en servidor.

### B. Monorepo Nx con API runtime (cuando haga falta)

```
costa-clara/
  apps/
    web/                 # Angular
    api/                 # Hono/Fastify/Worker
  libs/
    contracts/           # tipos + Zod + OpenAPI
    data/                # importadores y normalización
    ui/                  # opcional: design system
  tools/
```

- **Nx** aporta `nx graph`, `nx affected`, caché y reglas de frontera.
- `apps/web` y `apps/api` se despliegan por separado.
- `libs/contracts` es la única dependencia compartida: DTOs y validación.
- `libs/data` puede correr en CI y escribir en D1/Postgres/R2 o generar JSON.

### C. Dos repositorios

- Más limpio de cara a portfolio, pero el contrato hay que versionarlo aparte
  (paquete npm `@costa-clara/contracts` o copia generada).
- Más coste de coordinación para un solo desarrollador.

## 4. Nx: cómo lo montaría

Si se opta por Nx, no migrar todo de golpe:

```powershell
npx nx@latest init
npx nx g @nx/angular:app web --directory=apps/web
npx nx g @nx/node:app api --directory=apps/api
npx nx g @nx/js:lib contracts --directory=libs/contracts
npx nx g @nx/js:lib data --directory=libs/data
```

Reglas de frontera (ejemplo):

```json
{
  "tags": ["scope:web", "type:app"]
}
```

- `scope:web` no puede importar `scope:api`.
- `libs/contracts` no importa nada de `apps/*`.
- `libs/data` no importa Angular.
- `nx affected -t lint test build` en CI.
- `nx graph` para revisar dependencias.

### Contrato

`libs/contracts` define:

- `Beach`, `DatasetMeta`, `DatasetResponse`, `DataSource`.
- Esquema Zod (o validador equivalente) para `descriptionI18n`, `blueFlag:
boolean | null`, `lastSample: string | null`, `quality`, `samples`.
- `API_VERSION = 'v1'`.

El front valida; la API valida al escribir. Un cambio incompatible abre `v2`.

### API runtime

Solo si aparece una necesidad real:

- filtros/paginación en servidor con datasets grandes;
- escritura (reportes, fotos, moderación);
- datos que cambian a diario sin rebuild.

Opciones:

- **Cloudflare Worker + Hono + D1/R2**: encaja con Pages y el coste actual.
- **Fastify/NestJS en Fly/Render**: si se quiere Node “clásico”.
- **Supabase/PostGIS**: si el mapa/consultas espaciales crecen.

No microservicios. Una API, un contrato, un deploy.

## 5. Despliegue separado

| Parte                   | Destino                | Variables              |
| ----------------------- | ---------------------- | ---------------------- |
| Web                     | Cloudflare Pages       | `API_BASE_URL` público |
| API estática            | Pages/bucket/CDN       | ninguna                |
| API runtime             | Worker/Fly/Render      | secretos solo aquí     |
| Datos internos (NÁYADE) | almacenamiento privado | nunca en el front      |

- CORS limitado al origen de la web.
- `Cache-Control`/ETag en la API.
- Preview por PR en web y API.
- Contratos y tests en CI antes de desplegar.

## 6. Orden de migración

1. **Extraer contratos** a `libs/contracts` (o `packages/contracts`) y hacer que
   `BeachesApi` valide con ellos. Pendiente.
2. ✅ **Seed vía API**: `beaches.seed.ts` ya no se importa en el front; se pide a
   `/api/v1/datasets/seed.json`.
3. ✅ **Lazy i18n**: ES queda en el inicial; EN/CA se cargan por `import()`.
4. **Separar el pipeline** (`scripts/` + `public/api`) en `apps/api-data` o repo
   aparte; publicar la API como artefacto.
5. **Nx** solo si se añade `apps/api` runtime; si no, npm workspaces basta.
6. **Bajar budgets** a ~450 kB raw / ~105 kB transfer.

## 7. Regla de oro

El front no debe saber si el back es JSON estático, un Worker o Fastify. Solo
conoce `API_BASE_URL` y el contrato `v1`. Esa es la separación real; Nx es una
herramienta para mantenerla, no el objetivo.
