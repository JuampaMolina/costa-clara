# Equipo de subagentes · Costa Clara

Equipo de trabajo para **Costa Clara** (`C:\Users\Juampa\.t3\projects\costa-clara`),
optimizado para tres bolsas: **Claude Pro** (motor principal hasta el 14 dic),
**OpenCode Go** (reserva de emergencia) y **Google AI Pro** (solo visión de
segunda opinión). El objetivo es cerrar el bloque v0.3 sin romper el bundle, el
SEO ni la accesibilidad, y sin tocar datos que no estén publicados.

> **Estado del presupuesto (28 nov 2026):** OpenCode Go al 89 % (~6,60 $ hasta
> el 14 dic; 5 h al 8 %, semana al 80 %). Claude Pro conectado y recién renovado
> (pago el 28); Opus 5.5 incluido, Fable 5.2 solo con créditos de uso. Google AI
> Pro con 3,37 € de prepago. **Hasta el 14 dic, Claude piensa (Opus/Sonnet) y
> Go ejecuta (Flash).**
>
> **Ciclos:** Go se reinicia el **30 nov** (semanal) y el **14 dic** (mensual);
> Claude renueva el **28** de cada mes, pero su cuota real es **5 h + semanal**
> (no mensual); Google, el **25 dic**. El reset caduca el **10 dic a las 23:00
> CET**: es un *restablecimiento completo*, no de Fable; guardarlo para el
> **8–9 dic**.
>
> **Actualizado 28 nov 2026:** el bloque **v0.3** está casi cerrado; solo quedan
> los tickets bloqueados y CC-75. El estado real está en
> [BACKLOG.md § v0.3](BACKLOG.md#v03--datos-reales-dataset-osm-y-pulido). La tabla
> C0–C7 de este documento queda como histórico; C0 (ultrawide/4K) ya está en
> `main`. El análisis que justifica los tickets está en
> [docs/revision-backlog-2026-11-28.md](docs/revision-backlog-2026-11-28.md).

---

## 1. Presupuesto

| Bolsa                |                   Estado |             Disponible | Reinicio     |
| -------------------- | -----------------------: | ---------------------: | ------------ |
| OpenCode Go · mes    |       54 $ / 60 $ (90 %) |               **~6 $** | 14 dic 2026  |
| OpenCode Go · semana |     21,3 $ / 30 $ (71 %) |             **~8,7 $** | 30 nov 2026  |
| Claude Pro           |      20 $ / mes (activo) | **Cuota 5 h + semanal** | 28 dic (pago) |
| Google AI Pro        | 8,99 € / 8,99 € (100 %)  |  **3,37 €** de prepago | 25 dic 2026  |

Con 6 $ y DeepSeek V4.1 Flash (0,15/0,60) hay para ~40 M de tokens de entrada;
eso es todo el Go que queda hasta el 14 dic. Claude no se mide en dólares: se
mide en cuota de 5 horas y semanal, compartida con el chat y Claude Code. El 28
es la renovación de pago, no un bote mensual. El 26 nov se gastaron 19,5 M de
entrada de Neon en 165 peticiones y se agotó el crédito de Google; Neon ya no es
el modelo de visión por defecto.

### Reglas de escalado (obligatorias)

| Nivel                | Modelos                                         | Cuándo                                                   | Tope por ticket                   |
| -------------------- | ----------------------------------------------- | -------------------------------------------------------- | --------------------------------- |
| **0 · Ejecución**    | `deepseek-v4.1-flash` · `claude-haiku-5-5`      | Implementación, tests, docs, iteraciones                 | ≤ 0,50 $/ticket de Go o 1 sesión Haiku |
| **1 · Coordinación** | `claude-sonnet-5-5` (high)                      | Hilo principal, sesiones largas, si Flash falla 2 veces  | 1 sesión Sonnet/ticket            |
| **2 · Pensar**       | `claude-opus-5-5` (high/xhigh)                  | Plan, revisión, ADR, contrato `v1`, esquema EEA          | 1 sesión Opus (2 si es L)          |
| **3 · Visión**       | `claude-opus-5-5` (visión) · `gemini-4-neon`    | Auditoría visual final; 1–2 capturas de 1024 px          | 2 capturas                       |

- **Opus para pensar, Flash para ejecutar, Sonnet para coordinar.** La ejecución
  va en DeepSeek Flash (0,15/0,60); Sonnet se reserva para el hilo principal y
  sesiones largas donde Flash falle; Opus planifica, decide y revisa.
- **Fable 5.2 está prohibido.** En Pro solo funciona con créditos de uso
  (8/40 $/M) y consume cuota mucho más rápido. No entra en ningún ticket.
- **Go está al 10 % (~6 $ hasta el 14 dic), pero Flash es muy barato.** Se usa
  para ejecutar (≈40 M de entrada), no para explorar ni “leer todo el repo”.
  V4 Pro, GLM-5.3 y Qwen4 Max están desactivados. Mantén un fondo de 2 $.
- **La cuota se mide en sesiones, no en dólares.** Ticket S/M: 1 sesión Opus
  (plan o review) + iteraciones Flash/Sonnet. Ticket L: 2 sesiones Opus
  (plan + review). Si se supera, el agente para y reporta.
- **Sin `ultracode` ni `ultrathink`.** Duplican la orquestación que ya hace T3 y
  multiplican el consumo. `high` por defecto; `xhigh` solo en contrato/esquema.
- **Iris ya no es Neon por defecto.** Opus 5.5 mira la captura, lee el CSS y
  propone el parche en la misma sesión. Neon queda como segunda opinión y solo
  si el prepago de Google sigue por encima de 1 €.
- **Un solo escritor por archivo.** Nada de agentes en paralelo sobre el mismo
  fichero.
- **Briefs de ≤ 2k tokens** con archivos y criterios de aceptación. Prohibido
  “lee todo el repo”.
- **Pruebas dirigidas.** Primero el spec afectado; la suite completa (131 unitarios
  + e2e) solo al cerrar el ticket. No reejecutar Lighthouse ni Playwright completos
  en cada iteración.
- **Contexto caro, contexto útil.** No leer `node_modules/`, `dist/`,
  `storybook-static/`, `test-results/` ni `data/raw/overpass/osm-beaches-all.json`
  (8 476 líneas) salvo que el ticket sea sobre ese fichero. Para datos, usar
  `docs/datos-reales.md`.
- **Parada automática.** Si un ticket supera su tope de sesiones, el agente para y
  reporta; no sigue “hasta que salga”.
- **Regla de oro:** si el ticket cabe en Flash y no toca contrato ni datos, no se
  gasta Opus.

### Plan de ciclos (28 nov – 28 dic)

| Ventana          | Motor       | Foco                                                              | Opus                                                         |
| ---------------- | ----------- | ----------------------------------------------------------------- | ------------------------------------------------------------ |
| **28 nov–5 dic** | Claude + Go | Desbloquear EEA/Overpass, dejar el pipeline listo, auditar `/osm` | Vega `xhigh` (join/schema), Atlas (ADR), Iris (visión) |
| **5–12 dic**     | Claude + Go | Pulido de CC-81, CC-75 i18n OSM, hardening de CI                  | 1 plan + 1 review; reset del 10 dic si la cuota aprieta      |
| **12–14 dic**    | Claude + Go | Cierre de tickets, QA y documentación                             | 1 sesión de revisión final                                   |
| **14–28 dic**    | Go + Claude | Volumen con Flash; Claude solo para ADR, contrato y review        | ≤ 1 sesión/semana                                            |

- **Hasta el 14 dic, Claude piensa y Go ejecuta.** Claude: Opus para plan/review,
  Sonnet para coordinación. Go: Flash para ejecución, máximo 1,50 $/semana y un
  fondo intocable de 2 $ para el cierre.
- **El 28 es la renovación de pago de Claude, no un bote mensual.** La cuota real
  es de 5 horas + semanal; el día de reinicio semanal se consulta en
  Settings > Usage. El 14 dic Go recupera la bolsa mensual y vuelve a ser el
  motor de volumen.
- **Reset del 10 dic (confirmado).** Es un *restablecimiento completo* (5 h y
  semanal), no de Fable; caduca el **10 dic a las 23:00 CET**. Guardarlo para el
  **8–9 dic** y usarlo solo si la cuota semanal va por encima del 70 %.
- **Google no se toca** salvo que Opus falle en una captura y queden más de 1 €.
  El crédito se reinicia el 25 dic.

---

## 2. Equipo

| Agente     | Rol                             | Modelo primario                                   | Fallback                          | Uso                                                                                       |
| ---------- | ------------------------------- | ------------------------------------------------- | --------------------------------- | ----------------------------------------------------------------------------------------- |
| **Atlas**  | Coordinación / tech lead        | `claude-sonnet-5-5` (high)                        | `claude-opus-5-5` (ADR/review)    | Planificar, dividir, ADR y revisión final. Sonnet coordina; Opus solo decide.              |
| **Vega**   | **Arquitectura de API y datos** | `claude-opus-5-5` (xhigh)                         | `deepseek-v4.1-flash` (pipeline)  | Contrato `v1` y esquema EEA con Opus; pipeline, caché e importadores con Flash.            |
| **Lumen**  | **Refactor del frontend**       | `claude-opus-5-5` (plan) → `deepseek-v4.1-flash`  | `claude-sonnet-5-5` (sesión larga) | Diseñar el corte con Opus; iterar con Flash; Sonnet solo si la sesión se alarga.          |
| **Forge**  | Implementación Angular          | `deepseek-v4.1-flash` (high)                      | `claude-sonnet-5-5` (si falla 2)  | Angular 22, TypeScript, OpenLayers, Tailwind, tests. Opus no entra aquí.                   |
| **Iris**   | Diseño / UX                     | `claude-opus-5-5` (visión, 1–2 capturas)          | `gemini-4-neon` (>1 € de prepago) | Auditoría visual, wide-layout, `/osm`, móvil, accesibilidad visual. No implementa.         |
| **Ledger** | Fuentes / pipeline              | `deepseek-v4.1-flash`                             | `claude-opus-5-5` (join schema)   | OSM/EEA, importadores, join y sitemap. Opus solo para el esquema del join.                 |
| **Quill**  | Fuentes / docs / licencias      | `deepseek-v4.1-flash`                             | `claude-sonnet-5-5` (docs públicos) | Verificar fuentes, licencias, atribución y documentación. Haiku si es solo formateo.      |
| **Probe**  | QA / review                     | `claude-haiku-5-5` (tests) · `claude-sonnet-5-5` (review) | `opencode-go/claude-haiku-5-5` | Vitest, Playwright, axe, consola y capturas. Opus solo review de contrato/diff de datos.   |

Modelos **desactivados en Go el 28 nov**: **DeepSeek V4 Pro**, **GLM-5.3**,
**Qwen4 Max**, **Kimi K3/K3.1/K2.7**, **Grok 4.7**, **Gemini 4 Argon**,
**Qwen3.8 Max**, **Step 5**, **Hy4** y **GPT-5.6 Luna**. Si hace falta uno, se
reactiva desde la consola de Go con motivo escrito; no están disponibles por
defecto.

**Por qué Iris ahora usa Opus:** Opus 5.5 lee la captura, el CSS y el DOM en la
misma sesión de 1M; Neon queda como segunda opinión para no gastar el último
prepago de Google. Si el prepago baja de 1 €, Iris se queda solo con Opus.

---

## 3. Backlog vigente

El bloque v0.1–v0.2 (36 tickets) está cerrado y el **v0.3 está prácticamente
cerrado**: **15 de sus 21 tickets** ya están en `main` (CC-60, 61, 63, 68–74,
78–82). Solo quedan los bloqueos externos y CC-75. La decisión **API-first** está en el
[ADR 0005](docs/adr/0005-api-datos-estatica.md): el front consume `/api/v1/**` y
no importa datasets.

| Estado              | Tickets              | Foco                                                           | Agentes            |
| ------------------- | -------------------- | -------------------------------------------------------------- | ------------------ |
| ✅ Hecho            | CC-60, 61, 63, 68–74, 78–82 | API, dataset OSM, PWA, a11y, rendimiento, refactor y docs | —              |
| ⛔ Bloqueado por red | CC-64, CC-65         | EEA (`sdi.eea.europa.eu`) y activación `dataStatus: real`      | Vega, Ledger, Quill |
| ⛔ Bloqueado por Overpass | CC-67          | Servicios OSM (`toilets`, `shower`, `parking`, bares)          | Ledger             |
| 🟡 Parcial          | CC-75                | i18n del contenido OSM; el seed ya está en ES/EN/CA            | Forge, Quill       |
| ⛔ Bloqueado por assets | CC-76, CC-77     | Fotos con licencia y CrUX/Lighthouse                           | Iris, Probe        |

No hay features nuevas que justifiquen gastar Opus: el trabajo pendiente es
**desbloquear red, dejar el pipeline probado con fixture y auditar**. Ahí es donde
Opus rinde: Vega para el join/schema, Atlas para el ADR de activación e Iris para
la pasada visual. Los reintentos y la implementación van en Sonnet.

### Orden recomendado

1. **Reintentar EEA y Overpass** desde otra red/CI con Ledger + Sonnet. Si
   responden, ejecutar `npm run data:eea:fetch` y el join; si no, seguir con el
   fixture.
2. **Vega + Opus `xhigh`:** dejar `data:eea:fetch` y el join de CC-64 probados
   contra un fixture, con criterios de aceptación y sin inventar datos.
3. **Atlas + Opus `high`:** ADR de activación (`dataStatus: real`), atribución y
   sitemap; revisar el diff de Vega.
4. **Iris + Opus (visión):** auditoría de `/osm` y móvil con 1–2 capturas.
5. **CC-75:** i18n del contenido OSM con Forge + Sonnet y Quill.
6. **Cierre:** Probe con Sonnet/Haiku; documentación con Quill.

Coste estimado: **~0 $ de Claude** dentro de la cuota y **≤ 0,50 $/ticket de Go**
para la ejecución con Flash; sin tocar el fondo de 2 $.

---

## 4. Cómo lanzarlos

- **Ejecución (Go)** → `delegate_task` con `opencode-go/deepseek-v4.1-flash`
  para Forge/Ledger/Quill y las iteraciones de Lumen; `claude-haiku-5-5` para QA.
- **Coordinación (Claude)** → `claude-sonnet-5-5` (high) para el hilo principal y
  sesiones largas; `claude-opus-5-5` (high/xhigh) para Atlas/Vega, el plan de
  Lumen y la revisión de Probe. Confirmar IDs con `orchestrator_capabilities`.
- **Patrón Opus → Flash:** Opus escribe el plan y los criterios; la ejecución va
  en Flash (o Sonnet si Flash falla dos veces). No se reutiliza Opus para iterar.
- **Iris** → Opus 5.5 con 1–2 capturas de 1024 px; `gemini-4-neon` solo si el
  prepago de Google supera 1 € y Opus no ve el problema.
- **Vega** define contrato/pipeline; **Lumen** implementa el front delgado;
  **Forge** apoya en Angular; **Probe** valida contrato, tests y consola.
- Cada encargo incluye: objetivo, archivos, criterios de aceptación, qué NO tocar,
  **tope de sesiones** (no de dólares) y formato de entrega.
- Orden en cambios visuales: **Iris especifica → Forge/Lumen implementa → Probe valida**.
- Al cerrar cada ticket, anotar cuota consumida (sesiones Opus/Sonnet) y el estado
  del backlog en el resumen. No anotar dólares de Claude: la suscripción es fija.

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
- **Presupuesto de bundle:** 700 kB warning / 1.2 MB error. Hoy **~402 kB
  inicial** (~100,7 kB transferidos) + 330 kB de mapa diferido; el dataset OSM ya
  no está en el bundle.
- **No tocar el CV** de `C:\Users\Juampa\.t3\projects\cv`.
- **Criterio de terminado:** `npm run build`, `npm test -- --watch=false` y
  `npm run test:e2e` pasan; CI y Deploy en verde; README/HANDOFF/BACKLOG al día.

---

## 6. Arranque recomendado

El bloque v0.3 está cerrado salvo **CC-64/CC-65** (EEA), **CC-67** (Overpass),
**CC-76/CC-77** (assets) y **CC-75** (i18n OSM). La API v1 sirve `/api/v1/**` y el
inicial está en ~402 kB.
El primer movimiento no es implementar: es **reintentar la red y dejar el
pipeline listo** para cuando EEA/Overpass respondan.

Prompt para el hilo nuevo:

```text
Lee TEAM.md, BACKLOG.md (§ v0.3) y docs/eea.md de Costa Clara. El bloque v0.3
está cerrado salvo CC-64/65, CC-67, CC-76/77 (bloqueados) y CC-75. Go está al
10 %, pero Flash es muy barato: ejecuta con DeepSeek Flash y reserva Claude para
Opus (plan/review) y Sonnet (coordinación o sesión larga). Plan: (1) Ledger
reintenta EEA/Overpass con Flash; (2) Vega, Opus xhigh, deja data:eea:fetch y el
join de CC-64 probados con fixture; (3) Atlas, Opus high, escribe el ADR de
activación dataStatus: real; (4) Iris, Opus visión, audita /osm y móvil con 1–2
capturas; (5) CC-75 con Forge Flash + Quill. Nada de Fable 5.2 (créditos) ni
DeepSeek V4 Pro. Tope por ticket: 1 sesión Opus (2 si es L) + iteraciones Flash;
Go máximo 0,50 $. Antes de tocar nada, resume el plan en 5 bullets y espera mi OK.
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
