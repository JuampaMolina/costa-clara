/**
 * scripts/check-data-health.ts — Comprueba la salud de los datasets.
 *
 * Falla (exit 1) si hay ids duplicados, coordenadas fuera de Baleares o, en el
 * muestreo OSM, placeholders de municipio, descripciones en inglés o
 * `blueFlag: false` cuando debería ser `null`.
 *
 * Uso: npm run data:health
 */

import { BEACHES } from '../src/app/core/data/beaches';
import { OSM_BEACHES } from '../src/app/core/data/beaches-osm.generated';
import { Beach } from '../src/app/core/models/beach';
import { checkDataHealth, healthErrors } from '../src/app/core/utils/data-health';

function report(name: 'seed' | 'osm', beaches: readonly Beach[]): string[] {
  const health = checkDataHealth(beaches);
  console.log(`\n${name}: ${health.total} playas`);
  console.log(`  ids únicos: ${health.uniqueIds}`);
  console.log(`  por isla: ${JSON.stringify(health.byIsland)}`);
  console.log(
    `  municipio vacío: ${health.emptyMunicipality} · Baleares: ${health.balearesMunicipality}`,
  );
  console.log(
    `  blueFlag null: ${health.blueFlagUnknown} · false: ${health.blueFlagFalse} · sin muestra: ${health.lastSampleMissing}`,
  );
  console.log(
    `  descripción vacía: ${health.emptyDescription} · inglés: ${health.englishDescriptions}`,
  );
  console.log(`  nombres repetidos: ${health.duplicateNames.length}`);
  console.log(`  coordenadas fuera de rango: ${health.outOfRange}`);
  console.log(`  servicios: ${JSON.stringify(health.services)}`);

  return healthErrors(health, name);
}

const errors = [...report('seed', BEACHES), ...report('osm', OSM_BEACHES)];

if (errors.length > 0) {
  console.error('\n✗ Salud de datos:');
  for (const error of errors) console.error(`  - ${error}`);
  process.exitCode = 1;
} else {
  console.log('\n✓ Salud de datos OK');
}
