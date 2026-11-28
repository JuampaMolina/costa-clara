# Costa Clara — Caso de estudio

Observatorio de playas y calidad del agua de Baleares: un mapa estático para consultar ubicación, servicios y estado del agua, y para compartir esa vista con un enlace.

Se puede leer sin clonar el repositorio. La demo es <https://costa-clara-k23.pages.dev>. El código está en <https://github.com/JuampaMolina/costa-clara>.

Las métricas de este documento se midieron el **2026-11-26** sobre el código de aplicación del commit `9005c31`. No hay puntuación de Lighthouse en el repositorio ni una medición fechada contra la demo. CC-54 la pide; no se inventa.

## Problema

Quien va a una playa de Baleares necesita saber, en un solo sitio, dónde está, qué servicios tiene y qué calidad de agua se le atribuye. Esa información existe en fuentes oficiales (NÁYADE, censo de zonas de baño, ADEAC, IDEIB), pero el formato, la frecuencia y la licencia de reutilización no están verificados. Publicar números oficiales sin cita sería inventarlos.

Costa Clara separa las dos cosas. Los nombres y las coordenadas del seed son reales. La calidad, los servicios, la bandera azul y las fechas siguen etiquetados como demostración hasta que un CSV validado, con fuente y licencia, sustituya al seed. La app no tiene backend: el dataset viaja dentro del build.

## Usuarios

No hay investigación de usuarios en el repo. Los usos que el producto ya cubre son estos:

- Quien consulta el mapa: filtra por texto, isla, calidad y bandera azul, abre la ficha y pide cómo llegar.
- Quien comparte una vista: la URL lleva la búsqueda, los filtros y la playa seleccionada. Quien la abre recupera la misma ficha.
- Quien guarda favoritas en este navegador: `localStorage`, sin cuenta. El conjunto de favoritas no viaja en el enlace compartido.
- Quien mantiene el proyecto: el handoff, el backlog y el importador describen cómo seguir sin repetir decisiones ni mezclar datos demo con oficiales.

La interfaz está en español. No hay catalán ni inglés (CC-52, abierto).

## Alcance

### Dentro, en `9005c31`

- Mapa OpenLayers con clustering, tres capas base, geolocalización, pantalla completa y leyenda colapsable.
- Lista, filtros y ficha (calidad, servicios, última muestra, histórico SVG, tendencia, coordenadas).
- Estado compartible en la query string. Favoritos solo en el navegador.
- Procedencia visible: badge de demostración u oficial, fuente y licencia.
- Importador CSV con validación, fixture y fallback al seed. Hoy `GENERATED_BEACHES` es `null`, así que la demo usa el seed.
- Página 404, título y Open Graph al abrir una playa.
- CI (unitarios, build, e2e) y deploy automático a Cloudflare Pages.

### Fuera, a propósito

El backlog lo deja fuera por ahora: backend, cuentas, subida de fotos, predicción de calidad, app nativa y mapas 3D. Tampoco hay analítica, PWA, comparador ni fuente oficial conectada.

## Decisiones y trade-offs

Cuatro decisiones ya están en el código. El detalle está en `docs/adr/`.

| Decisión                                                             | Qué se gana                                                                           | Qué se paga                                                                                                                             |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [OpenLayers](./adr/0001-openlayers.md)                               | Clustering, proyección, capas y atribución sin clave de teselas. El stack queda fijo. | El chunk `main` pesa 604.52 kB. El mapa no se carga en diferido (CC-41).                                                                |
| [URL como estado](./adr/0002-url-como-estado.md)                     | Una vista se comparte y sobrevive a una recarga, sin sesión de servidor.              | Hace falta el fallback SPA. Favoritas, capa base y ubicación no viajan en el enlace. `replaceUrl` no deja deshacer un filtro con Atrás. |
| [Seed e importador](./adr/0003-seed-e-importador.md)                 | La demo existe sin licencia verificada. Un CSV inválido no sustituye al seed.         | La calidad visible no es oficial. Actualizar datos es un commit, no un cron (CC-13).                                                    |
| [Pages, Direct Upload](./adr/0004-cloudflare-pages-direct-upload.md) | Cada push a `main` publica el mismo build estático. El token no está en el repo.      | No hay preview por PR. CI y Deploy corren en paralelo: un test rojo no cancela el deploy.                                               |

El repo no contiene una comparativa previa con MapLibre. CC-54 pide dejar esa alternativa por escrito; el ADR 0001 registra lo implementado y la regla de no cambiar el stack, no un bake-off que no existe.

## Métricas

Medidas el 2026-11-26 con `npm run build` (Angular 22), el mismo código de aplicación que `9005c31`. El temporizador de `ng build` marcó 2.906 s. El resultado cabe bajo el aviso de 700 kB (error a 1.2 MB). Los kB son los que imprime el comando (604523 bytes de `main` salen como 604.52 kB), no kibibytes.

| Métrica              | Valor                                             | Dónde                                                         |
| -------------------- | ------------------------------------------------- | ------------------------------------------------------------- |
| Playas del seed      | 19 (8 Mallorca, 4 Menorca, 4 Ibiza, 3 Formentera) | `src/app/core/data/beaches.seed.ts`                           |
| Datos generados      | `null` (la app sigue en demo)                     | `beaches.generated.ts`                                        |
| Tests unitarios      | 26                                                | 6 specs de Vitest; ver desglose                               |
| Tests e2e            | 30                                                | 15 flujos × desktop y Pixel 7                                 |
| Tickets              | 19/36 cerrados; los 7 P0 están cerrados           | [BACKLOG.md](../BACKLOG.md), 2026-11-26                       |
| Bundle inicial (raw) | 634.75 kB                                         | `main-PYG52YJP.js` 604.52 kB + `styles-6XIDCANR.css` 30.23 kB |
| Transfer estimado    | 163.09 kB                                         | 157.17 kB + 5.92 kB                                           |

