# EEA · calidad del agua publicable (CC BY 4.0)

**Estado:** pipeline preparado, descarga bloqueada por red (28 nov 2026).
**Tickets:** CC-64 (importar), CC-65 (activar).

## Fuente

- **Dataset:** Bathing Water Directive - Status of bathing water, 2025 v1.0.
- **Productor:** European Environment Agency / DG ENV.
- **Licencia:** **CC BY 4.0**; atribución «© European Environment Agency».
- **Fichero:** `bw_assessment_eea_datahub_1990_2025.xlsx` (~41 MB).
- **Descarga:** [SDI datashare](https://sdi.eea.europa.eu/datashare/s/sptXqwkQr5g7Bp5/download?path=%2Feea_t_bathing-water-status_p_1990-2025_v01_r00&files=bw_assessment_eea_datahub_1990_2025.xlsx)
- **Metadatos:** [datahub](https://www.eea.europa.eu/en/datahub/datahubitem-view/c3858959-90da-4c1b-b9ca-492db0e514df).

## Bloqueo actual

Desde este entorno:

- `www.eea.europa.eu` responde 200.
- `sdi.eea.europa.eu` (host del fichero) hace timeout.
- `discodata.eea.europa.eu` y `discomap.eea.europa.eu` responden **502**.
- El fichero no está en `www` ni en un espejo público conocido.

Por eso no se ha inventado ni sustituido la calidad: **CC-64/CC-65 quedan
bloqueados por red**, no por falta de diseño.

## Plan de importación

1. `npm run data:eea:fetch` descarga el xlsx a `data/raw/eea/` (ignorado por git).
   La URL se puede cambiar con `EEA_SOURCE_URL`.
2. Parsear la hoja de assessment y filtrar `ES` / Baleares.
3. Mapear la clasificación EEA (`Excellent`, `Good`, `Sufficient`, `Poor`,
   `Not classified`) a `excelente`, `buena`, `suficiente`, `insuficiente`,
   `sin-datos`.
4. Unir zona→playa por identificador/coordenadas/nombre, con umbral documentado
   y revisión manual de los casos dudosos.
5. Escribir `data/generated/eea-quality.json` con `source`, `license`,
   `season` y `updatedAt` por muestra; **nunca** mezclar con NÁYADE.
6. Activar `dataStatus: real` solo cuando `data:health` y los tests pasen.

## Criterios de CC-64

- Cada muestra tiene fecha/temporada, calidad, fuente y licencia.
- El join es determinista y está documentado.
- No se publican muestras inventadas ni zonas sin coincidencia.
- `meta.sources` incluye EEA con CC BY 4.0.

## Criterios de CC-65

- `dataStatus: real` en el dataset publicado.
- Ficha y footer muestran fuente, licencia y fecha.
- Sitemap solo con playas publicadas.
- NÁYADE no aparece en la API ni en la UI.
