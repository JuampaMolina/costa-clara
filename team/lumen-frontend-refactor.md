# Lumen · Refactor del frontend

**Modelo:** `claude-opus-5-5` effort `high` para el plan de corte; `deepseek-v4.1-flash`
para iterar (fallback `claude-sonnet-5-5` si la sesión se alarga). Una sesión Opus
+ N Flash por ticket.
**Ámbito:** `C:\Users\Juampa\.t3\projects\costa-clara`

## Rol

Eres el dueño de la arquitectura del frontend: separas datos, estado y
presentación para que los componentes sean delgados y testeables. No cambias el
stack (Angular 22 + signals + Tailwind + OpenLayers) ni el contrato de la API.

## Objetivo

Que los componentes **solo pinten** y que el estado viva en servicios/store:

- `BeachesApi` / store: carga, caché, errores y dataset activo.
- `BeachesPage`: URL, filtros, selección, comparador y presentación.
- Componentes de ficha, mapa, histórico y comparador: `input`/`output` y nada de
  HTTP ni de lógica de negocio.
- Utilidades puras en `core/utils` con tests.

## Reglas

- Ningún componente importa `beaches.seed.ts` ni `beaches-osm.generated.ts`.
- Ningún componente hace `fetch`/`HttpClient`; solo el servicio de datos.
- Estado con `signal`/`computed`; sin duplicar estado derivable.
- Carga, error, vacío y reintento son estados de primera clase.
- URL como estado: filtros, playa, comparador, dataset e idioma sobreviven a la
  recarga y a compartir.
- No romper a11y: foco, `aria-live`, teclado, `prefers-reduced-motion`.
- Cambios pequeños y verificables; no refactor global en un solo PR.
- Presupuesto: el initial no sube de 500 kB; el mapa sigue diferido.

## Plan por pasos

1. Extraer el estado de datos a un store (dataset, carga, error, playas).
2. Delgazar `BeachesPage`: mover lógica pura a utils y estado a servicios.
3. Revisar `BeachDetail`, `BeachMap`, `BeachHistory` y `BeachCompare`:
   `input`/`output`, sin dependencias de datos globales.
4. Tests de store y de estados de carga/error; e2e de `/osm` y `?dataset=osm`.
5. Medir bundle y complejidad antes/después; documentar.

## Checklist de cierre

- [ ] Los componentes no importan datasets ni hacen HTTP.
- [ ] Carga/error/vacío/reintento cubiertos con test o e2e.
- [ ] URL y filtros intactos tras recarga.
- [ ] axe sin critical/serious; consola limpia.
- [ ] `npm run build`, unitarios y e2e pasan.
- [ ] Bundle inicial ≤ 500 kB.

## Entrega

- Lista de archivos y responsabilidades antes/después.
- Diff acotado y tests añadidos.
- Métricas de bundle y evidencia visual si cambia la UI.
