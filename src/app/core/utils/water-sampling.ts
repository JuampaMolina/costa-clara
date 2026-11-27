import { Coordinates, distanceKm } from './geo';

/** Estado oficial de una muestra según NÁYADE. */
export type SamplingStatus = 'apta' | 'aviso' | 'no-apta' | 'sin-datos';

export interface SamplingSample {
  date: string;
  eColi: number | null;
  enterococci: number | null;
  unit: string | null;
  status: SamplingStatus;
}

export interface SamplingPoint extends Coordinates {
  name: string;
  samples: SamplingSample[];
}

export interface SamplingZone {
  id: string;
  name: string;
  season: string;
  samplingPoints: SamplingPoint[];
}

export interface BeachSampling {
  zoneId: string;
  zoneName: string;
  pointName: string;
  distanceM: number;
  date: string;
  status: SamplingStatus;
  eColi: number | null;
  enterococci: number | null;
  unit: string | null;
  season: string;
  matchedBy: 'distance' | 'distance+name';
  /** Últimas analíticas del punto asignado (más reciente primero). */
  samples: SamplingSample[];
}

export interface SamplingJoinOptions {
  /** Distancia máxima para aceptar un punto solo por cercanía (m). */
  closeDistanceM?: number;
  /** Distancia máxima absoluta; por encima se descarta aunque el nombre coincida (m). */
  maxDistanceM?: number;
}

export interface SamplingJoinResult<T extends Coordinates & { name: string }> {
  beach: T;
  sampling: BeachSampling | null;
}

const DEFAULT_CLOSE_DISTANCE_M = 500;
const DEFAULT_MAX_DISTANCE_M = 1000;
const NAME_STOPWORDS = new Set([
  'playa',
  'playas',
  'platja',
  'platges',
  'praia',
  'beach',
  'cala',
  'calo',
  'cove',
  'de',
  'del',
  'dels',
  'des',
  'es',
  'sa',
  'son',
  'la',
  'el',
  'los',
  'les',
  'en',
  'd',
  's',
]);

const NORMALIZE_PATTERN = /[\u0300-\u036f]/g;

/** Devuelve la muestra más reciente de una lista (o `null` si está vacía). */
export function latestSample(samples: readonly SamplingSample[]): SamplingSample | null {
  let latest: SamplingSample | null = null;
  for (const sample of samples) {
    if (!latest || sample.date > latest.date) latest = sample;
  }
  return latest;
}

export function normalizeName(value: string): string {
  return value
    .normalize('NFD')
    .replace(NORMALIZE_PATTERN, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function significantTokens(value: string): string[] {
  return normalizeName(value)
    .split(' ')
    .filter((token) => token.length >= 3 && !NAME_STOPWORDS.has(token));
}

/**
 * ¿El nombre de la playa y el de la zona comparten algún token significativo?
 * Evita emparejar por palabras genéricas («playa», «cala», artículos…).
 */
export function namesMatch(beachName: string, zoneName: string): boolean {
  const beachTokens = new Set(significantTokens(beachName));
  if (beachTokens.size === 0) return false;
  return significantTokens(zoneName).some((token) => beachTokens.has(token));
}

/** Busca el punto de muestreo más cercano y devuelve la última analítica asociada. */
export function samplingForBeach(
  beach: Coordinates & { name: string },
  zones: readonly SamplingZone[],
  options: SamplingJoinOptions = {},
): BeachSampling | null {
  const closeDistanceM = options.closeDistanceM ?? DEFAULT_CLOSE_DISTANCE_M;
  const maxDistanceM = options.maxDistanceM ?? DEFAULT_MAX_DISTANCE_M;

  let best: {
    zone: SamplingZone;
    point: SamplingPoint;
    distanceM: number;
    sample: SamplingSample;
  } | null = null;

  for (const zone of zones) {
    for (const point of zone.samplingPoints) {
      if (!Number.isFinite(point.lon) || !Number.isFinite(point.lat)) continue;

      const distanceM = distanceKm(beach, point) * 1000;
      if (distanceM > maxDistanceM) continue;

      const sample = latestSample(point.samples);
      if (!sample) continue;

      const byName = namesMatch(beach.name, zone.name);
      if (distanceM > closeDistanceM && !byName) continue;

      if (!best || distanceM < best.distanceM) {
        best = { zone, point, distanceM, sample };
      }
    }
  }

  if (!best) return null;

  const samples = [...best.point.samples].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);

  return {
    zoneId: best.zone.id,
    zoneName: best.zone.name,
    pointName: best.point.name,
    distanceM: Math.round(best.distanceM),
    date: best.sample.date,
    status: best.sample.status,
    eColi: best.sample.eColi,
    enterococci: best.sample.enterococci,
    unit: best.sample.unit,
    season: best.zone.season,
    matchedBy: best.distanceM <= closeDistanceM ? 'distance' : 'distance+name',
    samples,
  };
}

/** Aplica el join a una lista de playas, conservando todas (con `sampling: null` si no hay datos). */
export function joinSampling<T extends Coordinates & { name: string }>(
  beaches: readonly T[],
  zones: readonly SamplingZone[],
  options: SamplingJoinOptions = {},
): SamplingJoinResult<T>[] {
  return beaches.map((beach) => ({ beach, sampling: samplingForBeach(beach, zones, options) }));
}
