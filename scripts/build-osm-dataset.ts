/**
 * scripts/build-osm-dataset.ts — Genera el dataset OSM de playas de Baleares.
 *
 * Lee el muestreo crudo de `data/raw/overpass/osm-beaches-all.json` (una sola
 * consulta Overpass, sin solape) y escribe
 * `src/app/core/data/beaches-osm.generated.ts` con todas las playas
 * `natural=beach` que tienen nombre. La lógica pura vive en
 * `src/app/core/utils/osm-dataset.ts` y tiene tests.
 *
 * Calidad `sin-datos`, `blueFlag` y `lastSample` desconocidos (`null`); no se
 * inventan datos oficiales.
 *
 * Uso: npx tsx scripts/build-osm-dataset.ts  (o `npm run data:osm`)
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { buildOsmDataset, OsmElement, SeedOsmMapping } from '../src/app/core/utils/osm-dataset';

const ROOT = resolve(import.meta.dirname, '..');
const RAW_FILE = resolve(ROOT, 'data/raw/overpass/osm-beaches-all.json');
const OUT_FILE = resolve(ROOT, 'src/app/core/data/beaches-osm.generated.ts');
const UPDATED_AT = '2026-11-27';

// Playas del seed que coinciden con OSM por nombre: id del seed -> nombre OSM.
// El municipio se toma del seed para esas playas; el resto usan `addr:city` o
// quedan vacías (nunca un placeholder "Baleares").
const SEED_OSM_MAP: readonly SeedOsmMapping[] = [
  { id: 'es-trenc', osmName: "Platja d'es Trenc", municipality: 'Campos' },
  { id: 'cala-varques', osmName: 'Cala Varques', municipality: 'Manacor' },
  {
    id: 'cala-millor',
    osmName: 'Platja de Cala Millor',
    municipality: 'Sant Llorenç des Cardassar',
  },
  { id: 'platja-de-palma', osmName: 'Platja de Palma', municipality: 'Palma' },
  { id: 'cala-macarella', osmName: 'Cala Macarella', municipality: 'Ciutadella de Menorca' },
  { id: 'son-bou', osmName: 'Son Bou', municipality: 'Alaior' },
  { id: 'cala-en-turqueta', osmName: 'Cala en Turqueta', municipality: 'Ciutadella de Menorca' },
  { id: 'punta-prima', osmName: 'Platja de Punta Prima', municipality: 'Sant Lluís' },
  { id: 'cala-comte', osmName: 'Platges de Comte', municipality: 'Sant Josep de sa Talaia' },
  { id: 'cala-dhort', osmName: "Cala d'Hort", municipality: 'Sant Josep de sa Talaia' },
  {
    id: 'platja-den-bossa',
    osmName: "Platja d'en Bossa",
    municipality: 'Sant Josep de sa Talaia',
  },
  { id: 'cala-salada', osmName: 'Cala Salada', municipality: 'Sant Antoni de Portmany' },
  { id: 'cala-saona', osmName: 'Platja cala Saona', municipality: 'Formentera' },
  { id: 'platja-de-migjorn', osmName: 'Platja de Migjorn', municipality: 'Formentera' },
];

function readRaw(): OsmElement[] {
  const data = JSON.parse(readFileSync(RAW_FILE, 'utf8')) as { elements?: OsmElement[] };
  return data.elements ?? [];
}

function main(): void {
  const beaches = buildOsmDataset(readRaw(), SEED_OSM_MAP, UPDATED_AT);

  const content =
    '// Generado por scripts/build-osm-dataset.ts. No editar a mano.\n' +
    "import { Beach } from '../models/beach';\n\n" +
    `// ${beaches.length} playas OSM (natural=beach con nombre), muestra sin calidad oficial.\n` +
    `export const OSM_BEACHES: Beach[] = ${JSON.stringify(beaches, null, 2)};\n`;

  writeFileSync(OUT_FILE, content, 'utf8');

  const byIsland: Record<string, number> = {};
  const withMunicipality = beaches.filter((beach) => beach.municipality).length;
  for (const beach of beaches) {
    byIsland[beach.island] = (byIsland[beach.island] ?? 0) + 1;
  }

  console.log(`✓ ${beaches.length} playas OSM (con nombre) -> ${OUT_FILE}`);
  console.log(`  Por isla: ${JSON.stringify(byIsland)}`);
  console.log(`  Con municipio: ${withMunicipality}`);
  console.log(`  Desconocidos: blueFlag=null, lastSample=null, quality=sin-datos`);
}

void main();
