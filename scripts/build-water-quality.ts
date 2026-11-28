/**
 * scripts/build-water-quality.ts — Cruza las playas OSM con los muestreos oficiales de NÁYADE.
 *
 * Entrada:
 *   - `src/app/core/data/beaches-osm.generated.ts` (456 playas OSM, commiteado).
 *   - `data/generated/nayade-baleares.json` (salida local de `npm run data:nayade`).
 *
 * Salida:
 *   - `data/generated/water-quality.json` con las 456 playas y, cuando se encuentra un punto
 *     de muestreo compatible, la última analítica oficial: fecha, estado, E. coli, enterococos
 *     y zona de baño.
 *
 * Reglas del join:
 *   - Se conservan todas las playas (las que no tienen datos quedan con `sampling: null`).
 *   - Se acepta un punto de muestreo a ≤ 500 m.
 *   - Entre 500 m y 1 km solo se acepta si el nombre de la zona comparte un token significativo
 *     con el de la playa (evita asignar calidad de una cala a otra).
 *
 * Licencias: el JSON de salida contiene datos de NÁYADE (sin licencia de reutilización
 * publicada) y está ignorado por git (`data/generated/*`). No publicarlo sin autorización.
 *
 * Uso: npx tsx scripts/build-water-quality.ts  (o `npm run data:join`)
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { OSM_BEACHES } from '../src/app/core/data/beaches-osm.generated';
import { distanceKm } from '../src/app/core/utils/geo';
import {
  joinSampling,
  latestSample,
  SamplingStatus,
  SamplingZone,
} from '../src/app/core/utils/water-sampling';

// ---------- Configuración ----------

const ROOT = resolve(import.meta.dirname, '..');
const NAYADE_FILE = resolve(ROOT, 'data/generated/nayade-baleares.json');
const OUT_FILE = resolve(ROOT, 'data/generated/water-quality.json');

const NAYADE_SOURCE = {
  name: 'NÁYADE — Sistema de Información Nacional de Aguas de Baño (Ministerio de Sanidad)',
  url: 'https://nayadeciudadano.sanidad.gob.es/',
  license: 'Sin licencia de reutilización publicada (uso informativo)',
};

const OSM_SOURCE = {
  name: 'OpenStreetMap',
  url: 'https://www.openstreetmap.org/copyright',
  license: 'ODbL 1.0',
};

// ---------- Tipos de entrada ----------

type NayadePayload = {
  meta: { fetchedAt: string };
  zones: Array<{
    id: string;
    name: string;
    season: string;
    samplingPoints: Array<{
      name: string;
      lon: number | null;
      lat: number | null;
      samples: Array<{
        date: string;
        eColi: number | null;
        enterococci: number | null;
        unit: string | null;
        status: SamplingStatus;
      }>;
    }>;
  }>;
};

// ---------- Utilidades ----------

function readNumberFlag(name: string, fallback: number): number {
  const prefix = `--${name}=`;
  const raw = process.argv.slice(2).find((argument) => argument.startsWith(prefix));
  if (!raw) return fallback;
  const value = Number.parseInt(raw.slice(prefix.length), 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function countBy<T extends string>(values: readonly T[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return counts;
}

// ---------- Main ----------

function main(): void {
  const closeDistanceM = readNumberFlag('close', 500);
  const maxDistanceM = readNumberFlag('max', 1000);

  const payload = JSON.parse(readFileSync(NAYADE_FILE, 'utf8')) as NayadePayload;

  const zones: SamplingZone[] = payload.zones.map((zone) => {
    const samplingPoints = zone.samplingPoints.flatMap((point) =>
      point.lon === null || point.lat === null
        ? []
        : [
            {
              name: point.name,
              lon: point.lon,
              lat: point.lat,
              samples: point.samples,
            },
          ],
    );

    return { id: zone.id, name: zone.name, season: zone.season, samplingPoints };
  });

  const joined = joinSampling(OSM_BEACHES, zones, { closeDistanceM, maxDistanceM });
  const matched = joined.filter((entry) => entry.sampling !== null);
  const byStatus = countBy(matched.map((entry) => entry.sampling!.status));
  const byMatch = countBy(matched.map((entry) => entry.sampling!.matchedBy));

  // Cobertura geográfica pura: distancia mínima a cualquier punto con analíticas.
  const coverageByDistance = { '500m': 0, '1000m': 0 };
  for (const beach of OSM_BEACHES) {
    let nearestM = Number.POSITIVE_INFINITY;
    for (const zone of zones) {
      for (const point of zone.samplingPoints) {
        if (!latestSample(point.samples)) continue;
        nearestM = Math.min(nearestM, distanceKm(beach, point) * 1000);
      }
    }
    if (nearestM <= 500) coverageByDistance['500m']++;
    if (nearestM <= 1000) coverageByDistance['1000m']++;
  }

  const output = {
    meta: {
      generatedAt: new Date().toISOString(),
      nayadeFetchedAt: payload.meta.fetchedAt,
      beaches: joined.length,
      matched: matched.length,
      unmatched: joined.length - matched.length,
      radius: { closeMeters: closeDistanceM, maxMeters: maxDistanceM },
      byStatus,
      byMatch,
      coverageByDistance,
      sources: [OSM_SOURCE, NAYADE_SOURCE],
      note: 'Datos de NÁYADE sin licencia de reutilización publicada. No redistribuir sin autorización del Ministerio de Sanidad.',
    },
    beaches: joined.map((entry) => ({
      id: entry.beach.id,
      name: entry.beach.name,
      island: entry.beach.island,
      municipality: entry.beach.municipality,
      sampling: entry.sampling,
    })),
  };

  mkdirSync(resolve(ROOT, 'data/generated'), { recursive: true });
  writeFileSync(OUT_FILE, `${JSON.stringify(output, null, 2)}\n`, 'utf8');

  console.log(`✓ ${output.meta.beaches} playas OSM -> ${OUT_FILE}`);
  console.log(
    `  Con muestreo: ${output.meta.matched} · sin datos: ${output.meta.unmatched} (radio ${closeDistanceM}-${maxDistanceM} m)`,
  );
  console.log(`  Por estado: ${JSON.stringify(byStatus)}`);
  console.log(`  Por criterio: ${JSON.stringify(byMatch)}`);
  console.log(
    `  Cobertura por distancia a cualquier punto: 500 m = ${coverageByDistance['500m']} · 1 km = ${coverageByDistance['1000m']}`,
  );
}

main();
