/**
 * scripts/fetch-eea.ts — Descarga el fichero oficial de la EEA.
 *
 * El fichero NO se commitea (41 MB). La URL se puede sustituir con
 * `EEA_SOURCE_URL` cuando cambie la edición o se publique en otro host.
 *
 * Uso: npm run data:eea:fetch
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const DEFAULT_URL =
  'https://sdi.eea.europa.eu/datashare/s/sptXqwkQr5g7Bp5/download?path=%2Feea_t_bathing-water-status_p_1990-2025_v01_r00&files=bw_assessment_eea_datahub_1990_2025.xlsx';
const SOURCE_URL = process.env['EEA_SOURCE_URL'] ?? DEFAULT_URL;
const OUT_DIR = resolve(import.meta.dirname, '..', 'data/raw/eea');
const OUT_FILE = resolve(OUT_DIR, 'bw_assessment_eea_datahub_1990_2025.xlsx');

async function main(): Promise<void> {
  console.log(`Descargando EEA…\n${SOURCE_URL}`);

  const response = await fetch(SOURCE_URL, {
    headers: {
      'User-Agent': 'costa-clara/0.3 (+https://github.com/JuampaMolina/costa-clara)',
      Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,*/*',
    },
  });

  if (!response.ok) {
    throw new Error(`EEA respondió ${response.status} ${response.statusText}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength < 1024) {
    throw new Error(`Respuesta demasiado pequeña (${buffer.byteLength} B); ¿es HTML?`);
  }

  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(OUT_FILE, buffer);
  console.log(`✓ ${buffer.byteLength} B -> ${OUT_FILE}`);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`\n✗ No se pudo descargar EEA: ${message}`);
  console.error('  Revisa docs/eea.md y data/raw/eea/README.md.');
  console.error('  Si el host bloquea, descarga el xlsx a mano y colócalo en data/raw/eea/.');
  process.exitCode = 1;
});
