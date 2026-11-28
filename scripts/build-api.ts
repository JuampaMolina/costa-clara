/**
 * scripts/build-api.ts — Genera la API estática versionada de datos.
 *
 * Lee los datasets de la app (seed/oficial y muestreo OSM) y escribe
 * `public/api/v1/…` para que el frontend los consuma por HTTP y no los
 * importe en el bundle. La API es estática: la genera el build y la sirve
 * Cloudflare Pages; no hay backend en runtime.
 *
 * Uso: npx tsx scripts/build-api.ts  (o `npm run data:api`)
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { BEACHES, DATA_STATUS } from '../src/app/core/data/beaches';
import { OSM_BEACHES } from '../src/app/core/data/beaches-osm.generated';
import { Beach, DataSource, IslandId, WaterQuality } from '../src/app/core/models/beach';

const ROOT = resolve(import.meta.dirname, '..');
const OUT_DIR = resolve(ROOT, 'public/api/v1');
const DATASETS_DIR = resolve(OUT_DIR, 'datasets');

type DatasetId = 'seed' | 'osm';
type ApiStatus = 'demo' | 'real' | 'sampled';

interface DatasetMeta {
  apiVersion: 'v1';
  dataset: DatasetId;
  generatedAt: string;
  count: number;
  status: ApiStatus;
  sources: DataSource[];
  byIsland: Record<IslandId, number>;
  quality: Record<WaterQuality, number>;
}

interface DatasetPayload {
  meta: DatasetMeta;
  beaches: Beach[];
}

function latestUpdatedAt(beaches: readonly Beach[]): string {
  const dates = beaches
    .map((beach) => beach.updatedAt)
    .filter((value): value is string => Boolean(value))
    .sort();
  // Fecha del snapshot del seed cuando no hay `updatedAt` por playa.
  return dates.at(-1) ?? '2026-11-26';
}

function countByIsland(beaches: readonly Beach[]): Record<IslandId, number> {
  const counts: Record<IslandId, number> = {
    mallorca: 0,
    menorca: 0,
    ibiza: 0,
    formentera: 0,
  };
  for (const beach of beaches) counts[beach.island] += 1;
  return counts;
}

function countByQuality(beaches: readonly Beach[]): Record<WaterQuality, number> {
  const counts: Record<WaterQuality, number> = {
    excelente: 0,
    buena: 0,
    suficiente: 0,
    insuficiente: 0,
    'sin-datos': 0,
  };
  for (const beach of beaches) counts[beach.quality] += 1;
  return counts;
}

function uniqueSources(beaches: readonly Beach[]): DataSource[] {
  const seen = new Set<string>();
  const sources: DataSource[] = [];
  for (const beach of beaches) {
    if (!beach.source) continue;
    const key = `${beach.source.name}|${beach.source.license}`;
    if (seen.has(key)) continue;
    seen.add(key);
    sources.push(beach.source);
  }
  return sources;
}

function payload(dataset: DatasetId, beaches: readonly Beach[], status: ApiStatus): DatasetPayload {
  return {
    meta: {
      apiVersion: 'v1',
      dataset,
      generatedAt: latestUpdatedAt(beaches),
      count: beaches.length,
      status,
      sources: uniqueSources(beaches),
      byIsland: countByIsland(beaches),
      quality: countByQuality(beaches),
    },
    beaches: [...beaches],
  };
}

function writeJson(path: string, value: unknown): void {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

function main(): void {
  mkdirSync(DATASETS_DIR, { recursive: true });

  const seed = payload('seed', BEACHES, DATA_STATUS);
  const osm = payload('osm', OSM_BEACHES, 'sampled');

  writeJson(resolve(DATASETS_DIR, 'seed.json'), seed);
  writeJson(resolve(DATASETS_DIR, 'osm.json'), osm);
  writeJson(resolve(OUT_DIR, 'index.json'), {
    apiVersion: 'v1',
    generatedAt: [seed.meta.generatedAt, osm.meta.generatedAt].sort().at(-1),
    datasets: [seed.meta, osm.meta].map(({ dataset, count, status, generatedAt }) => ({
      id: dataset,
      count,
      status,
      generatedAt,
    })),
  });

  console.log(`✓ API v1 -> ${OUT_DIR}`);
  console.log(`  seed: ${seed.meta.count} playas (${seed.meta.status})`);
  console.log(`  osm:  ${osm.meta.count} playas (${osm.meta.status})`);
}

void main();
