# Equipo de subagentes · Costa Clara

Equipo de trabajo para **Costa Clara** (`C:\Users\Juampa\.t3\projects\costa-clara`),
optimizado para las dos suscripciones disponibles: **OpenCode Go** y **Google AI Pro
vía Antigravity/AI Studio**. El objetivo es avanzar el bloque de datos reales y el
pulido visual sin desbordar la bolsa de Go ni el crédito de Google.

> **Estado del presupuesto (27 nov 2026):** OpenCode Go al 85 % (~9 $ disponibles
> hasta el 14 dic) y Google AI Pro con el crédito agotado (3,37 € de prepago).
> DeepSeek V4.1 Flash es el caballo de batalla; DeepSeek V4 Pro y Gemini 4 Neon
> solo entran con un motivo escrito y un tope por ticket.
>
> **Actualizado 28 nov 2026:** el backlog vigente es el bloque **v0.3** de
> [BACKLOG.md](BACKLOG.md). La tabla C0–C7 de este documento queda como histórico;
> C0 (ultrawide/4K) ya está en `main`. El análisis que justifica los tickets nuevos
> está en [docs/revision-backlog-2026-11-28.md](docs/revision-backlog-2026-11-28.md).

---

## 1. Presupuesto

| Bolsa                |                  Estado |            Disponible | Reinicio    |
| -------------------- | ----------------------: | --------------------: | ----------- |
| OpenCode Go · mes    |      51 $ / 60 $ (85 %) |              **~9 $** | 14 dic 2026 |
| OpenCode Go · semana |    21,3 $ / 30 $ (71 %) |            **~8,7 $** | 30 nov 2026 |
| Google AI Pro        | 8,99 € / 8,99 € (100 %) | **3,37 €** de prepago | 25 dic 2026 |

Con 9 $ y DeepSeek V4.1 Flash (0,15/0,60) hay para ~60 M de tokens de entrada. Con
Neon (3/15) hay para ~1 M. El 26 nov se gastaron 19,5 M de entrada de Neon en 165
peticiones y se agotó el crédito; aquí Neon solo hace auditorías puntuales.

### Reglas de escalado (obligatorias)

| Nivel             | Modelos                                             | Cuándo                                                | Tope por ticket                  |
| ----------------- | --------------------------------------------------- | ----------------------------------------------------- | -------------------------------- |
| **0 · Defecto**   | DeepSeek V4.1 Flash · Claude Haiku 5.5 · GPT-6 Luna | Todo el trabajo normal                                | ≤ 0,50 $                         |
| **1 · Refuerzo**  | GLM-5.3-Flash                                       | Flash se atasca o se quiere un segundo par de ojos    | ≤ 0,50 $                         |
| **2 · Excepción** | DeepSeek V4 Pro · GLM-5.3 · Qwen4 Max               | Esquema de datos, bug tras 2 intentos, refactor largo | 1 llamada/ticket, ≤ 0,75 $       |
| **3 · Visión**    | Gemini 4 Neon · Hydrogen                            | Solo auditoría visual final; nunca implementación     | ≤ 2 llamadas, ≤ 40k in, ≤ 3k out |

- **Pro nunca es el modelo por defecto.** Solo con motivo escrito: decisión de
  esquema/arquitectura, dos fallos de Flash con evidencia o riesgo de datos.
- **GLM-5.3 completo no es “el barato”** (1,40/4,40 en Go). El barato de la familia
  es **GLM-5.3-Flash** (0,15/0,50). El descuento del 60 % es **PAYG**, no de la
  bolsa Go.
- **Neon solo como consultora:** máximo 2 llamadas por ticket, capturas a 1024 px
  en JPEG/WebP, ≤ 40k de entrada y ≤ 3k de salida. Hydrogen para iterar. Si el
  prepago baja de 1 €, Iris se pausa.
- **Un solo escritor por archivo.** Nada de agentes en paralelo sobre el mismo
  fichero.
- **Briefs de ≤ 2k tokens** con archivos y criterios de aceptación. Prohibido
  “lee todo el repo”.
- **Pruebas dirigidas.** Primero el spec afectado; la suite completa (128 unitarios
  - e2e) solo al cerrar el ticket. No reejecutar Lighthouse ni Playwright completos
    en cada iteración.
- **Contexto caro, contexto útil.** No leer `node_modules/`, `dist/`,
  `storybook-static/`, `test-results/` ni `data/raw/overpass/osm-beaches-all.json`
  (8 476 líneas) salvo que el ticket sea sobre ese fichero. Para datos, usar
  `docs/datos-reales.md`.
- **Parada automática.** Si un ticket supera su tope, el agente para y reporta; no
  sigue “hasta que salga”.
