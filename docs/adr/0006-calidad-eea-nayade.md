# ADR 0006 — Calidad del agua: EEA publicable, NÁYADE interno

- **Estado:** aceptada
- **Fecha:** 2026-11-28
- **Referencias:** `docs/datos.md`, `docs/datos-reales.md`, `CC-63`, `CC-64`

## Contexto

La app necesita calidad del agua para dejar de ser una demo. Hay dos fuentes
principales:

- **EEA WISE Bathing Water** (CC BY 4.0): clasificación anual por zona, con
  licencia de reutilización y atribución.
- **NÁYADE** (Ministerio de Sanidad): muestras semanales (160 zonas, 7.005
  muestras en el PoC) pero **sin términos de reutilización publicados**.

El PoC de `feat/nayade-quality` demuestra que NÁYADE es scrapeable y que se
pueden unir 223/456 playas OSM por proximidad/nombre. También demuestra que el
visor es frágil (500 intermitentes) y que no hay API pública.

## Decisión

1. **EEA es la única fuente de calidad publicable.** Se importará con su
   licencia CC BY 4.0 y atribución en `meta.sources`.
2. **NÁYADE queda como verificación interna.** El scraper y el join se
   mantienen en `main` como herramienta, pero `data/generated/*` sigue ignorado
   y **nada de NÁYADE se sirve en `/api/v1/**` ni se muestra en la UI**.
3. Si se quiere publicar NÁYADE, hace falta **autorización escrita** del
   Ministerio de Sanidad y una revisión de la licencia del dataset agregado.
4. La app debe distinguir siempre `demo`, `sampled` y `real`; `sampled` no es
   oficial.

## Consecuencias

- El pipeline de NÁYADE no se pierde y sirve para contrastar EEA, pero no
  contamina el producto público.
- La calidad publicada tendrá granularidad anual por zona (EEA), no semanal.
- El JSON de NÁYADE no se commitea; si se filtra, es un incidente de licencia.
- Se puede pedir autorización sin bloquear el resto del backlog.

## Alternativas descartadas

| Alternativa                            | Por qué no                                            |
| -------------------------------------- | ----------------------------------------------------- |
| Publicar NÁYADE “porque es oficial”    | Ser oficial no es tener licencia de reutilización.    |
| Usar NÁYADE y citar la fuente          | La atribución no sustituye el permiso.                |
| Depender solo de EEA                   | Menos frescura, pero es lo que se puede publicar hoy. |
| No integrar NÁYADE ni como herramienta | Se pierde el contraste y el trabajo de validación.    |
