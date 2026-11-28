# EEA · Bathing Water Directive

Fuente de la calidad del agua publicable (CC BY 4.0). **No se commitea el
fichero de datos**: se descarga y se procesa en local/CI.

- **Dataset:** Bathing Water Directive - Status of bathing water, 2025 v1.0
- **Productor:** EEA / DG ENV
- **Licencia:** CC BY 4.0 (atribución: © European Environment Agency)
- **Fichero:** `bw_assessment_eea_datahub_1990_2025.xlsx` (~41 MB)
- **Descarga directa:**
  <https://sdi.eea.europa.eu/datashare/s/sptXqwkQr5g7Bp5/download?path=%2Feea_t_bathing-water-status_p_1990-2025_v01_r00&files=bw_assessment_eea_datahub_1990_2025.xlsx>
- **Metadatos:** <https://www.eea.europa.eu/en/datahub/datahubitem-view/c3858959-90da-4c1b-b9ca-492db0e514df>

## Estado

Desde el entorno de desarrollo (28 nov 2026) el host `sdi.eea.europa.eu` no es
accesible (timeout) y `discodata/discomap` responden 502. `www.eea.europa.eu`
sí responde, pero el fichero vive en SDI. Por eso **CC-64/CC-65 están
bloqueados por red**, no por código.

Comando previsto:

```powershell
npm run data:eea:fetch   # descarga aquí el xlsx (ignorado por git)
# pendiente: parser + join (CC-64)
```

No se publica nada de NÁYADE; ver [ADR 0006](../../../docs/adr/0006-calidad-eea-nayade.md).