- **Regla de oro:** si el ticket cabe en el hilo principal con Flash, no se delega.

---

## 2. Equipo

| Agente     | Rol                             | Modelo primario                           | Fallback                        | Uso                                                                                      |
| ---------- | ------------------------------- | ----------------------------------------- | ------------------------------- | ---------------------------------------------------------------------------------------- |
| **Atlas**  | Coordinación / tech lead        | `opencode-go/deepseek-v4.1-flash`         | `opencode-go/glm-5.3-flash`     | Planificar, dividir, revisar y cerrar. Pro solo para esquema de datos.                   |
| **Vega**   | **Arquitectura de API y datos** | `opencode-go/deepseek-v4.1-flash`         | `opencode-go/glm-5.3-flash`     | Contrato API, pipeline, validación, caché y ADRs. Pro solo para el contrato `v1`.        |
| **Lumen**  | **Refactor del frontend**       | `opencode-go/deepseek-v4.1-flash`         | `opencode-go/glm-5.3-flash`     | Separar datos/estado/presentación, componentes delgados, estados de carga/error y tests. |
| **Forge**  | Implementación Angular          | `opencode-go/deepseek-v4.1-flash`         | `opencode-go/glm-5.3-flash`     | Angular 22, TypeScript, OpenLayers, Tailwind, tests.                                     |
| **Iris**   | Diseño / UX                     | `antigravity/gemini-4-neon` (1–2 pasadas) | `antigravity/gemini-4-hydrogen` | Auditoría visual, wide-layout, `/osm`, móvil, accesibilidad visual. No implementa.       |
| **Ledger** | Fuentes / pipeline              | `opencode-go/deepseek-v4.1-flash`         | `opencode-go/glm-5.3-flash`     | OSM/EEA, importadores, unión de datos y sitemap. Trabaja con Vega.                       |
| **Quill**  | Fuentes / docs / licencias      | `opencode-go/deepseek-v4.1-flash`         | `gemini-3.8-flash` (AI Studio)  | Verificar fuentes, licencias, atribución y documentación.                                |
| **Probe**  | QA / review                     | `opencode-go/claude-haiku-5-5`            | `opencode-go/gpt-6-luna`        | Vitest, Playwright, axe, consola, regresiones, contratos API y capturas.                 |

Modelos retirados del uso diario: **Grok 4.7** (2/6), **Qwen4 Max** (1,50/4,50),
**Kimi K3.1 Pro** y **Gemini 4 Argon**. Siguen disponibles como excepción nivel 2.

**Por qué Iris sigue siendo Neon:** es el único con visión de primera y 1M de
salida; puede mirar una captura, leer el CSS y proponer el cambio en una pasada.
Pero se usa como consultora: una auditoría y una revisión, con capturas pequeñas.

---

## 3. Backlog vigente