Desglose unitario: `app` 2, `favorites` 4, `beach-history` 4, `beach-filter` 6, `data-import` 7, `geo` 3.

### Actualización 28 nov 2026 (v0.3)

La tabla anterior es la foto del bloque v0.1–v0.2. El estado actual añade el
muestreo OSM y la ruta `/osm`:

| Métrica         | Valor actual                                                       |
| --------------- | ------------------------------------------------------------------ |
| Playas          | 19 curadas + **456 OSM** con nombre (calidad `sin-datos`)          |
| API             | `/api/v1/**` estática, versionada y cacheada                       |
| Tests unitarios | **131**                                                            |
| Tests e2e       | **80** (79 pasan; 1 skip de 4K en móvil)                           |
| Bundle inicial  | **~402 kB** raw / ~100,7 kB transferidos                           |
| Mapa diferido   | 329.98 kB                                                          |
| Tickets         | 36/36 del bloque anterior + **v0.3 abierto** (21; CC-79/80 hechos) |

El bundle bajó de 560.60 kB al sacar OSM y seed del front, servirlos por API y
cargar EN/CA bajo demanda. NÁYADE tiene datos de calidad útiles, pero **no es
publicable** sin permiso escrito.

Dos frases del cuerpo de [BACKLOG.md](../BACKLOG.md) no coinciden con el código y no se usan en esta tabla. CC-03 dice «6 flujos × desktop/móvil»; la lista Hecho del mismo fichero ya cuenta 30 e2e, y `e2e/beaches.spec.ts` tiene 15 tests que Playwright lanza en los proyectos `desktop` y `mobile` (dispositivo Pixel 7). CC-16 dice «8 casos»; `data-import.spec.ts` tiene 7.

[HANDOFF.md](../HANDOFF.md) cita ~610 kB y [docs/despliegue.md](./despliegue.md) ~596 kB. Son aproximaciones anteriores. La fila de este documento es la salida de `npm run build` sobre el código de aplicación de `9005c31`.

Límites que el código ya impone y que no son métricas de producto: coordenadas del importador dentro de lon 1–4.5 y lat 38.5–40.2; islas solo `mallorca`, `menorca`, `ibiza` y `formentera`; calidades `excelente`, `buena`, `suficiente`, `insuficiente` y `sin-datos`.

## Capturas

Capturas del dev server (seed de 19 playas), tomadas con Playwright el 2026-11-26. Las APIs de estado del mar y viento se interceptan en el script para que la imagen sea determinista y no dependa de la red; no contienen favoritos ni ubicación del usuario. El script que las genera es `scripts/capture-screenshots.ts`.

| Vista            | 1440 px                                       | 390 px                                      |
| ---------------- | --------------------------------------------- | ------------------------------------------- |
| Home             | ![Home a 1440 px](./capturas/home-1440.png)   | ![Home a 390 px](./capturas/home-390.png)   |
| Ficha (Es Trenc) | ![Ficha a 1440 px](./capturas/ficha-1440.png) | ![Ficha a 390 px](./capturas/ficha-390.png) |

Estas URLs de la demo respondieron HTTP 200 el 2026-11-26. Abren la vista sin clonar el repo:

- Home: <https://costa-clara-k23.pages.dev>
- Filtros y ficha. Cala Macarella es de Menorca y en el seed tiene calidad `excelente`: <https://costa-clara-k23.pages.dev/?isla=menorca&calidad=excelente&playa=cala-macarella>
- Ruta desconocida: <https://costa-clara-k23.pages.dev/ruta-inexistente> también responde 200. La página 404 es la de Angular (CC-06), no un 404 de HTTP. El detalle está en el [ADR 0002](./adr/0002-url-como-estado.md).

## Enlaces

- Demo: <https://costa-clara-k23.pages.dev>
- Repositorio: <https://github.com/JuampaMolina/costa-clara>
- [README](../README.md) · [HANDOFF](../HANDOFF.md) · [BACKLOG](../BACKLOG.md)
- [Fuentes y licencias](./datos.md) · [Despliegue](./despliegue.md) · [Esquema del CSV](../data/README.md)
- ADRs: [0001](./adr/0001-openlayers.md) · [0002](./adr/0002-url-como-estado.md) · [0003](./adr/0003-seed-e-importador.md) · [0004](./adr/0004-cloudflare-pages-direct-upload.md)

## Siguientes pasos

Orden de [README.md](../README.md). Ninguno está hecho en `9005c31`. [HANDOFF.md](../HANDOFF.md) no usa el mismo orden: pone el comparador (CC-21) y las facetas (CC-23) antes que la PWA, y la auditoría axe (CC-50) antes que el offline (CC-40). CC-23 no está en la lista del README ni en la de abajo.

1. Conectar la fuente oficial y automatizar la actualización (CC-13). Hasta entonces el seed sigue etiquetado como demo.
2. PWA offline (CC-40).
3. Comparador de playas, con la selección también en la URL (CC-21).
4. Auditoría axe del flujo principal (CC-50). La lista ya es alternativa textual al mapa (CC-34, cerrado); la auditoría no.
5. Storybook de los componentes de UI (CC-51).

CC-41 (rendimiento y carga diferida del mapa) es el sitio natural para bajar los 604.52 kB de `main` sin cambiar de librería.