El bloque v0.1–v0.2 (36 tickets) está cerrado. El **28 nov 2026** se revisó el
estado real y se abrió el bloque **v0.3**, que ahora tiene **21 tickets** en
[BACKLOG.md § v0.3](BACKLOG.md#v03--datos-reales-dataset-osm-y-pulido). La
decisión **API-first** está en el [ADR 0005](docs/adr/0005-api-datos-estatica.md):
el front consume `/api/v1/**` y no importa datasets.

| Prioridad | Tickets                                              | Foco                                                                          | Agentes                           |
| --------- | ---------------------------------------------------- | ----------------------------------------------------------------------------- | --------------------------------- |
| **P0**    | ✅ CC-61, ✅ CC-63, CC-64, CC-65, ✅ CC-79, ✅ CC-80 | OSM, API, cliente y decisión NÁYADE hechos; faltan EEA y activar datos reales | Vega, Lumen, Ledger, Quill, Probe |
| **P1**    | CC-67                                                | Servicios OSM (bloqueado por Overpass); el resto de P1 ✅                     | Ledger                            |
| **P2**    | CC-75, CC-76, CC-77, CC-78                           | i18n del dataset, fotos, CrUX y favoritos/comparador entre datasets           | Forge, Iris, Probe                |

Coste estimado del bloque: **~4,9 $ de Go + ~0,4 € de Google**. Cabe en el
presupuesto, pero los tickets L (CC-64, CC-81) se parten si el brief supera 2k
tokens. Ningún ticket puede superar su tope: si lo alcanza, el agente para y
reporta.

### Orden recomendado

1. **CC-64 + CC-65** (P0): EEA (CC BY 4.0) como calidad publicable y activación
   del dataset real con atribución y sitemap.
2. **CC-81** (P1): terminar el refactor del frontend con Lumen; los componentes
   solo pintan.
3. **CC-70 + CC-72** (P1): rendimiento y a11y del modo OSM (CC-69 ✅).
4. **CC-67 + CC-68** (P1): servicios OSM y actualización programada.
5. **CC-73** (P1): PWA y aviso de datos obsoletos.
6. Resto de P1/P2 según presupuesto.

---

## 4. Cómo lanzarlos

- **Atlas / Vega / Lumen / Forge / Ledger / Quill / Probe (OpenCode)** →
  `delegate_task` con `model: "opencode-go/deepseek-v4.1-flash"`
  (`opencode-go/claude-haiku-5-5` para Probe).
- **Iris (Antigravity)** → `delegate_task` con proveedor `antigravity` y modelo
  `gemini-4-neon`; confirmar el ID exacto con `orchestrator_capabilities`.
- **Vega** define contrato/pipeline; **Lumen** implementa el front delgado;
  **Forge** apoya en Angular; **Probe** valida contrato, tests y consola.
- Cada encargo incluye: objetivo, archivos, criterios de aceptación, qué NO tocar,
  **tope de coste** y formato de entrega.
- Orden en cambios visuales: **Iris especifica → Forge/Lumen implementa → Probe valida**.
- Al cerrar cada ticket, anotar el coste real y el estado del backlog en el resumen.

Los prompts completos están en [`team/`](team/):
[Atlas](team/atlas-orchestrator.md) ·
[Vega](team/vega-api-data.md) ·
[Lumen](team/lumen-frontend-refactor.md) ·
[Iris](team/iris-frontend-design.md) ·
[Forge](team/forge-frontend.md) ·
[Ledger](team/ledger-data.md) ·
[Quill](team/quill-research.md) ·
[Probe](team/probe-qa.md).

---

## 5. Reglas del proyecto (no negociables)

- **UI en español** (i18n ES/EN/CA para la UI; el contenido del dataset aún no).
- **No inventar datos oficiales.** Todo dato real cita fuente y licencia. La
  calidad, servicios y fechas del seed siguen etiquetados como demo hasta CC-65.
- **NÁYADE no se publica sin permiso escrito.** Sus datos no tienen licencia de
  reutilización; el scraper y el join son herramientas de verificación interna y
  `data/generated/*` está ignorado por git.
- **API-first, sin backend runtime.** Los datos se sirven como JSON estático
  versionado en `/api/v1/**`; el front no importa datasets. Si algún día hace
  falta un Worker/D1, se documenta en un ADR y se mantiene el contrato.
- **No cambiar el stack** (Angular/OpenLayers/Tailwind) ni migrar de framework.
- **Tailwind 4** se configura con `.postcssrc.json` y `@import "tailwindcss"` en
  `src/styles.css`; no hay `tailwind.config.js`.
- **Presupuesto de bundle:** 700 kB warning / 1.2 MB error. Hoy **~421 kB
  inicial** (~105,8 kB transferidos) + 330 kB de mapa diferido; el dataset OSM ya
  no está en el bundle.
- **No tocar el CV** de `C:\Users\Juampa\.t3\projects\cv`.
- **Criterio de terminado:** `npm run build`, `npm test -- --watch=false` y
  `npm run test:e2e` pasan; CI y Deploy en verde; README/HANDOFF/BACKLOG al día.

---

## 6. Arranque recomendado

C0, CC-79 y CC-80 ya están hechos: la API v1 sirve `/api/v1/datasets/osm.json`
y el front la consume con `BeachesApi`; el inicial bajó a 413 kB. El primer
ticket pendiente es **CC-61** (sanear el dataset OSM). Después **CC-81**
(refactor de componentes con Lumen), **CC-63** (decisión NÁYADE) y
**CC-64/CC-65** (EEA + datos reales).

Prompt para el hilo nuevo:

```text
Lee TEAM.md, BACKLOG.md (§ v0.3) y docs/api.md de Costa Clara. CC-79/CC-80 ya
están hechos. Empieza por CC-61: sanea el dataset OSM (municipio real o vacío,
blueFlag booleano/desconocido, descripciones en español, duplicados). Usa Vega
para el contrato/pipeline y Lumen solo si toca el cliente; Ledger para datos y
Probe para QA. No uses Neon ni DeepSeek V4 Pro sin pedírmelo. Tope: 0,40 $.
Antes de tocar nada, resume el plan en 5 bullets y espera mi OK.
```

Comandos base:

```powershell
$env:Path = 'C:\Program Files\nodejs;C:\Program Files\Git\cmd;' + $env:Path
Set-Location 'C:\Users\Juampa\.t3\projects\costa-clara'
npm start -- --port 4200
npm run build
npm test -- --watch=false
npm run test:e2e
```

No ejecutes la suite completa en cada iteración: usa el spec afectado y reserva
`npm run test:e2e` para el cierre del ticket.
